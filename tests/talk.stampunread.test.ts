// B9254: with an early purchase, Sal finishes taking payment on the very
// tick the game asks for his ante. Before the fix the stack ran by itself,
// tagged "answer" (a hit) or "idle" (no hit) from tick 624, not "ante" from 628.
// B9329: where the shop takes the price by his hand before the reach (pay-first), the game's ante falls one tick
// later (626, not 625) and the ball lies later (after tick 900), so the hit is later too. The two pins that this
// moved are read from what happens instead: the ante's first tick is the tick the world stands on when the game's
// step that paid Sal's ante is over (its ante_paid for Sal, plus one; 249 and 250 with nothing bought), and the
// throw route runs on until the ball it bought has lain, been thrown and hit him. The tick his ante
// begins (628; 252 with nothing bought), the no-purchase first tick (250) and every other check stand as written.
import { Vector3, type Object3D } from "three";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { InputSource, Thing } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BAR_MM, seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { payHoldAt } from "../src/scenes/sal/built/pay";
import { stampMen, STEPS } from "../src/scenes/table/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const K = config.clock.tickHz / config.clock.puppetStepHz;
const point = (o: Object3D) => o.getWorldPosition(new Vector3());

function control(buy: boolean) {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random);
  const when = night.engine.world.tick + 30;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const input = hands.at(tick, world);
      if (buy && tick === when) input.presses.push("shop.buy:ball");
      return input;
    },
  };
  night.setSource(source);
  return { night, hands };
}
/** The throw route gives up here if no hit has come. A cap, not a pin: the buy, the wait for the ball and the throw are tests/men.gamethrow.ts's (2400 ticks for the ball, 120 before the throw), with room for the flight. */
const THROW_MOST = 2400 + 120 + 480;

describe("the hand that pays after an early purchase", () => {
  let seats: SeatedMen;
  const fingers: Object3D[] = [];
  beforeAll(async () => {
    await readTheList();
    seats = await seatThree("rough", true);
    const off = registerSalHandSteps(seats.men.Sal as unknown as BuiltSal, config);
    seats.bones.Sal.R.traverse(o => { if (o.type === "Bone") fingers.push(o); });
    return () => { off(); seats.leave(); };
  }, 120_000);

  // `pinned` null: the ante's first tick is read as it happens, from the game's own ante_paid for Sal.
  for (const [route, pinned, since] of [["throw", null, 628], ["buy", null, 628], ["neither", 250, 252]] as const) {
    it(route + ": the stack waits for the hand, then travels with it on the original game clock", () => {
      const { night, hands } = control(route !== "neither");
      const w = night.engine.world;
      const before = new Set(w.things.list.map(t => t.id));
      // The wrist is read from one puppet step before the ante's first tick. Unpinned, that tick is not known
      // ahead: it is in the puppet step that ends on `since`, so the earliest it can be is since - K + 1.
      const from = (pinned ?? since - K + 1) - K;
      let first: number = pinned ?? -1, gameFirst = -1, lain = -1, tossAt = -1, hitAt = -1;
      const hand = seats.bones.Sal.R;
      const paid = new Set<number>(), touched = new Set<string>(), stacks = new Set<string>();
      let previous: Vector3 | undefined;
      let peak = 0, at = -1, gap = Infinity, led = -1, waited = 0, carried = 0;
      // The throw route waits on what happens: the ball he bought lies, 120 ticks on it is thrown at Sal
      // (tests/men.gamethrow.ts, done here so the ante is read whichever comes first), and the night runs
      // until the table reports the hit. The other routes, and a throw whose hit is in by then, end on 900.
      while (w.tick < 900 || (route === "throw" && hitAt < 0 && w.tick < THROW_MOST)) {
        night.engine.step(1);
        const tick = w.tick, sal = w.men.Sal;
        for (const e of w.game.happenings) if (gameFirst < 0 && e.kind === "ante_paid" && e.seat === "Sal") gameFirst = e.tick;
        // The game stepped the tick it names; the engine moved the clock on after it. The stamp is of this tick.
        if (first < 0 && gameFirst >= 0) first = gameFirst + 1;
        if (route === "throw") {
          const ball = w.things.list.find(t => t.kind === "ball" && !before.has(t.id));
          if (lain < 0 && ball?.asleep) { lain = tick; tossAt = tick + 120; }
          if (tick === tossAt) {
            const [x, , z] = tablePort.layout(w).menEyes.Sal;
            hands.add([{ do: "take", hand: "left", thing: ball!.id }, { do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
          }
          if (hitAt < 0 && night.set.shop.dispatchedEvents().some(a => a.event === "use.ball.hit.sal")) hitAt = tick;
        }
        if (sal.action === "take the money") paid.add(sal.actionSince);
        if (tick >= from && tick <= since + 80) {
          seats.men.Sal.drawAt(w, tick);
          const wrist = point(hand);
          const mm = previous ? 1000 * wrist.distanceTo(previous) : 0;
          if (mm > peak) { peak = mm; at = tick; }
          previous = wrist;
        }
        const list = w.things.list;
        for (const t of list) {
          if (t.kind !== "stack" || t.data.mvSeat !== "Sal" || t.data.mvKind !== "ante") continue;
          const d = t.data;
          expect(d.mvFirst).toBe(first);
          stacks.add(t.id);
          const drawn = drawnOnMove(w, t, tick);
          if (typeof d.mvSince !== "number") {
            expect(tick).toBeLessThanOrEqual(first + K);
            expect(drawn).toMatchObject({ part: "stands", p: [d.mvFx, d.mvFy, d.mvFz] });
            waited++;
            continue;
          }
          expect(d.mvAction).toBe("ante");
          expect(d.mvSince).toBe(since);
          expect(d.mvAlone).not.toBe(true);
          const on = stepsOnMove(list, t);
          if (!on || on.alone) continue;
          const hold = payHoldAt(list, tick - ((tick - sal.actionSince) % K), K);
          if (led < 0 && sal.action === "ante" && hold?.ids.includes(t.id)) led = tick;
          if (tick < on.steps.touch) expect(drawn?.p).toEqual(on.move.from);
          if (tick === on.steps.touch) {
            expect(sal).toMatchObject({ action: "ante", actionSince: since });
            const stack = new Vector3(...(drawn?.p ?? t.p));
            expect(stack.distanceTo(new Vector3(...on.steps.holdAt(tick)))).toBeLessThanOrEqual(STEPS.touchMostM);
            gap = Math.min(...fingers.map(b => 1000 * point(b).distanceTo(stack)));
            expect(gap).toBeLessThanOrEqual(60);
            touched.add(t.id);
          }
          if (tick > on.steps.touch && drawn?.part === "rides") carried++;
        }
      }
      const hits = night.set.shop.dispatchedEvents().filter(a => a.event === "use.ball.hit.sal");
      console.log("MEASURED early ante", { route, first, gameFirst, since, waited, led, gap, carried, peak, at, lain, tossAt, hitAt, lastTick: w.tick });
      // The first tick is the game's own, pinned or not, and his ante begins on his next puppet step after it.
      expect(first).toBe(gameFirst + 1);
      expect(first).toBeGreaterThan(since - K);
      expect(first).toBeLessThanOrEqual(since);
      expect(hits).toHaveLength(route === "throw" ? 1 : 0);
      expect(paid.size).toBe(route === "neither" ? 0 : 1);
      expect(stacks.size).toBe(1);
      expect(touched).toEqual(stacks);
      expect(waited).toBeGreaterThan(0);
      expect(led).toBeGreaterThanOrEqual(since);
      expect(carried).toBeGreaterThan(0);
      expect(peak).toBeLessThanOrEqual(BAR_MM);
    }, 120_000);
  }

  // B10961: Sal's fold is read from the night as it is played, not from pinned ticks. The night is read tick by
  // tick until the game's own happening says Sal folded; F is the tick the world then stands on (the tick his five
  // cards are stamped with), S is his first puppet step at or after F, and every check the pinned test made is kept,
  // said from F and S. The old pins were F 10673, S 10676, until 10724 on seed 2: the wait of 3 is now S - F and the
  // fold's length of 48 is FOLD_TICKS. With the dropped stale call (the turn-call mend) the same night is 134 ticks
  // sooner by then and its first fold of Sal's is ordered on 10539, one tick before his step, so seed 2 alone no
  // longer shows a wait of 3: seed 52's first fold of Sal's (2141 with the mend) does, and is read the same way.
  // Each row names the wait it must find, so a night that orders the fold on a puppet step (no wait) fails its row.
  // NOT KEPT from the old title: "just as the dealer goes idle". Before the mend Sal ended a puff on 10672 and the
  // fold was ordered on 10673, inside the puppet step he went idle on. With the mend he has been idle since 9836,
  // and no fold of Sal's in seeds 1, 2, 3, 4, 5, 6, 7, 8, 9, 22, 52, 166, 1987 (to tick 45000; seed 2 to 40000) is
  // ordered inside the step he went idle on. That shape stays in the bench test below (idle since 200, ordered 201).
  /** The length of Sal's fold in ticks: the old pins' 10724 - 10676. */
  const FOLD_TICKS = 10724 - 10676;
  /** The read gives up here if Sal has not folded. A cap, not a pin: seed 2's first fold of his is near 10600, seed 52's near 2100. */
  const READ_MOST = 45_000;
  for (const [seed, wait, pinnedIds] of [
    [2, null, ["card.18", "card.21", "card.24", "card.37", "card.43"]],
    [52, K - 1, null],
  ] as const) {
    it(`seed ${seed}: a fold ordered between two of the idle dealer's puppet steps belongs to his next gesture, all five cards together`, () => {
      const night = startNight({ preset: "night.later", seed, mode: "capture", autoplay: true });
      const w = night.engine.world;
      // The game steps the tick it names; the engine moves the clock on after it. The stamp is of the tick after.
      let told = -1;
      while (told < 0 && !w.game.over && w.tick < READ_MOST) {
        night.engine.step(1);
        for (const e of w.game.happenings) if (told < 0 && e.kind === "move" && e.seat === "Sal" && e.move === "fold") told = e.tick;
      }
      expect(told, `Sal folds in this night before tick ${READ_MOST}`).toBeGreaterThanOrEqual(0);
      const F = told + 1;
      expect(w.tick).toBe(F);
      const S = Math.ceil(F / K) * K;
      // The wait is not empty: the order falls between two puppet steps.
      expect(S - F, `the fold ordered on ${F} waits for his puppet step`).toBeGreaterThan(0);
      expect(S - F).toBeLessThan(K);
      if (wait !== null) expect(S - F, `the fold ordered on ${F} waits the longest it can`).toBe(wait);
      const ids = new Set<string>();
      let stood = 0, moved = 0;
      // The dealer is idle when the fold is ordered.
      expect(w.men.Sal.action).toBe("idle");
      const idleSince = w.men.Sal.actionSince;
      // The systems process w.tick; the engine advances the clock after the step.
      while (w.tick < S + K) {
        const tick = w.tick;
        night.engine.step(1);
        const cards = w.things.list.filter(t => t.data.mvSeat === "Sal" && t.data.mvFirst === F && t.data.mvKind === "fold");
        expect(cards.length, `cards in Sal's fold at ${tick}`).toBe(5);
        for (const card of cards) {
          ids.add(card.id);
          if (tick < S) {
            expect(typeof card.data.mvSince).not.toBe("number");
            expect(drawnOnMove(w, card, tick)?.part).toBe("stands");
            // Once the world stands on S his record already names the fold, from S; before that he is idle.
            if (w.tick < S) expect(w.men.Sal.action).toBe("idle");
            else expect(w.men.Sal).toMatchObject({ action: "fold", actionSince: S });
            stood++;
          } else {
            expect(card.data).toMatchObject({ mvAction: "fold", mvSince: S, mvKnown: S, mvUntil: S + FOLD_TICKS });
            expect(w.men.Sal.action).toBe("fold");
            expect(w.men.Sal.actionSince).toBe(S);
            moved++;
          }
        }
      }
      expect(stood).toBe(5 * (S - F));
      expect(moved).toBe(5 * K);
      expect(ids.size).toBe(5);
      if (pinnedIds) expect(ids).toEqual(new Set(pinnedIds));
      console.log(`MEASURED Sal's fold, seed ${seed}: the game says it on tick ${told}, ordered on ${F}, his gesture and the five cards (${[...ids].sort().join(", ")}) since ${S} until ${S + FOLD_TICKS}; wait ${S - F}; idle since ${idleSince} (${idleSince === Math.floor(F / K) * K ? "the puppet step the order falls in" : "an earlier step"})`);
    }, 120_000);
  }

  it("unread moves wait at most one puppet step; unrelated orders do not delay them", () => {
    const w = control(false).night.engine.world;
    const man = { ...w.men.Sal, action: "idle", actionSince: 200 };
    for (const [kind, action] of [
      ["ante", "ante"], ["bet", "push a bet"], ["call", "call"], ["raise", "raise"], ["fold", "fold"],
      ["top_up", "top up"], ["show", "show his cards"], ["deal", "deal"], ["deal", "deal the draw"],
      ["deal", "dealer draws"], ["discard", "ask for cards"], ["discard", "dealer draws"],
    ] as const) {
      for (const order of [action, "answer"]) {
        const thingKind = ["fold", "show", "deal", "discard"].includes(kind) ? "card" : "stack";
        const t: Thing = { ...w.things.list.find(o => o.kind === thingKind)!, data: { mvFirst: 201, mvKind: kind, mvSeat: "Sal" } };
        const men = { Sal: { ...man, inbox: [{ action: order, must: true }] } };
        for (let lag = 0; lag <= K; lag++) stampMen([t], men, 201 + lag, config.clock.tickHz, K);
        expect(t.data.mvKnown).toBe(201 + (order === action ? K : 0));
      }
    }
  });
});
