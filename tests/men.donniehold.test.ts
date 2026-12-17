// DONNIE'S SIP IS KEPT PAST HIS SWAP OF CARDS (the lead's B10512 and B10652, Dec 17, 2026; src/scenes/donnie/hold.ts).
// The night with the hold beside TODAY'S night (the control: SIP_HOLD.steps 0, nothing kept, no sip refused), the
// same build, the same seed. Held on every tick: the game's happenings byte for byte, Sal's and Vince's slices'
// starts, the words of Donnie's two streams; his own starts in order, count and name, with the one start the hold
// moves pinned to its ticks; the night equal again from his next start on. Ticks are counted; nothing waits.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { World } from "../src/core/world";
import { SIP_HOLD, swapOwedAt } from "../src/scenes/donnie/hold";
import { readTheList } from "../src/sound/testing/listread";

const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
const STEPS = SIP_HOLD.steps;
type Start = { action: string; variant: number; since: number; until: number };
type Read = {
  /** Tick by tick: the game's happenings, the two other men, Donnie, the words of his streams. */
  events: string[]; others: string[]; his: string[]; words: string[];
  starts: Start[]; held: { tick: number; at: number; action: string; until: number }[]; owed: number[]; first: number;
};
const MEN = ["Sal", "Vince", "Donnie"] as const;
const run = (seed: number, ticks: number, steps: number, script?: unknown, stop?: (r: Read, tick: number) => boolean): Read => {
  SIP_HOLD.steps = steps;
  try {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true, ...(script ? { script } : {}) } as never);
    const world = night.engine.world as World;
    const random = (night.engine as unknown as { ctx: { random: { stream(name: string): { save(): number[] } } } }).ctx.random;
    const r: Read = { events: [], others: [], his: [], words: [], starts: [], held: [], owed: [], first: 0 };
    let was = "";
    for (let n = 0; n < ticks; n += 1) {
      night.engine.step(1);
      if (n === 0) r.first = world.tick;
      r.events.push(JSON.stringify(world.game.happenings));
      r.others.push((["Sal", "Vince"] as const).map((m) => `${world.men[m].action}#${world.men[m].variant}@${world.men[m].actionSince}..${world.men[m].actionUntil}|${world.men[m].lineId}`).join(" "));
      const s = world.men.Donnie;
      const key = `${s.action}#${s.variant}@${s.actionSince}..${s.actionUntil}`;
      r.his.push(`${key}|${s.lineId}`);
      r.words.push(["variant", "business"].map((x) => random.stream(`donnie.${x}`).save().join(",")).join(" "));
      if (key !== was && s.action !== "idle") r.starts.push({ action: s.action, variant: s.variant, since: s.actionSince, until: s.actionUntil });
      was = key;
      if (s.heldBusiness) r.held.push({ tick: world.tick, at: s.heldBusiness.at, action: s.heldBusiness.action, until: s.heldBusiness.until });
      if (world.tick % k === 0 && swapOwedAt(s, world.tick, k)) r.owed.push(world.tick);
      if (stop?.(r, world.tick)) break;
    }
    return r;
  } finally {
    SIP_HOLD.steps = STEPS;
  }
};
const unlike = (a: readonly string[], b: readonly string[], first: number): number[] => a.flatMap((x, i) => (x === b[i] ? [] : [first + i]));
const names = (starts: readonly Start[]): string[] => starts.map((x) => `${x.action}#${x.variant}`);

describe("Donnie's sip kept past his swap: the night beside today's (the control: nothing kept)", () => {
  beforeAll(async () => { await readTheList(); });

  // MEASURED on ABC 85f9888b: [seed, ticks read, the pick's tick, the sip's first tick with the hold, its length].
  for (const [seed, ticks, pick, begun, long] of [[2, 13_200, 12352, 12396, 136], [3, 15_200, 14260, 14328, 136]] as const)
    it(`seed ${seed}: one start of his moves (sip #1 ${pick}..${pick + long} to ${begun}..${begun + long}); the game's events, the other men, his streams and his starts' order are the control's`, () => {
      const control = run(seed, ticks, 0);
      const hold = run(seed, ticks, STEPS);
      expect(STEPS).toBe(30);
      // The control keeps nothing; it is today's night: his sip begins on the pick's tick, inside the swap's time.
      expect(control.held).toEqual([]);
      expect(control.starts.filter((x) => x.since === pick)).toEqual([{ action: "sip", variant: 1, since: pick, until: pick + long }]);
      expect(control.owed).toContain(pick - k);
      // THE SAME POKER: every happening of the game, on its tick, byte for byte.
      expect(hold.events.length).toBe(ticks);
      expect(control.first + ticks, "read past his next start").toBeGreaterThan(pick + 4 * long);
      expect(unlike(hold.events, control.events, control.first)).toEqual([]);
      expect(hold.events.join("\n")).toBe(control.events.join("\n"));
      // THE OTHER MEN: each one's action, variant, first and last tick and his line, on every tick.
      expect(unlike(hold.others, control.others, control.first)).toEqual([]);
      // NO DRAW MOVES: the words of his variant stream and of his business stream, read after every tick.
      expect(unlike(hold.words, control.words, control.first)).toEqual([]);
      // HIS STARTS: the same actions with the same variants, in the same order, as many; no start twice.
      expect(names(hold.starts)).toEqual(names(control.starts));
      expect(new Set(hold.starts.map((x) => x.since)).size).toBe(hold.starts.length);
      // ONE START MOVES, with its end: the sip the pick chose, to the first step past the swap's time.
      const moved = hold.starts.flatMap((x, i) => (x.since === control.starts[i]!.since && x.until === control.starts[i]!.until ? [] : [[control.starts[i]!, x]]));
      expect(moved).toEqual([[{ action: "sip", variant: 1, since: pick, until: pick + long }, { action: "sip", variant: 1, since: begun, until: begun + long }]]);
      // The choice is made on the pick's tick and kept on his slice to the step it begins; nothing after.
      expect(hold.held[0]).toEqual({ tick: pick, at: pick, action: "sip", until: pick + STEPS * k });
      expect(hold.held.map((x) => x.tick)).toEqual(Array.from({ length: begun - pick }, (_, i) => pick + i));
      expect(new Set(hold.held.map((x) => `${x.at} ${x.action} ${x.until}`)).size).toBe(1);
      // The swap's time is whole before it: owed on every step from the pick to the step before the sip, not on the sip's.
      for (let t = pick; t < begun; t += k) expect(hold.owed, `the swap's time on tick ${t}`).toContain(t);
      expect(hold.owed).not.toContain(begun);
      expect(begun - pick).toBeLessThanOrEqual(STEPS * k);
      // EQUAL AGAIN: his slice differs from the pick's tick to the tick before his next start and on no other.
      const next = control.starts[control.starts.findIndex((x) => x.since === pick) + 1]!;
      expect(next.since).toBeGreaterThanOrEqual(begun + long);
      const differs = unlike(hold.his, control.his, control.first);
      expect(differs).toEqual(Array.from({ length: next.since - pick }, (_, i) => pick + i));
      console.log(`MEASURED seed ${seed}, ${ticks} ticks, hold of ${STEPS} steps beside none: the game's happenings unlike on ${unlike(hold.events, control.events, control.first).length} ticks; Sal and Vince on 0; his two streams' words on 0; his starts ${hold.starts.length} and ${control.starts.length}, moved ${moved.length} (sip #1 ${pick}..${pick + long} to ${begun}..${begun + long}); kept on his slice ticks ${hold.held[0]!.tick} to ${hold.held.at(-1)!.tick}; his slice unlike on ticks ${differs[0]} to ${differs.at(-1)} (${differs.length}), his next start ${next.action} on ${next.since} in both.`);
    }, 240000);

  it("seed 1987: no sip of his falls in a swap's time; nothing is kept and the night is the control's on every tick", () => {
    const ticks = 30_000;
    const control = run(1987, ticks, 0);
    const hold = run(1987, ticks, STEPS);
    expect(hold.held).toEqual([]);
    expect(hold.owed.length).toBeGreaterThan(0);
    expect(unlike(hold.events, control.events, control.first)).toEqual([]);
    expect(unlike(hold.others, control.others, control.first)).toEqual([]);
    expect(unlike(hold.his, control.his, control.first)).toEqual([]);
    expect(unlike(hold.words, control.words, control.first)).toEqual([]);
    expect(hold.starts).toEqual(control.starts);
    console.log(`MEASURED seed 1987, ${ticks} ticks: steps of his rest that are a swap's ${hold.owed.length}; picks kept 0; ticks unlike 0; his starts ${hold.starts.length}.`);
  }, 240000);

  // THE SIP THAT HAS NO TIME (the lead's B10753, Dec 17, 2026: "The optional sip should be skipped if there isn't
  // time to finish it before the next real action. No forced drink or retiming of play"). Seed 1987, his ask's end
  // on 98504: today the sip begins there, on his swap's first step, and cuts it. With the hold the swap is drawn
  // whole and the pick is kept to 98624; a sip begun past the swap would run into his turn (98680), so the game's
  // own gate for a business (src/scenes/men/known.ts, `businessGate`) does not begin it. It is not taken: one start
  // of his fewer in that time, nothing forced, and his bet is on its own tick.
  it("seed 1987, the sip picked on 98504 has no time after his swap before his turn: it is kept, not begun and gone; the control begins it on the swap; his bet on 98820 and the game are the control's", () => {
    const ticks = 98_900, PICKED = 98504, KEPT_TO = 98624, BET = 98820;
    const control = run(1987, ticks, 0);
    const hold = run(1987, ticks, STEPS);
    const between = (r: Read): Start[] => r.starts.filter((x) => x.since >= PICKED && x.since < BET);
    expect(between(control), "the control: the sip on the ask's end, over the swap").toEqual([{ action: "sip", variant: 0, since: PICKED, until: 98648 }]);
    expect(between(hold), "with the hold nothing of his begins from the pick to his bet").toEqual([]);
    const kept = hold.held.filter((x) => x.at === PICKED);
    expect(kept[0], "the pick is kept from its own tick").toEqual({ tick: PICKED, at: PICKED, action: "sip", until: KEPT_TO });
    expect(kept.map((x) => x.tick), "kept on every tick, the same pick").toEqual(Array.from({ length: kept.length }, (_, i) => PICKED + i));
    const last = kept[kept.length - 1]!.tick;
    expect(last >= KEPT_TO && last < KEPT_TO + k, `the pick's last tick ${last}: its last step, then off his slice`).toBe(true);
    expect(hold.held.filter((x) => x.tick > last && x.tick < BET), "nothing is kept after it before his bet").toEqual([]);
    const swap = hold.owed.filter((t) => t >= PICKED && t < BET);
    expect([swap[0], swap.length > 0 && swap[swap.length - 1]! < KEPT_TO], "the swap's steps are from the pick's tick and end before the pick's last step").toEqual([PICKED, true]);
    const bet = (r: Read): Start | undefined => r.starts.find((x) => x.since >= BET);
    expect([bet(control), bet(hold)], "his bet, the game's order, on its own tick in both").toEqual([{ action: "push a bet", variant: 0, since: BET, until: 98912 }, { action: "push a bet", variant: 0, since: BET, until: 98912 }]);
    const eventsUnlike = unlike(hold.events, control.events, control.first), othersUnlike = unlike(hold.others, control.others, control.first);
    expect(eventsUnlike, "the game's happenings are the control's on every tick").toEqual([]);
    console.log(`MEASURED seed 1987, ${ticks} ticks: the pick on ${PICKED} kept ticks ${kept[0]!.tick} to ${last}; the swap's steps ${swap[0]} to ${swap[swap.length - 1]}; the control's sip ${PICKED}..98648; his starts with the hold ${hold.starts.length}, the control ${control.starts.length}; his sips ${hold.starts.filter((x) => x.action === "sip").length}, the control ${control.starts.filter((x) => x.action === "sip").length}; ticks the game's happenings are unlike ${eventsUnlike.length}; ticks the other two men are unlike ${othersUnlike.length}${othersUnlike.length ? ` (first ${othersUnlike[0]})` : ""}.`);
  }, 600000);

  // A THING OF THE GAME COMES FIRST. The same night, seed 2, the same pick on 12352, read only as far as each row
  // needs. The kept pick is taken off his slice on the step his rest ends, and it is gone: he rests again inside
  // its time and nothing begins; his next sip is a pick of its own, begun on the tick it is picked.
  const PICK = 12352, BEGUN = 12396, LONG = 136;
  const sipsIn = (r: Read, from: number, to: number): number[] => r.starts.filter((x) => x.action === "sip" && x.since >= from && x.since <= to).map((x) => x.since);
  const hisAt = (r: Read, tick: number): string => r.his[tick - r.first]!;

  it("seed 2, cards thrown at him while the sip is kept (his \"lean in\" on 12364): the pick is off his slice on that step, nothing begins in its time though he rests in it again, and his next sip is a new pick", () => {
    const thingAt = 12360, leanAt = 12364, cap = 24_000;
    const script = [{ tick: thingAt, moves: [{ do: "thing", name: "hands.cards.donnie", man: "Donnie" }] }];
    // Read to his next sip's first tick (bounded), and a step past it.
    let nextSip = 0;
    const hit = run(2, cap, STEPS, script, (r, tick) => {
      const last = r.starts.at(-1);
      if (!nextSip && last && last.action === "sip" && last.since > PICK) nextSip = last.since;
      return nextSip > 0 && tick >= nextSip + k;
    });
    // The pick is made and kept as in the plain night, to the tick before his lean.
    expect(hit.held[0]).toEqual({ tick: PICK, at: PICK, action: "sip", until: PICK + STEPS * k });
    expect(hit.held.map((x) => x.tick)).toEqual(Array.from({ length: leanAt - PICK }, (_, i) => PICK + i));
    // A start of his own that the game asked of him ends his rest on 12364: the pick is off his slice on that step.
    expect(hisAt(hit, leanAt).startsWith(`lean in#0@${leanAt}..`)).toBe(true);
    const lean = hit.starts.find((x) => x.since === leanAt)!;
    // IT IS GONE, NOT LATE: he rests again inside the kept pick's time (its last tick is 12472) and on the step
    // the plain night begins it he is in his lean; no sip begins there, nor on any tick to his next business.
    expect(lean.until).toBeLessThan(PICK + STEPS * k);
    expect(hisAt(hit, lean.until).startsWith(`idle#0@${lean.until}..`), `his rest on tick ${lean.until}`).toBe(true);
    expect(hisAt(hit, PICK + STEPS * k).startsWith("idle#"), "he rests on the kept pick's last tick").toBe(true);
    expect(hit.held.filter((x) => x.tick >= leanAt)).toEqual([]);
    expect(nextSip, `no later sip of his in ${cap} ticks`).toBeGreaterThan(0);
    expect(sipsIn(hit, PICK, nextSip - 1)).toEqual([]);
    expect(nextSip).toBeGreaterThan(PICK + STEPS * k + LONG);
    // HIS NEXT SIP IS GENUINE: other starts of his lie between, it begins on a step of his from his rest, and no
    // pick was on his slice before it; no start of his comes twice.
    const between = hit.starts.filter((x) => x.since > lean.since && x.since < nextSip);
    expect(between.length).toBeGreaterThanOrEqual(1);
    expect(nextSip % k).toBe(0);
    expect(hisAt(hit, nextSip - 1).startsWith("idle#")).toBe(true);
    expect(new Set(hit.starts.map((x) => x.since)).size).toBe(hit.starts.length);
    console.log(`MEASURED seed 2, hands.cards.donnie on tick ${thingAt}: the pick kept ticks ${hit.held[0]!.tick} to ${hit.held.at(-1)!.tick}; his lean in ${lean.since}..${lean.until}; his rest from ${lean.until} inside the pick's time (to ${PICK + STEPS * k}): no start; his starts after the lean: ${between.slice(0, 5).map((x) => `${x.action}#${x.variant} ${x.since}`).join(", ")}${between.length > 5 ? `, … (${between.length})` : ""}; his next sip #${hit.starts.at(-1)!.variant} begins on ${nextSip}, no pick kept before it.`);
  }, 240000);

  it("seed 2, a peanut hits him and his line begins on the very step the kept sip would begin (12396): it does not begin, the pick is off his slice; the wrong thing (said to Sal) changes nothing", () => {
    const thingAt = 12360, to = 12600;
    const hit = run(2, to, STEPS, [{ tick: thingAt, moves: [{ do: "thing", name: "hands.peanut.donnie", man: "Donnie" }] }]);
    // Kept through the swap's whole time, as in the plain night.
    expect(hit.held.map((x) => x.tick)).toEqual(Array.from({ length: BEGUN - PICK }, (_, i) => PICK + i));
    // On 12396 he is saying his line: his rest's own action, no sip, and the pick is gone with nothing begun after.
    const on = hisAt(hit, BEGUN);
    expect(on.startsWith("idle#") && !on.endsWith("|null"), `his slice on ${BEGUN}: ${on}`).toBe(true);
    expect(sipsIn(hit, PICK, hit.first + to - 1)).toEqual([]);
    expect(hit.held.filter((x) => x.tick >= BEGUN)).toEqual([]);
    // The line is over inside the read and he rests with no line: still nothing begins from the old pick.
    expect(hit.his.slice(BEGUN - hit.first).some((x) => x.startsWith("idle#") && x.endsWith("|null"))).toBe(true);
    // THE WRONG THING: the player's hand on Sal's head on the same tick. Donnie's sip begins on its step.
    const other = run(2, BEGUN + LONG + k, STEPS, [{ tick: thingAt, moves: [{ do: "thing", name: "hands.head.sal", man: "Sal" }] }]);
    expect(other.held.map((x) => x.tick)).toEqual(Array.from({ length: BEGUN - PICK }, (_, i) => PICK + i));
    expect(sipsIn(other, PICK, BEGUN + LONG)).toEqual([BEGUN]);
    expect(other.starts.find((x) => x.since === BEGUN)).toEqual({ action: "sip", variant: 1, since: BEGUN, until: BEGUN + LONG });
    console.log(`MEASURED seed 2, hands.peanut.donnie on tick ${thingAt}: the pick kept ticks ${PICK} to ${hit.held.at(-1)!.tick}; his slice on ${BEGUN}: ${on}; sips of his to tick ${hit.first + to - 1}: 0. hands.head.sal on the same tick: his sip ${BEGUN}..${BEGUN + LONG}.`);
  }, 240000);
});
