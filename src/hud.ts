import { items } from "./items.ts";
import type { Choice } from "./interaction.ts";
import type { Survivor } from "./round.ts";
import { rng, clamp } from "./world.ts";
const hud = document.getElementById("hud")!;
hud.innerHTML =
  '<div id="keysLeft" class="controls">WASD  Walk    ·    Shift  Run<br>Ctrl  Crouch    ·    Space  Jump<br>E  Interact    ·    Hold E  Inspect<br>F  Light    ·    R  Battery</div><div id="keysRight" class="controls">1–3  Select    ·    Q  Drop    ·    I  Inspect<br>Click  Strike / Use    ·    G  Block<br>Camera  Click / Hold to zoom<br>P  Photos    ·    Esc  Release mouse</div><div id="blood"></div><div id="hint"></div><div id="detail"></div><div id="belt"></div><div id="endurance"><div></div></div>';
const get = (id: string) => document.getElementById(id)!;
const blood = get("blood"),
  hint = get("hint"),
  belt = get("belt"),
  stamina = get("endurance"),
  detail = get("detail");
const random = rng(362);
for (let i = 0; i < 128; i++) {
  const node = document.createElement("i");
  const t = random() * 6.28,
    r = 0.45 + 0.21 * random(),
    size = 0.21 + random() ** 4 * 5;
  node.style.cssText =
    "left:" +
    (50 + 100 * r * Math.cos(t)) +
    "%;top:" +
    (50 + 100 * r * Math.sin(t)) +
    "%;width:" +
    size +
    "vw;height:" +
    size * (1 + random()) +
    "vw;transform:rotate(" +
    t +
    "rad);opacity:" +
    (0.32 + 0.68 * random());
  blood.append(node);
}
let previous = "",
  text = "",
  until = 0;
export function report(message: string, seconds = 2) {
  detail.textContent = message;
  until = performance.now() + seconds * 1000;
}
export function clearHud() {
  hud.hidden = true;
  until = 0;
}
export function updateHud(
  p: Survivor,
  energy: number,
  choice: Choice | undefined,
  progress: number,
  solo: boolean,
) {
  hud.hidden = false;
  const stamp = p.slots.join(",") + p.selected;
  if (previous !== stamp) {
    previous = stamp;
    belt.innerHTML = p.slots
      .map(
        (k, i) =>
          '<div class="' +
          (p.selected === i ? "active" : "") +
          '"><span>' +
          (i + 1) +
          "</span>" +
          (k
            ? '<svg viewBox="0 0 32 32"><title>' +
              items[k][0] +
              '</title><path d="' +
              items[k][2] +
              '"/></svg>'
            : "") +
          "</div>",
      )
      .join("");
  }
  belt.hidden = p.status !== "free" || !!p.hidden;
  stamina.hidden = energy >= 0.999 || belt.hidden;
  (stamina.firstElementChild as HTMLElement).style.transform =
    "scaleX(" + energy + ")";
  const injury = p.status === "dead" ? 0 : clamp(1 - p.health / 100);
  blood.style.opacity = String(injury);
  blood.classList.toggle("critical", injury > 0.56);
  const label =
    p.status === "grab"
      ? solo && p.health > 32
        ? "Click repeatedly to break free"
        : ""
      : p.status === "down"
        ? "Wounded"
        : p.status === "taken"
          ? ""
          : choice
            ? [
                choice.tap && "E   " + choice.tap,
                choice.hold && "Hold E   " + choice.hold,
              ]
                .filter(Boolean)
                .join("     ·     ")
            : "";
  if (text !== label) {
    text = label;
    hint.textContent = label;
  }
  hint.hidden = !text;
  hint.style.setProperty("--progress", String(progress));
  detail.hidden = performance.now() > until;
}
