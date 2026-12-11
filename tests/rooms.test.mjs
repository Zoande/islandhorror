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
    assert.equal(frame.people[0].character, 2);
  },
);
