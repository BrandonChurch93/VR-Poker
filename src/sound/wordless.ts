// No take is approved by being present. B16401 covers only the existing
// gesture clocks with NO ordinary voice route. Never use an alternate or
// the name of a mutable cut: a replacement must get a new content stem.
import type { ShowcaseConfig } from "../core/config";
import type { SoundEvent, World } from "../core/world";
import { gestureOwners, gesturesAt, type Gesture } from "../faces/gesture-cue";
import type { ManName } from "../game/events";
import { LINE } from "../talk/data";
import { sirenStartTick } from "../talk/system";
import { finiteMouth } from "./line-mouth";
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

function matches(list: Manifest, a: Acceptance) {
  const script = LINE.get(a.id), item = list.items[a.id], p = item?.pieces[0], t = item?.timing;
  return gestureOwners.get(a.id) === a.man && script?.speaker === a.man && script.kind === "sound" &&
    script.spoken === "" && !script.sound_id && a.role === role(a.id) && /^[0-9a-f]{64}$/.test(a.cut) &&
    item?.kind === "line" && item.pieces.length === 1 && p.file === "voice/" + a.id + "." + a.cut &&
    p.loop === null && Number.isFinite(p.seconds) && p.seconds > 0 &&
    Number.isFinite(p.lufs) && Number.isFinite(p.peakDb) &&
    t?.passed === true && t.words.length === 0 && t.sound != null &&
    t.sound.from >= 0 && t.sound.to > t.sound.from && t.sound.to <= p.seconds;
}

// Make no reader at all for the current game. The loader owns readiness;
// asking for a buffer would reprioritise it. No want, demand or late start.
export function liveGestures(list: Manifest, c: ShowcaseConfig, loaded: (id: string) => boolean,
  accepted: readonly Acceptance[] = approved) {
  const allowed = accepted.filter(a => matches(list, a) && accepted.filter(b => b.id === a.id).length === 1);
  if (!allowed.length) return;
  const seen = new WeakMap<SoundEvent[], number>();
  let previous: SoundEvent[] | undefined;
  let live: { act: Gesture; cancel: () => void } | undefined;
  const stop = () => { live?.cancel(); live = undefined; };
  const pause = () => { previous = undefined; stop(); };
  function read(w: Readonly<World>, open: boolean): SoundEvent | undefined {
    const log = w.sound.events, t = w.tick, last = seen.get(log);
    if (!Number.isSafeInteger(t) || t < 0 || !open || w.mode !== "live" || w.ui.screen !== "seated" ||
        !w.game.started || w.game.over || w.game.view?.nightOver) { pause(); return; }
    if (previous !== log) pause();
    const adjacent = previous === log && last !== undefined && t === last + 1;
    previous = log;
    if (last !== undefined && t < last) { pause(); return; }
    seen.set(log, t);
    if (w.talk.speaking.length || w.talk.started.length || sirenStartTick(w) !== null ||
        w.game.happenings.some(e => e.kind === "player_left")) { stop(); return; }
    if (live) {
      const { id, man, since } = live.act;
      if (gesturesAt(w, man, c).some(g => g.id === id && g.since === since)) return;
      stop();
    }
    // First draw, skipped ticks, a seek, a resumed draw or a second draw
    // of this same tick are not onset evidence. A readiness miss is final.
    if (!adjacent) return;
    for (const a of allowed) {
      const s = w.men[a.man];
      const mouth = s.headDrawn?.mouth;
      if (s.lineId || s.faceLineId || !finiteMouth(mouth)) continue;
      if (!gesturesAt(w, a.man, c).some(g => g.id === a.id && g.since === t)) continue;
      if (!matches(list, a) || !loaded(a.id)) continue;
      return { id: a.id, action: "play", kind: "line", loop: false, tick: t - 1, take: 0, gain: 1,
        rate: 1, fadeTicks: 0, offsetTicks: 0, key: "gesture:" + a.man, source: a.man + ".mouth",
        at: [...mouth] };
    }
  }
  return { read, pause, stop, attach(row: SoundEvent, cancel: () => void) {
    live = { act: { id: row.id, man: gestureOwners.get(row.id)!, since: row.tick + 1 }, cancel };
  } };
}
export type LiveGestures = ReturnType<typeof liveGestures>;
