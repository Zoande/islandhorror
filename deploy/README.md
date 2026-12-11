# Raspberry Pi and Cloudflare Tunnel

Use 64-bit Raspberry Pi OS, Node.js 24 and a named Cloudflare Tunnel. The Pi runs one Node process. Each player's browser handles graphics and audio. No database or public inbound ports are needed. Rooms and reconnect seats live in memory, so a restart ends all runs.

## Serve the entire game through one tunnel

1. Check out the repository under `/opt/islandhorror`, owned by your service user. The included systemd example assumes the account `pi` and a system-wide Node binary at `/usr/bin/node`. Check with `command -v node`. Use a service-accessible installation outside home directories.
2. Build from the repository root. No Blender install is needed. Leave `VITE_API_URL` unset for this setup.

```sh
npm ci
npm run build
npm run build:server
```

3. Edit a copy of [saltwake.service](saltwake.service). Set the account, directory, Node path and exact public HTTPS origin with no trailing slash. Install the edited file.

```sh
sudo install -m 644 deploy/saltwake.service /etc/systemd/system/saltwake.service
sudo systemctl daemon-reload
sudo systemctl enable --now saltwake
curl http://127.0.0.1:3016/api/health
```

4. Route the hostname to `http://127.0.0.1:3016` in the Cloudflare dashboard. For a locally managed tunnel use [cloudflared.yml](cloudflared.yml) as the ingress example. Keep the existing tunnel credentials private. Enable WebSockets and bypass cache for `/api/*`, HTML and the unversioned `.bin` and `.json` files. Keep the binary files as raw bytes. The browser handles mesh decompression.
5. Load the public HTTPS address on two WebGPU-capable computers. Create a two-seat room, join it from the second computer and start. The public `/api/health` endpoint should report one room. Expect a WebSocket upgrade on `/api/events`. If it fails, check `journalctl -u saltwake`, the tunnel hostname and the exact browser origin.

For updates, rebuild the client and the server data from the same commit, then restart the service. Arrange updates between sessions. A single process must handle all sockets for a room.

## Separate static frontend

For Cloudflare Pages or another static frontend, build the client with `VITE_API_URL=https://rooms.example.com npm run build` and publish `dist/`. Route the API hostname through the tunnel to port 3016, set `SERVE_CLIENT=0` and set `CLIENT_ORIGIN` to the **frontend** origin. A comma-separated allowlist works for multiple frontends. The game derives the secure WebSocket URL from the API origin. The server still needs `npm run build:server`.

The four digits are for easy joining among friends. There are no accounts or competitive movement checks. For a private group, restrict access through your Cloudflare settings.
