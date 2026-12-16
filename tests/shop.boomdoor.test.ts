// THE BOOMBOX'S TAPE DOOR, DRAWN (the lead's B8324, Dec 16, 2026: "Show the cassette and make closing before Play
// legible even if it is a quick press pair. No replay-only mock."). The room's two fields are the shop's
// (src/shop/items.ts; tests/shop.tapedoor.test.ts); how far open the door stands on a tick is src/shop/boomdoor.ts;
// the shape is src/shop/boomdoor3d.ts, drawn by the shop's own drawer every frame (src/shop/draw3d.ts) from
// world.shop and world.tick alone.
//
// THE ROWS. (1) the share of the swing by ticks. (2) the door stands on the model as the shop draws it, on both
// tiers: before the deck and the model's own drawn tape, inside the kind's box when shut. (3) the drawer: one shape
// of 80 triangles a boombox; shut, the tape lies inside the frame; full open, the frame's top stands out by the
// swing and the tape stands up over the frame's top; shut again, corner for corner where it was. (4) the shop's
// own uses: eject, then play 3 ticks later (a quick pair) and play after a long wait: the closing is drawn whole
// from the play's tick in both. Asserted by ticks; no wall time; no browser.
// NOT HERE: world.shop.tapeDoorOpen through a whole night (the lead lands the mirror in src/shop/engine.ts).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import type { Quat, Thing, Vec3, World } from "../src/core/world";
import { KINDS } from "../src/scenes/table/kinds";
import { createShopEngine } from "../src/shop";
import { BOOM_DOOR, doorShare, doorShareOf } from "../src/shop/boomdoor";
import { BOOM_DOOR_MOST, BOOM_DOOR_NAME, BOOM_DOOR_TRIANGLES, buildBoomDoor } from "../src/shop/boomdoor3d";
import { buildShopKindMesh } from "../src/shop/props3d";

const D = BOOM_DOOR;

describe("the tape door's swing by ticks (src/shop/boomdoor.ts)", () => {
  it("(1) shut with no move: 0; open from the eject's tick over openTicks; shut from the play's tick over shutTicks, from full open; each step of a swing moves it", () => {
    expect(doorShare(false, null, 500)).toBe(0);
    expect(doorShare(true, null, 500), "open with no tick of a move (a state brought back): full open").toBe(1);
    expect(doorShare(true, 100, 100), "the eject's own tick: not yet moved").toBe(0);
    expect(doorShare(true, 100, 100 + D.openTicks)).toBe(1);
    expect(doorShare(true, 100, 100 + 10 * D.openTicks)).toBe(1);
    expect(doorShare(false, 300, 300), "the play's own tick: full open, the closing begins").toBe(1);
    expect(doorShare(false, 300, 300 + D.shutTicks)).toBe(0);
    expect(doorShare(false, 300, 300 + 10 * D.shutTicks)).toBe(0);
    for (let t = 1; t <= D.openTicks; t++) expect(doorShare(true, 100, 100 + t), `opening, tick +${t}`).toBeGreaterThan(doorShare(true, 100, 100 + t - 1));
    for (let t = 1; t <= D.shutTicks; t++) expect(doorShare(false, 300, 300 + t), `closing, tick +${t}`).toBeLessThan(doorShare(false, 300, 300 + t - 1));
    // A tick before the move (a frame of an older tick drawn again): where it stood before it.
    expect(doorShare(true, 100, 99)).toBe(0);
    expect(doorShare(false, 300, 299)).toBe(1);
    // The world's own words: no shop, no fields: shut.
    expect(doorShareOf({ tick: 7 } as unknown as World)).toBe(0);
    expect(doorShareOf({ tick: 7, shop: {} } as unknown as World)).toBe(0);
    expect(doorShareOf({ tick: 100 + D.openTicks, shop: { tapeDoorOpen: true, tapeDoorMovedAtTick: 100 } } as unknown as World)).toBe(1);
    console.log(`MEASURED the swing: open in ${D.openTicks} ticks, shut in ${D.shutTicks} ticks; at 60 ticks a second ${(D.openTicks / 60).toFixed(2)} s and ${(D.shutTicks / 60).toFixed(2)} s`);
  });
});

describe("the tape door stands on the boombox as the shop draws it (src/shop/props3d.ts)", () => {
  it("(2) on both tiers' models a line cast from the front meets the model behind the well's plate, behind the tape and behind the frame, and the shut door is inside the kind's box", () => {
    const want = KINDS.boombox.size;
    for (const rough of [false, true]) {
      const model = buildShopKindMesh("boombox", "boombox", { shape: "box", size: want, colour: KINDS.boombox.colour }, rough);
      model.updateMatrixWorld(true);
      // The fit of src/shop/draw3d.ts: the longest side of the table's kind, the foot on the box's foot.
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const centre = box.getCenter(new THREE.Vector3());
      const k = want[0] / size.x;
      const middle: Vec3 = [centre.x * k, box.min.y * k + want[1] / 2, centre.z * k];
      const caster = new THREE.Raycaster();
      /** The model's first surface from the front on a line through (x, y) of the thing's own space: its z there. */
      const front = (x: number, y: number): number => {
        caster.set(new THREE.Vector3((x + middle[0]) / k, (y + middle[1]) / k, 1), new THREE.Vector3(0, 0, -1));
        const hits = caster.intersectObject(model, true);
        expect(hits.length, `the line through ${x}, ${y} meets the model (rough ${rough})`).toBeGreaterThan(0);
        return hits[0].point.z * k - middle[2];
      };
      const midY = (D.tapeLowY + D.tapeHighY) / 2;
      let deepest = -Infinity;
      // Over the tape that rides in the door: the model (its own drawn tape and reels) lies behind the well's plate.
      for (const x of [-D.tapeHalfWideM + 0.002, -0.021, 0, 0.021, D.tapeHalfWideM - 0.002]) {
        for (const y of [D.tapeLowY + 0.002, midY, D.tapeHighY - 0.002]) {
          const z = front(x, y);
          deepest = Math.max(deepest, z);
          expect(z, `the model at ${x}, ${y} (rough ${rough}): ${(z * 1000).toFixed(1)} mm, behind the plate at ${D.wellZ * 1000}`).toBeLessThan(D.wellZ);
        }
      }
      // Under the frame's four bars: the model lies behind the frame's back.
      const lowY = D.hingeY + D.barM / 2, highY = D.hingeY + D.highM - D.barM / 2, sideX = D.halfWideM - D.barM / 2;
      for (const [x, y] of [[0, lowY], [0, highY], [-sideX, (lowY + highY) / 2], [sideX, (lowY + highY) / 2], [-sideX, lowY], [sideX, highY]] as const) {
        const z = front(x, y);
        expect(z, `the model under the frame at ${x.toFixed(3)}, ${y.toFixed(3)} (rough ${rough}): ${(z * 1000).toFixed(1)} mm`).toBeLessThan(D.frameBackZ);
      }
      expect(D.frameFrontZ, "the shut door is inside the kind's box").toBeLessThanOrEqual(want[2] / 2);
      expect(D.halfWideM).toBeLessThan(want[0] / 2);
      expect(D.wellZ).toBeLessThan(D.tapeBackZ + 1e-9);
      expect(D.tapeFrontZ).toBeLessThanOrEqual(D.frameBackZ);
      console.log(`MEASURED ${rough ? "rough" : "film"} model, scale ${k.toFixed(4)}: the model's foremost surface under the tape ${(deepest * 1000).toFixed(1)} mm before the middle; the well's plate ${D.wellZ * 1000}, the tape ${D.tapeBackZ * 1000} to ${D.tapeFrontZ * 1000}, the frame ${D.frameBackZ * 1000} to ${D.frameFrontZ * 1000}, the box ${(want[2] / 2 * 1000).toFixed(1)}`);
    }
  });
});

const boombox = (p: Vec3 = [0.35, 0.149, 0.86], q: Quat = [0, 0, 0, 1], id = "bought.9"): Thing => ({ id, kind: "boombox", p, q, where: "floor" }) as unknown as Thing;
const worldOf = (things: Thing[], tick: number, open?: boolean, moved?: number | null): World =>
  ({ tick, things: { list: things }, shop: open === undefined ? { boomboxPlaying: false } : { boomboxPlaying: false, tapeDoorOpen: open, tapeDoorMovedAtTick: moved } }) as unknown as World;

/** The corners of one colour of the shape as they stand now, in the thing's own space. */
const cornersOf = (mesh: THREE.Mesh, hex: number): Vec3[] => {
  const p = mesh.geometry.getAttribute("position"), c = mesh.geometry.getAttribute("color");
  const want = new THREE.Color(hex);
  const out: Vec3[] = [];
  for (let i = 0; i < p.count; i++) if (Math.abs(c.getX(i) - want.r) < 1e-6 && Math.abs(c.getY(i) - want.g) < 1e-6 && Math.abs(c.getZ(i) - want.b) < 1e-6) out.push([p.getX(i), p.getY(i), p.getZ(i)]);
  return out;
};
const FRAME = 0x9a968e, TAPE = 0xd8a832, WELL = 0x141211;
const most = (list: Vec3[], axis: 0 | 1 | 2): number => Math.max(...list.map((v) => v[axis]));
const least = (list: Vec3[], axis: 0 | 1 | 2): number => Math.min(...list.map((v) => v[axis]));

describe("the tape door, drawn (src/shop/boomdoor3d.ts)", () => {
  it("(3) one shape of 80 triangles a boombox, where the thing is; shut: the tape inside the frame; full open: the frame's top out by the swing, the tape over the frame's top and in view; shut again: corner for corner; no shape made on a frame", () => {
    const parent = new THREE.Group();
    const door = buildBoomDoor(parent);
    door.draw(worldOf([], 0));
    expect(door.last().shown).toEqual([]);
    expect(parent.children.length, "the shapes made when the drawer is put up").toBe(BOOM_DOOR_MOST);
    expect(parent.children.filter((c) => c.visible).length, "no door is drawn before a boombox is in the room").toBe(0);
    const t = boombox();
    // A room that says nothing of the door (the fields not landed): shut.
    door.draw(worldOf([t], 50));
    expect(door.last().shown).toEqual([{ thing: "bought.9", share: 0 }]);
    const mesh = parent.children.find((c) => c.visible) as THREE.Mesh;
    expect(parent.children.filter((c) => c.visible).length, "one boombox, one shape drawn").toBe(1);
    expect(mesh.name).toBe(BOOM_DOOR_NAME);
    expect(mesh.position.toArray()).toEqual(t.p);
    expect(mesh.quaternion.toArray()).toEqual(t.q);
    const g = mesh.geometry;
    expect(g.index!.count / 3, "triangles").toBe(BOOM_DOOR_TRIANGLES);
    const shut = Array.from(g.getAttribute("position").array as Float32Array);

    // SHUT: the tape lies inside the frame's window (seen through it), behind the frame, before the well's plate.
    let frame = cornersOf(mesh, FRAME), tape = cornersOf(mesh, TAPE), well = cornersOf(mesh, WELL);
    expect(frame.length, "the frame's corners").toBe(4 * 24);
    expect(tape.length, "the tape's corners").toBe(24);
    expect(most(frame, 2)).toBeCloseTo(D.frameFrontZ, 6);
    expect(most(tape, 2), "shut, the tape is behind the frame's back").toBeLessThanOrEqual(D.frameBackZ + 1e-6);
    expect(least(tape, 2), "and before the well's plate").toBeGreaterThanOrEqual(most(well, 2) - 1e-6);
    expect(least(tape, 1), "its lower edge over the lower bar").toBeGreaterThan(D.hingeY + D.barM);
    expect(most(tape, 1), "its upper edge under the upper bar").toBeLessThan(D.hingeY + D.highM - D.barM);
    expect(most(tape.map((v): Vec3 => [Math.abs(v[0]), 0, 0]), 0), "its sides inside the side bars").toBeLessThan(D.halfWideM - D.barM);
    const wellShut = well.map((v) => [...v]);

    // FULL OPEN (the eject on tick 100, drawn on the tick the swing ends).
    door.draw(worldOf([t], 100 + D.openTicks, true, 100));
    expect(door.last().shown).toEqual([{ thing: "bought.9", share: 1 }]);
    frame = cornersOf(mesh, FRAME);
    tape = cornersOf(mesh, TAPE);
    well = cornersOf(mesh, WELL);
    const outBy = most(frame, 2) - D.frameFrontZ;
    // The frame's upper front edge: turned about the hinge by openRad.
    const wantZ = D.hingeZ + D.highM * Math.sin(D.openRad) + (D.frameFrontZ - D.hingeZ) * Math.cos(D.openRad);
    expect(most(frame, 2), "the frame's top stands out by its swing").toBeCloseTo(wantZ, 5);
    expect(outBy, "by more than 40 mm: seen from the player's chair").toBeGreaterThan(0.04);
    expect(least(frame, 1), "the hinge edge stays at its height within the frame's own thickness").toBeGreaterThan(D.hingeY - (D.frameFrontZ - D.hingeZ));
    expect(well.map((v) => [...v]), "the well's plate does not move").toEqual(wellShut);
    // THE TAPE IN VIEW: it stands up out of the door, its top over the frame's top, measured along the door.
    const along = (v: Vec3): number => (v[1] - D.hingeY) * Math.cos(D.openRad) + (v[2] - D.hingeZ) * Math.sin(D.openRad);
    const tapeTop = Math.max(...tape.map(along)), frameTop = Math.max(...frame.map(along));
    expect(tapeTop - frameTop, "the tape's top over the frame's top, along the door").toBeGreaterThan(0.003);
    expect(tapeTop - (D.tapeHighY - D.hingeY), "the tape lifted by liftM along the door").toBeCloseTo(D.liftM, 5);
    expect(least(tape, 2), "the tape has left the well's plate").toBeGreaterThan(most(well, 2) + 0.005);
    // Every corner is inside the box and the sphere the shape was given when it was made (no frame makes them).
    const p = g.getAttribute("position");
    for (let i = 0; i < p.count; i++) {
      const v = new THREE.Vector3(p.getX(i), p.getY(i), p.getZ(i));
      expect(g.boundingBox!.containsPoint(v), `corner ${i} is in the shape's box, open`).toBe(true);
      expect(g.boundingSphere!.containsPoint(v), `corner ${i} is in the shape's sphere, open`).toBe(true);
    }
    console.log(`MEASURED full open: the frame's top ${(outBy * 1000).toFixed(1)} mm out, the tape's top ${((tapeTop - frameTop) * 1000).toFixed(1)} mm over the frame's top along the door, the tape's highest corner ${(most(tape, 1) * 1000).toFixed(1)} mm against ${(D.tapeHighY * 1000).toFixed(1)} shut`);

    // HALF WAY SHUT (the play on tick 400): between the two, and falling tick by tick.
    let was = Infinity;
    for (let k = 0; k <= D.shutTicks; k++) {
      door.draw(worldOf([t], 400 + k, false, 400));
      const z = most(cornersOf(mesh, FRAME), 2);
      if (k === 0) expect(z, "the play's own tick: still full open").toBeCloseTo(wantZ, 5);
      else expect(z, `closing, tick +${k}: the frame's top comes in`).toBeLessThan(was);
      was = z;
    }
    expect(door.last().shown).toEqual([{ thing: "bought.9", share: 0 }]);
    expect(Array.from(g.getAttribute("position").array as Float32Array), "shut again: every corner where it was").toEqual(shut);

    // Two boomboxes: two shapes, the same door; a third is not drawn; none: none.
    door.draw(worldOf([t, boombox([1, 0.149, 1], [0, 0, 0, 1], "bought.10"), boombox([2, 0.149, 1], [0, 0, 0, 1], "bought.11")], 100 + D.openTicks, true, 100));
    expect(door.last().shown).toEqual([{ thing: "bought.9", share: 1 }, { thing: "bought.10", share: 1 }]);
    door.draw(worldOf([{ ...boombox(), where: "away" } as Thing], 600, true, 100));
    expect(parent.children.filter((c) => c.visible).length, "the boombox away, its door is not drawn").toBe(0);
    expect(door.last().made, "no shape was made on a frame").toBe(BOOM_DOOR_MOST);
    expect(parent.children.length).toBe(BOOM_DOOR_MOST);
    door.dispose();
    expect(parent.children.length).toBe(0);
  });
});

describe("the shop's own uses move the door that is drawn (src/shop/items.ts into src/shop/boomdoor.ts)", () => {
  /** The frame's foremost corner as the drawer draws the room's two fields on a tick. */
  const drawnOut = (door: ReturnType<typeof buildBoomDoor>, parent: THREE.Group, shop: ReturnType<typeof createShopEngine>): number => {
    const room = shop.recovery.room;
    door.draw(worldOf([boombox()], shop.tick, room.tapeDoorOpen, room.tapeDoorMovedAtTick));
    // To a tenth of a micrometre: the shape keeps its corners in 32 bits.
    return Math.round((most(cornersOf(parent.children.find((c) => c.visible) as THREE.Mesh, FRAME), 2) - D.frameFrontZ) * 1e7) / 1e7;
  };

  it.each([["a quick pair: play 3 ticks after the eject", 3], ["play long after the eject", 240]] as const)("(4) %s: the door is drawn opening from the eject's tick, and the closing is drawn whole from the play's tick, with one tape.load on that tick", (_what, wait) => {
    const shop = createShopEngine();
    const parent = new THREE.Group();
    const door = buildBoomDoor(parent);
    shop.advanceTicks(90);
    expect(drawnOut(door, parent, shop), "before any key: shut").toBe(0);
    shop.useItem({ item: "boombox", kind: "play" });
    shop.advanceTicks(30);
    expect(drawnOut(door, parent, shop), "the tape plays, the door shut").toBe(0);
    const eject = shop.tick;
    shop.useItem({ item: "boombox", kind: "eject" });
    expect(shop.recovery.room).toMatchObject({ tapeDoorOpen: true, tapeDoorMovedAtTick: eject, boomboxPlaying: false });
    const opening: number[] = [];
    for (let k = 0; k < wait; k++) {
      opening.push(drawnOut(door, parent, shop));
      shop.advanceTicks(1);
    }
    expect(opening[0], "the eject's own tick: not yet moved").toBe(0);
    for (let k = 1; k < Math.min(wait, D.openTicks + 1); k++) expect(opening[k], `opening, tick +${k}`).toBeGreaterThan(opening[k - 1]);
    if (wait > D.openTicks) expect(opening[opening.length - 1], "full open, and it stays open").toBeCloseTo(opening[D.openTicks], 9);
    const play = shop.tick;
    expect(play).toBe(eject + wait);
    const got = shop.useItem({ item: "boombox", kind: "play" });
    expect(got.effect.sounds.filter((s) => s.id === "tape.load").map((s) => ({ tick: s.tick, source: s.source })), "one tape.load on the play's tick").toEqual([{ tick: play, source: "boombox" }]);
    expect(shop.recovery.room).toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: play, boomboxPlaying: true });
    const closing: number[] = [];
    for (let k = 0; k <= D.shutTicks + 5; k++) {
      closing.push(drawnOut(door, parent, shop));
      shop.advanceTicks(1);
    }
    // THE CLOSING IS LEGIBLE: it begins full open on the play's tick (also when the eject was 3 ticks ago and the
    // door had barely moved), comes in on every tick, and is shut shutTicks later, not sooner.
    expect(closing[0], "the play's tick: the door is drawn full open").toBeGreaterThan(0.04);
    for (let k = 1; k <= D.shutTicks; k++) expect(closing[k], `closing, tick +${k}`).toBeLessThan(closing[k - 1]);
    expect(closing[D.shutTicks - 1], "not shut before its ticks are over").toBeGreaterThan(0);
    for (let k = D.shutTicks; k < closing.length; k++) expect(closing[k], `shut from tick +${D.shutTicks}`).toBe(0);
    console.log(`MEASURED ${_what}: eject on ${eject}, play on ${play}; drawn out on the play's tick ${(closing[0] * 1000).toFixed(1)} mm, half way (+${Math.floor(D.shutTicks / 2)}) ${(closing[Math.floor(D.shutTicks / 2)] * 1000).toFixed(1)} mm, shut on +${D.shutTicks}; just before the play it stood ${(opening[opening.length - 1] * 1000).toFixed(1)} mm out`);
    door.dispose();
  });
});
