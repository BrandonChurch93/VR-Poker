// No take is approved by being present. B16401 covers only the existing
// gesture clocks with NO ordinary voice route. Never use an alternate or
// the name of a mutable cut: a replacement must get a new content stem.
import type { ShowcaseConfig } from "../core/config";
import type { SoundEvent, World } from "../core/world";
import { gesturesAt, type Gesture } from "../faces/gesture-cue";
import { allowedGestures, matches, type Acceptance } from "./gesture-approval";
export type { Acceptance } from "./gesture-approval";
import { sirenStartTick } from "../talk/system";
import { finiteMouth } from "./line-mouth";
import type { Manifest } from "./manifest";
import type { FirstSpeech } from "../talk/engine";
import { speechReserved, type ReservationScope } from "./wordless-reservation";
import { burstOf, type BurstWindows } from "./wordless-bursts";
import { scheduledVoice } from "./gesture-private";

// Make no reader at all for the current game. The loader owns readiness;
// asking for a buffer would reprioritise it. No want, demand or late start.
export function liveGestures(list: Manifest, c: ShowcaseConfig, loaded: (id: string) => boolean,
  accepted?: readonly Acceptance[], bursts?: BurstWindows, scope: ReservationScope = "same", privatePair = false) {
  const allowed = allowedGestures(list, accepted);
  if (!allowed.length) return;
  const reserved = (w: Readonly<World>, a: Gesture, alias: string, extra?: readonly FirstSpeech[]) => {
    if (bursts === undefined) return scope === "table" || speechReserved(w, a.man, c, extra);
    const window = burstOf(bursts, alias);
    return !window || window.seconds !== list.items[a.id]?.pieces[0]?.seconds ||
      (privatePair && scheduledVoice(w, list, c.clock.tickHz)) ||
      speechReserved(w, a.man, c, extra, window.endFrame, scope);
  };
  const seen = new WeakMap<SoundEvent[], number>();
  let previous: SoundEvent[] | undefined;
  let frontier = -1, publishedHit: number | null | undefined, hit = -1;
  let offered: { act: Gesture; row: SoundEvent; original: SoundEvent; alias: string;
    world: Readonly<World>; log: SoundEvent[]; index: number; claimed?: boolean; published?: SoundEvent } | undefined;
  type Owner = { act: Gesture; cancel: (fade: boolean) => boolean | void; interrupted?: boolean;
    published?: SoundEvent; world: Readonly<World> };
  // Only an offer returned by identity can be published for a fixed place.
  // Its own row isn't a competing line. Never ignore another row or clone.
  const current = (w: Readonly<World>, a: Gesture, published?: SoundEvent) => {
    const s = w.men[a.man];
    const view = published ? { ...w, sound: { events: w.sound.events.filter(e => e !== published) } } : w;
    return !s.lineId && !s.faceLineId && gesturesAt(view, a.man, c).some(g => g.id === a.id && g.since === a.since);
  };
  let live: Owner | undefined, left = false;
  // A retired key owns no cue. Keep only its hard-stop handle until the
  // scheduled source ends, so hiding the page cannot freeze a release.
  const retiring = new Set<Owner>();
  const stop = (fade = false) => {
    offered = undefined;
    const old = live;
    live = undefined;
    if (old && old.cancel(fade)) retiring.add(old);
  };
  const pause = () => {
    previous = undefined; frontier = hit = -1; left = false;
    stop();
    for (const owner of retiring) owner.cancel(false);
    retiring.clear();
  };
  // Sound steps after men, before the engine publishes tick+1. Record
  // continuity only; never sample, start or retire a voice between draws.
  function step(w: Readonly<World>) {
    offered = undefined;
    // Catch-up can step through a whole short reply without drawing it.
    // Latch against this attachment only; still retire it on a draw.
    if ((live || retiring.size) && w.game.happenings.some(e => e.kind === "player_left")) left = true;
    if (live && (w.talk.started.length || w.talk.speaking.length || sirenStartTick(w) !== null)) live.interrupted = true;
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
  function read(w: Readonly<World>, open: boolean, vetoes?: readonly FirstSpeech[]): SoundEvent | undefined {
    const pending = offered;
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
    if (left || w.game.happenings.some(e => e.kind === "player_left")) { pause(); return; }
    if (w.talk.speaking.length || w.talk.started.length || sirenStartTick(w) !== null) { stop(true); return; }
    if (live) {
      const { man } = live.act;
      if (w === live.world && !live.interrupted && current(w, live.act, live.published)) return;
      stop(!!(live.interrupted || w.men[man].lineId || w.men[man].faceLineId));
    }
    // A caller can publish the actual, still-unclaimed offer before sync.
    // A second draw, a restored log or a copy has no such grant. Recheck
    // the clock and file; claim() validates the mutable row separately.
    if (pending && !pending.claimed && !pending.published && pending.world === w && pending.log === log && last === t &&
        pending.original.tick + 1 === t && log.length === pending.index + 1 && log[pending.index] === pending.row &&
        current(w, pending.act, pending.row) &&
        !reserved(w, pending.act, pending.alias, vetoes) &&
        allowed.some(a => a.id + "." + a.cut === pending.alias && matches(list, a)) && loaded(pending.act.id)) {
      offered = { ...pending, published: pending.row };
      return pending.row;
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
      if (!act || reserved(w, act, a.id + "." + a.cut, vetoes)) continue;
      if (!matches(list, a) || !loaded(a.id)) continue;
      const row: SoundEvent = { id: a.id, action: "play", kind: "line", loop: false, tick: t - 1, take: 0, gain: 1,
        rate: 1, fadeTicks: 0, offsetTicks: 0, key: "gesture:" + a.man, source: a.man + ".mouth",
        at: [...mouth] };
      offered = { act, row, alias: a.id + "." + a.cut, world: w, log, index: log.length, original: { ...row, at: [...mouth] } };
      return row;
    }
  }
  const matchesFile = (row: SoundEvent, file?: string) =>
    offered?.row === row && file === "voice/" + offered.alias;
  // The player gets the reader's original values, never caller-supplied
  // gain, clock, position or owner. A missing direct tracking label can
  // only lose tracking; it cannot redirect the offer to a different man.
  const claim = (w: Readonly<World>, row: SoundEvent) => {
    if (!offered || offered.claimed || offered.row !== row) return;
    offered.claimed = true;
    const p = offered.original;
    const changed = row.source !== p.source || row.key !== p.key;
    if (offered.world !== w || offered.log !== w.sound.events || p.tick + 1 !== w.tick ||
        reserved(w, offered.act, offered.alias) ||
        (changed && offered.published) || row.id !== p.id || row.tick !== p.tick || row.kind !== p.kind ||
        row.action !== p.action || row.loop !== p.loop || row.silent || row.atWord || row.gain !== p.gain ||
        row.rate !== p.rate || row.take !== p.take || row.fadeTicks !== p.fadeTicks || row.offsetTicks !== p.offsetTicks ||
        !finiteMouth(row.at) || row.at.some((n, i) => n !== p.at![i])) return;
    offered.row = p;
    return { row: p, fixed: changed || !!offered.published };
  };
  return { read, step, pause, stop, matchesFile, claim, attach(row: SoundEvent, cancel: Owner["cancel"]) {
    if (offered?.row !== row) return;
    const { act, world, published } = offered;
    offered = undefined;
    const owner = { act, cancel, world, published };
    live = owner;
    // Natural expiry releases this voice without recursively cancelling
    // the player, or clearing a replacement attached to the same seat.
    return () => {
      if (live === owner) live = undefined;
      retiring.delete(owner);
    };
  } };
}
export type LiveGestures = ReturnType<typeof liveGestures>;
