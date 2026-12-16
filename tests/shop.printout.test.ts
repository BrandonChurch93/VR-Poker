// THE PRINT COMES OUT OF THE CAMERA (src/shop/printout.ts; the lead's B8185, Dec 15, 2026: "paper sliding out of
// camera"). Pure sums, and one real night: night.later, the camera bought by the card's press and served by Sal, the
// shot the use the hands' own press gives. Asserted by ticks.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, Vec3 } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { PRINT_OUT, placePrintsOutInList, printOutAt, printsOutOf, type PrintOut } from "../src/shop/printout";
import { drawnThings } from "../src/shop/things";

const mm = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;

describe("printOutAt and the drawer's list (no night)", () => {
  const row: PrintOut = { id: "made.1", from: "bought.1", since: 100, outTick: 100 + PRINT_OUT.ticks };
  const camera: Vec3 = [0.1, 0.8, 0.3];
  const print: Vec3 = [0.1, 0.8, 0.43];
  it("in the slot under the camera's middle on the tick of the flash, where the print itself is from outTick on; between them it only goes on, by under 6 mm a tick", () => {
    expect(printOutAt(row, 100, camera, print)).toEqual([0.1, 0.8 - PRINT_OUT.slotDownM, 0.3]);
    expect(printOutAt(row, 90, camera, print)).toEqual([0.1, 0.8 - PRINT_OUT.slotDownM, 0.3]);
    expect(printOutAt(row, row.outTick, camera, print)).toEqual(print);
    expect(printOutAt(row, row.outTick + 50, camera, print)).toEqual(print);
    let was = printOutAt(row, 100, camera, print);
    for (let t = 101; t <= row.outTick; t++) {
      const now = printOutAt(row, t, camera, print);
      expect(now[2]).toBeGreaterThan(was[2]);
      expect(mm(now, was)).toBeLessThan(6);
      was = now;
    }
    // The body hides it at the start: the print (88 by 107 mm) inside the camera's outline (120 by 134 mm).
    expect(KINDS.print!.size[0]).toBeLessThan(KINDS.camera!.size[0]);
    expect(KINDS.print!.size[2]).toBeLessThan(KINDS.camera!.size[2]);
    expect(PRINT_OUT.slotDownM).toBeLessThan(KINDS.camera!.size[1] / 2);
  });
  it("the drawer's list: the print's entry is put anew at that place through outTick and left alone after; the world's thing is never written; no camera in the room, no print in the list: nothing moved", () => {
    const thing = (id: string, kind: string, p: Vec3, where = "table"): Thing => ({ id, kind, p, q: [0, 0, 0, 1], v: [0, 0, 0], w: [0, 0, 0], asleep: true, heldBy: null, where, owner: "You", data: {} }) as Thing;
    const all = [thing("bought.1", "camera", camera), thing("made.1", "print", print)];
    const list = [...all];
    expect(placePrintsOutInList(list, [row], all, 110)).toBe(1);
    expect(list[1]!.p).toEqual(printOutAt(row, 110, camera, print));
    expect(list[1]).not.toBe(all[1]);
    expect(all[1]!.p).toEqual(print);
    const after = [...all];
    expect(placePrintsOutInList(after, [row], all, row.outTick + 1)).toBe(0);
    expect(after[1]).toBe(all[1]);
    expect(placePrintsOutInList([all[0]!], [row], all, 110)).toBe(0);
    expect(placePrintsOutInList([...all], [row], [thing("bought.1", "camera", camera, "away"), all[1]!], 110)).toBe(0);
    expect(placePrintsOutInList([...all], [], all, 110)).toBe(0);
  });
});

describe("a real night: the camera bought, served, and one shot", () => {
  it("on the tick of the flash one row stands in world.shop.printOut for the print the table makes on its next step; it stands through outTick and is gone the tick after; drawn, the print leaves the camera's slot and is where the table has it at the end; played twice, the same", () => {
    const play = () => {
      const night = startNight({ preset: "night.later", script: [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 600, presses: [use({ item: "camera", kind: "snap", centerMan: null })] }] });
      const w = night.engine.world;
      const rows: { tick: number; row: PrintOut }[] = [];
      const drawn: { tick: number; p: Vec3; real: Vec3; camera: Vec3 }[] = [];
      let madeTick = -1;
      for (let i = 0; i < 760; i++) {
        night.engine.step(1);
        if (w.shop.made.some((m) => m.kind === "print")) madeTick = w.tick;
        const out = printsOutOf(w);
        if (out.length > 0) {
          rows.push({ tick: w.tick, row: { ...out[0]! } });
          const list = drawnThings(w.things.list);
          // The drawer's own call (src/shop/draw3d.ts, syncThings): the tick drawn is the last step's.
          placePrintsOutInList(list, out, w.things.list, w.tick - 1);
          const print = list.find((t) => t.id === out[0]!.id);
          const real = w.things.list.find((t) => t.id === out[0]!.id);
          const camera = w.things.list.find((t) => t.id === out[0]!.from);
          if (print && real && camera) drawn.push({ tick: w.tick, p: [...print.p] as Vec3, real: [...real.p] as Vec3, camera: [...camera.p] as Vec3 });
        }
      }
      return { rows, drawn, madeTick };
    };
    const got = play();
    expect(got.rows.length).toBeGreaterThan(0);
    const row = got.rows[0]!.row;
    expect(row).toEqual({ id: "made.1", from: "bought.1", since: row.since, outTick: row.since + PRINT_OUT.ticks });
    // The row is written on the step of the flash (world.tick is one on from the step's own tick) and stands while
    // world.tick is no more than outTick: PRINT_OUT.ticks readings.
    console.log(`MEASURE row since ${row.since} outTick ${row.outTick}; first seen with world.tick ${got.rows[0]!.tick}, last ${got.rows[got.rows.length - 1]!.tick}; made seen ${got.madeTick}; drawn ${got.drawn.length}`);
    expect(got.madeTick).toBe(got.rows[0]!.tick);
    expect(got.rows[0]!.tick).toBe(row.since + 1);
    expect(got.rows[got.rows.length - 1]!.tick).toBe(row.outTick);
    expect(got.rows.map((r) => r.tick)).toEqual(Array.from({ length: PRINT_OUT.ticks }, (_, i) => got.rows[0]!.tick + i));
    for (const r of got.rows) expect(r.row).toEqual(row);
    // Drawn: from the table's next step on (the print is made one step after the flash). It starts no farther than
    // 10 mm from the slot; its last placed reading is one step (under 6 mm) short of where the table has it, and the
    // tick after the row is gone the drawer shows the thing itself.
    expect(got.drawn.length).toBe(PRINT_OUT.ticks - 1);
    const first = got.drawn[0]!;
    const last = got.drawn[got.drawn.length - 1]!;
    expect(mm(first.p, [first.camera[0], first.camera[1] - PRINT_OUT.slotDownM, first.camera[2]])).toBeLessThan(10);
    expect(mm(last.p, last.real)).toBeLessThan(6);
    // It only leaves the camera: its level distance from the camera's middle never shrinks by more than 1 mm a tick.
    for (let i = 1; i < got.drawn.length; i++) {
      const a = got.drawn[i - 1]!;
      const b = got.drawn[i]!;
      expect(Math.hypot(b.p[0] - b.camera[0], b.p[2] - b.camera[2]) - Math.hypot(a.p[0] - a.camera[0], a.p[2] - a.camera[2])).toBeGreaterThan(-0.001);
    }
    console.log(`MEASURE the print out: flash tick ${row.since}, out on ${row.outTick}; drawn from ${mm(first.p, first.camera).toFixed(0)} mm to ${mm(last.p, last.camera).toFixed(0)} mm from the camera's middle`);
    expect(play()).toEqual(got);
  }, 60_000);
});
