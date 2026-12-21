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
  let frontier = -1, publishedHit: number | null | undefined, hit = -1;
  let offered: Gesture | undefined;
  let live: { act: Gesture; cancel: () => void } | undefined;
  const stop = () => { live?.cancel(); live = undefined; };
  const pause = () => { previous = undefined; frontier = hit = -1; offered = undefined; stop(); };
  // Sound steps after men, before the engine publishes tick+1. Record
  // continuity only; never sample, start or retire a voice between draws.
  function step(w: Readonly<World>) {
    if (previous !== w.sound.events || w.tick !== frontier || w.mode !== "live" ||
        w.ui.screen !== "seated" || !w.game.started || w.game.over || w.game.view?.nightOver ||
        w.game.happenings.some(e => e.kind === "player_left")) {
      frontier = hit = -1;
      return;
    }
    frontier++;
    // F1.42 alone uses the raw impact tick. Require the actual new hit
    // on this step, not a remembered hit, nor one already drawn as such.
    hit = w.men.Donnie.startledAt === w.tick && publishedHit !== w.tick &&
      w.things.happened.some(e => e.what === "hit" && e.on === "Donnie") ? w.tick : -1;
  }
  function read(w: Readonly<World>, open: boolean): SoundEvent | undefined {
    offered = undefined;
    const log = w.sound.events, t = w.tick, last = seen.get(log);
    if (!Number.isSafeInteger(t) || t < 0 || !open || w.mode !== "live" || w.ui.screen !== "seated" ||
        !w.game.started || w.game.over || w.game.view?.nightOver) { pause(); return; }
    if (previous !== log) pause();
    const stepped = frontier === t;
    const continuous = previous === log && last !== undefined && t > last &&
      (frontier === last && t === last + 1 || stepped && t - last <= c.clock.maxCatchUpTicks);
    const impact = hit === t - 1 && w.men.Donnie.startledAt === hit;
    publishedHit = w.men.Donnie.startledAt;
    frontier = t;
    hit = -1;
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
    if (!continuous) return;
    for (const a of allowed) {
      const s = w.men[a.man];
      const mouth = s.headDrawn?.mouth;
      if (s.lineId || s.faceLineId || !finiteMouth(mouth)) continue;
      // Direct snapshots use the face clock exactly. On an engine step
      // only the confirmed new raw hit can qualify, never a future stamp.
      if (a.id === "F1.42" && stepped && !impact) continue;
      const onset = a.id === "F1.42" && stepped ? t - 1 : t;
      const act = gesturesAt(w, a.man, c).find(g => g.id === a.id && g.since === onset);
      if (!act) continue;
      if (!matches(list, a) || !loaded(a.id)) continue;
      offered = act;
      return { id: a.id, action: "play", kind: "line", loop: false, tick: t - 1, take: 0, gain: 1,
        rate: 1, fadeTicks: 0, offsetTicks: 0, key: "gesture:" + a.man, source: a.man + ".mouth",
        at: [...mouth] };
    }
  }
  return { read, step, pause, stop, attach(row: SoundEvent, cancel: () => void) {
    if (offered?.id === row.id) live = { act: offered, cancel };
  } };
}
export type LiveGestures = ReturnType<typeof liveGestures>;
