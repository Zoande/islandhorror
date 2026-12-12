import {
  Round,
  approach,
  survivor,
  type Survivor,
  type Motion,
  type Snapshot,
  type Seat,
  type Intent,
} from "./round.ts";
import type { Estate } from "./world.ts";
import { clamp, smooth } from "./world.ts";
import type { Camera } from "./render.ts";
import { unpackHouse } from "./household.ts";
import { PoseBuffer } from "./motion.ts";

const $ = (id: string) => document.getElementById(id)!;
const panel = $("actions"),
  lobby = $("lobby"),
  msg = $("message");
const clock = () => performance.now() / 1000;
const address = new URL(import.meta.env.VITE_API_URL || location.origin);
address.protocol = address.protocol === "https:" ? "wss:" : "ws:";
address.pathname = "/api/events";
type Room = {
  code: string;
  token: string;
  host: number;
  id: number;
  capacity: number;
  seats: Seat[];
  remaining: number | null;
};
export class Lobby {
  data: Estate;
  local?: Round;
  state?: Snapshot;
  buffers = new Map<number, PoseBuffer>();
  last = 0;
  sent = 0;
  character = Math.floor(Math.random() * 6);
  room?: Room;
  id = 0;
  people: Survivor[] = [];
  start = Infinity;
  socket?: WebSocket;
  ready = false;
  onStart = () => {};
  received = 0;
  onPrint = (image: Blob, id: number) => {};
  publish(image: Blob) {
    if (this.local) this.onPrint(image, Date.now());
    else if (this.socket?.readyState === 1) this.socket.send(image);
  }
  onLeave = () => {};
  onFrame = (state: Snapshot) => {};
  bufferHouse(f: Snapshot) {
    const arrived = clock();
    for (const m of f.members) {
      const id = m.id + 10;
      if (!this.buffers.has(id)) this.buffers.set(id, new PoseBuffer());
      this.buffers
        .get(id)!
        .push({ ...m, time: f.time, y: 0, epoch: 0 }, arrived);
    }
  }
  constructor(data: Estate) {
    this.data = data;
    this.home();
    panel.addEventListener("click", (e) =>
      this.click((e.target as HTMLElement).id),
    );
    setInterval(() => this.send({ type: "ping" }), 10000);
  }
  get multi() {
    return !!this.room;
  }
  get running() {
    return this.ready && this.elapsed >= 0;
  }
  get elapsed() {
    return clock() - this.start;
  }
  get time() {
    return (
      this.local?.time ??
      (this.state ? this.state.time + Math.min(0.25, clock() - this.last) : 0)
    );
  }
  home(message = "") {
    this.socket?.close();
    this.socket = undefined;
    this.room = undefined;
    this.local = undefined;
    this.ready = false;
    this.start = Infinity;
    this.id = 0;
    this.state = undefined;
    this.buffers.clear();
    this.people = [
      survivor({ id: 0, character: this.character, online: true }),
    ];
    lobby.inert = false;
    lobby.classList.remove("gone");
    panel.innerHTML =
      '<button class="solid" id="host">Host</button><div class="rule">Room code</div><div id="digits">' +
      Array.from(
        { length: 4 },
        (_, i) =>
          '<input aria-label="Digit ' +
          (i + 1) +
          '" type="text" inputmode="numeric" placeholder="–" autocomplete="off">',
      ).join("") +
      '</div><button id="join">Join</button>';
    msg.textContent = message;
    const boxes = Array.from(panel.querySelectorAll("input"));
    boxes.forEach((box, i) => {
      box.onfocus = () => box.select();
      box.oninput = () => {
        const v = box.value.replace(/\D/g, "");
        box.value = v.slice(-1);
        if (v && i < 3) boxes[i + 1].focus();
      };
      box.onpaste = (e) => {
        e.preventDefault();
        const digits =
          e.clipboardData?.getData("text").replace(/\D/g, "").slice(0, 4) || "";
        boxes.forEach((b, j) => (b.value = digits[j] ?? ""));
        boxes[Math.min(3, digits.length)].focus();
      };
      box.onkeydown = (e) => {
        if (e.key === "Backspace" && !box.value && i) boxes[i - 1].focus();
        if (e.key === "Enter") this.click("join");
      };
    });
  }
  capacity = 1;
  click(id: string) {
    if (id === "host") {
      panel.innerHTML =
        '<small>Players</small><div class="count"><button id="less">−</button><span id="number">' +
        this.capacity +
        '</span><button id="more">+</button></div><button id="create" class="solid">Create</button><button id="back" class="back">Back</button>';
      msg.textContent = "";
    } else if (id === "less" || id === "more") {
      this.capacity = clamp(this.capacity + (id === "more" ? 1 : -1), 1, 6);
      $("number").textContent = String(this.capacity);
    } else if (id === "back" || id === "leave") {
      this.send({ type: "leave" });
      this.home();
    } else if (id === "create") {
      if (this.capacity === 1) this.wait();
      else
        this.connect({
          type: "create",
          capacity: this.capacity,
          character: this.character,
        });
    } else if (id === "join") {
      const code = Array.from(panel.querySelectorAll("input"))
        .map((v) => v.value)
        .join("");
      if (code.length !== 4) {
        msg.textContent = "Enter four digits";
        return;
      }
      this.connect({ type: "join", code, character: this.character });
    } else if (id === "start") {
      if (this.room) this.send({ type: "start" });
      else {
        this.local = new Round(this.data, this.people, true);
        this.enter(approach);
      }
    }
  }
  wait() {
    const r = this.room;
    panel.innerHTML =
      (r
        ? '<small>Room code</small><div class="code">' +
          r.code +
          "</div><small>" +
          r.seats.filter((s) => s.online).length +
          " / " +
          r.capacity +
          " aboard</small>"
        : "<small>Solo passage</small>") +
      (!r || r.id === r.host
        ? '<button id="start" class="solid">Start</button>'
        : "<small>Waiting for host</small>") +
      '<button class="back" id="leave">Leave</button>';
  }
  enter(remaining: number) {
    this.start = clock() + remaining;
    lobby.inert = true;
    lobby.classList.add("gone");
    (document.activeElement as HTMLElement)?.blur();
    this.ready = true;
    this.received = 0;
    this.onStart();
  }
  send(o: unknown) {
    if (this.socket?.readyState === 1) this.socket.send(JSON.stringify(o));
  }
  connect(request: object) {
    this.socket?.close();
    msg.textContent = "Connecting…";
    const s = (this.socket = new WebSocket(address));
    s.binaryType = "arraybuffer";
    s.onopen = () => this.send(request);
    s.onmessage = (e) => {
      if (this.socket !== s) return;
      if (e.data instanceof ArrayBuffer) {
        const id = new DataView(e.data).getUint32(0, true);
        this.received = id + 1;
        this.onPrint(new Blob([e.data.slice(4)], { type: "image/webp" }), id);
        return;
      }
      const m = JSON.parse(e.data);
      if (m.type === "error") {
        this.onLeave();
        this.home(m.message);
      }
      if (m.type === "room") {
        const r = (this.room = m as Room);
        this.id = r.id;
        this.people = r.seats.map(survivor);
        msg.textContent = "";
        if (r.remaining === null) {
          if (this.ready) {
            this.onLeave();
            this.ready = false;
            this.start = Infinity;
            this.state = undefined;
            this.buffers.clear();
            lobby.inert = false;
            lobby.classList.remove("gone");
          }
          this.wait();
        } else if (!this.ready) this.enter(r.remaining);
      }
      if (m.type === "frame") {
        const f: Snapshot = {
          ...m.state,
          members: unpackHouse(m.state.members),
        };
        this.state = f;
        this.last = clock();
        for (const p of [...f.people, f.keeper]) {
          const id = "id" in p ? p.id : -1;
          if (!this.buffers.has(id)) this.buffers.set(id, new PoseBuffer());
          this.buffers
            .get(id)!
            .push({ ...p, time: f.time, y: "y" in p ? p.y : 0 }, this.last);
        }
        this.bufferHouse(f);
        this.onFrame(f);
      }
    };
    s.onclose = () => {
      if (this.socket !== s) return;
      if (this.room) {
        msg.textContent = "Reconnecting…";
        setTimeout(() => {
          if (this.socket === s && this.room)
            this.connect({
              type: "resume",
              received: this.received,
              token: this.room.token,
              code: this.room.code,
            });
        }, 1200);
      } else this.home("Server unavailable");
    };
  }
  action(a: Intent) {
    if (this.local) this.local.act(this.id, a);
    else this.send({ type: "act", action: a });
  }
  advance(motion: Motion) {
    if (this.local) {
      this.local.update(this.id, motion);
      this.local.tick();
      this.state = this.local.snapshot();
      this.bufferHouse(this.state);
      this.onFrame(this.state);
      if (this.local.ended) {
        this.onLeave();
        this.home();
      }
    } else if (clock() - this.sent >= 0.048) {
      this.send({ type: "move", motion });
      this.sent = clock();
    }
  }
  camera(): Camera {
    const t = clock(),
      p = this.people.find((p) => p.id === this.id)!;
    const u = smooth(-approach, 0, this.elapsed);
    const wave = 1 - u;
    const x = p.x + (13.27 - p.x + 0.025 * Math.sin(t * 0.37)) * wave;
    const z = p.z + (172.95 - p.z + Math.sin(t * 0.29) * 0.025) * wave;
    const y =
      2.94 +
      wave * (4.85 + 0.022 * Math.sin(t * 0.57)) +
      (0.52 + (164.4 - p.z) * 0.28) * Math.sin(Math.PI * u);
    return {
      eye: [x, y, z],
      yaw: -0.058 - 0.563 * wave,
      pitch: -0.038 - 0.178 * wave - 0.365 * Math.sin(Math.PI * u),
      flash: 0,
      time: t,
      storm: 0,
      fear: 0,
      shock: 0,
      black: 0,
    };
  }
}
