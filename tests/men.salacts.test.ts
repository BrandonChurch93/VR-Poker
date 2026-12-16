// SEVEN ACTS OF SAL'S, EACH IN A NIGHT OF THE GAME, BY ITS REAL EVENTS (the lead's B8419, Dec 16, 2026: "Follow the
// real events (one movement only, never a second play if the line gets delayed); for H2.02/H2.03 prove the actual
// charge and take, not the unused clips").
//
//   C9.03 "he leans in"                      the game's `thing_done` use.lighter.flame.sal -> his answer, once
//   H1.04 "he leans back out of reach"        the game's `thing_done` hands.fist.sal      -> his answer, once
//   G5.13 "both hands go up to it"            the game's `thing_done` use.tonic.grow.sal  -> his answer, once
//   H1.15 "both hands shielding it"           the game's `thing_done` hands.hair.sal      -> his answer, once
//   H1.16 "he pulls his head back, the cigar in his teeth"   `thing_done` hands.grab.cigar.sal -> his answer, once
//   H2.02 "1st time; he takes the money himself"   the game's `money_spent` to Sal, the 1st -> his take, once
//   H2.03 "2nd time; he takes the money himself"   the game's `money_spent` to Sal, the 2nd -> his take, once
//
// The movement is begun by the game's event and by nothing else: the line of the moment is said when the talk says
// it (in these nights 100 to 650 ticks after the movement began), and it starts no movement of its own. His file's
// performances sal.act.<line>.1 of these seven are drawn on no tick. The three men are seated from their shipped
// bodies (rough tier) with the hands' givers registered, and Sal is drawn on every tick. By ticks, never seconds.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { FINE, TAKE_ACTION, fineAskOf, fineStepsOf } from "../src/scenes/sal/built/fine";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { performanceAt } from "../src/scenes/sal/built/played";
import seconds from "../src/scenes/sal/built/seconds.json";
import { ACTIONS, answerVariant } from "../src/scenes/sal/puppet/actions";
import { STEPS as TABLE_STEPS } from "../src/scenes/table/handsteps";
import { handsPress, presetOfGag } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const STEPS = (seconds as unknown as { steps: Record<string, number> }).steps;
const NAMES = new Set(Object.keys(STEPS));
const mm = (m: number): string => (m * 1000).toFixed(1);
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
/**
 * TUNING, this test's own: a palm (his hold) this near the ball about his drawn head (world.men.Sal.headDrawn,
 * radius 164.3 mm) counts as at his head, metres. MEASURED on the rough body: in the tonic's answer his palms
 * stand 99.0 and 107.1 mm off the ball, over his head, for its steps 10 to 17; in the hair's 24.9 and 32.9 mm
 * for its steps 10 to 16.
 */
const NEAR_M = 0.12;
const clipOf = (event: string): string => `sal.answer.${event}.1`;

/** One tick of a night as it was drawn. */
interface Tick {
  tick: number;
  action: string;
  args: readonly unknown[];
  since: number;
  until: number;
  /** The performance his body shows and its step. */
  name: string;
  step: number;
  wristL: Vec3;
  wristR: Vec3;
  hold: Vec3;
  holdL: Vec3;
  /** The radius of the ball about his drawn head, metres. */
  headR: number;
  /** The middle of his head as drawn (world.men.Sal.headDrawn), and whether his cigar is drawn in his mouth. */
  head: Vec3;
  cigarAtMouth: boolean | null;
  you: number;
  sal: number;
}
interface Played {
  ticks: Tick[];
  starts: { tick: number; action: string; args: readonly unknown[]; until: number; variant: number }[];
  /** The game's words as they were read: the tick, and the thing's name or the money's. */
  things: { tick: number; name: string; man: string | null; cue?: number }[];
  spoken: { id: string; cue?: number }[];
  spent: { tick: number; stacks: number; what: string }[];
  /** The lines Sal began: the row, its first tick and its last. */
  lines: { id: string; since: number; until: number }[];
  cues: { tick: number; cue: string }[];
  /** The table's takes of money owed: the tick it changed hands, which, the stack. */
  taken: { tick: number; n: number; kind: string; thing: string; spent: number }[];
}

const play = async (preset: string, script: { tick: number; presses: string[] }[], done: (p: Played, world: World) => boolean, most: number): Promise<Played> => {
  await readTheList();
  const seated = await seatThree("rough", true);
  try {
    const sal = seated.men.Sal as unknown as BuiltSal;
    const root = sal.root;
    const bone = (name: string): THREE.Object3D => root.getObjectByName(name)!;
    const wp = (o: THREE.Object3D): Vec3 => o.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
    const night = startNight({ preset, script } as never);
    const world = night.engine.world as World;
    const count = (owner: string) => world.things.list.filter((t) => t && t.kind === "stack" && t.owner === owner && t.where !== "away").length;
    const out: Played = { ticks: [], starts: [], things: [], spent: [], lines: [], spoken: [], cues: [], taken: [] };
    let was = world.men.Sal.actionSince;
    let line = "";
    let lastTaken = -1;
    for (let n = 0; n < most && !done(out, world); n++) {
      night.engine.step(1);
      const tick = world.tick;
      const s = world.men.Sal;
      for (const l of world.talk.started) if (l.speaker === "Sal") out.spoken.push({ id: l.lineId, cue: l.setOffTick });
      for (const e of world.game.happenings) {
        if (e.kind === "thing_done") out.things.push({ tick, name: e.name, man: e.man ?? null, cue: e.happenedTick });
        if (e.kind === "money_spent" && e.to === "Sal") out.spent.push({ tick, stacks: e.stacks!, what: e.what! });
      }
      for (const h of world.things.happened) if (h.what === "activity" && typeof h.cue === "string" && h.cue.startsWith("money.")) out.cues.push({ tick: tick - 1, cue: h.cue });
      const o = world.things.owedTaken;
      if (o && o.tick !== lastTaken) {
        lastTaken = o.tick;
        out.taken.push({ tick: o.tick, n: o.n, kind: o.kind, thing: o.things[0]!, spent: o.spent });
      }
      if (s.actionSince !== was) {
        was = s.actionSince;
        out.starts.push({ tick: s.actionSince, action: s.action, args: [...s.args], until: s.actionUntil, variant: s.variant });
      }
      const id = s.lineId ?? "";
      if (id !== line) {
        if (id) out.lines.push({ id, since: s.lineSince, until: s.lineUntil });
        line = id;
      }
      sal.stepped = false;
      sal.drawAt(world, tick);
      root.updateMatrixWorld(true);
      const now = performanceAt(s, tick, K, NAMES);
      const drawn = world.men.Sal.headDrawn;
      out.ticks.push({
        tick, action: s.action, args: [...s.args], since: s.actionSince, until: s.actionUntil, name: now.name, step: now.step,
        wristL: wp(bone("hand_L")), wristR: wp(bone("hand_R")), hold: wp(sal.body.holds.R), holdL: wp(sal.body.holds.L), headR: drawn?.radiusM ?? 0,
        head: drawn ? [drawn.p[0], drawn.p[1], drawn.p[2]] : wp(bone("head")), cigarAtMouth: drawn?.cigar ? drawn.cigar.atMouth : null,
        you: count("You"), sal: count("Sal"),
      });
    }
    return out;
  } finally {
    seated.leave();
  }
};

/** The one answer of his to `event` in what was played. */
const oneAnswer = (p: Played, event: string, lineId: string) => {
  const things = p.things.filter((t) => t.name === event);
  expect(things.map((t) => t.man), `the game's thing_done ${event}`).toEqual(["Sal"]);
  const read = things[0]!.tick;
  const answers = p.starts.filter((x) => x.action === "answer" && x.args[0] === event);
  expect(answers.length, `starts of his answer to ${event} in the whole night played`).toBe(1);
  const a = answers[0]!;
  const clip = clipOf(event);
  // Begun by the event, on a puppet step, and never before it; what he was doing when it was read was played whole.
  expect(a.tick).toBeGreaterThanOrEqual(read - 1);
  expect(a.tick % K).toBe(0);
  const going = p.starts.filter((x) => x.tick < a.tick).pop();
  if (going && going.until > read) expect(a.tick, `"${going.action}" was going when the thing was read; the answer begins as it ends`).toBe(going.until);
  else expect(a.tick - read, "ticks from the game's word to his first tick").toBeLessThanOrEqual(K + 1);
  expect(a.variant).toBe(answerVariant(event));
  expect(a.until - a.tick, "its length is the performance's own").toBe(STEPS[clip]! * K);
  // Played whole, or cut by a move of the game's and by nothing else (the lead's B8154).
  const cut = p.starts.find((x) => x.tick > a.tick && x.tick < a.until) ?? null;
  if (cut) expect((ACTIONS as Record<string, { kind: string }>)[cut.action]?.kind, `"${cut.action}" began on tick ${cut.tick}, inside the answer`).toBe("game");
  const end = cut ? cut.tick : a.until;
  // Drawn step by step for as long as it is his action, and on no other tick of the night.
  const inIt = p.ticks.filter((t) => t.tick >= a.tick && t.tick < end);
  expect(inIt.length).toBe(end - a.tick);
  for (const t of inIt) expect([t.action, t.args[0], t.name, t.step], `tick ${t.tick}`).toEqual(["answer", event, clip, Math.floor((t.tick - a.tick) / K)]);
  expect(p.ticks.filter((t) => t.name === clip && (t.tick < a.tick || t.tick >= end)).map((t) => t.tick), "ticks out of the answer that draw its performance").toEqual([]);
  // The line is said once, after the thing; it starts no movement: the act's own performance is drawn on no tick.
  const said = p.lines.filter((l) => l.id === lineId);
  expect(said.length, `times he says ${lineId}`).toBe(1);
  expect(said[0]!.since).toBeGreaterThan(read);
  expect(p.ticks.filter((t) => t.name === `sal.act.${lineId}.1`).map((t) => t.tick), `ticks that draw sal.act.${lineId}.1`).toEqual([]);
  expect(p.ticks[p.ticks.length - 1]!.tick, "the night is played past the line's last tick").toBeGreaterThan(said[0]!.until);
  const before = p.ticks.find((t) => t.tick === a.tick - 1) ?? inIt[0]!;
  // No second play: no start of his while the line is said, or at any time, is this thing's answer again.
  const startsInLine = p.starts.filter((x) => x.tick >= said[0]!.since && x.tick <= said[0]!.until && x.tick >= end);
  expect(startsInLine.filter((x) => x.args[0] === event).map((x) => `${x.action}@${x.tick}`)).toEqual([]);
  return { read, a, end, cut, inIt, before, line: said[0]!, startsInLine };
};

/** His two palms (his holds) against the ball about his drawn head through an answer: how near each comes to it, and how far each rises. */
const handsToHead = (inIt: Tick[], before: Tick) => {
  const off = (t: Tick, at: Vec3): number => far(at, t.head) - t.headR;
  const side = (get: (t: Tick) => Vec3) => {
    let near = Infinity, nearAt = 0, high = -Infinity;
    for (const t of inIt) {
      const d = off(t, get(t));
      if (d < near) [near, nearAt] = [d, t.tick];
      high = Math.max(high, get(t)[1]);
    }
    return { near, nearAt, rise: high - get(before)[1], from: off(before, get(before)) };
  };
  // The ticks both palms are within NEAR_M of the ball at once.
  const both = inIt.filter((t) => off(t, t.holdL) < NEAR_M && off(t, t.hold) < NEAR_M).length;
  return { L: side((t) => t.holdL), R: side((t) => t.hold), both, headR: before.headR };
};
const longest = (ticks: Tick[], get: (t: Tick) => Vec3): { m: number; at: number } => {
  let m = 0, at = 0;
  for (let i = 1; i < ticks.length; i++) {
    const d = far(get(ticks[i]!), get(ticks[i - 1]!));
    if (d > m) [m, at] = [d, ticks[i]!.tick];
  }
  return { m, at };
};

describe("Sal's acts G5.13 and H1.15 in the night of the gag hands.hair.sal (the tonic on his head, then a hand in his new hair)", () => {
  it("each thing done begins one answer of both hands to his head, played whole; the line comes later and starts nothing", async () => {
    const p = await play(presetOfGag("hands.hair.sal"), [], (q) => {
      const l = q.lines.find((x) => x.id === "H1.15");
      return !!l && q.ticks.length > 0 && q.ticks[q.ticks.length - 1]!.tick > l.until + 40;
    }, 4000);
    const grow = oneAnswer(p, "use.tonic.grow.sal", "G5.13");
    const hair = oneAnswer(p, "hands.hair.sal", "H1.15");
    const g = handsToHead(grow.inIt, grow.before), h = handsToHead(hair.inIt, hair.before);
    for (const [name, x] of [["G5.13", { ...grow, hands: g }], ["H1.15", { ...hair, hands: h }]] as const) {
      const wl = longest(x.inIt, (t) => t.wristL), wr = longest(x.inIt, (t) => t.wristR);
      console.log(
        `MEASURED rough, gag hands.hair.sal, ${name}: the thing read on tick ${x.read}; his answer ${x.a.tick} to ${x.a.until} (${x.a.until - x.a.tick} ticks, ${(x.a.until - x.a.tick) / K} steps); the line said ${x.line.since} to ${x.line.until} ` +
          `(${x.line.since - x.a.tick} ticks after the answer began; starts of his in the line after the answer: ${x.startsInLine.map((s) => `${s.action}@${s.tick}`).join(", ") || "none"}); ` +
          `the ball about his drawn head ${mm(x.hands.headR)} mm; left palm from ${mm(x.hands.L.from)} mm off it to ${mm(x.hands.L.near)} mm (tick ${x.hands.L.nearAt}), risen ${mm(x.hands.L.rise)} mm; right from ${mm(x.hands.R.from)} to ${mm(x.hands.R.near)} mm (tick ${x.hands.R.nearAt}), risen ${mm(x.hands.R.rise)} mm; ` +
          `both within ${mm(NEAR_M)} mm on ${x.hands.both} ticks; a wrist's longest step left ${mm(wl.m)} mm (tick ${wl.at}), right ${mm(wr.m)} mm (tick ${wr.at}).`,
      );
    }
    // Both hands go up to it: each palm rises and comes to his head, and they are there together.
    // NOT ASSERTED, AND OPEN: the wrists' longest step printed above. It is the performance's own stroke from its
    // step 7 to its step 8 (371.0 mm with the tonic, 325.0 mm with the hair), over the hands' 60 mm; no bar is set here.
    for (const x of [g, h]) {
      for (const s of [x.L, x.R]) {
        expect(s.rise).toBeGreaterThan(0.15);
        expect(s.near).toBeLessThan(NEAR_M);
        expect(s.near).toBeLessThan(s.from - 0.15);
      }
      expect(x.both, "ticks both palms are at his head at once").toBeGreaterThanOrEqual(8 * K);
    }
    // In this night both are played whole.
    expect([grow.cut, hair.cut]).toEqual([null, null]);
  });
});

describe("Sal moves with the lighter and the fist, not a second time with his words", () => {
  for (const [gag, id, lean, steps, sign] of [
    ["use.lighter.flame.sal", "C9.03", "lean in", 30, 1],
    ["hands.fist.sal", "H1.04", "lean back", 27, -1],
  ] as const) {
    it(`${id}: one ${lean}, without breaking a payment or holding the ante`, async () => {
      const p = await play(presetOfGag(gag), [], (q, w) => {
        const l = q.lines.find((r) => r.id === id);
        return !!l && w.tick > l.until + 40;
      }, 1800);
      const x = oneAnswer(p, gag, id);
      const cue = p.things.find((e) => e.name === gag)!.cue;
      expect(cue).toBeGreaterThan(0);
      expect(p.spoken.filter((s) => s.id === id)).toEqual([{ id, cue }]);
      expect(x.a.until - x.a.tick).toBe(steps * K);
      expect(x.line.since).toBeGreaterThan(x.a.tick);
      expect(p.starts.filter((s) => s.action === lean && s.tick >= x.read)).toEqual([]);
      const travel = Math.max(...x.inIt.map((t) => sign * (t.head[2] - x.before.head[2])));
      expect(travel, "head travels in the direction the script calls for").toBeGreaterThan(0.01);
      if (gag === "use.lighter.flame.sal") {
        expect(p.starts.find((s) => s.action === TAKE_ACTION)?.until).toBe(x.a.tick);
        expect(x.cut).toBeNull();
      } else {
        expect(x.cut?.action).toBe("call the ante");
        expect(x.end).toBeLessThan(x.line.since);
      }
      console.log(`MEASURED ${id}: shop ${cue}, answer [${x.a.tick}, ${x.end}) of ${steps} steps, ${mm(travel)} mm ${lean}, words ${x.line.since}, no replay.`);
    });
  }
});

describe("Sal's act H1.16 in the night of the gag hands.grab.cigar.sal (a grab at the cigar in his mouth)", () => {
  it("the grab begins one answer: his head goes back from the player with the cigar in his teeth on every tick; the line comes later and starts nothing", async () => {
    const p = await play(presetOfGag("hands.grab.cigar.sal"), [], (q) => {
      const l = q.lines.find((x) => x.id === "H1.16");
      return !!l && q.ticks.length > 0 && q.ticks[q.ticks.length - 1]!.tick > l.until + 40;
    }, 3000);
    const x = oneAnswer(p, "hands.grab.cigar.sal", "H1.16");
    // The player sits at +z of him: back is toward -z.
    let back = 0, backAt = 0;
    for (const t of x.inIt) if (x.before.head[2] - t.head[2] > back) [back, backAt] = [x.before.head[2] - t.head[2], t.tick];
    const end = x.inIt[x.inIt.length - 1]!;
    const head = longest(x.inIt, (t) => t.head);
    const out = p.ticks.filter((t) => t.tick >= x.read - 1 && t.tick <= x.line.until && t.cigarAtMouth !== true).map((t) => t.tick);
    console.log(
      `MEASURED rough, gag hands.grab.cigar.sal, H1.16: the thing read on tick ${x.read}; his answer ${x.a.tick} to ${x.a.until} (${(x.a.until - x.a.tick) / K} steps), ${x.cut ? `cut on tick ${x.cut.tick} by the game's "${x.cut.action}" after ${(x.end - x.a.tick) / K} steps` : "played whole"}; the line said ${x.line.since} to ${x.line.until} (${x.line.since - x.a.tick} ticks after the answer began; ` +
        `starts of his in the line after the answer: ${x.startsInLine.map((s) => `${s.action}@${s.tick}`).join(", ") || "none"}); the middle of his head ${mm(back)} mm back at the most (tick ${backAt}), ${mm(x.before.head[2] - end.head[2])} mm back on its last tick; ` +
        `its longest step ${mm(head.m)} mm (tick ${head.at}); ticks from the thing to the line's end with the cigar not drawn in his mouth: ${out.length}.`,
    );
    expect(back).toBeGreaterThan(0.05);
    expect(out).toEqual([]);
  });
});

describe("Sal's acts H2.02 and H2.03 in the night of the gag temper.sal.3 with one more slap (two fines)", () => {
  it("each fine the game charges is taken once by his own hand out of the player's pile: one charge, one take, one sound, one line; no second take and no performance of the act's", async () => {
    // The gag's three slaps are the first fine. One more by the player's hand, 1,100 ticks in, is the second.
    const SLAP = 1100;
    const p = await play(presetOfGag("temper.sal.3"), [{ tick: SLAP, presses: [handsPress({ kind: "slap", man: "Sal" })] }], (q) => {
      const l = q.lines.find((x) => x.id === "H2.03");
      const takes = q.starts.filter((s) => s.action === TAKE_ACTION);
      return !!l && takes.length >= 2 && q.ticks.length > 0 && q.ticks[q.ticks.length - 1]!.tick > Math.max(l.until, takes[1]!.until) + 60;
    }, 5000);
    // The game's charges: two, a stack each. His takes: two, the first and the second.
    expect(p.spent.map((s) => [s.what, s.stacks])).toEqual([["fine", 1], ["fine", 1]]);
    const takes = p.starts.filter((s) => s.action === TAKE_ACTION);
    // The notification and either line must not trigger a separate clip or body answer.
    expect(p.starts.filter((s) => s.args.includes("temper.sal.3") || /^act H2\.0[23]$/.test(s.action))).toEqual([]);
    expect(p.ticks.some((t) => t.name === "sal.answer.temper.sal.3.1")).toBe(false);
    expect(new Set(p.taken.map((t) => t.thing)).size).toBe(2);
    expect(takes.map((t) => fineAskOf(t.args as never)?.kind)).toEqual(["fine", "fine"]);
    expect(takes.map((t) => fineAskOf(t.args as never)?.n)).toEqual([1, 2]);
    expect(p.taken.map((t) => [t.kind, t.n])).toEqual([["fine", 1], ["fine", 2]]);
    expect(p.cues.map((c) => c.cue)).toEqual(["money.fine", "money.fine"]);
    const st = fineStepsOf(FINE.ticks, K);
    const first = p.ticks[0]!;
    const last = p.ticks[p.ticks.length - 1]!;
    for (const [i, lineId] of [[0, "H2.02"], [1, "H2.03"]] as const) {
      const take = takes[i]!, charge = p.spent[i]!, taken = p.taken[i]!, ask = fineAskOf(take.args as never)!;
      const touch = take.tick + st.touch * K, letGo = take.tick + st.letGo * K;
      // After the charge, played whole, nothing of his begun inside it.
      expect(take.tick).toBeGreaterThan(charge.tick);
      expect(take.until - take.tick).toBe(FINE.ticks);
      expect(p.starts.filter((s) => s.tick > take.tick && s.tick < take.until).map((s) => s.action)).toEqual([]);
      // The stack changes hands on the tick of his touch and is heard on that tick; the piles change there and only there.
      expect(taken.tick).toBe(touch);
      expect(p.cues[i]!.tick).toBe(touch);
      const at = (tick: number) => p.ticks.find((t) => t.tick === tick)!;
      const pre = at(touch - 1), post = at(touch + 1);
      expect([post.you - pre.you, post.sal - pre.sal], "the piles across the touch: the player's, his").toEqual([-1, 1]);
      expect([at(take.tick).you, at(take.tick).sal], "nothing has moved for the game's word alone").toEqual([at(charge.tick).you, at(charge.tick).sal]);
      // His palm: on the stack at the touch, over its place at the let go.
      const atTouch = far(at(touch).hold, ask.top), atLetGo = far(at(letGo).hold, ask.to);
      expect(atTouch).toBeLessThanOrEqual(TABLE_STEPS.touchMostM);
      expect(atLetGo).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
      const inTake = p.ticks.filter((t) => t.tick >= take.tick && t.tick < take.until);
      const wrist = longest(inTake, (t) => t.wristR);
      expect(wrist.m).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
      // The line: once, after the stack is in his hand. The act's own performance of the file is drawn on no tick.
      const said = p.lines.filter((l) => l.id === lineId);
      expect(said.length, `times he says ${lineId}`).toBe(1);
      expect(said[0]!.since).toBeGreaterThanOrEqual(touch);
      expect(p.ticks.filter((t) => t.name === `sal.act.${lineId}.1`).map((t) => t.tick)).toEqual([]);
      console.log(
        `MEASURED rough, gag temper.sal.3 and a slap on tick ${SLAP}, ${lineId}: the game's money_spent (fine, 1 stack) read on tick ${charge.tick}; his "${TAKE_ACTION}" ${take.tick} to ${take.until}; the stack ${taken.thing} changed hands on tick ${taken.tick} (his touch ${touch}), money.fine on ${p.cues[i]!.tick}; ` +
          `his hold ${mm(atTouch)} mm from the stack's middle at the touch and ${mm(atLetGo)} mm from its place at the let go (tick ${letGo}); his right wrist's longest step ${mm(wrist.m)} mm (tick ${wrist.at}); the line said ${said[0]!.since} to ${said[0]!.until} (${said[0]!.since - touch} ticks after the touch); ` +
          `the player ${pre.you} stacks before the touch and ${post.you} after, Sal ${pre.sal} and ${post.sal}.`,
      );
    }
    // Two charges, two stacks: not one more and not one fewer over the whole night played (the game's own moves of money aside, none here crosses a take).
    expect(p.taken.length).toBe(2);
    expect(p.starts.filter((s) => s.action === TAKE_ACTION).length).toBe(2);
    console.log(`MEASURED rough, the whole night played (ticks ${first.tick} to ${last.tick}): charges ${p.spent.length}, takes ${takes.length}, stacks taken ${p.taken.length}, money.fine ${p.cues.length}; lines of his: ${p.lines.map((l) => `${l.id}@${l.since}`).join(", ")}.`);
  });
});
