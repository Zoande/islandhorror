import { unpackHouse } from "../src/household.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { serve } from "../server/rooms.ts";
import { readFileSync } from "node:fs";
test(
  "six seats, exclusive characters, host transfer and reconnect",
  { timeout: 10000 },
  async (t) => {
    const server = serve(JSON.parse(readFileSync("public/estate.json")));
    server.listen(0, "127.0.0.1");
    await once(server, "listening");
    const peers = [];
    t.after(() => {
      for (const p of peers) p.close();
      server.close();
    });
    async function connect() {
      const c = new WebSocket(
        "ws://127.0.0.1:" + server.address().port + "/api/events",
      );
      await once(c, "open");
      peers.push(c);
      c.next = (type = "room") =>
        new Promise((resolve) => {
          function message(e) {
            const data = JSON.parse(e.data);
            if (data.type === type) {
              c.removeEventListener("message", message);
              resolve(data);
            }
          }
          c.addEventListener("message", message);
        });
      c.post = (o) => c.send(JSON.stringify(o));
      return c;
    }
    const a = await connect();
    a.post({ type: "create", capacity: 6, character: 2 });
    const { code, token } = await a.next();
    assert.match(code, /^\d{4}$/);
    let r;
    for (let i = 1; i <= 5; i++) {
      const c = await connect();
      c.post({ type: "join", code, character: 2 });
      r = await c.next();
    }
    assert.equal(new Set(r.seats.map((s) => s.character)).size, 6);
    const extra = await connect();
    extra.post({ type: "join", code });
    assert.match((await extra.next("error")).message, /full/);
    const b = peers[1];
    const changed = b.next();
    a.close();
    assert.equal((await changed).host, 1);
    extra.post({ type: "resume", token, code });
    assert.equal((await extra.next()).id, 0);
    b.post({ type: "start" });
    assert.ok((await extra.next()).remaining > 2);
    const frame = (await extra.next("frame")).state;
    assert.equal(frame.people.length, 6);
    const members = unpackHouse(frame.members);
    assert.equal(members.length, 34);
    assert.equal(members[10].task, 0);
    assert(frame.people.every((p) => p.robe === -1));
    assert.equal(frame.people[0].character, 2);
    // Contend for a single physical cell over two independent sockets.
    for (const c of [extra, b]) {
      c.post({ type: "move", motion: { ...frame.people[0], x: 9, z: 159.5 } });
      c.post({ type: "act", action: { kind: "tap", id: "i0" } });
    }
    async function until(c, predicate) {
      for (let i = 0; i < 12; i++) {
        const frame = await c.next("frame");
        if (predicate(frame.state)) return frame;
      }
      assert.fail("room did not converge within 12 frames");
    }
    const [picked, observed] = await Promise.all(
      [b, extra].map((c) => until(c, (s) => s.moved.i0 === null)),
    );
    for (const { state } of [picked, observed]) {
      assert.equal(state.moved.i0, null);
      assert.equal(
        state.people.filter((p) => p.slots.includes("battery")).length,
        1,
      );
    }
    const winner = observed.state.people.find((p) =>
      p.slots.includes("battery"),
    ).id;
    const owner = winner === 0 ? extra : b;
    owner.post({ type: "act", action: { kind: "drop" } });
    const drop = (await until(peers[2], (s) => s.moved.id0)).state;
    assert.equal(drop.moved.id0.kind, "battery");
    assert.equal(drop.people[winner].slots[0], "");
    for (const c of [extra, b]) {
      c.post({
        type: "move",
        motion: { ...frame.people[0], x: -55.28, z: -2.57 },
      });
      c.post({
        type: "act",
        action: { kind: "hold", id: "hanger", verb: "Wear patched robe" },
      });
    }
    const views = await Promise.all(
      [extra, b, peers[3]].map((c) => until(c, (s) => !s.spare)),
    );
    for (const { state } of views) {
      assert.equal(state.people.filter((p) => p.robe === 34).length, 1);
      assert.equal(
        state.people.find((p) => p.robe === 34).id,
        views[0].state.people.find((p) => p.robe === 34).id,
      );
    }
    // A checkroom handoff and a quiet departure must converge for all six peers.
    const move = (socket, x, z) =>
      socket.post({ type: "move", motion: { ...frame.people[0], x, z } });
    const hold = (socket, id) =>
      socket.post({ type: "act", action: { kind: "hold", id: "@" + id } });
    move(peers[4], -13.4, 2.67);
    hold(peers[4], "lens0");
    peers[3].post({
      type: "move",
      motion: { ...frame.people[3], x: 113, z: -100.9, level: 1, pitch: -1.6 },
    });
    hold(peers[3], "bug");
    const progress = await until(
      b,
      (s) => s.night.bug && s.night.mounted === 1,
    );
    assert.equal(progress.state.people[3].pitch, -1.05);
    move(peers[2], 84.56, -8.26);
    hold(peers[2], "silk");
    await until(peers[4], (s) => s.people[2].robe === 36);
    move(peers[2], 189.31, 20.98);
    hold(peers[2], "ramp");
    for (const { state } of await Promise.all(
      [extra, ...peers.slice(1, 6)].map((c) =>
        until(c, (s) => s.people[2].status === "yacht"),
      ),
    )) {
      assert(state.night.sail > state.time + 356 && !state.night.exposed);
      assert.equal(state.night.ending, 0);
      assert.equal(state.people.filter((p) => p.status === "free").length, 5);
    }
    peers[3].post({
      type: "move",
      motion: { ...frame.people[3], x: 113, z: -92, level: 1 },
    });
    peers[3].post({ type: "act", action: { kind: "dial", verb: "911" } });
    for (const { state: s } of await Promise.all(
      [extra, b, peers[2]].map((c) => until(c, (s) => !!s.night.rescue)),
    )) {
      assert.equal(s.people[3].reply, "crew");
      assert(s.night.rescue - s.time > 479);
    }
  },
);
