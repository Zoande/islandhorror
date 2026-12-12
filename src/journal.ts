import {
  evidence,
  nextScene,
  actors,
  flow,
  arrows,
  pattern,
  marks,
  ready,
  safe,
  type Night,
} from "./departure.ts";
import type { Snapshot, Survivor } from "./round.ts";
import { guest, watcher, roles } from "./household.ts";
import { area, fits, tool } from "./etiquette.ts";
import { distance } from "./world.ts";
import { reading, closeAlbum } from "./album.ts";
const guide = document.createElement("aside");
guide.id = "objective";
const finder = document.createElement("aside");
finder.id = "finder";
const fin = document.createElement("aside");
fin.id = "ending";
document.body.append(guide, finder, fin);
export function hideNotes() {
  guide.hidden = finder.hidden = fin.hidden = true;
  if (reading()) closeAlbum();
}
hideNotes();
function goal(p: Survivor, s: Snapshot, t: number, pin: string) {
  const n = s.night;
  if (p.status === "grab" && s.people.length === 1)
    return ["Struggle", "Click rapidly to escape at the cost of health."];
  if (p.status === "taken" || p.status === "grab")
    return ["The Keeper has you", "A companion can pull you free."];
  if (p.status === "caged")
    return [
      "Locked below",
      "E to rattle the bars. Your crew needs a ward key or pry bar.",
    ];
  if (p.status !== "free")
    return [
      safe(p) ? "Aboard the " + p.status : "The house is waiting",
      safe(p)
        ? "Watching those left ashore. P · Journal"
        : "Wait for your crew.",
    ];
  if (!n.sail) {
    const incident = s.members.find(
      (m) => m.subject === p.id && m.intent === "run",
    );
    const danger = s.members.find(
      (m) => m.subject === p.id && m.intent === "aim",
    );
    const deadline = p.alarm
      ? " · " + Math.ceil(Math.max(0, p.alarm - t)) + " s"
      : "";
    if (danger)
      return [
        "Guard taking aim" + deadline,
        "Move out of sight. A raised guard only blocks punches.",
      ];
    if (p.alarm)
      return [
        "Change your disguise" + deadline,
        "Break sight. Find guest silk in the hall or change at a sleeper.",
      ];
    if (incident && p.recognized.includes(incident.id))
      return [
        "A witness is running",
        "Stop the report or change out of sight. They remember this outfit.",
      ];
    if (
      p.compromised &&
      s.members.some(
        (m) =>
          m.subject === p.id &&
          m.intent === "signal" &&
          p.recognized.includes(m.id),
      )
    )
      return [
        "They’re raising the alarm",
        "Change out of sight. Watchers remember reported disguises.",
      ];
    if (s.people.some((q) => q.online && q.alarm))
      return [
        "A colleague has been identified",
        "Help them find another outfit before the evacuation.",
      ];
    if (p.dining)
      return [
        fits(p) ? "A place at the table" : "The wrong place setting",
        fits(p)
          ? "Keep your light off. E · Stand"
          : "Only the inner circle belongs here. E · Stand",
      ];
    const doubt = Math.max(0, ...Object.values(p.scrutiny));
    if (doubt > 0.27) {
      return [
        area(p) + " · Under scrutiny",
        p.compromised
          ? "They remember this disguise. Break sight and change."
          : p.robe < 0
            ? "Find a disguise or get behind cover."
            : !fits(p)
              ? "Your clothes are out of place here. Step away."
              : tool(p.slots[p.selected])
                ? "Put away the tool or break sight."
                : "Give them space. Walk slowly and lower the camera.",
      ];
    }
  }
  if (p.dining) return ["Supper has ended", "E · Stand"];
  if (p.seated)
    return ["The rehearsal", "1 – 8  ·  Play notes      E  ·  Stand"];
  const fallen = s.people.find(
    (q) =>
      q.online &&
      ["grab", "taken", "caged", "down"].includes(q.status) &&
      distance(q, p) < 9 &&
      q.level === p.level,
  );
  if (fallen)
    return [
      "Help your colleague",
      fallen.status === "down"
        ? "Drag them to a clinic bed or use a medical case."
        : fallen.status === "caged"
          ? "Use the red ward key or pry bar."
          : "Hold E to pull them free.",
    ];
  const threat = s.members.find(
    (m) =>
      ((m.id === 0 && p.z < 141.35 && p.x > 20 && p.x < 38) ||
        (m.id >= 15 && m.id <= 17)) &&
      m.mode !== "sleep" &&
      m.level === p.level &&
      distance(m, p) < (m.id === 0 ? 8 : 3) &&
      p.robe < 0,
  );
  if (threat && !n.sail)
    return [
      "Keep him back",
      "Left click · Strike     G · Guard     Hold E to take his clothes.",
    ];
  if (
    s.members.some(
      (m) => watcher(m.id) && m.level === p.level && distance(m, p) < 6,
    ) &&
    !n.sail
  )
    return [
      "Lantern close by",
      "Look straight at the Watcher to drive him off.",
    ];
  if (n.volunteer === p.id)
    return [
      "Keep the bell ringing",
      "Stay here while they board. You can still take the launch.",
    ];
  const help = s.people.some(
    (q) => q.id !== p.id && q.status === "free" && q.online,
  );
  if (
    n.sail > t &&
    (!n.exposed || help || pin === "yacht") &&
    pin !== "launch" &&
    (!p.slots.includes("pump") || pin === "yacht")
  ) {
    const rem = Math.ceil(n.sail - t);
    return [
      "Yacht leaves in " +
        Math.floor(rem / 60) +
        ":" +
        String(rem % 60).padStart(2, "0"),
      !guest(p.robe)
        ? "Borrow guest silk in the hall’s west checkroom. J · Launch"
        : n.exposed
          ? n.volunteer >= 0
            ? "The Watchers are drawn away. Board at the east ramp."
            : "Exposed. A friend must stay at the freight bell. J · Launch"
          : n.lure > t
            ? "Cross the pier. Board at the end before the bell stops."
            : "Follow the east lamps. Wind the brass bell at the pier entrance.",
    ];
  }
  if (pin === "yacht" && !n.sail)
    return [
      "Leave with the guests",
      guest(p.robe)
        ? "Cut power in the generator shed or call the yacht at the east pier."
        : "Take guest silk in the west dressing room or the hall checkroom.",
    ];
  if (n.engine === "bench") {
    const i = flow(n);
    return [
      "Test the cooling pump",
      i === 3
        ? "Hold E on any valve to test the flow."
        : (n.warned > t ? "Blocked at valve " + (i + 1) + ". " : "") +
          "Turn the valves to " +
          pattern.map((x) => arrows[x]).join("   ") +
          " · E to rotate",
    ];
  }
  if (n.engine === "ready")
    return ["Pump ready", "Free a slot and take the pump from the rig."];
  const dropped = Object.values(s.moved).find((d) => d?.kind === "pump");
  if (dropped && !p.slots.includes("pump"))
    return [
      "Recover the pump",
      distance(dropped, p) < 3 && p.level === dropped.level
        ? "E · Pick up the pump"
        : "Dropped " +
          Math.round(distance(dropped, p)) +
          " m away · " +
          (dropped.z > p.z ? "south" : "north") +
          (dropped.x > p.x ? "east" : "west") +
          " · " +
          (dropped.level === -1
            ? "basement"
            : dropped.level
              ? "upstairs"
              : "ground"),
    ];
  if (n.engine === "tested")
    return [
      "Pump ready",
      p.slots.includes("pump")
        ? "Return to the south jetty. Install the pump at the launch."
        : "Your colleague has the pump. Meet at the launch.",
    ];
  if (n.engine === "starting")
    return [
      n.primed > t
        ? "Keep clear of the Keeper"
        : n.launched
          ? "The launch has gone"
          : "Get aboard",
      n.primed > t
        ? "Engine priming · " + Math.ceil(n.primed - t) + " s"
        : n.launched
          ? "Reach the yacht before departure."
          : "Hold E at the launch." +
            (n.castOff ? " Sailing in " + Math.ceil(n.castOff - t) + " s" : ""),
    ];
  if (n.engine === "broken")
    return [
      "Repair the launch",
      p.slots.includes("pump")
        ? "Fit the pump on the left bench in the boatworks."
        : s.people.some((q) => q.slots.includes("pump"))
          ? "Your colleague has the pump. Meet in the boatworks."
          : "Find the spare pump at the garage’s far right bench.",
    ];
  if (n.sail || n.photos === 7)
    return [
      "Get off the island",
      "Return to your launch at the south jetty." +
        (!n.sail || t < n.sail ? "  J · Yacht" : ""),
    ];
  if (!p.entered && p.z >= 75 && Math.abs(p.x) < 96) {
    const slot = p.slots.indexOf("cutters");
    if (p.robe >= 0 && slot < 0 && p.z < 123)
      return [
        "Blend into the household",
        "Walk slowly. Avoid the lanterns. The east gate has one guard.",
      ];
    if (slot >= 0)
      return [
        "Bypass the gate",
        "Follow the dirt trail east to the taped wire. Select " +
          (slot + 1) +
          " and hold E.",
      ];
    if (s.people.some((q) => q.slots.includes("cutters")) || p.gap)
      return ["Find the opening", "Follow the crew to the south-east wire."];
    return [
      "Photograph the gathering",
      p.z > 141
        ? "Take the cutters in the boatworks on the right. P · Journal   J · Yacht"
        : "E · Take the cutters from the lit right bench in the boatworks.",
    ];
  }
  const { i, wait } = nextScene(n.photos, t);
  const near =
    distance(p, marks[i]) < 13 &&
    (p.level === marks[i].level || (i === 2 && p.level === 1));
  const when = wait
    ? " · " + Math.floor(wait / 60) + ":" + String(wait % 60).padStart(2, "0")
    : near
      ? ready(
          i,
          s.members.find((m) => m.id === actors[i]),
          t,
        )
        ? " · Now"
        : " · Wait for the subject"
      : "";
  return [
    evidence[i] + when,
    near
      ? [
          "Frame doctor and numbered mask. Hold right mouse, click to shoot.",
          "Shoot as the host removes his mask at the mirror.",
          "Frame the empty chair, host and lit screen together.",
        ][i]
      : [
          "Find the doctor in the clinic’s east ward. P · Journal   J · Yacht",
          "Reach the north mirror salon, two flights above reception.",
          "Go to the new assembly hall east of the clinic.",
        ][i],
  ];
}
export function notes(
  p: Survivor,
  s: Snapshot,
  t: number,
  aim: boolean,
  zoom: number,
  shot: number,
  pin: string,
) {
  const n = s.night;
  const title =
    n.photos === 7
      ? "XIII was our missing reporter"
      : n.photos
        ? "A fragment survives"
        : "The story stayed on the island";
  fin.hidden = !n.ending;
  if (n.ending) {
    const count = (k: string) => s.people.filter((q) => q.status === k).length;
    fin.textContent =
      title +
      "\n" +
      count("yacht") +
      " aboard the yacht   ·   " +
      count("launch") +
      " aboard the launch   ·   " +
      s.people.filter((q) => !safe(q)).length +
      " left behind";
  }
  guide.hidden = aim || !!n.ending || reading();
  finder.hidden = !aim || reading();
  const [titleLine, sub] = goal(p, s, t, pin);
  const label = titleLine + "\n" + sub;
  if (label !== guide.textContent) guide.textContent = label;
  if (aim) {
    const nearby = n.sail
      ? -1
      : marks.findIndex(
          (m, i) =>
            distance(p, m) < [10, 14, 17][i] &&
            (p.level === m.level || (i === 2 && p.level === 1)),
        );
    const note =
      nearby < 0
        ? ""
        : ready(
              nearby,
              s.members.find((m) => m.id === actors[nearby]),
              t,
            )
          ? [
              "Include doctor and XIII",
              "Include his face and mask",
              "Include host, chair and screen",
            ][nearby]
          : "Wait for the scene";
    finder.textContent =
      (shot >= 0 ? "◆ " + evidence[shot] : "◇ " + note) +
      "   /   " +
      zoom.toFixed(1) +
      "×     P · Journal";
    finder.classList.toggle("locked", shot >= 0);
  }
}
