// Shared metadata gate. Keep the production register private. Import no
// playback or talk system here: both depend on the loader.
import { gestureOwners } from "../faces/gesture-cue";
import type { ManName } from "../game/events";
import { LINE } from "../talk/data";
import type { Manifest } from "./manifest";

export interface Acceptance {
  id: string;
  man: ManName;
  role: "wordless" | "breath-only" | "toothpick";
  // The reviewed source cut's full digest, in its immutable shipped stem.
  // This binds metadata; the asset publisher must verify the bytes.
  cut: string;
}
const approved: readonly Acceptance[] = [];
const role = (id: string) => id === "F1.12" || id === "F1.13" ? "breath-only"
  : id === "F1.28" ? "toothpick" : "wordless";

function validCut(a: Acceptance) {
  const script = LINE.get(a.id);
  return gestureOwners.get(a.id) === a.man && script?.speaker === a.man && script.kind === "sound" &&
    script.spoken === "" && !script.sound_id && a.role === role(a.id) && /^[0-9a-f]{64}$/.test(a.cut);
}

// A visual approval names the immutable face asset, not a decoder, codec
// or audio manifest. Duplicate acceptances fail closed on both routes.
export function gestureAliases(accepted: readonly Acceptance[] = approved): ReadonlyMap<string, string> {
  return new Map(accepted.filter(a => validCut(a) && accepted.filter(b => b.id === a.id).length === 1)
    .map(a => [a.id, a.id + "." + a.cut]));
}

export function matches(list: Manifest, a: Acceptance) {
  const item = list.items[a.id], p = item?.pieces[0], t = item?.timing;
  return validCut(a) && item?.kind === "line" && item.pieces.length === 1 && p.file === "voice/" + a.id + "." + a.cut &&
    p.loop === null && Number.isFinite(p.seconds) && p.seconds > 0 &&
    Number.isFinite(p.lufs) && Number.isFinite(p.peakDb) &&
    t?.passed === true && t.words.length === 0 && t.sound != null &&
    t.sound.from >= 0 && t.sound.to > t.sound.from && t.sound.to <= p.seconds;
}

export function allowedGestures(list: Manifest, accepted: readonly Acceptance[] = approved) {
  return accepted.filter(a => matches(list, a) && accepted.filter(b => b.id === a.id).length === 1);
}
