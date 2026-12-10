// THE PRINT'S PICTURE, THE ROWS THAT NEED NO PAGE (the lead's B5253 (4), Dec 9, 2026; the bars are words in
// kit/notes/shop/PRINT-PICTURE-BARS.md on the shop's notes branch).
//
// kit/13-SHOP.md, the camera: "a print slides out and comes up over a few seconds into what the camera saw. ...
// At most `shop.printsKept` prints are kept". Today the print is a plain piece and no drawer reads the world's
// rows of prints. These rows hold what the drawer is to stand on, from the world alone:
//   WHICH THING IS WHICH ROW (the lead's B5282 (2), 12:49 PM MT, Dec 9: from the newest back, out of the world
//     alone; the thing's id in the world's row is not asked for). MEASURED before this row (12:35 PM MT): the rows
//     are `print_1`, `print_2`, ... and the things `made.1`, `made.2`, ..., neither naming the other. The row's own
//     truth is kept by watching every tick: the thing of a row is the print thing first seen in the room after the
//     row was first in the world. Read over a whole night through every system, 8 shots, with a roll of quarters
//     cracked between the 2nd and the 3rd (the made numbers are shared, so a print's number and a thing's number
//     then differ). As first pushed (b45d9627) this row asked for the row's id to be the thing's `data.made`; the
//     lead's ruling came after it and the row asks what the ruling says.
//   COMING UP BY TICKS (bar P6): the share is (tick - T) / (D - T), held to 0..1, from the row's two ticks alone.
//   IN TIME (bar P2): a row first met by a drawn sample more than 2 ticks after T in a capture, or more than
//     config clock.maxCatchUpTicks after T in live play, gets no picture: never a picture of another tick.
//   THE LENS (bars P1 and P5): the front of the lens glass, 0.00 14.11 26.95 mm in the camera thing's own space,
//     looking down the thing's +z with the thing's +y up.
//   THE CAP (bar P10): at most config shop.printsKept targets are ever made; from the 7th shot on none is made.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Quat, Vec3 } from "../src/core/world";
import { PRINT_PICTURE, PictureSlots, developShare, lensOf, snapInTime, thingOfPrint } from "../src/shop/printpicture";

const HZ = config.clock.tickHz;
const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;
const SNAP = use({ item: "camera", kind: "snap", centerMan: null });
const EVERY = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};

describe("the print's picture: what the drawer stands on, from the world alone", () => {
  it("a print's row is given its own thing from the newest back, on every tick of 8 shots with quarters cracked between", () => {
    const SHOTS = 8;
    const script: { tick: number; presses: string[] }[] = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: 60, presses: ["shop.buy:quarters"] }];
    for (let i = 0; i < SHOTS; i++) script.push({ tick: 900 + i * EVERY, presses: [SNAP] });
    script.push({ tick: 900 + EVERY + 100, presses: [use({ item: "quarters", kind: "crack_roll" })] });
    script.sort((a, b) => a.tick - b.tick);
    const n = startNight({ preset: "night.later", script });
    const w = n.engine.world;
    const END = 900 + SHOTS * EVERY + 120;
    const firstSeen = new Map<string, number>();
    // The row's own truth: snap tick -> the id of the print thing first seen in world.things after the row was,
    // away or in the room (the first table's c6fa7092, the lead's B5655 (1): the print is made away on T and is
    // in the room on H = T + config shop.printOutTicks, where the paper stood).
    const truth = new Map<number, string>();
    const known = new Set<string>();
    const inRoom = new Set<string>();
    const waiting: number[] = [];
    const madeBy: number[] = [];
    const lateBy: number[] = [];
    const faults: string[] = [];
    let pairedMost = 0, quarters = 0, snaps = 0, lastFlash: number | null = null, awayBesideOlder = 0;
    while (w.tick < END) {
      n.engine.step(1);
      const t = w.tick;
      if (w.shop.flashTick !== lastFlash) { lastFlash = w.shop.flashTick; if (lastFlash !== null) snaps++; }
      quarters = Math.max(quarters, w.things.list.filter((th) => th && th.kind === "quarter" && th.where !== "away").length);
      const printThings = w.things.list.filter((th) => th && th.kind === "print" && th.where !== "away");
      const seen = new Set<string>();
      let paired = 0;
      for (const row of w.shop.prints) if (!firstSeen.has(`tick ${row.tick}`)) { firstSeen.set(`tick ${row.tick}`, t); waiting.push(row.tick); }
      const everyPrint = w.things.list.filter((th) => th && th.kind === "print");
      for (const th of everyPrint) {
        if (known.has(th.id)) continue;
        known.add(th.id);
        const snap = waiting.shift();
        if (snap === undefined) { faults.push(`tick ${t}: the print thing ${th.id} came with no row waiting for a thing`); continue; }
        truth.set(snap, th.id);
        madeBy.push(t - snap);
      }
      for (const [snap, id] of truth) {
        if (inRoom.has(id) || !printThings.some((th) => th.id === id)) continue;
        inRoom.add(id);
        lateBy.push(t - snap);
      }
      if (waiting.length > 1) faults.push(`tick ${t}: ${waiting.length} rows wait for a thing at once`);
      for (const row of w.shop.prints) {
        const born = firstSeen.get(`tick ${row.tick}`) ?? t;
        const thing = thingOfPrint(w, row);
        const ownId = truth.get(row.tick) ?? null;
        const own = ownId === null ? null : (printThings.find((th) => th.id === ownId) ?? null);
        if (thing !== own) faults.push(`tick ${t}: the row ${row.id} (snap ${row.tick}) is given ${thing ? thing.id : "no thing"}, and its own thing (the print thing first in world.things after it) is ${own ? own.id : ownId ? `${ownId}, away` : "none yet"}`);
        // A row whose own thing is away while an older print lies in the room: the case a pairing with the things in the room alone gets wrong.
        if (ownId !== null && !own && printThings.length > 0) awayBesideOlder++;
        if (thing) { if (seen.has(thing.id)) faults.push(`tick ${t}: two rows are given the thing ${thing.id}`); seen.add(thing.id); paired++; }
        // The thing is made the tick after the row is first in the world: from then it is in world.things, away or in the room.
        else if (t > born + 1 && ownId === null) faults.push(`tick ${t}: the row ${row.id} (snap ${row.tick}, first in the world at tick ${born}) has no print thing in world.things; the print things there: ${everyPrint.map((th) => th.id).join(" ") || "none"}`);
      }
      pairedMost = Math.max(pairedMost, paired);
    }
    const told = `shots that flashed ${snaps}; loose quarters in the room at the most ${quarters}; rows at the end ${w.shop.prints.map((p) => `${p.id}@${p.tick}`).join(" ")}; print things in the room ${w.things.list.filter((th) => th && th.kind === "print" && th.where !== "away").map((th) => th.id).join(" ")}; ticks from each snap to its thing in world.things ${madeBy.join(" ")}, to its thing in the room ${lateBy.join(" ")}; ticks on which a row's own thing was away beside an older print in the room ${awayBesideOlder}; rows paired at the most ${pairedMost}; faults ${faults.length}: ${faults.slice(0, 4).join(" | ")}`;
    console.log(`PRINT the rows and their things: ${told}`);
    // Not on nothing: the 8 shots flashed, the roll was cracked (so a print's number and its thing's differ), 6 are kept.
    expect(snaps, told).toBe(SHOTS);
    expect(quarters, told).toBeGreaterThan(0);
    expect(w.shop.prints, told).toHaveLength(config.shop.printsKept);
    expect(pairedMost, told).toBe(config.shop.printsKept);
    // Bar P17.2: every kept row's D is its T + shop.printOutTicks + the ticks of shop.printDevelopSeconds.
    expect(w.shop.prints.map((p) => p.developedAt - p.tick), told).toEqual(Array(config.shop.printsKept).fill(config.shop.printOutTicks + Math.round(config.shop.printDevelopSeconds * HZ)));
    // Every shot's thing came into world.things the same number of ticks after its snap (the number the pairing
    // stands on), and into the room config shop.printOutTicks after that (the camera lies at rest all night).
    // Until Dec 9, 2026 this line read "each the same number of ticks after its snap" of the thing in the room:
    // the print was made in the room on T then.
    expect(madeBy, told).toEqual(Array(SHOTS).fill(PRINT_PICTURE.thingLateTicks));
    expect(lateBy, told).toEqual(Array(SHOTS).fill(PRINT_PICTURE.thingLateTicks + config.shop.printOutTicks));
    // Not on nothing: a newest row's own thing was away while an older print lay in the room.
    expect(awayBesideOlder, told).toBeGreaterThan(0);
    expect(faults, told).toEqual([]);
  }, 60_000);

  it("the picture comes up by ticks from the paper's out: (tick - (T + printOutTicks)) / (D - (T + printOutTicks)), held to 0..1; with no printOutTicks, (tick - T) / (D - T)", () => {
    // Bar P17.2 (the words file (c), ruled in the lead's B5656 (1), Dec 9, 2026): D is T + shop.printOutTicks +
    // the ticks of shop.printDevelopSeconds, and the share runs from T + printOutTicks. Until then this row read
    // "(tick - T) / (D - T)" with D = T + the ticks of printDevelopSeconds.
    const OUT = config.shop.printOutTicks;
    const DEVELOP = Math.round(config.shop.printDevelopSeconds * HZ);
    const row = { tick: 600, developedAt: 600 + OUT + DEVELOP };
    const from = row.tick + OUT;
    const span = row.developedAt - from;
    const at = [row.tick - 5, row.tick, row.tick + 2, from - 1, from, from + 2, from + span / 4, from + span / 2, from + (3 * span) / 4, row.developedAt, row.developedAt + 600];
    const got = at.map((t) => developShare(t, row));
    console.log(`PRINT the share at T - 5, T, T + 2, the tick before the paper is out, that tick, 2 after, a quarter, a half, three quarters, D, D + 600 (printOutTicks ${OUT}, D - T = ${row.developedAt - row.tick} ticks): ${got.map((x) => x.toFixed(4)).join(" ")}`);
    expect(OUT).toBe(60);
    expect(span).toBe(240);
    expect(got.slice(0, 5)).toEqual([0, 0, 0, 0, 0]);
    expect(got[5]).toBeCloseTo(2 / span, 12);
    expect(got[6]).toBeCloseTo(0.25, 12);
    expect(got[7]).toBeCloseTo(0.5, 12);
    expect(got[8]).toBeCloseTo(0.75, 12);
    expect(got[9]).toBe(1);
    expect(got[10]).toBe(1);
    // Never falls, tick by tick.
    let last = -1, fell = 0;
    for (let t = row.tick - 3; t <= row.developedAt + 3; t++) { const s = developShare(t, row); if (s < last) fell++; last = s; }
    expect(fell).toBe(0);
    // A row that is not whole comes up nothing: no picture is shown on numbers that are not numbers.
    expect(developShare(700, { tick: Number.NaN, developedAt: 840 })).toBe(0);
    expect(developShare(Number.NaN, row)).toBe(0);
    expect(developShare(700, { tick: 840, developedAt: 840 })).toBe(0);
    // With no printOutTicks in the config the print is made on T and the share runs from T, as it did.
    const noOut = { ...config, shop: { ...config.shop, printOutTicks: 0 } };
    const plain = { tick: 600, developedAt: 600 + DEVELOP };
    expect([600, 602, 660, 720, 840, 900].map((t) => (developShare as (tick: number, row: typeof plain, c?: typeof noOut) => number)(t, plain, noOut))).toEqual([0, 2 / DEVELOP, 0.25, 0.5, 1, 1]);
  });

  it("never a picture of another tick: in time means the row's first tick in the world up to the bar's ticks after the snap", () => {
    const T = 600;
    const capture = [T, T + 1, T + 2, T + 3, T + 60].map((t) => snapInTime(t, T, false));
    const live = [T, T + 1, T + config.clock.maxCatchUpTicks, T + config.clock.maxCatchUpTicks + 1].map((t) => snapInTime(t, T, true));
    console.log(`PRINT in time, a capture at T, T + 1, T + 2, T + 3, T + 60: ${capture.join(" ")}; live play at T, T + 1, T + ${config.clock.maxCatchUpTicks}, T + ${config.clock.maxCatchUpTicks + 1}: ${live.join(" ")}`);
    expect(PRINT_PICTURE.captureLateTicks).toBe(config.clock.tickHz / config.clock.captureFps);
    // The row is not in the world of the snap's own tick (MEASURED: first in the world of T + 1).
    expect(capture).toEqual([false, true, true, false, false]);
    expect(live).toEqual([false, true, true, false]);
    expect(snapInTime(Number.NaN, T, false)).toBe(false);
  });

  it("the lens is the front of the camera's lens glass, looking down the thing's +z with its +y up", () => {
    const served: Vec3 = [0.21, 0.7875, 0.13];
    const level = lensOf({ p: served, q: [0, 0, 0, 1] });
    const half = Math.SQRT1_2;
    // A quarter turn about the upright: the thing's +z lies along the room's +x.
    const turned = lensOf({ p: served, q: [0, half, 0, half] });
    console.log(`PRINT the lens of the camera at ${served.join(" ")}: level ${level ? `${level.p.map((x) => x.toFixed(5)).join(" ")} q ${level.q.map((x) => x.toFixed(4)).join(" ")}` : "none"}; a quarter turn about y ${turned ? `${turned.p.map((x) => x.toFixed(5)).join(" ")} q ${turned.q.map((x) => x.toFixed(4)).join(" ")}` : "none"}`);
    expect(level, "a lens for a camera in the room").not.toBeNull();
    expect(turned, "a lens for a turned camera").not.toBeNull();
    if (!level || !turned) return;
    const near = (a: Vec3, b: Vec3, what: string) => { for (let k = 0; k < 3; k++) expect(a[k], `${what}, axis ${k}`).toBeCloseTo(b[k], 9); };
    near(level.p, [0.21, 0.7875 + 0.01411, 0.13 + 0.02695], "the level lens's place");
    near(turn(level.q, [0, 0, -1]), [0, 0, 1], "the level lens looks down the room's +z");
    near(turn(level.q, [0, 1, 0]), [0, 1, 0], "the level lens's up");
    near(turned.p, [0.21 + 0.02695, 0.7875 + 0.01411, 0.13], "the turned lens's place");
    near(turn(turned.q, [0, 0, -1]), [1, 0, 0], "the turned lens looks down the room's +x");
    near(turn(turned.q, [0, 1, 0]), [0, 1, 0], "the turned lens's up");
    // The near plane is past the camera's own box: its front is half its depth ahead of the thing's middle.
    expect(PRINT_PICTURE.lensAt[2] + PRINT_PICTURE.nearM).toBeGreaterThan(0.134 / 2);
    expect(lensOf({ p: [Number.NaN, 0, 0], q: [0, 0, 0, 1] })).toBeNull();
  });

  it("the cap: at most shop.printsKept targets are ever made, and from the 7th print on none is made", () => {
    const cap = config.shop.printsKept;
    const slots = new PictureSlots(cap);
    const kept: string[] = [];
    const rows: string[] = [];
    const madeAfter: number[] = [], heldAfter: number[] = [];
    for (let i = 1; i <= cap + 2; i++) {
      const id = `made.${i}`;
      kept.push(id);
      while (kept.length > cap) kept.shift();
      const got = slots.take(id, kept);
      rows.push(`${id}: ${got ? `slot ${got.slot}${got.made ? " made" : " taken over"}` : "none"}`);
      madeAfter.push(slots.made);
      heldAfter.push(slots.held);
      expect(got, `a slot for ${id}`).not.toBeNull();
      if (!got) continue;
      expect(got.made, `${id} makes a target`).toBe(i <= cap);
      expect(slots.slotOf(id), `${id} keeps its slot`).toBe(got.slot);
      // No two kept prints in one slot; a print no longer kept has none.
      const held = kept.map((k) => slots.slotOf(k));
      expect(new Set(held).size, `kept ${kept.join(" ")} in slots ${held.join(" ")}`).toBe(kept.length);
      if (i > cap) expect(slots.slotOf(`made.${i - cap}`), `made.${i - cap} is let go`).toBeNull();
      // Asked again, the same slot and nothing made.
      const again = slots.take(id, kept);
      expect(again).toEqual({ slot: got.slot, made: false });
    }
    console.log(`PRINT the cap ${cap}: ${rows.join("; ")}; targets made after each ${madeAfter.join(" ")}; held after each ${heldAfter.join(" ")}`);
    expect(madeAfter).toEqual([1, 2, 3, 4, 5, 6, 6, 6]);
    expect(heldAfter).toEqual([1, 2, 3, 4, 5, 6, 6, 6]);
    expect(PRINT_PICTURE.px).toBe(512);
  });
});
