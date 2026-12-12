import type { Snapshot, Survivor } from "./round.ts";
import { safe } from "./departure.ts";
import { closeAlbum, reading } from "./album.ts";
import { complete, remaining, allMounted } from "./assignment.ts";

const guide = document.createElement("aside"),
  finder = document.createElement("aside"),
  fin = document.createElement("aside"),
  speech = document.createElement("aside");
guide.id = "objective";
finder.id = "finder";
fin.id = "ending";
speech.id = "speech";
const phone = document.createElement("dialog");
phone.id = "telephone";
phone.innerHTML =
  '<output>—</output><div></div><footer><button aria-label="Hang up">✕</button><button aria-label="Dial">☎</button></footer>';
document.body.append(guide, finder, fin, speech, phone);
const display = phone.querySelector("output")!;
let digits = "",
  submit: (n: string) => void,
  tone: (v: number) => void;
export const calling = () => phone.open;
function hangup() {
  phone.close();
  document
    .querySelector("canvas")
    ?.requestPointerLock()
    ?.catch(() => {});
}
function press(k: string) {
  if (k === "Escape") return hangup();
  if (k === "Enter") {
    if (digits) submit(digits);
    hangup();
    return;
  }
  if (k === "Backspace") digits = digits.slice(0, -1);
  else if (/^\d$/.test(k) && digits.length < 32) {
    digits += k;
    tone(+k);
  }
  display.textContent = digits.slice(-14) || "—";
}
for (const k of "123456789←0✓") {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => press(k === "←" ? "Backspace" : k === "✓" ? "Enter" : k);
  phone.querySelector("div")!.append(b);
}
const [end, call] = phone.querySelectorAll<HTMLButtonElement>("footer button");
end.onclick = hangup;
call.onclick = () => press("Enter");
phone.oncancel = (e) => {
  e.preventDefault();
  hangup();
};
phone.onkeydown = (e) => {
  e.stopPropagation();
  e.preventDefault();
  press(e.key);
};
export function telephone(
  send: (n: string) => void,
  beep: (v: number) => void,
) {
  digits = "";
  display.textContent = "—";
  submit = send;
  tone = beep;
  document.exitPointerLock();
  phone.showModal();
}
export function hideNotes() {
  guide.hidden = finder.hidden = fin.hidden = speech.hidden = true;
  if (reading()) closeAlbum();
  phone.close();
}
hideNotes();
function objectives(p: Survivor, s: Snapshot, t: number) {
  const n = s.night;
  const rows: string[] = [];
  const line = (label: string, done = false, small = false) =>
    rows.push(
      '<div class="' +
        (done ? "done " : "") +
        (small ? "sub" : "") +
        '">' +
        label +
        "</div>",
    );
  if (safe(p)) {
    line("Aboard · " + (p.status === "airlift" ? "helicopter" : p.status));
    return rows.join("");
  }
  if (p.status === "grab")
    line(s.people.length === 1 ? "Click to struggle" : "Call for help");
  else if (p.status === "caged") line("E · Rattle the bars");
  else if (p.status !== "free")
    line(
      p.status === "taken" ? "In the Keeper’s grip" : "Waiting for the crew",
    );
  else if (n.rescue && !n.departed) {
    if (t < n.rescue)
      line("Survive until police arrive  ·  " + remaining(n.rescue - t));
    else
      line(
        "Board the helicopter at the helipad  ·  " +
          remaining(n.rescue + 180 - t),
      );
  } else {
    if (!n.sail && !complete(n)) {
      line("Find the aula and capture the ritual", n.ritual);
      line("Find the radio tower and place a bug", n.bug);
      line(
        "Place cameras in the mansion  ·  " +
          n.mounted.toString(2).replaceAll("0", "").length +
          "/10",
        n.mounted === allMounted,
      );
      if (p.alarm)
        line("Change disguise  ·  " + remaining(p.alarm - t), false, true);
      else if (
        s.members.some(
          (m) =>
            m.subject === p.id &&
            m.intent === "run" &&
            p.recognized.includes(m.id),
        )
      )
        line("Stop the witness", false, true);
    } else if (n.engine === "idle") line("Return to the boat and escape");
    else if (n.launched) line("Find the phone in the radio tower");
    else if (n.engine === "starting") {
      line(
        t < n.primed
          ? "Wait for the engine  ·  " + remaining(n.primed - t)
          : "Board the boat" +
              (n.castOff ? "  ·  " + remaining(n.castOff - t) : ""),
      );
    } else {
      line("Fix the boat");
      line(
        "Find a spare pump",
        n.engine !== "broken" || s.people.some((a) => a.slots.includes("pump")),
        true,
      );
      line(
        n.engine === "bench"
          ? "Match the three arrows"
          : "Test the pump in the boatworks",
        n.engine === "tested" || n.engine === "ready",
        true,
      );
      line(
        n.engine === "ready"
          ? "Collect the pump"
          : "Refit the pump at the wheel",
        false,
        true,
      );
    }
    if (n.blackout && n.sail > t) {
      line("Get aboard the yacht  ·  " + remaining(n.sail - t));
      line("Distract the Watchers", n.clear[0] && n.clear[1], true);
    }
    if (n.clue && (!n.sail || t < n.sail) && !n.blast)
      line(
        n.planted
          ? "Lighthouse  ·  " +
              (n.sail ? remaining(n.sail - 180 - t) : "Waiting for evacuation")
          : "Destroy the lighthouse",
        false,
        true,
      );
  }
  return rows.join("");
}
let last = "";
export function notes(
  p: Survivor,
  s: Snapshot,
  t: number,
  aim: boolean,
  zoom: number,
  shot: number,
) {
  const n = s.night;
  if (p.status !== "free" && calling()) phone.close();
  const pause = reading() || calling();
  guide.hidden = aim || !!n.ending || pause;
  const html = objectives(p, s, t);
  if (last !== html) {
    guide.innerHTML = html;
    last = html;
  }
  finder.hidden = !aim || pause;
  if (aim) {
    finder.textContent = zoom.toFixed(1) + "×";
    finder.classList.toggle("locked", shot === 2);
  }
  speech.hidden = p.callEnd <= t || pause;
  if (!speech.hidden) {
    const opening = p.callEnd - t > 4;
    speech.textContent =
      p.reply === "busy"
        ? "…"
        : opening
          ? "Hello, what’s your emergency?"
          : p.reply === "mistake"
            ? "I called by accident. Sorry."
            : (p.reply === "alone" ? "I need help. My" : "We need help. Our") +
              " location is — please…";
  }
  fin.hidden = !n.ending;
  if (n.ending) {
    const count = s.people.filter(safe).length;
    fin.textContent =
      (complete(n) ? "The story made it out" : "The island kept its secret") +
      "\n" +
      count +
      " escaped  ·  " +
      (s.people.length - count) +
      " left behind";
  }
}
