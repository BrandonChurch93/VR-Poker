import type { SoundEvent, System, Vec3, World } from "../core/world";
import { soundingSpanOf } from "./book";
import { bindRake, rakePlace, type RakeFrame, type RakeBinding } from "./rake-place";

type ReadPoses = (world: Readonly<World>, first: number, winner: string,
  previous?: RakeFrame) => (RakeFrame & { landed: boolean }) | undefined;
type Payout = { first: number; winner: string; previous?: RakeFrame; binding?: RakeBinding };
interface Cursor {
  tick: number;
  payout?: Payout;
  play?: { row: SoundEvent; index: number; first: number; ids: string[]; until: number; at?: Vec3 };
}

/** One cursor per source log. Both readers submit state T+1 after stepping T,
 * plus the previous log length. No lookahead, previous draw, or proximity search. */
export function payoutStep(prior: Cursor | undefined, w: Readonly<World>, start: number,
    hz: number, read: ReadPoses): Cursor | undefined {
  const now = w.tick, log = w.sound.events;
  if (w.game.over || w.game.view?.nightOver) return;
  let s = prior;
  if (s && (s.tick !== now - 1 || (s.play && now >= s.play.until))) s = undefined;
  const push = w.game.happenings.find(e => e.kind === "pot_pushed");
  if (push) {
    if (s?.payout || push.tick !== now - 1 || push.to.length !== 1 ||
        w.game.happenings.filter(e => e.kind === "pot_pushed").length !== 1) return;
    s = { tick: now, payout: { first: now, winner: push.to[0] } };
  }
  if (!s) return;
  s.tick = now;
  const pot = s.payout;
  if (!pot) return s;
  const plays = log.slice(start).filter(r => r.id === "money.rake");
  if (plays.length > 1 || (plays.length && s.play) || (!s.play && now - pot.first > 2 * hz)) return;
  if (now === pot.first) return plays.length ? undefined : s;
  const frame = read(w, pot.first, pot.winner, pot.previous);
  if (!frame) {
    // Waiting for the first touch is normal. Any later loss ends tracking
    // permanently: keep only the last value for a pending decoder.
    if (!s.play) return plays.length || pot.previous ? undefined : s;
    s.payout = undefined;
    return s;
  }
  const row = plays[0];
  if (row) {
    const binding = bindRake(row, pot.first, frame);
    const span = soundingSpanOf(row.id, row.take);
    if (!binding || !span || !pot.previous || row.offsetTicks !== 0 || row.rate !== 1) return;
    s.play = { row, index: log.indexOf(row, start), first: pot.first,
      ids: frame.list.map(t => t.id), until: now + Math.ceil(span.seconds * hz) };
    pot.binding = binding;
  }
  if (s.play && pot.previous) {
    const at = rakePlace(pot.binding, pot.previous, frame);
    if (at) s.play.at = at;
  }
  if (!frame.landed) pot.previous = frame;
  else if (s.play) s.payout = undefined;
  else return;
  return s;
}

const live = new WeakMap<SoundEvent[], Cursor>();
export function followedRake(row: SoundEvent, world: Readonly<World>): Vec3 | undefined {
  if (row.id !== "money.rake" || world.mode !== "live") return;
  const s = live.get(world.sound.events);
  if (s?.tick === world.tick && s.play?.row === row && s.play.at) return [...s.play.at];
}

export function withRakeFollow(sound: System, read: ReadPoses): System {
  return { ...sound, step(world, inputs, tick, ctx) {
    const events = world.sound.events, start = events.length;
    sound.step(world, inputs, tick, ctx);
    if (world.mode !== "live") return;
    const prior = live.get(events);
    if (!prior && !world.game.happenings.some(e => e.kind === "pot_pushed")) return;
    const next = payoutStep(prior, { ...world, tick: tick + 1 }, start, ctx.clock.tickHz, read);
    if (next) live.set(events, next);
    else live.delete(events);
  }};
}
