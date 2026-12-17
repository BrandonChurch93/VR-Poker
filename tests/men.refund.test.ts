// SAL HANDS A PRICE BACK (the lead's B9436, B9442, B9457 and B9463, Dec 16, 2026: "cash out of a real hold, remaining
// in the dealer's named gesture, no duplicate, no new payment or poker timing"; "an ordinary break cannot be consumed
// as a refund or vice versa, no fresh refund after final settlement and no delays without a bound"; "include a refund
// request while Sal is busy doing an ordinary break").
// MEASURED before (4b9e17d140 + fc0e235d9c, seed 1987, seated "rough", boombox on 4000, the leave 61 ticks after his
// take): owedBack said 4202; the stamp written on 4206 with "take the money"; no steps of his; 5 stacks 60 ticks each
// with no hand at them.
//
// WHAT IS HELD HERE, by ticks only:
//   1. the giver's rows, from made moves alone: a "refund" is answered only for "break a roll" whose first argument
//      is "refund" and that began no earlier than the tick before the stamp's first; a roll's piece is never
//      answered for such an action;
//   2. a live night (night.first, cards played by themselves; the price is pressed and the leave is pressed) with
//      him FREE on the leave: he begins ONE gesture for it on his next steps; the game's busy is null through it;
//      every stack is at a bone of his hand (60 mm) on every tick from his touch to his let go; none is seen
//      before his touch; none made or lost;
//   3. the same night with him in his standing take on the leave, and with him made busy in an ordinary break on
//      the leave: the action he is in is not cut, the ordinary break is no refund's (the giver answers none for
//      it, its arguments stay its own), his asking stands in his inbox on every tick the price waits unwritten,
//      at the most one gesture is begun, none made or lost.
// THE TABLE'S WAIT IS NOT HERE AND IS NOT PLAYED: the table's builder writes it in the table's own files (the
// interface of 5:48 PM MT, the lead's B9463). In the cases of 3 this file reads whether the table waited (`mvQueued`
// on a stack given back). It did: every row of 2 is held there too, the gesture begun within two steps of the end
// of the action he was in. It did not (the tree this was written on): the table wrote the stamp with the action
// he was in before he was free, and the stacks went with no hand, as before; the line printed says so and counts
// the stack ticks. TABLE_WAIT=real makes "it did not" a failure.
// What is NOT here: the table's own stamp, wait and way (tests/table.owedbooks.test.ts), a part payment, a second
// seed, a real leave pressed inside a real break, the lamp at the night's end, a headset.
import * as THREE from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type InputSource, type Thing, type Vec3, type World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { REACH } from "../src/scenes/men/reach";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { CHANGE_OUT, REFUND, ROLL_BREAK_ACTION, ROLL_IN, rollBreakRefundWaits, rollBreakStepsOf, rollBreakTicks } from "../src/scenes/sal/built/rollbreak";
import type { HandMove } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const K = 4; // ticks of one puppet step
const LIMIT = 600; // the table's ROLL_WAIT_MOST_SECONDS, in ticks
const BAR_MM = 60;
const REAL = process.env.TABLE_WAIT === "real";
const SEED = Number(process.env.SEED ?? 1987);

const HOLD: Vec3 = [0, 0.94, -0.499];
const PILE: Vec3 = [-0.326, 0.773, 0.284];
const move = (kind: string, thingKind: string, nth: number, of: number, more: Partial<HandMove> & { args?: unknown } = {}): HandMove =>
  ({ seat: "Sal", kind, thing: `${thingKind}.You.${nth}`, thingKind, first: 1000, nth, of, from: HOLD, to: PILE, fromHand: true, action: ROLL_BREAK_ACTION, variant: 0, actionSince: 1002, actionUntil: 1054, cutAt: null, args: [REFUND], ...more }) as unknown as HandMove;

describe("men.refund: the giver's rows for a price handed back, from made moves alone", () => {
  it("a refund is answered only for his gesture for it; a roll's piece never for that gesture", () => {
    const { money, release } = rollBreakTicks(1002, 1054);
    for (let k = 0; k < 5; k++) {
      const s = rollBreakStepsOf(move(REFUND, "stack", k, 5))!;
      expect(s, `stack ${k} of 5`).toBeTruthy();
      expect([s.touch, s.letGo], `stack ${k} of 5: touch, let go`).toEqual([money, release]);
      if (k > 0) expect(s.holdAt(money)[1], `stack ${k} above stack ${k - 1} in his hand`).toBeGreaterThan(rollBreakStepsOf(move(REFUND, "stack", k - 1, 5))!.holdAt(money)[1]);
    }
    // The stamp's first tick after his money tick: he has it from the stamp on.
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 1, { first: 1002 + 33, actionSince: 1002 + 33 - 1 - 0, actionUntil: 1002 + 33 - 1 + 52 }))!.touch).toBe(1002 + 33 - 1 + 29);
    // An ordinary break (no argument, or the standing break's), fresh or not: no steps for a refund.
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 5, { args: [] })), "a break with no argument").toBeNull();
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 5, { args: undefined })), "a break with no arguments at all").toBeNull();
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 5, { args: ["roll", 0, 0, 0] })), "a break he stands for").toBeNull();
    // His gesture for an earlier price: not this one's.
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 5, { actionSince: 998, actionUntil: 1050 })), "a gesture begun 2 ticks before the stamp").toBeNull();
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 5, { actionSince: 999, actionUntil: 1051 })), "a gesture begun the tick before the stamp").toBeTruthy();
    // Another action of his: none.
    expect(rollBreakStepsOf(move(REFUND, "stack", 0, 5, { action: "take the money" })), "the take").toBeNull();
    // A roll's pieces: answered for an ordinary break, never for the refund's gesture.
    const at: Vec3 = [-0.115, 0.773, 0.04];
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", 0, 1, { from: at, to: HOLD, args: [] })), "a roll, an ordinary break").toBeTruthy();
    expect(rollBreakStepsOf(move(CHANGE_OUT, "stack", 0, 5, { args: [] })), "a change's stack, an ordinary break").toBeTruthy();
    expect(rollBreakStepsOf(move(ROLL_IN, "roll", 0, 1, { from: at, to: HOLD })), "a roll, the refund's gesture").toBeNull();
    expect(rollBreakStepsOf(move(CHANGE_OUT, "stack", 0, 5)), "a change's stack, the refund's gesture").toBeNull();
  });

  it("he reads a price to hand back only while it stands in his hand, its way not ended, with no action written", () => {
    const thing = (more: Partial<Thing> = {}, data: Record<string, unknown> = {}): Thing =>
      ({ id: "stack.You.4", kind: "stack", p: [...HOLD], q: [0, 0, 0, 1], where: "man", heldBy: null, owner: "You", ...more, data: { path: true, owedBack: 1000, mvSeat: "Sal", mvKind: REFUND, mvFirst: 1000, mvNth: 0, mvOf: 1, mvFromHand: true, ...data } }) as unknown as Thing;
    const waits = (t: Thing) => rollBreakRefundWaits({ list: [t] } as never);
    expect(waits(thing()), "in his hand, no action written").toBe(true);
    expect(waits(thing({}, { mvQueued: 1010 })), "the table says it waits").toBe(true);
    expect(waits(thing({}, { mvSince: 1002, mvAction: ROLL_BREAK_ACTION })), "his action written").toBe(false);
    expect(waits(thing({}, { mvAlone: true })), "written alone").toBe(false);
    expect(waits(thing({ where: "table" })), "lying").toBe(false);
    expect(waits(thing({ where: "air" })), "on its way").toBe(false);
    expect(waits(thing({}, { path: false })), "its way ended (a night settled)").toBe(false);
    expect(waits(thing({}, { mvKind: CHANGE_OUT })), "a change's stack").toBe(false);
    expect(waits(thing({}, { mvSeat: "Vince" })), "another man's").toBe(false);
    expect(rollBreakRefundWaits(undefined), "no things").toBe(false);
  });
});

type SalState = { action: string; variant: number; actionSince: number; actionUntil: number; busyUntil: number | null; queue: unknown[]; inbox: { action?: string; args?: readonly unknown[] }[]; args: readonly unknown[] };
const isAsk = (r: { action?: string; args?: readonly unknown[] }) => r.action === ROLL_BREAK_ACTION && r.args?.[0] === REFUND;
const hisGesture = (d: Thing["data"]) => d.mvAction === ROLL_BREAK_ACTION && typeof d.mvArgs === "string" && d.mvArgs.startsWith(`["${REFUND}"`) && Number(d.mvSince) >= Number(d.mvFirst) - 1;

describe(`men.refund: a price paid and given back on the leave (night.first live, seed ${SEED}, boombox pressed on 4000)`, () => {
  vi.setConfig({ testTimeout: 900_000 });
  let seated: Awaited<ReturnType<typeof seatThree>>;
  let off: () => void;
  beforeAll(async () => {
    await readTheList();
    seated = await seatThree("rough");
    off = registerSalHandSteps(seated.men.Sal as never, config);
    return () => off();
  });

  /** One night to the price given back and 400 ticks on. `leaveAfter`: ticks from his take to the leave. `busy`: make him busy in an ordinary break on the tick the price is given back. */
  const run = (name: string, leaveAfter: number, busy: boolean, needsWait: boolean) => {
    const sal = seated.men.Sal;
    const bones: THREE.Object3D[] = [];
    seated.bones.Sal.R.traverse((o) => { if ((o as THREE.Bone).isBone) bones.push(o); });
    const [upper, fore, hand] = ["upper_arm_R", "forearm_R", "hand_R"].map((n) => sal.root.getObjectByName(n)!) as [THREE.Object3D, THREE.Object3D, THREE.Object3D];
    const night = startNight({ preset: "night.first", mode: "live", seed: SEED, autoplay: true } as never);
    const w = night.engine.world as World;
    const s = w.men.Sal as unknown as SalState;
    const waiting: string[] = [];
    const source: InputSource = { name: "keys", at: (tick) => ({ ...stillInputs(tick, config), presses: waiting.splice(0) }) };
    night.setSource(source);
    let take = -1, asked = false, said = -1, taken: string[] = [];
    let piecesBefore = 0;
    while (w.tick < 9000 && said < 0) {
      if (w.tick === 4000) waiting.push("shop.buy:boombox");
      if (!asked && take >= 0 && w.tick >= take + leaveAfter) { waiting.push('move:{"do":"leave"}'); asked = true; }
      if (!asked) piecesBefore = (w.things.list as Thing[]).length;
      night.engine.step(1);
      const ot = w.things.owedTaken;
      if (ot && take < 0) { take = ot.tick; taken = [...ot.things]; }
      if (w.things.owedBack) said = w.things.owedBack.tick;
    }
    expect(said, "the price was given back").toBeGreaterThan(0);
    const list = w.things.list as Thing[];
    const ids = [...w.things.owedBack!.things];
    const backs = ids.map((id) => list.find((t) => t.id === id)!);
    expect(backs.every((t) => t && typeof t.data.owedBack === "number" && t.data.mvKind === REFUND && t.data.mvSeat === "Sal"), "the stacks given back are stamped for his hand").toBe(true);
    const first = Number(backs[0]!.data.mvFirst);
    const wasIn = { action: s.action, since: s.actionSince, until: s.actionUntil };
    // An ordinary break of his, made: begun 8 ticks ago, 52 ticks long, no argument.
    let ordinary: { since: number; until: number } | null = null;
    if (busy) {
      ordinary = { since: w.tick - 8, until: w.tick + 44 };
      Object.assign(s, { action: ROLL_BREAK_ACTION, variant: 0, args: [], actionSince: ordinary.since, actionUntil: ordinary.until });
    }
    const v = new THREE.Vector3(), wristWas = new THREE.Vector3(), pS = new THREE.Vector3(), pE = new THREE.Vector3(), pW = new THREE.Vector3();
    const starts: number[] = [];
    const m = {
      askFrom: -1, askMissing: [] as number[], waited: false, written: -1, writtenWith: "", argsOff: [] as number[], busyOn: [] as number[], ordinaryCut: -1, ordinaryArgs: [] as number[],
      answeredByOrdinary: [] as number[], seenUnheld: [] as string[], farTicks: [] as string[], boneMost: 0, boneAt: "", rideTicks: 0, flight: 0,
      wrist: 0, wristAt: -1, reach: 0, l1: [Infinity, -Infinity], l2: [Infinity, -Infinity], touch: [] as number[], letGo: [] as number[], lying: -1,
    };
    let was = { action: s.action, since: s.actionSince };
    let wristTick = -2;
    const END = said + LIMIT + 200;
    while (w.tick < END && !(m.lying > 0 && w.tick > m.lying + 100 && (starts.length === 0 || w.tick > starts[0]! + 52 + 120))) {
      night.engine.step(1);
      const tick = w.tick;
      if (backs.some((t) => typeof t.data.mvQueued === "number")) m.waited = true;
      if (m.written < 0 && backs.some((t) => typeof t.data.mvSince === "number")) { m.written = tick; m.writtenWith = String(backs.find((t) => typeof t.data.mvSince === "number")!.data.mvAction); }
      const begun = s.action === ROLL_BREAK_ACTION && s.args[0] === REFUND;
      if (begun && (was.action !== s.action || was.since !== s.actionSince)) starts.push(tick);
      if (ordinary && tick < ordinary.until) {
        if (s.action !== ROLL_BREAK_ACTION || s.actionSince !== ordinary.since) { if (m.ordinaryCut < 0) m.ordinaryCut = tick; }
        else if (s.args.length !== 0) m.ordinaryArgs.push(tick);
        // The giver, asked for the refund's stack with the ordinary break he is in: no steps.
        const got = rollBreakStepsOf(move(REFUND, "stack", 0, backs.length, { first, actionSince: s.actionSince, actionUntil: s.actionUntil, args: s.args as never }));
        if (got) m.answeredByOrdinary.push(tick);
      }
      was = { action: s.action, since: s.actionSince };
      // His asking: in his inbox on every tick from his first step after the price is given back until he begins.
      const has = s.inbox.some(isAsk);
      if (has && m.askFrom < 0) m.askFrom = tick;
      if (starts.length === 0 && tick >= said + K && rollBreakRefundWaits(w.things) && !has) m.askMissing.push(tick);
      if (starts.length > 0 && tick < starts[0]! + 52) {
        if (s.args[0] !== REFUND) m.argsOff.push(tick);
        if (s.busyUntil !== null) m.busyOn.push(tick);
      }
      // The drawn hand and the drawn stacks.
      sal.drawAt(w, tick);
      sal.root.updateMatrixWorld(true);
      seated.bones.Sal.R.getWorldPosition(v);
      if (starts.length > 0 && tick <= starts[0]! + 52 && wristTick === tick - 1) {
        const step = v.distanceTo(wristWas) * 1000;
        if (step > m.wrist) { m.wrist = step; m.wristAt = tick; }
      }
      wristWas.copy(v);
      wristTick = tick;
      if (starts.length > 0 && tick <= starts[0]! + 52) {
        upper.getWorldPosition(pS); fore.getWorldPosition(pE); hand.getWorldPosition(pW);
        const l1 = pS.distanceTo(pE) * 1000, l2 = pE.distanceTo(pW) * 1000;
        m.l1 = [Math.min(m.l1[0]!, l1), Math.max(m.l1[1]!, l1)];
        m.l2 = [Math.min(m.l2[0]!, l2), Math.max(m.l2[1]!, l2)];
        m.reach = Math.max(m.reach, (pS.distanceTo(pW) * 1000) / (l1 + l2));
      }
      for (const t of backs) {
        const sm = stepsOnMove(list, t);
        const d = drawnOnMove(w, t, tick);
        const lit = !!d && d.hidden !== true;
        const mine = !!sm && sm.alone !== true && hisGesture(t.data);
        if (mine && m.touch.length < backs.length && tick === sm!.steps.touch) { m.touch.push(sm!.steps.touch); m.letGo.push(sm!.steps.letGo); }
        if (mine && tick >= sm!.steps.touch && tick <= sm!.steps.letGo) {
          m.rideTicks++;
          const at = d ? d.p : t.p;
          let best = Infinity, bone = "";
          for (const b of bones) { b.getWorldPosition(v); const far = Math.hypot(v.x - at[0], v.y - at[1], v.z - at[2]) * 1000; if (far < best) { best = far; bone = b.name; } }
          if (best > m.boneMost) { m.boneMost = best; m.boneAt = `${t.id} tick ${tick} ${bone}`; }
          if (best > BAR_MM) m.farTicks.push(`${t.id}@${tick}:${best.toFixed(1)}`);
          if (!lit) m.seenUnheld.push(`${t.id}@${tick}:unseen in his hand`);
        } else if (lit && t.where !== "table" && !(mine && tick > sm!.steps.letGo)) m.seenUnheld.push(`${t.id}@${tick}:${t.where}`);
        else if (lit && t.where !== "table") m.flight++;
      }
      if (m.lying < 0 && backs.every((t) => t.where === "table" && t.data.path !== true)) m.lying = tick;
    }
    const since = starts[0] ?? NaN;
    const hisEnd = ordinary ? ordinary.until : wasIn.action === "idle" ? said : wasIn.until;
    console.log(
      `MEN REFUND ${name} seed ${SEED}: take ${take} (${taken.length} stacks), leave +${leaveAfter}, owedBack said ${said}, stamp first ${first}, ${backs.length} stacks; he was in "${wasIn.action}" ${wasIn.since} to ${wasIn.until}` +
        `${ordinary ? `; MADE busy in an ordinary "break a roll" ${ordinary.since} to ${ordinary.until}` : ""}. His asking in his inbox from ${m.askFrom}, missing on ${m.askMissing.length} ticks before he began; ` +
        `"break a roll" ["refund"] begun ${starts.join(",")} (${since - hisEnd} ticks after the action he was in, ${since - said} after the price was given back); args off on ${m.argsOff.length} ticks, busy not null on ${m.busyOn.length}. ` +
        `HAND CONTACT: touch ${[...new Set(m.touch)].join(",")} let go ${[...new Set(m.letGo)].join(",")} (since +${[...new Set(m.touch)].map((x) => x - since).join(",")} / +${[...new Set(m.letGo)].map((x) => x - since).join(",")}), ${m.rideTicks} stack ticks in his hand, ` +
        `nearest bone at the most ${m.boneMost.toFixed(1)} mm (${m.boneAt}), over ${BAR_MM} mm on ${m.farTicks.length}; seen with no hand of his at them before the let go: ${m.seenUnheld.length} stack ticks; after the let go to lying: ${m.flight} stack ticks; all lying ${m.lying}. ` +
        `ARM (his sleeve): wrist's longest step ${m.wrist.toFixed(1)} mm (tick ${m.wristAt}); wrist from shoulder ${m.reach.toFixed(4)} of the two bones at the most (bar ${REACH.stretchMost}); upper arm ${m.l1[0]!.toFixed(3)} to ${m.l1[1]!.toFixed(3)} mm, forearm ${m.l2[0]!.toFixed(3)} to ${m.l2[1]!.toFixed(3)} mm. ` +
        `THE TABLE ${m.waited ? "WAITED for his gesture" : needsWait ? "DID NOT WAIT: the stacks went with no hand, as before" : "had no wait to do"}: stamp written ${m.written} with "${m.writtenWith}"${ordinary ? `; the ordinary break cut ${m.ordinaryCut}, its args changed on ${m.ordinaryArgs.length} ticks, the giver answered a refund for it on ${m.answeredByOrdinary.length}` : ""}.`,
    );
    // Held whether the table waited or not: his asking stands while the price waits, the action he was in is whole,
    // an ordinary break is no refund's, none made or lost, nothing left asked.
    expect(m.askMissing, "ticks the price waited unwritten with no asking of his in his inbox").toEqual([]);
    if (ordinary) {
      expect(m.ordinaryCut, "the ordinary break was cut").toBe(-1);
      expect(m.ordinaryArgs, "ticks the ordinary break's arguments were changed").toEqual([]);
      expect(m.answeredByOrdinary, "ticks the giver answered a refund for the ordinary break").toEqual([]);
    }
    expect(starts.length, "gestures begun for the price").toBeLessThanOrEqual(1);
    if (starts.length === 1) expect(since, "his gesture cut the action he was in").toBeGreaterThanOrEqual(hisEnd);
    expect(list.length, "things on the table's list").toBe(piecesBefore);
    expect([...ids].sort(), "the stacks given back").toEqual([...taken].sort());
    expect(new Set(ids).size, "stacks given back, each once").toBe(ids.length);
    expect(backs.every((t) => t.where === "table" && t.owner === "You" && t.heldBy === null), "all lie, the player's").toBe(true);
    expect(s.inbox.some(isAsk), "an asking left in his inbox").toBe(false);
    expect(rollBreakRefundWaits(w.things), "a price still read as waiting").toBe(false);
    if (REAL && needsWait) expect(m.waited, "the table waited for his gesture").toBe(true);
    if (needsWait && !m.waited) {
      expect(starts.length, "gestures begun for a price the table had already sent").toBe(0);
      return;
    }
    // ONE gesture for it, his own, bounded.
    expect(starts.length, "gestures begun for the price").toBe(1);
    expect(since - said, "ticks from the price given back to his gesture").toBeLessThan(LIMIT);
    expect(since - hisEnd, "ticks from the end of the action he was in to his gesture").toBeLessThanOrEqual(2 * K);
    expect(m.argsOff, "ticks of the gesture its argument was not the refund's").toEqual([]);
    expect(m.busyOn, "ticks of the gesture the game was made to wait").toEqual([]);
    // Every stack in his hand from his touch to his let go; none seen with no hand at it before.
    const { money, release } = rollBreakTicks(since, since + 52);
    expect(m.touch, "each stack's touch").toEqual(backs.map(() => Math.max(first, money)));
    expect(m.letGo, "each stack's let go").toEqual(backs.map(() => release));
    expect(m.farTicks, `stack ticks in his hand with no bone within ${BAR_MM} mm`).toEqual([]);
    expect(m.seenUnheld, "stack ticks seen with no hand of his at them before his let go").toEqual([]);
    expect(m.wrist, "his wrist's longest step in the gesture, mm").toBeLessThanOrEqual(BAR_MM);
    expect(m.l1[1]! - m.l1[0]!, "his upper arm's length changed, mm").toBeLessThanOrEqual(0.01);
    expect(m.l2[1]! - m.l2[0]!, "his forearm's length changed, mm").toBeLessThanOrEqual(0.01);
    expect(m.reach, "his wrist from his shoulder, of the two bones").toBeLessThanOrEqual(REACH.stretchMost + 1e-6);
    expect(m.lying, "the tick all lay").toBeGreaterThan(since);
  };

  it("he is free on the leave: he begins one gesture on his next steps and hands the price back", () => run("free", 200, false, false));
  it("he stands in his take on the leave: the take is whole, his asking stands while the price waits; handed back where the table waited", () => run("in the take", 61, false, true));
  it("he is busy in an ordinary break on the leave (made): that break is whole and no refund's; handed back after it where the table waited", () => run("in an ordinary break", 200, true, true));
});
