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
import { report } from "./hud.ts";
type Print = { id: number; image: Blob; title: string; seconds: number };
const book = document.createElement("dialog");
book.id = "journal";
book.innerHTML = `<header><span>FIELD NOTES &nbsp; / &nbsp; XIII</span><button aria-label="Close journal">Close &nbsp; P</button></header>
<h1>The Sitting</h1><p>The last contact sheet from our missing reporter was marked <em>“Find out who sat in thirteen.”</em></p>
<div class="brief"></div><p class="legend"><strong class="cover"></strong><br>White dot · can see through your disguise &nbsp; / &nbsp; Gold ring · suspicion &nbsp; / &nbsp; ! · remembers you<br>Left click · strike or swing a tool &nbsp; / &nbsp; G · guard just before a blow to parry<br>Break sight before changing. An eyewitness remembers the old outfit. Watchers learn it once a report gets through.</p><div class="album"></div>`;
const guide = document.createElement("aside");
guide.id = "objective";
const finder = document.createElement("aside");
finder.id = "finder";
const fin = document.createElement("aside");
fin.id = "ending";
document.body.append(guide, finder, book, fin);
const cover = book.querySelector(".cover")!,
  brief = book.querySelector(".brief")!,
  album = book.querySelector(".album")!;
const archive = new Map<number, Print>();
let urls: string[] = [],
  active = -1;
const db = new Promise<IDBDatabase | undefined>((resolve) => {
  try {
    const open = indexedDB.open("saltwake.contact-sheets", 1);
    open.onupgradeneeded = () =>
      open.result.createObjectStore("prints", { keyPath: "id" });
    open.onerror = () => resolve(undefined);
    open.onsuccess = () => resolve(open.result);
  } catch {
    resolve(undefined);
  }
});
void db.then((d) => {
  if (!d) return;
  const read = d.transaction("prints").objectStore("prints").getAll();
  read.onsuccess = () => {
    for (const p of read.result) archive.set(p.id, p);
    if (book.open) show();
  };
});
const clock = (t: number) =>
  Math.floor(t / 60) + "." + String(Math.floor(t % 60)).padStart(2, "0");
function clear() {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
  album.replaceChildren();
}
function show(i = -1) {
  clear();
  const list = [...archive.values()].sort((a, b) => b.id - a.id);
  active = i;
  function img(p: Print) {
    const el = new Image();
    el.src = URL.createObjectURL(p.image);
    urls.push(el.src);
    el.alt = p.title;
    el.loading = "lazy";
    return el;
  }
  if (!list.length) {
    album.textContent =
      "No exposures yet. Hold right mouse to frame a photograph. Left click to release the shutter.";
    return;
  }
  const p = list[i];
  book.classList.toggle("single", !!p);
  if (p) {
    const photo = img(p);
    album.innerHTML =
      '<div class="folio"><button>← All prints</button><button>Previous</button><button>Next</button><a>Download</a></div>';
    const [back, prev, next] = Array.from(album.querySelectorAll("button"));
    back.onclick = () => show();
    prev.onclick = () => show((i + list.length - 1) % list.length);
    next.onclick = () => show((i + 1) % list.length);
    const link = album.querySelector("a")!;
    link.href = photo.src;
    link.download = "Saltwake-" + p.id + ".webp";
    album.append(
      photo,
      document.createTextNode(p.title + "   ·   " + clock(p.seconds)),
    );
  } else
    list.forEach((p, j) => {
      const b = document.createElement("button");
      b.append(
        img(p),
        document.createTextNode(
          String(list.length - j).padStart(2, "0") +
            "   /   " +
            p.title +
            "  ·  " +
            clock(p.seconds),
        ),
      );
      b.onclick = () => show(j);
      album.append(b);
    });
}
function close() {
  book.close();
  clear();
}
book.querySelector("button")!.onclick = () => toggleJournal();
book.oncancel = (e) => {
  e.preventDefault();
  toggleJournal();
};
book.onkeydown = (e) => {
  if (active < 0) return;
  if (e.key === "ArrowLeft") show((active + archive.size - 1) % archive.size);
  if (e.key === "ArrowRight") show((active + 1) % archive.size);
};
export const reading = () => book.open;
export function toggleJournal(n?: Night) {
  if (book.open) {
    close();
    document
      .querySelector("canvas")
      ?.requestPointerLock()
      ?.catch(() => {});
    return;
  }
  document.exitPointerLock();
  brief.innerHTML = evidence
    .map(
      (label, i) =>
        '<div class="' +
        ((n?.photos ?? 0) & (1 << i) ? "proof" : "") +
        '"><strong>' +
        ((n?.photos ?? 0) & (1 << i) ? "✓ " : "") +
        label +
        "</strong>" +
        ((n?.photos ?? 0) & (1 << i)
          ? [
              "A patient number tied to a mask. The same hand wrote the number on our envelope.",
              "The host signed the discharge. Now I have his face beside the missing patient’s number.",
              "They all turned away when the screen came on. I know that face. We shared a desk for six years.",
            ]
          : [
              "East ward. Frame the doctor with the XIII mask during intake.",
              "Manor, two flights up. Catch the host unmasked at the north mirror.",
              "Assembly hall, east. Include the host, chair and projection.",
            ])[i] +
        "</div>",
    )
    .join("");
  show();
  book.showModal();
}
export function keep(image: Blob | null, shot: number, seconds: number) {
  if (!image) {
    report("Film advance failed. Try another frame.");
    return;
  }
  const p = {
    id: Date.now(),
    image,
    title: evidence[shot] ?? "Island study",
    seconds,
  };
  archive.set(p.id, p);
  if (book.open) show();
  const fallback = () =>
    report(
      "Browser storage unavailable. Download this print before leaving.",
      5,
    );
  void db
    .then((d) => {
      if (!d) return fallback();
      const tx = d.transaction("prints", "readwrite");
      tx.onabort = fallback;
      tx.objectStore("prints").put(p);
    })
    .catch(fallback);
}
export function hideNotes() {
  guide.hidden = finder.hidden = fin.hidden = true;
  if (book.open) close();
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
  if (book.open) {
    const outfit = p.robe < 0 ? "Journalist" : roles[p.robe];
    const warning = n.sail
      ? "The Keeper sees through every disguise."
      : p.alarm
        ? "Reported · Change in " + Math.max(0, Math.ceil(p.alarm - t)) + " s"
        : p.compromised
          ? "Recognized by witnesses"
          : p.robe < 0
            ? "No disguise"
            : fits(p)
              ? "Fits in here"
              : area(p) === "Dining room"
                ? "Look for the late guest’s silk upstairs."
                : "Out of place here";
    const entry = area(p) + "   /   " + outfit + "   ·   " + warning;
    if (cover.textContent !== entry) cover.textContent = entry;
  }
  guide.hidden = aim || !!n.ending || book.open;
  finder.hidden = !aim || book.open;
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
