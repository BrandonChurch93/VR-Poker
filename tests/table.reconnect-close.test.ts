// B12036: reopening a level grip after lost tracking can *draw* a close several
// ticks after the controller has returned. The table must wait for real input.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { HAND_SIDES, emptyWorld, stillInputs, type Ctx, type HandSide, type Vec3 } from "../src/core/world";
import { sub } from "../src/hands/math";
import { controllerHand, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { handsSystem, isClosed } from "../src/hands/system";
import { tablePort } from "../src/hands/table-port";
import { HAND, system } from "../src/scenes/table";
import { BEER, capPointOf, stepBeers } from "../src/scenes/table/beer";
import { halfOf, makeThing } from "../src/scenes/table/things";

const clock = clockNumbers();
const fixture = (side: HandSide) => {
  const w = emptyWorld(config, 2, "live");
  const ctx: Ctx = { config, clock, random: createRandom(w.seed) };
  const hands = handsSystem(tablePort);
  hands.init(w, ctx);
  system.init(w, ctx);
  let last = stillInputs(0, config).hands[side];
  const grabs: [number, string, string][] = [];
  const closes: number[] = [];
  const step = (at: Vec3 | null, trigger = 0, squeeze = 0, count = 1) => {
    for (let i = 0; i < count; i++, w.tick++) {
      const tick = w.tick;
      const input = stillInputs(tick, config);
      last = input.hands[side] = controllerHand(side, {
        grip: at && { p: sub(sub(at, HAND.gripOffset), GRIP_TO_WRIST), q: [0, 0, 0, 1] },
        trigger, squeeze,
      }, last);
      hands.step(w, input, tick, ctx);
      system.step(w, input, tick, ctx);
      if (w.hands.more[side].closedAt === tick) closes.push(tick);
      for (const e of w.things.happened) if (e.what === "grabbed") grabs.push([tick, e.id, e.on]);
    }
  };
  return { w, step, grabs, closes };
};

for (const side of HAND_SIDES) {
  for (const method of ["trigger", "squeeze"]) for (const id of ["stack.Vince.0", "peanut_bowl", "beer_case"]) {
    it(`${side} ${method}: returning closed over ${id} costs nothing until one deliberate close`, () => {
      const { w, step, grabs, closes } = fixture(side);
      // Put one real table object within reach of either wrist, clear of neighbours.
      const t = w.things.list.find(t => t.id === id)!;
      w.things.list = [t];
      t.p = [side === "left" ? -0.16 : 0.16, config.seat.tableHeightM + halfOf(t), 0.37];
      const at: Vec3 = [t.p[0], t.p[1] + halfOf(t) + 0.02, t.p[2]];
      const count = () => w.things.made[id === "beer_case" ? "beer.made" : "peanut"] ?? 0;
      const close = (value: number, n: number) =>
        step(at, method === "trigger" ? value : 0, method === "squeeze" ? value : 0, n);
      step(at, 0, 0, 32);
      step(null);
      expect(w.hands[side].tracked).toBe(false);
      close(1, 15);
      expect(isClosed(w.hands[side])).toBe(true);
      close(0.55, 8); // Not open. Crossing the grip threshold again is not a new close.
      close(1, 12);
      expect(w.hands.more[side].awaitingOpen).toBe(true);
      expect(w.hands[side].holds).toBeNull();
      expect(closes).toEqual([]);
      expect(grabs).toEqual([]);
      expect(count()).toBe(0);
      step(at, 0, 0, 4);
      const tick = w.tick;
      close(1, 8);
      expect(closes).toEqual([tick]);
      if (id === "stack.Vince.0") {
        expect(grabs).toEqual([[tick, id, "Vince"]]);
        expect(t.heldBy).toBeNull();
        expect(t.owner).toBe("Vince");
      } else {
        expect(count()).toBe(1);
        expect(w.things.list.filter(x => x.data.from === id).map(x => x.data.madeAt)).toEqual([tick]);
        if (id === "peanut_bowl") expect(t.data.peanutsLeft).toBe(config.shop.peanutsPerBowl - 1);
      }
    });
  }

  it(`${side}: a stale fist at the cap cannot run the struggle timer`, () => {
    const { w } = fixture(side);
    const b = makeThing(w.things, "beer_bottle", [0, 1, 0.45], { owner: "You", data: { sealed: true } });
    b.heldBy = side === "left" ? "right" : "left";
    w.hands[b.heldBy].holds = b.id;
    const h = w.hands[side];
    h.wrist = { p: sub(capPointOf(b), HAND.gripOffset), q: [0, 0, 0, 1] };
    h.curl = [1, 1, 1, 1, 1];
    const ticks = Math.round(BEER.struggleSeconds * clock.tickHz);
    const step = (n: number) => {
      for (let i = 0; i < n; i++) stepBeers(w, w.tick++, clock);
    };
    step(ticks - 1);
    expect(b.data.capTicks).toBe(ticks - 1);
    h.tracked = false;
    step(1);
    expect(b.data.capTicks).toBeUndefined();
    h.tracked = true;
    w.hands.more[side].awaitingOpen = true;
    step(ticks + 1);
    expect(b.data.struggledTick).toBeUndefined();
    delete w.hands.more[side].awaitingOpen;
    h.curl = [0, 0, 0, 0, 0];
    step(1);
    h.curl = [1, 1, 1, 1, 1];
    const start = w.tick;
    step(ticks + 2);
    expect(b.data.struggledTick).toBe(start + ticks - 1);
    expect(w.things.happened.filter(e => e.cue === "beer.struggle")).toHaveLength(1);
  });
}
