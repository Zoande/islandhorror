import { rng } from "./world.ts";
const book = document.createElement("dialog");
book.id = "journal";
book.setAttribute("aria-label", "Crew photographs");
book.innerHTML =
  '<div class="prints"></div><nav><button aria-label="Previous page"></button><button aria-label="Next page"></button></nav>';
document.body.append(book);
const grid = book.querySelector(".prints")!;
const [back, next] = book.querySelectorAll("button");
const pictures = new Map<number, Blob>();
let page = 0,
  large = -1,
  urls: string[] = [],
  scope = 0,
  solo = true;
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
export function startAlbum(single: boolean) {
  const version = ++scope;
  pictures.clear();
  page = 0;
  large = -1;
  solo = single;
  if (single)
    void db.then((d) => {
      if (!d) return;
      const read = d.transaction("prints").objectStore("prints").getAll();
      read.onsuccess = () => {
        if (version !== scope) return;
        for (const p of read.result) pictures.set(p.id, p.image);
        if (book.open) show();
      };
    });
}
export function keep(image: Blob, id: number) {
  pictures.set(id, image);
  if (solo)
    void db
      .then((d) =>
        d
          ?.transaction("prints", "readwrite")
          .objectStore("prints")
          .put({ id, image }),
      )
      .catch(() => {});
  if (book.open && large === -1) show();
}
function clear() {
  urls.forEach((u) => URL.revokeObjectURL(u));
  urls = [];
  grid.replaceChildren();
}
function show() {
  clear();
  const list = [...pictures.entries()].sort((a, b) => a[0] - b[0]);
  book.classList.toggle("enlarged", large >= 0);
  for (let i = 0; i < (large < 0 ? 6 : 1); i++) {
    const at = large < 0 ? page * 6 + i : large;
    const mount = document.createElement("button");
    const entry = list[at];
    mount.setAttribute("aria-label", "Photo " + (at + 1));
    mount.disabled = !entry;
    if (entry) {
      const img = new Image();
      urls.push((img.src = URL.createObjectURL(entry[1])));
      img.alt = "";
      mount.append(img);
      mount.onclick = () => {
        large = large === -1 ? at : -1;
        show();
      };
    }
    grid.append(mount);
  }
  const pos = large < 0 ? page * 6 : large;
  back.disabled = pos === 0;
  next.disabled = pos + (large < 0 ? 6 : 1) >= list.length;
}
function flip(direction: number) {
  if ((direction > 0 ? next : back).disabled) return;
  if (large < 0) page += direction;
  else {
    large += direction;
    page = Math.floor(large / 6);
  }
  show();
  grid.animate(
    [
      {
        transform: "perspective(900px) rotateY(" + direction * 12 + "deg)",
        opacity: 0.4,
      },
      { transform: "none", opacity: 1 },
    ],
    { duration: 225 },
  );
}
back.onclick = () => flip(-1);
next.onclick = () => flip(1);
book.onkeydown = (e) => {
  if (e.key === "ArrowLeft") flip(-1);
  if (e.key === "ArrowRight") flip(1);
};
book.oncancel = (e) => {
  e.preventDefault();
  toggleJournal();
};
book.onclick = (e) => {
  if (e.target === book) toggleJournal();
};
export const reading = () => book.open;
export function closeAlbum() {
  book.close();
  clear();
}
export function toggleJournal() {
  if (book.open) {
    closeAlbum();
    document
      .querySelector("canvas")
      ?.requestPointerLock()
      ?.catch(() => {});
    return;
  }
  document.exitPointerLock();
  if (!book.style.backgroundImage) paper();
  large = -1;
  page = Math.max(0, Math.ceil(pictures.size / 6) - 1);
  show();
  book.showModal();
}
// Seeded pulp fibres, foxing and stains. Bake once when the first sheet opens.
function paper() {
  const sheet = document.createElement("canvas");
  const w = (sheet.width = 1024),
    h = (sheet.height = 952);
  const ctx = sheet.getContext("2d")!,
    random = rng(3918);
  const pixels = ctx.createImageData(w, h);
  const fields = [2, 6, 16, 43, 122].map((scale) => {
    const n = Math.ceil(w / scale) + 1;
    const noise = Float32Array.from({ length: n * n }, () => random() - 0.5);
    return (x: number, y: number) => {
      const u = x / scale,
        v = y / scale,
        j = Math.floor(u),
        k = Math.floor(v),
        i = j + k * n;
      const lerp = (i: number) =>
        noise[i] + (noise[i + 1] - noise[i]) * (u - j);
      return lerp(i) + (lerp(i + n) - lerp(i)) * (v - k);
    };
  });
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const edge = Math.min(x, w - x, y, h - y);
      const d =
        (random() - 0.5) * 40 +
        fields.reduce((v, f) => v + f(x, y) * 26, 0) -
        52 * Math.exp(-edge / 26) -
        13 * Math.exp(-Math.abs(x - w / 2) / 6);
      const i = (y * w + x) * 4;
      pixels.data.set([203 + d, 172 + d, 128 + d, 255], i);
    }
  ctx.putImageData(pixels, 0, 0);
  for (let i = 0; i < 38000; i++) {
    ctx.strokeStyle = random() < 0.5 ? "#fff1c639" : "#633d1c30";
    const x = random() * w,
      y = random() * h;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + random() * 11 - 5, y + random() * 11 - 5);
    ctx.stroke();
  }
  for (let i = 0; i < 1700; i++) {
    ctx.fillStyle = "#49260448";
    ctx.beginPath();
    ctx.arc(random() * w, random() * h, 0.3 + random() ** 7 * 2, 0, 7);
    ctx.fill();
  }
  book.style.backgroundImage =
    "url(" + sheet.toDataURL("image/webp", 0.93) + ")";
}
