import type { Survivor } from "./round.ts";
import type { Member } from "./household.ts";
import type { Point } from "./world.ts";

export const spare = 34,
  fitted = 35,
  silk = 36;
export const watcher = (i: number) =>
  (i >= 12 && i <= 14) || i === 32 || i === 33;
export const security = (i: number) => i >= 15 && i <= 17;
export const guest = (i: number) =>
  (i >= 9 && i <= 11) || (i >= 23 && i <= 31) || i === fitted || i === silk;
const clinic = (i: number) => [5, 18, 19].includes(i);
const service = (i: number) => [0, 1, 2, 3, 4, 6, 7, spare].includes(i);
export const senior = (i: number) =>
  watcher(i) || security(i) || [8, 9, 18, 22].includes(i);
export const fighter = (i: number) => security(i) || [0, 2, 6, 21].includes(i);
export const tool = (k: string) => ["bar", "cutters", "driver"].includes(k);
// A face and a costume form one identification. Two players wearing
// identical checkroom silks never inherit each other's witnesses.
export const identity = (p: Survivor) =>
  p.robe < 0 ? -1 - p.id : p.robe + 64 * p.id;
export function area(p: Point) {
  const { x, z, level } = p;
  if (level === -1) return "Lower works";
  if (x > 49 && x < 71 && z >= -17 && z < 3) return "Clinic";
  if (x >= 82 && x <= 106 && z >= -35 && z < -8)
    return level === 1 ? "Projection gallery" : "Assembly hall";
  if (Math.abs(x) < 29 && z >= -28 && z < 8) {
    if ((level ?? 0) >= 2) return "Private floor";
    if (level === 0 && x > 6 && x < 19 && z > 1) return "Dining room";
    if (level === 0 && x < -19 && z < -3) return "Kitchen";
    return "Manor";
  }
  if (x > 164 && Math.abs(z - 20) < 11) return "Passenger pier";
  if (x > 40 && x < 87 && z > 17 && z < 47) return "Motor court";
  return "Grounds";
}
export function fits(p: Survivor) {
  const i = p.robe;
  if (i < 0) return false;
  switch (area(p)) {
    case "Lower works":
      return i === 6 || i === 8;
    case "Dining room":
      return [9, 10, 11, 35].includes(i) || (!p.dining && [1, 2].includes(i));
    case "Kitchen":
      return service(i);
    case "Clinic":
      return clinic(i) || i === 7;
    case "Private floor":
      return guest(i) || [4, 5, 7, 8].includes(i);
    case "Manor":
      return guest(i) || service(i) || i === 8 || i === 21;
    case "Projection gallery":
      return i === 20 || i === 21 || i === 7;
    case "Assembly hall":
      return guest(i) || [2, 7, 20, 21, 22].includes(i);
    case "Passenger pier":
      return guest(i) || security(i) || [0, 22].includes(i);
    case "Motor court":
      return security(i) || service(i);
    default:
      return true;
  }
}
// Single rule shared by head markers and perception. An employee
// who knows their own shift can challenge a plausible uniform.
export function enforcer(m: Member, p: Survivor) {
  const i = m.id,
    k = p.robe;
  if (k < 0) return false;
  if (watcher(i) || p.recognized.includes(i) || !fits(p)) return true;
  if (m.mode === "search" && senior(i)) return true;
  if (guest(k)) return [9, 21, 22].includes(i) || (k === fitted && i === 4);
  if (security(k)) return security(i) || i === 22;
  if (clinic(k)) return clinic(i) || i === 8;
  if (service(k))
    return (
      i === 2 ||
      i === 4 ||
      (i === 3 && k === spare) ||
      (i === 6 && [0, 6].includes(k))
    );
  return i === 8 || i === 9 || i === k;
}
export function suspicion(m: Member, p: Survivor, d: number, known: boolean) {
  const officer = watcher(m.id) || security(m.id);
  const role = area(p),
    exposed = p.robe < 0,
    proper = fits(p);
  const toolOut =
    tool(p.slots[p.selected]) &&
    !p.aim &&
    !(
      proper &&
      [0, 6].includes(p.robe) &&
      ["Motor court", "Grounds", "Lower works"].includes(role)
    );
  if (known) return 2.4;
  let rate = exposed
    ? officer
      ? 0.85
      : 0.52
    : !proper
      ? p.dining
        ? 0.93
        : officer
          ? 0.5
          : 0.31
      : enforcer(m, p) && d < (officer ? 7.5 : 5.7)
        ? watcher(m.id)
          ? 0.32
          : 0.24
        : 0;
  if (p.dining && proper && !watcher(m.id)) rate = 0;
  if (toolOut) rate += officer ? 0.61 : 0.35;
  if (p.aim) rate += officer ? 0.6 : 0.32;
  if (p.light) rate += 0.32;
  if (p.speed > 4.1 || p.lift > 0.12) rate += 0.35;
  if (p.guarding || p.drag >= 0) rate += 0.5;
  if (d > 7) rate *= 0.55;
  if (d < 2.1) rate *= 1.28;
  return rate;
}
