// MONEY THE PLAYER THREW THAT REACHES SAL: HIS BODY'S OWN ANSWER (the lead's B8596, Dec 16, 2026: "ensure Sal's
// cash hit gives a specific directed reaction and changes no ownership. Provide actual physical toss coverage for
// that event against an isolated case plus one in a running hand").
// Played on the real engine and the real systems, night.later, seed 1987, the hands' own scripted take and toss of
// the top stack of the player's pile at Sal (as tests/men.storycash.test.ts does at Vince). Two throws:
//   ALONE    asked at tick 560: the antes are in, the game waits for the player, Sal sits idle.
//   RUNNING  asked at tick 30: the stack reaches him inside his call for the antes, and his own ante is due after.
// Each is played twice, with the answer started and with it not started (the name taken out of ANSWER_EVENTS for
// that run: what the puppet did before). Read on every tick: the game's happenings, the game's count by seat and
// pot, and of every stack, roll, bill and card its owner, where it is and its place.
// BEFORE (MEASURED on lead/gameplay 6d1c26d881): hands.cash.sal started no action; his arm went to the stack by
// the line play's pose alone. With the answer started and nothing more, the performance's own hand passed 77 mm
// from the stack at the nearest: so the same pose is laid on his arm inside the answer (sal/built/cashreach.ts).
// Every reading is in ticks.
import { describe, expect, test } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { CASH_EVENT, salCashPoseAt } from "../src/scenes/sal/built/cashreach";
import { performanceAt } from "../src/scenes/sal/built/played";
import builtSeconds from "../src/scenes/sal/built/seconds.json";
import { ANSWER_EVENTS, ANSWER_WAITS, answerSeconds, answerVariant } from "../src/scenes/sal/puppet/actions";

const clock = clockNumbers(config);
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const EVENT = "hands.cash.sal";
const NAME = "sal.answer.hands.cash.sal.1";
const STACK = "stack.You.14";
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const STEPS = (builtSeconds as { steps: Record<string, number> }).steps[NAME]!;
const names = new Set(Object.keys((builtSeconds as { steps: Record<string, number> }).steps));
const MONEY_AND_CARDS = new Set(["stack", "roll", "bill", "card"]);
/** Ticks played after the throw is asked. MEASURED: the hit 160 ticks after, the answer's end 324 after. */
const PLAYED = 420;

interface Run {
  /** Per tick after the throw is asked: the game's happenings, its count, and every stack, roll, bill and card. */
  rows: string[];
  hit: number; spend: number; spends: number; refused: number; events: string[];
  /** The ticks his action was the answer, and the steps of its performance drawn on them. */
  answer: { from: number; to: number; steps: number[]; looks: Set<string> } | null;
  /** The action that follows the answer and its tick. */
  next: { at: number; action: string } | null;
  /** His actions' starts, by tick after the ask. */
  starts: string[];
  kept: { from: number; leaves: number; lands: number } | null;
  /** The ticks the pose of his right hand for the stack is given: by the answer's own reach, and by the line play. */
  pose: { from: number; to: number; whole: number } | null;
  linePose: { from: number; to: number; whole: number } | null;
  /** Ticks both gave one. */
  both: number;
  worlds: World[];
  line: { at: number; id: string }[];
}

const play = (lead: number, on: boolean): Run => {
  const list = ANSWER_EVENTS as string[];
  const waits = ANSWER_WAITS as Record<string, string>;
  // Without: as the puppet was before (the name not in ANSWER_EVENTS and in ANSWER_WAITS: a look, no action).
  if (!on) { list.splice(list.indexOf(EVENT), 1); waits[EVENT] = "as before"; }
  try {
    const n = startNight({ preset: "night.later", seed: 1987 });
    const world = n.engine.world as World;
    const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
    n.setSource({ name: "scripted", gripBlend: 1, at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w) } as unknown as InputSource);
    n.engine.step(lead);
    const eyes = tablePort.layout(world).menEyes.Sal;
    hands.add([{ do: "take", hand: "left", thing: STACK }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
    const from = world.tick;
    const ev0 = n.set.shop.dispatchedEvents().length;
    const run: Run = { rows: [], hit: -1, spend: -1, spends: 0, refused: 0, events: [], answer: null, next: null, starts: [], kept: null, pose: null, linePose: null, both: 0, worlds: [], line: [] };
    let was = "";
    for (let i = 0; i < PLAYED; i++) {
      n.engine.step(1);
      const at = world.tick - from;
      const said: string[] = [];
      for (const e of world.game.happenings as GameEvent[]) {
        said.push(JSON.stringify(e));
        if (e.kind === "money_spent" && e.to === "Sal") { run.spends++; if (run.spend < 0) run.spend = at; }
        if (e.kind === "move_refused") run.refused++;
      }
      for (const h of world.things.happened) if (h.id === STACK && h.what === "hit" && run.hit < 0) run.hit = at;
      for (const l of world.talk.started) run.line.push({ at, id: l.lineId });
      const view = world.game.view!;
      const things = world.things.list.filter((t) => MONEY_AND_CARDS.has(t.kind)).map((t) => `${t.id}:${t.owner}:${String(t.where)}:${t.p.map((v) => v.toFixed(4)).join(",")}`);
      run.rows.push(`${said.join("")}|${SEATS.map((s) => view.seats[s].stacks).join(",")}|${view.potStacks}|${things.join(" ")}`);
      const s = world.men.Sal;
      const answering = s.action === "answer" && s.args?.[0] === EVENT;
      const key = `${s.action}@${s.actionSince - from}`;
      if (key !== was) { run.starts.push(key); was = key; if (run.answer && !answering && !run.next) run.next = { at, action: s.action }; }
      if (answering) {
        const now = performanceAt(s, world.tick, K, names);
        expect(now.name, `tick +${at}`).toBe(NAME);
        if (!run.answer) run.answer = { from: at, to: at, steps: [], looks: new Set() };
        run.answer.to = at;
        if (!run.answer.steps.includes(Math.floor(now.step))) run.answer.steps.push(Math.floor(now.step));
        run.answer.looks.add(String(s.lookAt));
      }
      const t = world.things.list.find((x) => x.id === STACK)!;
      if (t.data.keptBy === "Sal" && !run.kept) run.kept = { from: at, leaves: Number(t.data.keptLeaves) - from, lands: -1 };
      if (run.kept && run.kept.lands < 0 && at > run.kept.leaves && t.data.path !== true) run.kept.lands = at;
      const mine = salCashPoseAt(world, world.tick, K);
      const lines = linePoseAt(world, "Sal", world.tick, K);
      if (mine) {
        expect(mine.id).toBe(EVENT);
        if (!run.pose) run.pose = { from: at, to: at, whole: 0 };
        run.pose.to = at;
        if (mine.R.share === 1) run.pose.whole++;
      }
      if (lines && lines.id === EVENT) {
        if (!run.linePose) run.linePose = { from: at, to: at, whole: 0 };
        run.linePose.to = at;
        if (lines.R.share === 1) run.linePose.whole++;
      }
      if (mine && lines) run.both++;
      if (on && run.hit >= 0 && at >= run.hit - 2 * K && world.tick % K === 0) run.worlds.push(structuredClone(world));
    }
    run.events = n.set.shop.dispatchedEvents().slice(ev0).map((e) => e.event);
    return run;
  } finally {
    if (!on) { list.push(EVENT); delete waits[EVENT]; }
  }
};

const CASES = [
  { name: "ALONE", lead: 560 },
  { name: "RUNNING", lead: 30 },
] as const;
const played = CASES.map((c) => ({ ...c, on: play(c.lead, true), off: play(c.lead, false) }));

describe("money the player threw reaches Sal: his body's own answer", () => {
  test("the name is the last of ANSWER_EVENTS and its seconds are the performance's", () => {
    expect(answerVariant(EVENT)).toBe(ANSWER_EVENTS.length - 1);
    expect(answerSeconds(EVENT)).toBeCloseTo(STEPS / clock.puppetStepHz, 5);
  });

  for (const c of played) {
    test(`${c.name}: the table says it hit him once, the shop says ${EVENT} once, the game takes one spend of one stack and refuses none, with the answer and without`, () => {
      for (const run of [c.on, c.off]) {
        expect(run.hit).toBeGreaterThan(0);
        expect(run.events.filter((e) => e === EVENT).length).toBe(1);
        expect(run.spends).toBe(1);
        expect(run.refused).toBe(0);
        expect(run.kept).not.toBeNull();
      }
      console.log(`MEASURED ${c.name}: hit +${c.on.hit}, spend +${c.on.spend}, the stack his from +${c.on.kept!.from}, leaves his hand +${c.on.kept!.leaves}, lies on his pile +${c.on.kept!.lands}`);
    });

    test(`${c.name}: NO OWNERSHIP IS CHANGED BY THE ANSWER: the game's happenings, its count by seat and pot, and every stack, roll, bill and card (owner, where, place) are the same on every tick with the answer and without`, () => {
      expect(c.on.rows.length).toBe(PLAYED);
      const differ: number[] = [];
      for (let i = 0; i < PLAYED; i++) if (c.on.rows[i] !== c.off.rows[i]) differ.push(i + 1);
      console.log(`MEASURED ${c.name}: ${PLAYED} ticks, ${differ.length} differ${differ.length ? ` (first +${differ[0]})` : ""}; the line after: with ${JSON.stringify(c.on.line)}, without ${JSON.stringify(c.off.line)}`);
      expect(differ).toEqual([]);
      expect(c.on.line).toEqual(c.off.line);
    });

    test(`${c.name}: without the answer no action is started for it; with it the answer starts inside one puppet step of the spend, on its own performance, looking at the player`, () => {
      expect(c.off.answer).toBeNull();
      const a = c.on.answer!;
      expect(a).not.toBeNull();
      expect(a.from - c.on.spend).toBeGreaterThanOrEqual(0);
      expect(a.from - c.on.spend).toBeLessThanOrEqual(K);
      expect([...a.looks]).toEqual(["You"]);
      expect(a.steps[0]).toBe(0);
      for (let i = 1; i < a.steps.length; i++) expect(a.steps[i]).toBe(a.steps[i - 1]! + 1);
      console.log(`MEASURED ${c.name}: answer +${a.from} to +${a.to}, steps 0 to ${a.steps[a.steps.length - 1]} of ${STEPS}; then ${c.on.next ? `${c.on.next.action} at +${c.on.next.at}` : "nothing inside the run"}; his starts with: ${c.on.starts.join(" ")}; without: ${c.off.starts.join(" ")}`);
    });
  }

  test("ALONE: nothing cuts it: every step of the performance is drawn, and the stack is on his pile before its end", () => {
    const a = played[0].on.answer!;
    expect(a.steps.length).toBe(STEPS);
    expect(a.to - a.from + 1).toBe(STEPS * K);
    expect(played[0].on.kept!.lands).toBeLessThan(a.to);
  });

  test("RUNNING: it begins inside his call for the antes; the game's order for his own ante ends it, on the tick that order comes without it", () => {
    const { on, off } = played[1];
    const before = on.starts[on.starts.findIndex((s) => s.startsWith("answer@")) - 1]!;
    expect(before.startsWith("call the ante@")).toBe(true);
    expect(on.next).not.toBeNull();
    expect(on.next!.action).toBe("ante");
    const ante = on.starts.find((s) => s.startsWith("ante@"));
    expect(ante).toBeDefined();
    expect(off.starts.find((s) => s.startsWith("ante@"))).toBe(ante);
  });

  test("DIRECTED: inside the answer the pose of his right hand for the stack is given from the tick the stack is his, whole while it waits in his hand, and never beside the line play's; without the answer the reach gives none", () => {
    expect(CASH_EVENT).toBe(EVENT);
    for (const c of played) {
      const p = c.on.pose!;
      expect(p).not.toBeNull();
      expect(c.on.both).toBe(0);
      expect(c.off.pose).toBeNull();
      expect(p.from).toBe(c.on.answer!.from);
      expect(p.whole).toBeGreaterThan(0);
      const q = c.off.linePose;
      console.log(`MEASURED ${c.name}: the answer's reach +${p.from} to +${p.to}, whole on ${p.whole} ticks; the line play's pose with the answer ${c.on.linePose ? `+${c.on.linePose.from} to +${c.on.linePose.to}, whole on ${c.on.linePose.whole}` : "none"}; without the answer ${q ? `+${q.from} to +${q.to}, whole on ${q.whole}` : "none"}`);
    }
  });

  for (const tier of ["rough", "film"] as const) {
    test(`DRAWN, ${tier}: his right index is on the stack's top while the pose's share is whole, the performance is in the order drawn, and a step drawn again from another is the same`, async () => {
      const seated = await seatThree(tier, true);
      try {
        const m = seated.men.Sal;
        const at = (name: string) => m.root.getObjectByName(name)!.getWorldPosition(new Vector3());
        for (const c of played) {
          let miss = 0, hits = 0, peak = 0, peakAt = 0, drawnAnswer = 0;
          let prev: Vector3 | undefined;
          let kept: { w: World; tip: Vector3 } | undefined;
          for (const w of c.on.worlds) {
            const s = w.men.Sal;
            const answering = s.action === "answer" && s.args?.[0] === EVENT;
            const p = salCashPoseAt(w, w.tick, K);
            const { order } = m.drawAt(w, w.tick) as { order: string[] };
            const wrist = at("hand_R");
            const d = prev ? wrist.distanceTo(prev) : 0;
            if (answering && d > peak) { peak = d; peakAt = Math.round((w.tick - s.actionSince) / K); }
            prev = wrist;
            if (answering) drawnAnswer++;
            if (p && p.R.share > 0) expect(order).toContain("cash");
            else expect(order).not.toContain("cash");
            if (!p || p.R.share !== 1) continue;
            const tip = at("index_3_R");
            miss = Math.max(miss, tip.distanceTo(new Vector3(...p.R.at)));
            if (!kept) kept = { w, tip };
            hits++;
          }
          console.log(`MEASURED ${c.name} ${tier}: ${c.on.worlds.length} steps drawn, ${drawnAnswer} in the answer; index on the stack's top on ${hits} steps, ${(miss * 1000).toFixed(2)} mm off at the most; his right wrist's longest step inside the answer ${(peak * 1000).toFixed(1)} mm (its step ${peakAt})`);
          expect(hits).toBeGreaterThan(0);
          expect(miss).toBeLessThan(0.003);
          // The bar of the men's own line poses for a wrist's puppet step (tests/helpers/guardbones.ts): 60 mm.
          expect(peak).toBeLessThanOrEqual(0.060);
          const last = c.on.worlds[c.on.worlds.length - 1]!;
          m.drawAt(last, last.tick);
          m.drawAt(kept!.w, kept!.w.tick);
          expect(at("index_3_R").distanceTo(kept!.tip)).toBeLessThan(0.00001);
        }
      } finally {
        seated.leave();
      }
    }, 180000);
  }
});
