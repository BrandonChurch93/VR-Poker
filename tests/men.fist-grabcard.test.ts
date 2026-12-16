// B8595: real-input contact witnesses for Donnie's fist strike (hands.fist.donnie) and
// Vince's grab-card (hands.grab.cards.vince). Uses live hand wrist/curl/pinch inputs through
// startNight (src/shop/hears.ts -> src/shop/system.ts -> src/game -> src/scenes/men -> src/talk),
// never manually played clips. Ticks only.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { stillInputs, type HandSide, type Inputs, type InputSource, type Vec3 } from "../src/core/world";
import { bendAt, FOLD } from "../src/scenes/men/dip";
import { gestureAt } from "../src/scenes/men/gesture";
import { gripPointOf } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const lerp3 = (a: Vec3, b: Vec3, u: number): Vec3 => [
  a[0] + (b[0] - a[0]) * u,
  a[1] + (b[1] - a[1]) * u,
  a[2] + (b[2] - a[2]) * u,
];

interface HandMovePlan {
  side: HandSide;
  from: number;
  goTicks: number;
  holdTicks: number;
  backTicks: number;
  target: () => Vec3;
  headTarget?: () => Vec3;
  fist?: boolean;
  pinch?: boolean;
}

const makeHandSource = (plans: readonly HandMovePlan[]): InputSource => {
  const base = stillInputs(0, config);
  return {
    name: "scripted",
    at(tick: number): Inputs {
      const inp = stillInputs(tick, config);
      for (const p of plans) {
        const end = p.from + p.goTicks + p.holdTicks + p.backTicks;
        if (tick < p.from || tick >= end) continue;
        const dt = tick - p.from;
        const u =
          dt < p.goTicks
            ? (dt + 1) / p.goTicks
            : dt < p.goTicks + p.holdTicks
              ? 1
              : 1 - (dt - p.goTicks - p.holdTicks + 1) / p.backTicks;
        const clamped = Math.max(0, Math.min(1, u));
        const dest = p.target();
        const hand = inp.hands[p.side];
        hand.wrist.p = lerp3(base.hands[p.side].wrist.p, dest, clamped);
        if (p.headTarget) inp.head.p = lerp3(base.head.p, p.headTarget(), clamped);
        if (p.fist) hand.curl = [1, 1, 1, 1, 1];
        if (p.pinch && dt >= p.goTicks + 2 && dt < p.goTicks + p.holdTicks) {
          hand.curl = [1, 1, 1, 1, 1];
          hand.pinch = 1;
        }
      }
      return inp;
    },
  };
};

describe("B8595 real-input contact witnesses: Donnie fist and Vince grab-card", () => {
  beforeAll(async () => {
    await readTheList();
  }, 90_000);

  it("Donnie fist strike (hands.fist.donnie): real fast closed fist triggers duck H1.06 to peak fold, full upright recovery, line H1.06, and temper step 2", () => {
    const { engine } = startNight({ preset: "night.later", seed: 1987, autoplay: false });
    const w = engine.world;
    const donnie = w.men.Donnie;

    // Wait until Donnie's drawn head is populated and he is idle.
    for (let i = 0; i < 60 && !donnie.headDrawn; i++) engine.step(1);
    expect(donnie.headDrawn).toBeTruthy();

    const startTick = w.tick + 10;
    const headPos = (): Vec3 => {
      const h = donnie.headDrawn!.p;
      return [h[0], h[1] - 0.03, h[2]];
    };
    // 10 ticks over ~0.95 m => ~5.7 m/s (> FAST_HAND_MPS = 2 m/s), closed fist curl = [1,1,1,1,1].
    engine.setSource(
      makeHandSource([
        { side: "right", from: startTick, goTicks: 10, holdTicks: 2, backTicks: 18, target: headPos, fist: true },
      ]),
    );

    let eventTick = -1;
    let temper2Tick = -1;
    let dipStartedTick = -1;
    let peakBend = 0;
    let dipEndedTick = -1;
    let lineH106Tick = -1;

    for (let i = 0; i < 600; i++) {
      engine.step(1);
      const now = w.tick;
      for (const e of w.game.happenings) {
        if (e.kind === "thing_done" && e.name === "hands.fist.donnie" && eventTick < 0) eventTick = now;
        if (e.kind === "thing_done" && e.name === "temper.donnie.2" && temper2Tick < 0) temper2Tick = now;
      }
      const bend = bendAt(donnie, now, k);
      if (bend !== 0 && dipStartedTick < 0) dipStartedTick = now;
      if (Math.abs(bend) > Math.abs(peakBend)) peakBend = bend;
      if (dipStartedTick >= 0 && dipEndedTick < 0 && !donnie.dip && bend === 0) dipEndedTick = now;
      if (lineH106Tick < 0 && (donnie.lineId === "H1.06" || w.talk.started.some((l) => l.lineId === "H1.06"))) {
        lineH106Tick = now;
      }
    }

    console.log(
      `MEASURED Donnie fist (real input): eventTick=${eventTick} dipStart=${dipStartedTick} peakBendRad=${peakBend.toFixed(3)} dipEnd=${dipEndedTick} lineH1.06=${lineH106Tick} temperDonnie=${w.shop.temper.Donnie}`,
    );

    expect(eventTick).toBeGreaterThanOrEqual(startTick);
    expect(dipStartedTick).toBeGreaterThanOrEqual(eventTick);
    expect(peakBend).toBeCloseTo(FOLD, 3);
    expect(dipEndedTick).toBeGreaterThan(dipStartedTick);
    expect(donnie.dip).toBeUndefined();
    expect(bendAt(donnie, w.tick, k)).toBe(0);
    expect(lineH106Tick).toBeGreaterThanOrEqual(eventTick);
    expect(w.shop.temper.Donnie).toBeGreaterThanOrEqual(2);
  }, 60_000);

  it("Vince grab-card (hands.grab.cards.vince): real hand closing on Vince's dealt card keeps card protected on felt, fires B8.01 guard gesture to recovery, and speaks B8.01", () => {
    const { engine, setSource } = startNight({ preset: "night.later", seed: 1987, autoplay: true, byHands: true });
    const w = engine.world;
    const vince = w.men.Vince;

    const allDealtAtRest = () => {
      const cards = w.things.list.filter((t) => t.kind === "card" && t.owner !== null && t.where !== "away");
      return cards.length >= 20 && cards.every((c) => c.where === "table" && c.asleep);
    };

    for (let i = 0; i < 3000 && !allDealtAtRest(); i++) engine.step(1);
    expect(allDealtAtRest()).toBe(true);
    const cards = w.things.list.filter((t) => t.kind === "card" && t.owner === "Vince" && t.where === "table");
    expect(cards.length).toBe(5);

    w.hands.autoplay = false;
    const targetCard = cards[2];
    const cardId = targetCard.id;
    const baseLeft = stillInputs(0, config).hands.left.wrist;
    const gripOff = gripPointOf({ p: [0, 0, 0], q: baseLeft.q });
    const cardPos = (): Vec3 => {
      const c = w.things.list.find((t) => t.id === cardId)!;
      // Place wrist so gripPointOf(wrist) lands directly on Vince's dealt card.
      return [c.p[0] - gripOff[0], c.p[1] - gripOff[1] + 0.005, c.p[2] - gripOff[2]];
    };

    const startTick = w.tick + 2;
    const headLean = (): Vec3 => {
      const c = w.things.list.find((t) => t.id === cardId)!;
      return [c.p[0] * 0.55, 1.08, c.p[2] + 0.35];
    };
    setSource(
      makeHandSource([
        { side: "left", from: startTick, goTicks: 6, holdTicks: 10, backTicks: 14, target: cardPos, headTarget: headLean, pinch: true },
      ]),
    );

    let eventTick = -1;
    let gestureStartTick = -1;
    let gestureEndTick = -1;
    let lineB801Tick = -1;
    let heldByPlayerTicks = 0;

    for (let i = 0; i < 600; i++) {
      engine.step(1);
      const now = w.tick;
      if (w.hands.left.holds === cardId || w.hands.right.holds === cardId) heldByPlayerTicks++;
      for (const e of w.game.happenings) {
        if (e.kind === "thing_done" && e.name === "hands.grab.cards.vince" && eventTick < 0) eventTick = now;
      }
      const g = gestureAt(vince, now, k);
      if (g?.id === "B8.01" && gestureStartTick < 0) gestureStartTick = now;
      if (gestureStartTick >= 0 && gestureEndTick < 0 && g?.id !== "B8.01") gestureEndTick = now;
      if (lineB801Tick < 0 && (vince.lineId === "B8.01" || w.talk.started.some((l) => l.lineId === "B8.01"))) {
        lineB801Tick = now;
      }
    }

    console.log(
      `MEASURED Vince grab-card (real input): card=${cardId} eventTick=${eventTick} gestureB8.01=${gestureStartTick}..${gestureEndTick} lineB8.01=${lineB801Tick} heldByPlayerTicks=${heldByPlayerTicks}`,
    );

    expect(eventTick).toBeGreaterThanOrEqual(startTick);
    expect(heldByPlayerTicks).toBe(0);
    expect(gestureStartTick).toBeGreaterThanOrEqual(eventTick);
    expect(gestureEndTick).toBeGreaterThan(gestureStartTick);
    expect(lineB801Tick).toBeGreaterThanOrEqual(eventTick);
  }, 60_000);
});
