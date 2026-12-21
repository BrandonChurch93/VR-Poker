import type { SoundEvent, System, Vec3, World } from "../core/world";
import { soundingSpanOf } from "./book";
import { bindRake, rakePlace, type RakeFrame, type RakeBinding } from "./rake-place";

type ReadPoses = (world: Readonly<World>, first: number, winner: string,
  previous?: RakeFrame) => (RakeFrame & { landed: boolean }) | undefined;
type Payout = { first: number; winner: string; previous?: RakeFrame; playing?: RakeBinding };
type State = { tick: number; payout?: Payout; row?: SoundEvent; last?: Vec3; until?: number };
// One short-lived payout and one last good sample per live log. Never use an
// earlier log's row, a fresh copy of a row, or a sample from across a seek.
const states = new WeakMap<SoundEvent[], State>();

export function followedRake(row: SoundEvent, world: Readonly<World>): Vec3 | undefined {
  if (row.id !== "money.rake" || world.mode !== "live") return;
  const s = states.get(world.sound.events);
  if (s?.row === row && s.tick === world.tick && s.last) return [...s.last];
}

// Run after the original sound step, not at draw cadence. A play and its
// announcement are identified by their log edges; no nearest-stack heuristic.
export function withRakeFollow(sound: System, read: ReadPoses): System {
  return { ...sound, step(world, inputs, tick, ctx) {
    const events = world.sound.events, start = events.length;
    sound.step(world, inputs, tick, ctx);
    if (world.mode !== "live") return;
    const now = tick + 1;
    let s = states.get(events);
    if (s && (s.tick !== tick || world.game.over || world.game.view?.nightOver ||
        (s.until !== undefined && now >= s.until))) {
      states.delete(events);
      s = undefined;
    }
    if (world.game.over || world.game.view?.nightOver) return;
    const push = world.game.happenings.find(e => e.kind === "pot_pushed");
    if (push) {
      const overlap = !!s?.payout;
      states.delete(events);
      if (overlap || push.tick !== tick || push.to.length !== 1 ||
          world.game.happenings.filter(e => e.kind === "pot_pushed").length !== 1) return;
      s = { tick: now, payout: { first: now, winner: push.to[0] } };
      states.set(events, s);
    }
    if (!s) return;
    s.tick = now;
    const payout = s.payout;
    if (!payout) return;
    const plays = events.slice(start).filter(r => r.id === "money.rake");
    // Waiting is bounded independently of playback. Expiry never starts,
    // delays, or cancels a sound.
    if (plays.length > 1 || (plays.length && payout.playing) ||
        (!payout.playing && now - payout.first > ctx.clock.tickHz * 2)) {
      states.delete(events);
      return;
    }
    if (now === payout.first) {
      if (plays.length) states.delete(events); // rule-only, no cohort
      return;
    }
    const frame = read({ ...world, tick: now }, payout.first, payout.winner, payout.previous);
    if (!frame) {
      // Before the giver's touch no sample is expected. After a valid
      // sample, any loss permanently retires motion, even between draws.
      if (payout.playing) s.payout = undefined;
      else if (plays.length || payout.previous) states.delete(events);
      return;
    }
    const row = plays[0];
    if (row) {
      const binding = bindRake(row, payout.first, frame);
      const span = soundingSpanOf(row.id, row.take);
      if (!binding || !span || !payout.previous || row.offsetTicks !== 0 || row.rate !== 1) {
        states.delete(events);
        return;
      }
      s.row = row;
      s.until = now + Math.ceil(span.seconds * ctx.clock.tickHz);
      payout.playing = binding;
    }
    if (payout.playing && payout.previous) {
      const p = rakePlace(payout.playing, payout.previous, frame);
      if (p) s.last = p;
    }
    if (!frame.landed) payout.previous = frame;
    else if (payout.playing) s.payout = undefined;
    else states.delete(events);
  }};
}
