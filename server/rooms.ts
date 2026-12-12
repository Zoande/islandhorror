import { packHouse } from "../src/household.ts";
import { randomInt, randomUUID } from "node:crypto";
import { WebSocketServer, WebSocket } from "ws";
import { createServer, type RequestListener } from "node:http";
import { Round, approach, type Seat } from "../src/round.ts";
import type { Estate } from "../src/world.ts";

type Member = {
  seat: Seat;
  token: string;
  socket?: WebSocket;
  expires: number;
  received: number;
  lastPrint: number;
};
type Room = {
  code: string;
  capacity: number;
  host: number;
  members: Member[];
  start: number;
  round?: Round;
  photos: Buffer[];
  bytes: number;
  first: number;
};
export function serve(
  data: Estate,
  origins: string[] = [],
  staticClient?: RequestListener,
) {
  const rooms = new Map<string, Room>();
  const server = createServer((req, res) => {
    if (req.url !== "/api/health") {
      if (staticClient) return staticClient(req, res);
      res.writeHead(404).end();
      return;
    }
    res
      .writeHead(200, {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      })
      .end(JSON.stringify({ ok: true, rooms: rooms.size }));
  });
  const ws = new WebSocketServer({
    server,
    path: "/api/events",
    maxPayload: 512 * 1024,
    verifyClient: (info: { origin: string }) =>
      !origins.length || origins.includes(info.origin),
  });
  const send = (s: WebSocket | undefined, msg: unknown) => {
    if (s?.readyState === 1) s.send(JSON.stringify(msg));
  };
  const announce = (r: Room) => {
    const seats = r.members.map((m) => m.seat);
    for (const m of r.members)
      send(m.socket, {
        type: "room",
        code: r.code,
        host: r.host,
        capacity: r.capacity,
        id: m.seat.id,
        token: m.token,
        seats,
        remaining: r.start ? (r.start - Date.now()) / 1000 : null,
      });
  };
  function remove(r: Room, m: Member) {
    r.members = r.members.filter((n) => n !== m);
    if (!r.members.length) {
      rooms.delete(r.code);
      return;
    }
    if (r.host === m.seat.id)
      r.host = (r.members.find((n) => n.socket) ?? r.members[0]).seat.id;
    const p = r.round?.people.find((p) => p.id === m.seat.id);
    if (p) r.round!.remove(p);
    announce(r);
  }
  const pending = new Set<WebSocket>();
  const heartbeat = setInterval(() => {
    for (const s of ws.clients) {
      if (pending.has(s)) s.terminate();
      else if (s.readyState === 1) {
        pending.add(s);
        s.ping();
      }
    }
  }, 15000);
  ws.on("connection", (s) => {
    s.on("pong", () => pending.delete(s));
    s.on("close", () => pending.delete(s));
    let room: Room | undefined, member: Member | undefined;
    const error = (message: string) => send(s, { type: "error", message });
    s.on("message", (raw, binary) => {
      if (binary) {
        if (
          !room?.round ||
          member?.socket !== s ||
          Date.now() < room.start ||
          !Buffer.isBuffer(raw) ||
          Date.now() - member.lastPrint < 280 ||
          raw.toString("ascii", 0, 4) !== "RIFF" ||
          raw.toString("ascii", 8, 12) !== "WEBP"
        )
          return;
        member.lastPrint = Date.now();
        const frame = Buffer.allocUnsafe(raw.length + 4);
        frame.writeUInt32LE(room.first + room.photos.length);
        raw.copy(frame, 4);
        room.photos.push(frame);
        room.bytes += frame.length;
        // Retain a bounded replay window for reconnects on small hosts.
        while (room.bytes > 16 * 1024 * 1024) {
          room.bytes -= room.photos.shift()!.length;
          room.first++;
        }
        return;
      }
      if (raw.toString().length > 4096) return;
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        return;
      }
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "ping") {
        send(s, { type: "pong" });
        return;
      }
      if (!room || !member) {
        let r: Room | undefined;
        if (msg.type === "create") {
          if (
            !Number.isInteger(msg.capacity) ||
            msg.capacity < 2 ||
            msg.capacity > 6 ||
            rooms.size >= 100
          )
            return error("Room unavailable");
          let code;
          do {
            code = String(randomInt(10000)).padStart(4, "0");
          } while (rooms.has(code));
          r = {
            code,
            capacity: msg.capacity,
            host: 0,
            members: [],
            start: 0,
            photos: [],
            bytes: 0,
            first: 0,
          };
          rooms.set(code, r);
        } else if (msg.type === "join" || msg.type === "resume")
          r = rooms.get(msg.code);
        if (!r) return error("Room not found");
        if (msg.type === "resume") {
          const old = r.members.find((m) => m.token === msg.token);
          if (!old) return error("Seat expired");
          old.socket?.close();
          member = old;
          old.received = Number.isSafeInteger(msg.received)
            ? Math.max(0, Math.min(msg.received, r.first + r.photos.length))
            : 0;
          old.socket = s;
          old.seat.online = true;
          const p = r.round?.people.find((p) => p.id === old.seat.id);
          if (p) p.online = true;
        } else {
          if (r.start) return error("Already in progress");
          if (r.members.length >= r.capacity) return error("Room full");
          const choices = [0, 1, 2, 3, 4, 5].filter(
            (n) => !r!.members.some((m) => m.seat.character === n),
          );
          const id = [0, 1, 2, 3, 4, 5].find(
            (n) => !r!.members.some((m) => m.seat.id === n),
          )!;
          member = {
            token: randomUUID(),
            seat: {
              id,
              character: choices.includes(msg.character)
                ? msg.character
                : choices[randomInt(choices.length)],
              online: true,
            },
            socket: s,
            expires: 0,
            received: 0,
            lastPrint: 0,
          };
          r.members.push(member);
        }
        room = r;
        announce(r);
        return;
      }
      if (member.socket !== s) return;
      if (msg.type === "leave") {
        remove(room, member);
        room = undefined;
        member = undefined;
        s.close();
        return;
      }
      if (msg.type === "start" && room.host === member.seat.id && !room.start) {
        room.photos = [];
        room.bytes = room.first = 0;
        for (const m of room.members) m.received = 0;
        room.start = Date.now() + approach * 1000;
        room.round = new Round(
          data,
          room.members.map((m) => m.seat),
        );
        announce(room);
        return;
      }
      if (!room.round || Date.now() < room.start) return;
      if (msg.type === "move" && msg.motion)
        room.round.update(member.seat.id, msg.motion);
      if (
        msg.type === "act" &&
        msg.action &&
        typeof msg.action.kind === "string"
      )
        room.round.act(member.seat.id, msg.action);
    });
    s.on("close", () => {
      if (!member || !room || member.socket !== s) return;
      member.socket = undefined;
      member.expires = Date.now() + 60000;
      member.seat.online = false;
      const p = room.round?.people.find((p) => p.id === member!.seat.id);
      if (p) p.online = false;
      const next = room.members.find((n) => n.socket);
      if (next && room.host === member.seat.id) room.host = next.seat.id;
      announce(room);
    });
    s.on("error", () => s.terminate());
  });
  const timer = setInterval(() => {
    const now = Date.now();
    for (const r of rooms.values()) {
      for (const m of r.members)
        if (!m.socket && now >= m.expires) remove(r, m);
      if (!r.round || now < r.start || !r.members.some((m) => m.socket))
        continue;
      for (let i = 0; i < 3; i++) r.round.tick();
      const state = r.round.snapshot();
      const frame = JSON.stringify({
        type: "frame",
        state: { ...state, members: packHouse(state.members) },
      });
      for (const { socket } of r.members)
        if (socket?.readyState === 1 && socket.bufferedAmount < 64000)
          socket.send(frame);
      for (const m of r.members) {
        if (
          !m.socket ||
          m.socket.readyState !== 1 ||
          m.socket.bufferedAmount > 32000
        )
          continue;
        m.received = Math.max(m.received, r.first);
        const photo = r.photos[m.received - r.first];
        if (photo) {
          m.socket.send(photo);
          m.received++;
        }
      }
      if (r.round.ended) {
        r.photos = [];
        r.bytes = r.first = 0;
        r.round = undefined;
        r.start = 0;
        announce(r);
      }
    }
  }, 50);
  server.on("close", () => {
    clearInterval(timer);
    clearInterval(heartbeat);
    ws.close();
  });
  return server;
}
