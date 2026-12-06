// WHAT IS DRAWN OF A BUILT MAN ON A TICK, AND HOW HE GOES OVER FROM ONE PERFORMANCE TO THE NEXT.
// The lead's ruling B520 (2), Dec 5, 2026: "An action lasts as long as its clip ... Where the man's own next
// action begins first, the scene goes over in a blend of 0.2 s or more, never a cut to the home pose."
// No three.js here: Node tools and tests read it. Vince's and Donnie's played.ts give their own book.
import type { ManState } from "../../core/world";
import { longestWayToRest, wayHomeOf, wayToRestOf, type SipRow } from "./sip";

/**
 * Puppet steps a change of performance is mixed over. STARTING NUMBER: 4 steps at 15 a second. The step the
 * new performance begins on shows 1/5 of it over the pose he was in, the next 2/5, 3/5, 4/5, and the fifth
 * step is the new performance alone: 0.267 s from the last whole old pose to the first whole new one.
 */
export const BLEND_STEPS = 4;
/**
 * THE GOING-OVER PACED BY THE WRISTS' WAY (the lead's B1456 (5), Dec 6, 2026: "the mix's first steps paced by
 * the wrist's way, in drawn.ts, so that a cut lays no wrist step over 60 mm"). Where the book knows the arms of
 * his file and their turns on every step of every performance (`arms`, `armsOf`), the mix of each step of a
 * going-over is laid out so that neither wrist goes further in a step than WRIST_PACE_M: the clip's own step
 * and the gap's share add up along the wrist's way, and a fifth of a long gap on top of the clip's step was a
 * step no clip of his has. A going-over then lasts longer than BLEND_STEPS, by as many steps as the gap needs,
 * and no longer than OVER_MOST_STEPS: on that step what is left of the gap goes. Where a fifth a step keeps
 * the pace, nothing changes. The wrists are read from the arms' own turns as src/scenes/men/mix.ts lays the
 * gap on them, in plain numbers: no three.js here. How the steps are laid out: `layOf`.
 */
export const WRIST_PACE_M = 0.06;
export const OVER_MOST_STEPS = 12;
/** The rungs of the ladder from 0 to 1 a going-over's mixes stand on. STARTING NUMBER: 100 (a fifth is 20 rungs). */
export const MIX_RUNGS = 100;

/** One performance of the body's file at one of its puppet steps. HOLD: the home pose, nothing plays. */
export interface Plain {
  name: string;
  step: number;
  as: "PLAYS" | "HOLD";
}
/**
 * What is drawn. No `from`: this pose alone. With `from` (what he was in when this performance began): this
 * pose, and laid on it what is left, `1 - mix`, of the gap there was at the change: from this performance's
 * pose on the step the going-over began (`over`) to `from`. The performance's own steps go through whole; only
 * the gap fades. (Up to Dec 5, 9:50 AM MT the pose was `mix` of this step's over `from`: where he came from
 * the pose a clip begins in, which is every change of a night but 2 of 354 for Donnie and none over 27.6 mm of
 * the wrist for Vince, MEASURED on night.first seed 2, that held the clip's first four steps back and then
 * caught them up in one: a wrist's step of up to twice the clip's own. The lead's B843 (2).)
 */
export interface Drawn extends Plain {
  from?: Drawn;
  mix?: number;
  over?: Plain;
}
export interface Arms {
  parent: readonly number[];
  at: readonly (readonly number[])[];
  hands: readonly { parent: number; at: readonly number[] }[];
}
/** One start of his, as the puppet writes it (`before`, `befores`, and the action he is doing). */
export interface StartOf {
  action: string;
  variant: number;
  since: number;
  line: string | null;
  lineSince: number;
}
/** What a man's scene knows of his file. */
export interface Book {
  /** The performance held at step 0 as his home pose. */
  home: string;
  /** The performance drawn for a start: the line's acting where the action began with its line, else the action's own; null where none is drawn. */
  nameOf(start: Readonly<StartOf>, k: number, names: ReadonlySet<string>): string | null;
  /** The puppet steps of a performance, from the file's table; null where the table does not hold it. */
  stepsOf(name: string): number | null;
  /** A sip's row (the step the hand is at the glass, the step the glass is back, the steps at the lips), from the file's table; null for a performance that is no sip. */
  sipOf?(name: string): SipRow | null;
  /** The arms of his file: the bones from the hips to the forearms (each one's parent in the list, -1 for the first, and its place under it, metres) and the two hands' places under theirs. */
  arms?: Arms;
  /** The own turns of those bones on a performance's step, four numbers a bone; null where the table does not hold it. */
  armsOf?(name: string, step: number): readonly number[] | null;
}

/** The action he is doing, in the shape of a start. The line is the one that stood on the action's first tick. */
export const startOf = (s: Readonly<ManState>): StartOf => {
  const atStart = s.lineAtStart ?? null;
  return {
    action: s.action,
    variant: s.variant,
    since: s.actionSince,
    line: atStart ?? s.lineId ?? s.lastLineId ?? null,
    lineSince: atStart !== null ? (s.lineSinceAtStart ?? s.lineSince) : s.lineSince,
  };
};

/** The performance and step of one start on a tick, with no going-over: the home pose before it, after `until`, and past the performance's last step. */
export const plainAt = (book: Book, start: Readonly<StartOf>, tick: number, k: number, names: ReadonlySet<string>, until?: number): Plain => {
  const hold: Plain = { name: book.home, step: 0, as: "HOLD" };
  if (start.action === "idle" || tick < start.since || (until !== undefined && tick >= until)) return hold;
  const name = book.nameOf(start, k, names);
  if (name === null) return hold;
  const step = Math.floor((tick - start.since) / k);
  const steps = book.stepsOf(name);
  if (steps !== null && step >= steps) return hold;
  return { name, step, as: "PLAYS" };
};

/**
 * What is drawn of him on a tick: a function of his slice and the tick alone (the puppet's `before` and
 * `befores` say what he was doing; nothing is kept between frames). For BLEND_STEPS puppet steps after a
 * start the gap from the new performance's first drawn pose to the pose he was in on the step before it
 * (itself going over, if it was) is laid on the new one, less on every step (`Drawn`).
 *
 * A SIP CUT WITH THE GLASS IN THE HAND (the lead's ruling B706 (3)): where the pose he was in is a sip between
 * its `grab` and its `back`, the sip's own steps home are drawn first (src/scenes/men/sip.ts, `wayHomeOf`: no
 * mix, the glass is in the hand and goes down as the clip takes it), and the going-over starts from the step
 * the glass stands at its place again. What cut it (his line, his next action) begins on its own tick: its
 * sound and his face are on time, his body joins it that many steps in.
 *
 * A SIP CUT BY HIS REST (B1027 (4), B1134 (3)): the sip's own steps are drawn all the way to rest, from any
 * step of it (`homeOf`). An action that begins while he is still on that way goes over from where he is, after
 * the glass stands where one is in his hand.
 */
export const drawnAt = (book: Book, s: Readonly<ManState>, tick: number, k: number, names: ReadonlySet<string>): Drawn =>
  goingOver(book, s, k, names).at(startOf(s), 0, tick, s.actionUntil);

/**
 * The clip's own steps a sip is drawn on after `start` cut it at `step`. His rest (a line of his own cut the
 * sip): all the way to rest, `wayToRestOf`, so the hand goes home where a whole sip takes it and not straight
 * through what stands between (B1027 (4), B1134 (3)). Any other action: to the glass's place only, `wayHomeOf`,
 * so the game's order waits for the glass and no longer (B706 (3)).
 */
const homeOf = (row: Readonly<SipRow>, step: number, start: Readonly<StartOf>): number[] | null =>
  start.action === "idle" ? wayToRestOf(row, step) : wayHomeOf(row, step);

/** His starts before this one, and what is drawn of one of them (`i`: how many starts back) on a tick. */
const goingOver = (book: Book, s: Readonly<ManState>, k: number, names: ReadonlySet<string>) => {
  const history: readonly Readonly<StartOf>[] = s.befores && s.befores.length > 0 ? s.befores : s.before ? [s.before] : [];
  const at = (start: Readonly<StartOf>, i: number, t: number, until?: number): Drawn => {
    const plain = plainAt(book, start, t, k, names, until);
    const elapsed = Math.floor((t - start.since) / k);
    const prev = history[i];
    if (!prev || !Number.isFinite(elapsed) || elapsed < 0 || elapsed >= (book.armsOf && book.arms ? OVER_MOST_STEPS : BLEND_STEPS) + MOST_HOME(book, names)) return plain;
    let from = at(prev, i + 1, start.since - k);
    let mixed = elapsed;
    const row = !from.from && from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
    const home = row ? homeOf(row, from.step, start) : null;
    if (home && home.length > 0) {
      if (elapsed < home.length) return { name: from.name, step: home[elapsed]!, as: "PLAYS" };
      from = { name: from.name, step: home[home.length - 1]!, as: "PLAYS" };
      mixed = elapsed - home.length;
    }
    if (mixed >= (book.armsOf && book.arms ? OVER_MOST_STEPS : BLEND_STEPS)) return plain;
    // The same pose on both sides (home to home, or a performance begun again on the step it stood on): nothing to mix.
    if (!from.from && from.name === plain.name && from.step === plain.step) return plain;
    const over = mixed === 0 ? plain : plainAt(book, start, t - mixed * k, k, names, until);
    const mix = pacedMix(book, from, over, mixed, (e) => plainAt(book, start, t - (mixed - e) * k, k, names, until));
    if (mix >= 1) return plain;
    return { ...plain, from, mix, over: { name: over.name, step: over.step, as: over.as } };
  };
  return { history, at };
};

// Turns as four numbers [x, y, z, w]; the going-over's own sums, as src/scenes/men/mix.ts lays them on the bones.
const turnTimes = (a: readonly number[], ai: number, b: readonly number[], bi: number, out: number[], oi: number): void => {
  const ax = a[ai]!, ay = a[ai + 1]!, az = a[ai + 2]!, aw = a[ai + 3]!, bx = b[bi]!, by = b[bi + 1]!, bz = b[bi + 2]!, bw = b[bi + 3]!;
  out[oi] = ax * bw + aw * bx + ay * bz - az * by;
  out[oi + 1] = ay * bw + aw * by + az * bx - ax * bz;
  out[oi + 2] = az * bw + aw * bz + ax * by - ay * bx;
  out[oi + 3] = aw * bw - ax * bx - ay * by - az * bz;
};
/** The short way from turn a to turn b by t. */
const turnBetween = (a: readonly number[], ai: number, b: readonly number[], bi: number, t: number, out: number[], oi: number): void => {
  let bx = b[bi]!, by = b[bi + 1]!, bz = b[bi + 2]!, bw = b[bi + 3]!;
  const ax = a[ai]!, ay = a[ai + 1]!, az = a[ai + 2]!, aw = a[ai + 3]!;
  let cos = ax * bx + ay * by + az * bz + aw * bw;
  if (cos < 0) { cos = -cos; bx = -bx; by = -by; bz = -bz; bw = -bw; }
  let ka = 1 - t, kb = t;
  if (cos < 0.999999) {
    const half = Math.acos(cos), sin = Math.sin(half);
    ka = Math.sin((1 - t) * half) / sin;
    kb = Math.sin(t * half) / sin;
  }
  const x = ax * ka + bx * kb, y = ay * ka + by * kb, z = az * ka + bz * kb, w = aw * ka + bw * kb;
  const n = Math.hypot(x, y, z, w) || 1;
  out[oi] = x / n; out[oi + 1] = y / n; out[oi + 2] = z / n; out[oi + 3] = w / n;
};
const NO_TURN: readonly number[] = [0, 0, 0, 1];

/** The arms' own turns of a going-over's step: the new step's (`now`), with `left` of the gap from `over` to `from` laid on (mix.ts's rule; `over` null on the step the going-over begins: the new pose over the old by what is left). */
const armsMixed = (now: readonly number[], from: readonly number[], over: readonly number[] | null, left: number): number[] => {
  const out = new Array<number>(now.length);
  const gap = [0, 0, 0, 1], part = [0, 0, 0, 1], back = [0, 0, 0, 1];
  for (let i = 0; i < now.length; i += 4) {
    if (!over) { turnBetween(now, i, from, i, left, out, i); continue; }
    back[0] = -over[i]!; back[1] = -over[i + 1]!; back[2] = -over[i + 2]!; back[3] = over[i + 3]!;
    turnTimes(from, i, back, 0, gap, 0);
    turnBetween(NO_TURN, 0, gap, 0, left, part, 0);
    turnTimes(part, 0, now, i, out, i);
  }
  return out;
};

/** The arms' own turns of what is drawn; null where the table does not hold a pose of it. */
const armsOfDrawn = (book: Book, d: Readonly<Drawn>): readonly number[] | null => {
  const own = book.armsOf?.(d.name, d.step);
  if (!own) return null;
  if (!d.from || d.mix === undefined || d.mix >= 1) return own;
  const o = d.over ?? d;
  const from = armsOfDrawn(book, d.from);
  const same = o.name === d.name && o.step === d.step;
  const over = same ? null : book.armsOf?.(o.name, o.step);
  if (!from || over === undefined) return null;
  return armsMixed(own, from, over, 1 - Math.max(0, d.mix));
};

/** Where the two wrists stand under those turns, metres, in the frame of the arms' first bone's parent: [left x, y, z, right x, y, z]. */
const wristsOf = (arms: Readonly<Arms>, turns: readonly number[]): number[] => {
  const n = arms.parent.length;
  const world = new Array<number>(n * 4), place = new Array<number>(n * 3);
  const turn = (q: readonly number[], qi: number, v: readonly number[]): [number, number, number] => {
    const x = q[qi]!, y = q[qi + 1]!, z = q[qi + 2]!, w = q[qi + 3]!, vx = v[0]!, vy = v[1]!, vz = v[2]!;
    const tx = 2 * (y * vz - z * vy), ty = 2 * (z * vx - x * vz), tz = 2 * (x * vy - y * vx);
    return [vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx)];
  };
  for (let i = 0; i < n; i++) {
    const p = arms.parent[i]!;
    if (p < 0) {
      for (let c = 0; c < 4; c++) world[i * 4 + c] = turns[i * 4 + c]!;
      for (let c = 0; c < 3; c++) place[i * 3 + c] = arms.at[i]![c]!;
    } else {
      turnTimes(world, p * 4, turns, i * 4, world, i * 4);
      const at = turn(world, p * 4, arms.at[i]!);
      for (let c = 0; c < 3; c++) place[i * 3 + c] = place[p * 3 + c]! + at[c]!;
    }
  }
  const out: number[] = [];
  for (const h of arms.hands) {
    const at = turn(world, h.parent * 4, h.at);
    out.push(place[h.parent * 3]! + at[0], place[h.parent * 3 + 1]! + at[1], place[h.parent * 3 + 2]! + at[2]);
  }
  return out;
};

/**
 * The share of the new performance on step `mixed` of a going-over (0: the step it begins on): the fifths of
 * B843 (2), each held to the wrists' pace where the book knows the arms (WRIST_PACE_M). 1: the performance alone.
 * The whole going-over is laid out first, the same on each of its steps: with a fifth a step at the most; and
 * where a step of that still goes over the pace with nothing of the gap laid off on it (the clip's own step
 * carries what is left of the gap along), again with 2, 3, 4 and 5 fifths a step at the most, so that more of
 * the gap is off before that step. The first lay-out that keeps the pace on every step is taken; with none, the
 * one whose longest step is shortest. A step the clip alone has over the pace is the clip's.
 */
const pacedMix = (book: Book, from: Readonly<Drawn>, over: Readonly<Plain>, mixed: number, plainOf: (e: number) => Plain): number => {
  const fifth = 1 / (BLEND_STEPS + 1);
  const plainMix = mixed >= BLEND_STEPS ? 1 : (mixed + 1) * fifth;
  const arms = book.arms;
  const was = arms ? armsOfDrawn(book, from) : null;
  const first = book.armsOf?.(over.name, over.step) ?? null;
  if (!arms || !was || !first) return plainMix;
  const nows: (readonly number[])[] = [];
  const names12: string[] = [];
  for (let e = 0; e < OVER_MOST_STEPS; e++) {
    const p = plainOf(e);
    const now = book.armsOf!(p.name, p.step);
    if (!now) return plainMix;
    nows.push(now);
    names12.push(`${p.name}:${p.step}`);
  }
  // Laid out once for each going-over: what it comes from and the steps it goes over to say all of it.
  const key = keyOf(from) + "|" + names12.join(",");
  let laid = LAID.get(arms)?.get(key);
  if (!laid) {
    laid = layOf(arms, was, first, nows, fifth);
    let held = LAID.get(arms);
    if (!held || held.size >= LAID_MOST) LAID.set(arms, (held = new Map()));
    held.set(key, laid);
  }
  return laid[Math.min(mixed, OVER_MOST_STEPS - 1)]!;
};
/** The layouts already made, by the arms they were made for (a book's own): the same going-over is asked for on every tick it lasts. */
const LAID = new WeakMap<object, Map<string, number[]>>();
const LAID_MOST = 4000;
const keyOf = (d: Readonly<Drawn>): string =>
  `${d.name}:${d.step}` + (d.from && d.mix !== undefined && d.mix < 1 ? `~${d.mix}~${d.over ? d.over.name + ":" + d.over.step : ""}<${keyOf(d.from)}>` : "");

/**
 * The mixes of a going-over's steps, 0 to OVER_MOST_STEPS - 1, on a ladder of MIX_RUNGS rungs from 0 to 1.
 * Over every way up the ladder (never down; no more than `fifths` fifths a step; all of it on the last step):
 * the ways on which both wrists keep the pace on every step; of those the one that ends soonest; of those the
 * one with the largest mix on each step in turn. Where a fifth a step keeps the pace that is a fifth a step, as
 * it always was. Where no way keeps the pace, with up to a whole a step: the way whose longest step is shortest.
 * A step the clip alone has over the pace is the clip's and counts as no step here.
 */
const layOf = (arms: Readonly<Arms>, was: readonly number[], first: readonly number[], nows: readonly (readonly number[])[], fifth: number): number[] => {
  const E = nows.length, L = MIX_RUNGS;
  const far2 = (a: readonly number[], b2: readonly number[]): number => Math.max(Math.hypot(a[0]! - b2[0]!, a[1]! - b2[1]!, a[2]! - b2[2]!), Math.hypot(a[3]! - b2[3]!, a[4]! - b2[4]!, a[5]! - b2[5]!));
  const w0 = wristsOf(arms, was);
  const held: (number[] | undefined)[] = new Array(E * (L + 1));
  const at = (e: number, j: number): number[] => (held[e * (L + 1) + j] ??= wristsOf(arms, j >= L ? nows[e]! : armsMixed(nows[e]!, was, e === 0 ? null : first, 1 - j / L)));
  const own = nows.map((_, e) => (e === 0 ? 0 : far2(at(e, L), at(e - 1, L))));
  // the step into rung j of step e from rung i of the step before (i < 0: from where he stood)
  const step = (e: number, i: number, j: number): number => (own[e]! > WRIST_PACE_M ? 0 : far2(at(e, j), e === 0 ? w0 : at(e - 1, i)));
  // The way up under a bar `most` on every step, `cap` rungs a step at the most; null where there is none.
  const way = (most: number, cap: number): number[] | null => {
    // reach[e][j]: rung j on step e can be come to
    const reach: boolean[][] = [];
    let end = -1;
    for (let e = 0; e < E && end < 0; e++) {
      const row = new Array<boolean>(L + 1).fill(false);
      const last = e === E - 1;
      for (let j = 0; j <= L; j++) {
        if (last && j < L) continue;
        if (e === 0) { row[j] = (last || j <= cap) && step(0, -1, j) <= most; continue; }
        for (let i = last ? 0 : Math.max(0, j - cap); i <= j && !row[j]; i++) if (reach[e - 1]![i] && step(e, i, j) <= most) row[j] = true;
      }
      reach.push(row);
      if (row[L]) end = e;
    }
    if (end < 0) return null;
    // back[e][j]: from rung j on step e the top is come to on step `end`
    const back: boolean[][] = reach.map(() => new Array<boolean>(L + 1).fill(false));
    back[end]![L] = true;
    for (let e = end - 1; e >= 0; e--)
      for (let i = 0; i <= L; i++) {
        if (!reach[e]![i]) continue;
        const top = e + 1 === E - 1 ? L : Math.min(L, i + cap);
        for (let j = top; j >= i && !back[e]![i]; j--) if (back[e + 1]![j] && step(e + 1, i, j) <= most) back[e]![i] = true;
      }
    const out: number[] = [];
    let i = -1;
    for (let e = 0; e <= end; e++) {
      const lastStep = e === E - 1;
      let pick = -1;
      for (let j = lastStep ? L : Math.min(L, (i < 0 ? 0 : i) + cap); j >= Math.max(0, i) && pick < 0; j--) if (back[e]![j] && (i < 0 ? step(0, -1, j) <= most : step(e, i, j) <= most)) pick = j;
      if (pick < 0) return null;
      out.push(pick / L);
      i = pick;
    }
    while (out.length < E) out.push(1);
    return out;
  };
  const rungsAFifth = Math.round(fifth * L);
  for (let fifths = 1; fifths * rungsAFifth <= L; fifths++) {
    const w = way(WRIST_PACE_M, fifths * rungsAFifth);
    if (w) return w;
  }
  // No way keeps the pace: the least longest step over every way (worst[j]: the least of it on the way to rung j).
  let worst = new Array<number>(L + 1).fill(0).map((_, j) => step(0, -1, j));
  for (let e = 1; e < E; e++) {
    const next = new Array<number>(L + 1).fill(Infinity);
    for (let j = e === E - 1 ? L : 0; j <= L; j++) for (let i = 0; i <= j; i++) next[j] = Math.min(next[j]!, Math.max(worst[i]!, step(e, i, j)));
    worst = next;
  }
  return way(worst[L]! + 1e-9, L) ?? nows.map((_, e) => (e >= BLEND_STEPS ? 1 : (e + 1) * fifth));
};

/**
 * How he came into the performance of the action he is doing: the pose he was in on the puppet step before it
 * was first drawn, and the step of it that was drawn first (0; later where a sip's own steps home were drawn
 * first, as `drawnAt` has it). Null with no start before this one. A function of his slice alone, the same on
 * every tick of the action: what paces a hand's way in from where it was reads it (src/scenes/men/reach.ts).
 */
export const enteredAt = (book: Book, s: Readonly<ManState>, k: number, names: ReadonlySet<string>): { step: number; before: Drawn } | null => {
  const { history, at } = goingOver(book, s, k, names);
  const prev = history[0];
  if (!prev) return null;
  const from = at(prev, 1, s.actionSince - k);
  const row = !from.from && from.as === "PLAYS" ? (book.sipOf?.(from.name) ?? null) : null;
  const home = row ? homeOf(row, from.step, startOf(s)) : null;
  if (home && home.length > 0) return { step: home.length, before: { name: from.name, step: home[home.length - 1]!, as: "PLAYS" } };
  return { step: 0, before: from };
};

const mostHome = new WeakMap<Book, number>();
/** The most drawn steps any sip of the book takes home (0 for a book with no sips): how long after a start the pose before it can still be drawn. */
const MOST_HOME = (book: Book, names: ReadonlySet<string>): number => {
  let most = mostHome.get(book);
  if (most === undefined) {
    most = 0;
    if (book.sipOf) for (const name of names) { const row = book.sipOf(name); if (row) most = Math.max(most, longestWayToRest(row)); }
    mostHome.set(book, most);
  }
  return most;
};

/** The puppet steps of the performance drawn for the action that has just been written on his slice; null where none is drawn (the puppet's `clipSteps`). */
export const clipStepsOf = (book: Book, s: Readonly<ManState>, k: number, names: ReadonlySet<string>): number | null => {
  if (s.action === "idle") return null;
  const name = book.nameOf(startOf(s), k, names);
  return name === null ? null : book.stepsOf(name);
};
