// Shared by the page and the mix. Only a placed speech play owns a moving mouth.
import type { SoundEvent, Vec3 } from "../core/world";
import type { ManName } from "../game/events";

export const finiteMouth = (p: unknown): p is Vec3 =>
  Array.isArray(p) && p.length === 3 &&
  Object.hasOwn(p, 0) && Object.hasOwn(p, 1) && Object.hasOwn(p, 2) &&
  Number.isFinite(p[0]) && Number.isFinite(p[1]) && Number.isFinite(p[2]);

type LinePlace = Pick<SoundEvent, "action" | "kind" | "loop" | "silent" | "key" | "source" | "at">;

export const speakerOfLine = (row: Readonly<LinePlace>): ManName | null => {
  if (row.kind !== "line" || row.action !== "play" || row.loop !== false || row.silent || !finiteMouth(row.at)) return null;
  switch (row.key) {
    case "line:Sal": return row.source === "Sal.mouth" ? "Sal" : null;
    case "line:Vince": return row.source === "Vince.mouth" ? "Vince" : null;
    case "line:Donnie": return row.source === "Donnie.mouth" ? "Donnie" : null;
    default: return null;
  }
};
