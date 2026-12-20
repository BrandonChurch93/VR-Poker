import { describe, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { createShopEngine } from "../../src/shop/engine";
import { newWorkMemory, worksHeard, type WorkedUse } from "../../src/shop/hears";
import { manInStream, SPRAY_EMIT_SECONDS } from "../../src/shop/stream";
import { workingEnd } from "../../src/shop/things";

const hz = config.clock.tickHz;
const opening = Math.round(SPRAY_EMIT_SECONDS * hz);
const long = hz + 5;

// Same physical-use boundary as shop.held-spray: held poses and pinches in,
// actual shop effects, marks and sound rows out. Never inject spray actions.
describe.each(["right", "left"] as const)("aiming the %s can", aim => {
  const first: HandSide = aim === "right" ? "left" : "right";
  it.each([
    { twin: true, delay: long }, { twin: true, delay: 2 },
    { twin: false, delay: long }, { twin: false, delay: 2 },
  ])("hits Vince once at crossing, twin=$twin after $delay ticks", ({ twin, delay }) => {
    const w = emptyWorld(config, 1987);
    const e = createShopEngine();
    const sides: HandSide[] = twin ? [first, aim] : [aim];
    for (const _side of sides) {
      e.buyDirect("hairspray");
      e.advanceTicks(10 * hz);
    }
    w.tick = e.tick;
    let cursor = e.syncWorld(w);
    const cans = sides.map((side, i) => {
      const id = w.shop.bought[i]!.uid;
      const can = makeThing(w.things, "hairspray", [side === "left" ? -.27 : .27, .91, .05],
        { id, owner: "You", data: { bought: id } });
      can.where = "hand";
      can.heldBy = side;
      Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
      w.hands.more[side].thing = { p: can.p, q: can.q };
      return can;
    });
    e.readWorld(w);
    const target = cans.at(-1)!;
    const { at, toward } = workingEnd(target)!;
    for (const man of ["Vince", "Donnie", "Sal"] as const) {
      const p: Vec3 = man === "Vince" ? [at[0] + .6 * toward[0], at[1] + .6 * toward[1], at[2] + .6 * toward[2]] : [2, 2, 2];
      w.men[man].headDrawn = { p, q: [0, 0, 0, 1], radiusM: .1, halfM: [.1, .1, .1] };
    }
    const turn = (on: boolean) => {
      target.q = on ? [0, 0, 0, 1] : [0, 1, 0, 0];
      w.hands.more[aim].thing!.q = target.q;
      expect(cans.map(can => manInStream(w, can))).toEqual(cans.map(can => on && can === target ? "Vince" : null));
    };
    const mem = newWorkMemory();
    const hits: [number, string, string][] = [];
    const run = (n: number, owner: number, aiming: number) => {
      for (let i = 0; i < n; i++) {
        const input = stillInputs(w.tick, config);
        input.hands[first].pinch = owner;
        input.hands[aim].pinch = aiming;
        const orders = new Map<WorkedUse, string>(), streams: WorkedUse[] = [];
        const presses = worksHeard(w, input, mem, config, orders, streams);
        for (const use of [...presses, ...streams]) {
          if (use.item !== "hairspray") continue;
          const uid = orders.get(use)!;
          const { effect } = e.useItem(use, { kind: use.item, uid });
          expect(effect.blocked).not.toBe(true);
          for (const row of effect.events) hits.push([w.tick, uid, row.event]);
        }
        e.step();
        cursor = e.syncWorld(w, cursor);
        w.tick = e.tick;
      }
    };
    turn(false);
    run(1, 0, 0);
    const start = w.tick;
    if (twin) run(long, 1, 0);
    const second = w.tick;
    run(delay, +twin, 1);
    expect(hits).toEqual([]);
    expect(w.shop.marks.Vince.wetUntil).toBeNull();
    const crossing = w.tick;
    turn(true);
    run(1, +twin, 1);
    const wet = w.shop.marks.Vince.wetUntil;
    run(long, +twin, 1);
    turn(false);
    run(2, +twin, 1);
    turn(true);
    run(2, +twin, 1);
    expect(w.shop.sprayStream?.thing).toBe(cans[0]!.id);
    const handoff = w.tick;
    if (twin) run(5, 0, 1);
    expect(w.shop.sprayStream?.thing).toBe(target.id);
    const end = w.tick;
    run(1, 0, 0);
    expect(w.shop.sprayStream).toBeUndefined();
    const rows = (id: string) => w.sound.events.filter(s => s.id === id).map(s => [s.tick, s.action, s.source]);
    const a = "thing:" + cans[0]!.id, b = "thing:" + target.id;
    expect(rows("spray.burst")).toEqual(twin ? [[start, "play", a], [second, "play", b]] : [[start, "play", b]]);
    expect(rows("spray.stream")).toEqual([
      [start + opening, "play", a],
      ...(twin ? [[handoff, "stop", a], [handoff, "play", b]] : []),
      [end, "stop", b],
    ]);
    const until = crossing + Math.round(config.shop.dryOffSeconds * hz);
    expect({ crossing, handoff, hits, wet, final: w.shop.marks.Vince.wetUntil }).toEqual({
      crossing, handoff, hits: [[crossing, target.id, "use.hairspray.spray.vince"]], wet: until, final: until,
    });
  });
});
