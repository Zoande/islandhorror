import type { Member } from "./household.ts";
import type { Survivor } from "./round.ts";
import type { Camera } from "./render.ts";
import { type World, distance } from "./world.ts";
import { enforcer, watcher } from "./etiquette.ts";

// The overlay is deliberately outside the scene canvas so photographs
// cannot contain indicators. Reuse DOM nodes between the 20 Hz snapshots.
const layer = document.createElement("div");
layer.id = "attention";
layer.ariaHidden = "true";
document.body.append(layer);
const marks = new Map<number, HTMLSpanElement>();
let frame = 0;
export function clearAttention() {
  frame++;
  layer.hidden = true;
}
export function markActor(
  p: Survivor,
  m: Member,
  w: World,
  view: Camera,
  t: number,
  drop = 0,
) {
  if (m.mode === "sleep" || m.level !== p.level || distance(p, m) > 22) return;
  const doubt = p.scrutiny[m.id] ?? 0;
  const knows = p.recognized.includes(m.id);
  const relaying = m.intent === "run" || m.intent === "signal";
  const reaction =
    m.subject === p.id && (!relaying || knows) ? m.intent : undefined;
  const attack = reaction === "aim" || reaction === "wind";
  const urgent = attack || reaction === "signal" || reaction === "run";
  if (!urgent && !knows && !doubt && !enforcer(m, p)) return;
  const { eye, yaw, pitch } = view;
  const dx = m.x - eye[0],
    dz = m.z - eye[2];
  const dy = w.height(m) + (watcher(m.id) ? 2.23 : 2.02) - drop - eye[1];
  const front = dx * Math.sin(yaw) - dz * Math.cos(yaw);
  const depth = front * Math.cos(pitch) + dy * Math.sin(pitch);
  if (depth < 0.42) return;
  const focal = (innerHeight * 0.5) / Math.tan(0.56 / (view.zoom ?? 1));
  const x =
    innerWidth * 0.5 +
    ((dx * Math.cos(yaw) + dz * Math.sin(yaw)) * focal) / depth;
  let y =
    innerHeight * 0.5 -
    ((dy * Math.cos(pitch) - front * Math.sin(pitch)) * focal) / depth;
  if (urgent && front > 0.2) y = Math.max(34, y);
  if (
    x < 8 ||
    x > innerWidth - 8 ||
    y < 8 ||
    y > innerHeight - 8 ||
    !w.clear(p, m)
  )
    return;
  let el = marks.get(m.id);
  if (!el) {
    el = document.createElement("span");
    el.innerHTML = "<i></i><b></b>";
    layer.append(el);
    marks.set(m.id, el);
  }
  el.dataset.frame = String(frame);
  el.hidden = false;
  el.className = urgent ? "threat" : knows ? "known" : doubt ? "doubt" : "";
  el.style.transform =
    "translate3d(" + Math.round(x) + "px," + Math.round(y) + "px,0)";
  const fill = attack
    ? 1 -
      Math.max(0, (m.beat ?? t) - t) /
        (reaction === "aim" ? 1.27 : m.id === 0 ? 1.22 : 0.67)
    : urgent
      ? 1
      : doubt;
  el.style.setProperty("--fill", Math.max(0, fill) * 360 + "deg");
  const label = el.lastElementChild!;
  const text =
    reaction === "run"
      ? "WITNESS"
      : reaction === "signal"
        ? "REPORTING"
        : reaction === "aim"
          ? "MOVE"
          : reaction === "wind"
            ? "GUARD"
            : knows
              ? "!"
              : "";
  if (label.textContent !== text) label.textContent = text;
  layer.hidden = false;
}
export function finishAttention() {
  for (const el of marks.values())
    if (el.dataset.frame !== String(frame)) el.hidden = true;
}
