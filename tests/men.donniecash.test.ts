// MONEY THE PLAYER THREW THAT REACHES DONNIE (the lead's B8605, Dec 16, 2026: "extend the real tick 30
// stack.You.14 path from Vince to Donnie (C10.05 Vince only), keep both tiers ... prove correct ownership and no
// duplicated dollars with the real event").
// Played on the real engine and the real systems, night.later, seed 1987, the hands' own scripted take and toss of
// the top stack of the player's pile at Donnie (as tests/men.storycash.test.ts does at Vince). Two throws:
//   RUNNING  asked at tick 30: the stack is his 7 ticks before his own "ante" begins, whose reach has his right arm.
//   ALONE    asked at tick 560: the antes are in, the game waits for the player, Donnie sits idle.
// Read on every tick: the game's happenings, the game's count by seat and pot, and every stack and roll on the table.
// BEFORE (MEASURED on lead/gameplay 6d1c26d881, RUNNING, film): the stack waited at his hold point +159 to +246
// with his right index 120 to 244 mm from it (his right arm was the ante's), and his right wrist went 126.3 mm in
// the one step +262. The stack is his left hand's now (src/scenes/donnie/built/cashhold.ts).
// Every reading is in ticks.
import { describe, expect, test } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { CASH_EVENT, donnieCashPoseAt } from "../src/scenes/donnie/built/cashhold";
import { leftCashPoseAt } from "../src/scenes/men/cashhold";
import { CASH_ARM, cashPoseAt, cashPoseId } from "../src/scenes/men/cashplay";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { cashWhatOf } from "../src/scenes/table/cashkept";
import { moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";
import { halfOf } from "../src/scenes/table/things";

const clock = clockNumbers(config);
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const EVENT = "hands.cash.donnie";
const STACK = "stack.You.14";
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
/** Ticks played after the throw is asked. MEASURED: the hit 157 after, the stack on his pile 277 after. */
const PLAYED = 420;
/** The men's bar for a wrist's body step (tests/helpers/guardbones.ts; the men's builder's term for this hand). */
const STEP_BAR_M = 0.06;

const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const all = (v: number[]) => v.reduce((a, b) => a + b, 0);

interface Run {
  from: number;
  before: { game: number[]; table: number[]; money: number; things: number };
  /** Per tick after the ask: the game's count (seats, pot), the table's (seats, pot), all money things' worth and number. */
  game: number[][];
  table: number[][];
  money: number[];
  things: number[];
  hit: number;
  spends: { at: number; e: Extract<GameEvent, { kind: "money_spent" }>; with: string[] }[];
  refused: number;
  events: string[];
  lines: { at: number; id: string; speaker: string }[];
  /** The stack on every tick: owner, where, its id's number on the table. */
  way: { at: number; owner: string | null; where: string; copies: number; inPot: boolean; hisAnte: boolean }[];
  kept: { from: number; leaves: number; lands: number } | null;
  /** His actions' starts, by tick after the ask. */
  starts: { at: number; action: string; args: string }[];
  antePaid: number;
  /** The ticks the left hand's pose is given, and those its share is whole. */
  pose: { from: number; to: number; whole: number } | null;
  worlds: World[];
}

type Receiver = "Vince" | "Donnie";
const play = (lead: number, man: Receiver = "Donnie"): Run => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  n.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
  n.engine.step(lead);
  const gameOf = () => [...SEATS.map((s) => world.game.view!.seats[s].stacks), world.game.view!.potStacks];
  const tableOf = () => [...SEATS.map((s) => sum(moneyOf(world.things, s))), sum(potOf(world.things))];
  const moneyThings = () => world.things.list.filter((t) => t.kind === "stack" || t.kind === "roll");
  const eyes = tablePort.layout(world).menEyes[man];
  hands.add([{ do: "take", hand: "left", thing: STACK }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
  const from = world.tick;
  const ev0 = n.set.shop.dispatchedEvents().length;
  const run: Run = {
    from, before: { game: gameOf(), table: tableOf(), money: sum(moneyThings()), things: moneyThings().length },
    game: [], table: [], money: [], things: [], hit: -1, spends: [], refused: 0, events: [], lines: [], way: [], kept: null, starts: [], antePaid: -1, pose: null, worlds: [],
  };
  let was = "";
  for (let i = 0; i < PLAYED; i++) {
    n.engine.step(1);
    const at = world.tick - from;
    const said = world.game.happenings as GameEvent[];
    for (const e of said) {
      if (e.kind === "money_spent") run.spends.push({ at, e, with: said.filter((x) => x !== e).map((x) => x.kind) });
      if (e.kind === "move_refused") run.refused++;
      if (e.kind === "ante_paid" && e.seat === man && run.antePaid < 0) run.antePaid = at;
    }
    for (const h of world.things.happened) if (h.id === STACK && h.what === "hit" && h.on === man && run.hit < 0) run.hit = at;
    for (const l of world.talk.started) run.lines.push({ at, id: l.lineId, speaker: l.speaker });
    run.game.push(gameOf());
    run.table.push(tableOf());
    run.money.push(sum(moneyThings()));
    run.things.push(moneyThings().length);
    const t = world.things.list.find((x) => x.id === STACK)!;
    run.way.push({ at, owner: t.owner, where: String(t.where), copies: world.things.list.filter((x) => x.id === STACK).length,
      inPot: potOf(world.things).includes(t), hisAnte: t.data.mvSeat === man && t.data.mvKind === "ante" });
    if (t.data.keptBy === man && !run.kept) run.kept = { from: at, leaves: Number(t.data.keptLeaves) - from, lands: -1 };
    if (run.kept && run.kept.lands < 0 && at > run.kept.leaves && t.data.path !== true) run.kept.lands = at;
    const s = world.men[man];
    const key = `${s.action}@${s.actionSince}`;
    if (key !== was) { run.starts.push({ at: s.actionSince - from, action: s.action, args: (s.args ?? []).join(",") }); was = key; }
    const mine = leftCashPoseAt(world, man, world.tick, K);
    if (mine) {
      if (!run.pose) run.pose = { from: at, to: at, whole: 0 };
      run.pose.to = at;
      if (mine.R.share === 1) run.pose.whole++;
    }
    if (run.hit >= 0 && at >= run.hit - 2 * K && world.tick % K === 0) run.worlds.push(structuredClone(world));
  }
  run.events = n.set.shop.dispatchedEvents().slice(ev0).map((e) => e.event);
  return run;
};

const CASES = [
  { name: "RUNNING", lead: 30 },
  { name: "ALONE", lead: 560 },
] as const;
const played = CASES.map((c) => ({ ...c, run: play(c.lead) }));

describe("money the player threw reaches Donnie: the real event, whose it is, and no dollar twice", () => {
  for (const c of played) {
    const r = c.run;
    test(`${c.name}: the table says it hit him once, the shop says ${EVENT} once, the game takes ONE spend of one stack to Donnie named for the thing, and refuses none`, () => {
      expect(r.hit).toBeGreaterThan(0);
      expect(r.events.filter((e) => e === EVENT).length).toBe(1);
      expect(r.events.filter((e) => e.startsWith("hands.cash.") && e !== EVENT)).toEqual([]);
      expect(r.spends.length).toBe(1);
      const { at, e } = r.spends[0]!;
      expect([e.to, e.stacks, e.dollars, e.what]).toEqual(["Donnie", 1, config.game.stackValue, cashWhatOf(STACK)]);
      expect(at - r.hit).toBeGreaterThanOrEqual(0);
      expect(at - r.hit).toBeLessThanOrEqual(2);
      expect(r.refused).toBe(0);
      console.log(`MEASURED ${c.name}: hit +${r.hit}, spend +${at}, the stack his from +${r.kept?.from}, leaves his hand +${r.kept?.leaves}, lies on his pile +${r.kept?.lands}; the shop's events: ${r.events.join(", ")}`);
    });

    test(`${c.name}: OWNERSHIP: on the spend's tick the game has one stack less for the player and one more for Donnie and nothing else moves; the stack is Donnie's from the table's next step, never the player's again, never on the floor, and lies in his pile at the end`, () => {
      const { at, with: beside } = r.spends[0]!;
      // Nothing else the game said on the spend's tick moves money, so the difference of the two counts is the spend's alone.
      console.log(`MEASURED ${c.name}: beside the spend on its tick the game said: ${beside.join(", ") || "nothing"}`);
      expect(beside.filter((kind) => kind !== "thing_done")).toEqual([]);
      const was = at >= 2 ? r.game[at - 2]! : r.before.game;
      const now = r.game[at - 1]!;
      expect(now).toEqual([was[0]! - 1, was[1], was[2], was[3]! + 1, was[4]]);
      for (const w of r.way) {
        expect(w.copies, `+${w.at}`).toBe(1);
        if (w.at <= at) expect(w.owner, `+${w.at}`).toBe("You");
        else expect([w.owner, w.where === "floor"], `+${w.at}`).toEqual(["Donnie", false]);
      }
      const k = r.kept!;
      expect(k).not.toBeNull();
      expect(k.from).toBe(at + 1);
      expect(k.leaves).toBeGreaterThan(k.from);
      expect(k.lands).toBeGreaterThan(k.leaves);
      expect(r.way[r.way.length - 1]!.where).toBe("table");
    });

    test(`${c.name}: NO DOLLAR TWICE: on every tick the game's seats and pot sum to what they were, the stacks and rolls on the table are as many and worth as much, and at the end the table is the game's count seat by seat`, () => {
      const whole = all(r.before.game);
      const off: number[] = [];
      for (let i = 0; i < PLAYED; i++) if (all(r.game[i]!) !== whole || r.money[i] !== r.before.money || r.things[i] !== r.before.things) off.push(i + 1);
      console.log(`MEASURED ${c.name}: ${PLAYED} ticks; the game's whole ${whole} stacks, the table's stacks and rolls ${r.before.things} things worth ${r.before.money}; ticks either was another: ${off.length}; before (You/Sal/Vince/Donnie + pot) the game ${r.before.game}, at the end the game ${r.game[PLAYED - 1]}, the table ${r.table[PLAYED - 1]}`);
      expect(off).toEqual([]);
      expect(r.before.table).toEqual(r.before.game);
      expect(r.table[PLAYED - 1]).toEqual(r.game[PLAYED - 1]);
      expect(all(r.table[PLAYED - 1]!)).toBe(whole);
    });

    test(`${c.name}: the story: C10.05 is Vince's line for his own catch and is not said; Donnie has no line for it`, () => {
      console.log(`MEASURED ${c.name} lines: ${r.lines.map((l) => `+${l.at} ${l.id} ${l.speaker}`).join(", ") || "none"}`);
      expect(cashPoseId("Vince")).toBe("C10.05");
      expect(cashPoseId("Donnie")).toBe(EVENT);
      expect(CASH_EVENT).toBe(EVENT);
      expect(r.lines.filter((l) => l.id.startsWith("C10.05") || l.id === "C10.06" || l.id === "C10.06a")).toEqual([]);
    });
  }

  test("RUNNING is the interrupted one: his own ante is paid and its action begins while the stack waits in his hand, and ends after the stack left it; ALONE no action of the game's is his in that time", () => {
    const [running, alone] = [played[0].run, played[1].run];
    const ante = running.starts.find((s) => s.action === "ante")!;
    expect(ante).toBeDefined();
    expect(running.antePaid).toBeGreaterThan(running.kept!.from);
    expect(ante.at).toBeGreaterThan(running.kept!.from);
    expect(ante.at).toBeLessThan(running.kept!.leaves);
    const after = running.starts.find((s) => s.at > ante.at)!;
    expect(after.at).toBeGreaterThan(running.kept!.leaves);
    const during = alone.starts.filter((s) => s.at >= alone.kept!.from && s.at < alone.kept!.leaves);
    expect(during.map((s) => `${s.action} ${s.args}`)).toEqual([`lean in ${EVENT}`]);
    console.log(`MEASURED RUNNING: his ante paid +${running.antePaid}, "ante" +${ante.at} to +${after.at} (then ${after.action}); the stack in his hand +${running.kept!.from} to +${running.kept!.leaves}. ALONE: his starts ${alone.starts.map((s) => `${s.action}@+${s.at}`).join(", ")}`);
  });

  test("the left hand's pose: given from the table's first step with the stack his until the men's pose ends, whole while the stack waits; none with cards held in that hand or a thing carried in it", () => {
    for (const c of played) {
      const p = c.run.pose!;
      expect(p).not.toBeNull();
      expect(p.from).toBe(c.run.kept!.from);
      expect(p.whole).toBeGreaterThanOrEqual(c.run.kept!.leaves - c.run.kept!.from - CASH_ARM.inSteps * K);
      expect(p.to - c.run.kept!.leaves).toBeLessThanOrEqual(CASH_ARM.outSteps * K);
      console.log(`MEASURED ${c.name}: the left hand's pose +${p.from} to +${p.to}, whole on ${p.whole} ticks`);
    }
    const w = played[1].run.worlds.find((x) => donnieCashPoseAt(x, x.tick, K)?.R.share === 1)!;
    expect(donnieCashPoseAt(w, w.tick, K)).toEqual(cashPoseAt(w, "Donnie", w.tick, K));
    const held = structuredClone(w);
    held.men.Donnie.cards = "held";
    expect(donnieCashPoseAt(held, held.tick, K)).toBeNull();
    const carrying = structuredClone(w);
    (carrying.men.Donnie as unknown as { carried: { hand: string }[] }).carried = [{ hand: "L" }];
    expect(donnieCashPoseAt(carrying, carrying.tick, K)).toBeNull();
    expect(donnieCashPoseAt(w, w.tick, 0)).toBeNull();
  });

});

// Both receivers can be midway through paying the ante with the right hand
// when the player's money arrives. Test both rigs against the very same throw.
for (const man of ["Donnie", "Vince"] as const) {
  const runs = man === "Donnie" ? played : CASES.map(c => ({ ...c, run: play(c.lead, man) }));
  if (man === "Vince") for (const { name, run: r } of runs) {
    test(`${name}: Vince takes one stack once; the C10.05 line does not move it again or claim his occupied hand`, () => {
      expect(r.hit).toBeGreaterThan(0);
      expect(r.refused).toBe(0);
      expect(r.spends).toHaveLength(1);
      const { at, e } = r.spends[0]!;
      expect(e).toMatchObject({ to: man, stacks: 1, dollars: config.game.stackValue, what: cashWhatOf(STACK) });
      expect(r.events.filter(x => x.startsWith("hands.cash."))).toEqual(["hands.cash.vince"]);
      expect(r.lines.filter(x => x.id === "C10.05").map(x => x.speaker)).toEqual([man]);
      expect(r.kept?.from).toBe(at + 1);
      expect(r.kept!.lands).toBeGreaterThan(r.kept!.leaves);
      // With the early throw he pays his ante from the top of the pile on
      // which the stack has just landed. The later throw is his to keep.
      const ante = name === "RUNNING" ? r.antePaid : Infinity;
      if (name === "RUNNING") {
        expect(ante).toBeGreaterThan(r.kept!.lands);
        expect(r.way[r.kept!.lands - 1]).toMatchObject({ owner: man, where: "table", inPot: false });
        expect(r.way[ante - 1]).toMatchObject({ owner: null, inPot: true, hisAnte: true });
        const before = r.game[ante - 2]!;
        expect(r.game[ante - 1]).toEqual([before[0], before[1], before[2]! - 1, before[3], before[4]! + 1]);
      } else expect(r.antePaid).toBe(-1);
      for (const x of r.way) {
        expect([x.copies, x.owner, x.inPot, x.where === "floor"], `+${x.at}`).toEqual([
          1, x.at <= at ? "You" : x.at < ante ? man : null, x.at >= ante, false,
        ]);
      }
      console.log("MEASURED", name, "Vince: spend", at, "lands", r.kept!.lands, "ante", r.antePaid,
        "final table and game", r.table.at(-1), r.game.at(-1));
      expect(r.way.at(-1)?.where).toBe("table");
      expect(r.game.every(g => all(g) === all(r.before.game))).toBe(true);
      expect(r.money.every(v => v === r.before.money)).toBe(true);
      expect(r.things.every(n => n === r.before.things)).toBe(true);
      expect(r.table.at(-1)).toEqual(r.game.at(-1));
      const contact = r.worlds.find(w => leftCashPoseAt(w, man, w.tick, K)?.R.share === 1)!;
      const busy = structuredClone(contact);
      busy.men[man].cards = "held";
      expect(leftCashPoseAt(busy, man, busy.tick, K)).toBeNull();
      const carrying = structuredClone(contact);
      Object.assign(carrying.men[man], { carried: [{ hand: "L" }] });
      expect(leftCashPoseAt(carrying, man, carrying.tick, K)).toBeNull();
    });
  }
  for (const tier of ["rough", "film"] as const) {
    test(`DRAWN, ${man}, ${tier}: left index on the stack, smooth wrists, rigid bones, no duplicate catch, no draw writes, identical seek`, async () => {
      const seated = await seatThree(tier, true);
      try {
        const m = seated.men[man];
        const at = (name: string) => { m.root.updateMatrixWorld(true); return m.root.getObjectByName(name)!.getWorldPosition(new Vector3()); };
        const bones = () => [at("upper_arm_L").distanceTo(at("forearm_L")), at("forearm_L").distanceTo(at("hand_L"))];
        for (const c of runs) {
          const k = c.run.kept!;
          let miss = 0, hits = 0, peakL = 0, peakLAt = 0, peakR = 0, peakRAt = 0, cash = 0, longer = 0, rightNearest = Infinity;
          let prevL: Vector3 | undefined, prevR: Vector3 | undefined, rest: number[] | undefined;
          let again: { w: World; tip: Vector3 } | undefined;
          for (const w of c.run.worlds) {
            const tickAt = w.tick - c.run.from;
            const p = leftCashPoseAt(w, man, w.tick, K);
            const was = JSON.stringify([w.men[man], w.things.list.find((x) => x.id === STACK), w.game.view]);
            const { order } = m.drawAt(w, w.tick) as { order: string[] };
            expect(JSON.stringify([w.men[man], w.things.list.find((x) => x.id === STACK), w.game.view]), `+${tickAt}`).toBe(was);
            if (p) { expect(order, `+${tickAt}`).toContain("cash"); expect(order, `+${tickAt}`).not.toContain("line"); cash++; }
            else expect(order, `+${tickAt}`).not.toContain("cash");
            const L = at("hand_L"), R = at("hand_R");
            if (prevL && L.distanceTo(prevL) > peakL) { peakL = L.distanceTo(prevL); peakLAt = tickAt; }
            if (prevR && R.distanceTo(prevR) > peakR) { peakR = R.distanceTo(prevR); peakRAt = tickAt; }
            prevL = L; prevR = R;
            const len = bones();
            if (!rest) rest = len;
            longer = Math.max(longer, len[0]! - rest[0]!, len[1]! - rest[1]!);
            const t = w.things.list.find((x) => x.id === STACK)!;
            const top = new Vector3(t.p[0], t.p[1] + halfOf(t), t.p[2]);
            // In his hand and the way on over: the stack is at his hold point, the pose whole.
            if (tickAt < k.from + CASH_ARM.inSteps * K || tickAt >= k.leaves) continue;
            expect(p?.R.share, `+${tickAt}`).toBe(1);
            const tip = at("index_3_L");
            miss = Math.max(miss, tip.distanceTo(top));
            rightNearest = Math.min(rightNearest, at("index_3_R").distanceTo(top));
            if (!again) again = { w, tip };
            hits++;
          }
          console.log(`MEASURED ${c.name} ${tier}: ${c.run.worlds.length} body steps drawn, the left hand's pose on ${cash}; left index on the stack's top on ${hits} steps, ${(miss * 1000).toFixed(2)} mm off at the most; left wrist's longest step ${(peakL * 1000).toFixed(1)} mm (+${peakLAt}), right wrist's ${(peakR * 1000).toFixed(1)} mm (+${peakRAt}); the left upper arm and forearm at the most ${(longer * 1000).toFixed(3)} mm longer than on the first step; the right index ${(rightNearest * 1000).toFixed(0)} mm from the stack at the nearest in that time`);
          // The whole wait but the way on: every body step from the ninth to the last before it leaves.
          expect(hits).toBeGreaterThanOrEqual(Math.floor((k.leaves - (k.from + CASH_ARM.inSteps * K)) / K));
          expect(hits).toBeGreaterThan(0);
          expect(miss).toBeLessThan(0.001);
          expect(rightNearest).toBeGreaterThan(0.03);
          expect(peakL).toBeLessThanOrEqual(STEP_BAR_M);
          expect(peakR).toBeLessThanOrEqual(STEP_BAR_M);
          expect(longer).toBeLessThan(0.0001);
          const last = c.run.worlds[c.run.worlds.length - 1]!;
          m.drawAt(last, last.tick);
          m.drawAt(again!.w, again!.w.tick);
          expect(at("index_3_L").distanceTo(again!.tip)).toBeLessThan(0.00001);
        }
      } finally {
        seated.leave();
      }
    }, 180000);
  }
}
