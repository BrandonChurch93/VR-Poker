// THE BOOMBOX'S TAPE DOOR, DRAWN (the lead's B8324, Dec 16, 2026: "Show the cassette and make closing before Play
// legible even if it is a quick press pair. No replay-only mock."; B8344: a key in the middle of a swing turns the
// door round where it stands, from the door's share recorded on the tick of the command, kept in the saved state
// and on world.shop). The room's three fields are the shop's (src/shop/items.ts; tests/shop.tapedoor.test.ts); how
// far open the door stands on a tick is src/shop/boomdoor.ts; the shape is src/shop/boomdoor3d.ts, drawn by the
// shop's own drawer every frame (src/shop/draw3d.ts) from world.shop and world.tick alone.
//
// THE ROWS. (1) the share of the swing by ticks, from where the door stood at the move. (2) the door stands on the
// model as the shop draws it, on both tiers: before the deck and the model's own drawn tape, inside the kind's box
// when shut. (3) the drawer: one shape of 80 triangles a boombox; shut, the tape lies inside the frame; full open,
// the frame's top stands out by the swing and the tape stands up over the frame's top; shut again, corner for
// corner where it was. (4) the shop's own uses: eject, then play 3 ticks later (a quick pair), play in the middle
// of the opening and play after a long wait: no jump on the play's tick, the closing comes in on every tick and is
// over shutTicks after the play; (4b) an eject in the middle of that closing turns it round where it stands.
// (5) a save in the middle of a swing, brought back: the same door on every later tick; (5b) a save without the
// new number, or with a bad one, reads as a whole swing. (6) the same keys on the same ticks: the same three
// fields and the same door on every tick (a replay). (7) a whole night through every system: the boombox bought
// and served, a fingertip on eject and then on play, the door drawn from world.shop on every tick.
// Asserted by ticks; no wall time; no browser.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { emptyWorld, type HandSide, type Inputs, type InputSource, type Quat, type Thing, type Vec3, type World } from "../src/core/world";
import { HAND } from "../src/hands/skeleton";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { createShopEngine } from "../src/shop";
import { BOOM_DOOR, doorShare, doorShareOf } from "../src/shop/boomdoor";
import { BOOM_DOOR_MOST, BOOM_DOOR_NAME, BOOM_DOOR_TRIANGLES, buildBoomDoor } from "../src/shop/boomdoor3d";
import { BOOM_KEYS, keyUnder, type BoomKey } from "../src/shop/boomkeys";
import { buildShopKindMesh } from "../src/shop/props3d";
import { indexTipOf } from "../src/shop/touch";

const D = BOOM_DOOR;

const smooth = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

describe("the tape door's swing by ticks (src/shop/boomdoor.ts)", () => {
  it("(1) shut with no move: 0; open from the eject's tick over openTicks; shut from the play's tick over shutTicks; a swing begins where the door stood at the move and each step of it moves the door", () => {
    expect(doorShare(false, null, 0, 500)).toBe(0);
    expect(doorShare(true, null, 0, 500), "open with no tick of a move (a state brought back): full open").toBe(1);
    expect(doorShare(true, 100, 0, 100), "the eject's own tick: not yet moved").toBe(0);
    expect(doorShare(true, 100, 0, 100 + D.openTicks)).toBe(1);
    expect(doorShare(true, 100, 0, 100 + 10 * D.openTicks)).toBe(1);
    expect(doorShare(false, 300, 1, 300), "the play's own tick: full open, the closing begins").toBe(1);
    expect(doorShare(false, 300, 1, 300 + D.shutTicks)).toBe(0);
    expect(doorShare(false, 300, 1, 300 + 10 * D.shutTicks)).toBe(0);
    for (let t = 1; t <= D.openTicks; t++) expect(doorShare(true, 100, 0, 100 + t), `opening, tick +${t}`).toBeGreaterThan(doorShare(true, 100, 0, 100 + t - 1));
    for (let t = 1; t <= D.shutTicks; t++) expect(doorShare(false, 300, 1, 300 + t), `closing, tick +${t}`).toBeLessThan(doorShare(false, 300, 1, 300 + t - 1));
    // FROM WHERE IT STOOD (B8344): every start between shut and full open; the move's own tick reads the start,
    // every tick of the swing moves the door the one way, and it is over openTicks (shutTicks) after the move.
    for (const from of [0.02, 0.25, 0.5, 0.75, 0.98]) {
      expect(doorShare(false, 300, from, 300), `closing from ${from}: the play's own tick`).toBe(from);
      expect(doorShare(true, 300, from, 300), `opening from ${from}: the eject's own tick`).toBe(from);
      for (let t = 1; t <= D.shutTicks; t++) expect(doorShare(false, 300, from, 300 + t), `closing from ${from}, tick +${t}`).toBeLessThan(doorShare(false, 300, from, 300 + t - 1));
      for (let t = 1; t <= D.openTicks; t++) expect(doorShare(true, 300, from, 300 + t), `opening from ${from}, tick +${t}`).toBeGreaterThan(doorShare(true, 300, from, 300 + t - 1));
      expect(doorShare(false, 300, from, 300 + D.shutTicks - 1), "not shut before its ticks are over").toBeGreaterThan(0);
      expect(doorShare(false, 300, from, 300 + D.shutTicks)).toBe(0);
      expect(doorShare(true, 300, from, 300 + D.openTicks - 1), "not full open before its ticks are over").toBeLessThan(1);
      expect(doorShare(true, 300, from, 300 + D.openTicks)).toBe(1);
      expect(doorShare(false, 300, from, 307)).toBeCloseTo(from * (1 - smooth(7 / D.shutTicks)), 12);
      expect(doorShare(true, 300, from, 307)).toBeCloseTo(from + (1 - from) * smooth(7 / D.openTicks), 12);
    }
    // A tick before the move (a frame of an older tick drawn again): where it stood at the move.
    expect(doorShare(true, 100, 0, 99)).toBe(0);
    expect(doorShare(false, 300, 1, 299)).toBe(1);
    expect(doorShare(false, 300, 0.4, 299)).toBe(0.4);
    // A start that is no share (not a number, under 0, over 1): read as shut, never a door past its stops.
    for (const bad of [Number.NaN, -0.5, 1.5, Infinity, undefined, null]) {
      const got = doorShare(true, 100, bad as number, 105);
      expect(got, `a start of ${String(bad)}`).toBe(doorShare(true, 100, 0, 105));
    }
    // The world's own words: no shop, no fields: shut.
    expect(doorShareOf({ tick: 7 } as unknown as World)).toBe(0);
    expect(doorShareOf({ tick: 7, shop: {} } as unknown as World)).toBe(0);
    expect(doorShareOf({ tick: 100 + D.openTicks, shop: { tapeDoorOpen: true, tapeDoorMovedAtTick: 100, tapeDoorOpenAtMove: 0 } } as unknown as World)).toBe(1);
    expect(doorShareOf({ tick: 105, shop: { tapeDoorOpen: false, tapeDoorMovedAtTick: 100, tapeDoorOpenAtMove: 0.6 } } as unknown as World)).toBe(doorShare(false, 100, 0.6, 105));
    // The world a night begins with says the door is shut and was never moved.
    const fresh = emptyWorld(config, 1987);
    expect([fresh.shop.tapeDoorOpen, fresh.shop.tapeDoorMovedAtTick, fresh.shop.tapeDoorOpenAtMove]).toEqual([false, null, 0]);
    expect(doorShareOf(fresh)).toBe(0);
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
const worldOf = (things: Thing[], tick: number, open?: boolean, moved?: number | null, from = open ? 0 : 1): World =>
  ({ tick, things: { list: things }, shop: open === undefined ? { boomboxPlaying: false } : { boomboxPlaying: false, tapeDoorOpen: open, tapeDoorMovedAtTick: moved, tapeDoorOpenAtMove: from } }) as unknown as World;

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

    // SHUTTING FROM FULL OPEN (the play on tick 400): between the two, and falling tick by tick.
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
    // TURNED ROUND HALF WAY (a play with the door half open): drawn on the play's tick where the opening had it.
    door.draw(worldOf([t], 700 + D.openTicks / 2, true, 700));
    const half = most(cornersOf(mesh, FRAME), 2);
    expect(door.last().shown).toEqual([{ thing: "bought.9", share: 0.5 }]);
    door.draw(worldOf([t], 709, false, 709, 0.5));
    expect(most(cornersOf(mesh, FRAME), 2), "the play's own tick: where the opening had it").toBe(half);
    expect(half, "half open is between shut and full open").toBeGreaterThan(D.frameFrontZ + 0.01);
    expect(half).toBeLessThan(wantZ - 0.01);
    door.draw(worldOf([t], 709 + D.shutTicks, false, 709, 0.5));
    expect(Array.from(g.getAttribute("position").array as Float32Array), "shut from half way: every corner where it was").toEqual(shut);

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

/** The room's three fields of the door and the tick, as one line to compare. */
const fieldsOf = (shop: ReturnType<typeof createShopEngine>): [boolean, number | null, number] => [shop.recovery.room.tapeDoorOpen, shop.recovery.room.tapeDoorMovedAtTick, shop.recovery.room.tapeDoorOpenAtMove];
const key = (shop: ReturnType<typeof createShopEngine>, kind: "play" | "stop" | "eject"): ReturnType<ReturnType<typeof createShopEngine>["useItem"]> => shop.useItem({ item: "boombox", kind });

describe("the shop's own uses move the door that is drawn (src/shop/items.ts into src/shop/boomdoor.ts)", () => {
  /** The frame's foremost corner as the drawer draws the room's three fields on a tick. */
  const drawnOut = (door: ReturnType<typeof buildBoomDoor>, parent: THREE.Group, shop: ReturnType<typeof createShopEngine>): number => {
    const room = shop.recovery.room;
    door.draw(worldOf([boombox()], shop.tick, room.tapeDoorOpen, room.tapeDoorMovedAtTick, room.tapeDoorOpenAtMove));
    // To a tenth of a micrometre: the shape keeps its corners in 32 bits.
    return Math.round((most(cornersOf(parent.children.find((c) => c.visible) as THREE.Mesh, FRAME), 2) - D.frameFrontZ) * 1e7) / 1e7;
  };

  it.each([["a quick pair: play 3 ticks after the eject", 3], ["play in the middle of the opening, 9 ticks after the eject", 9], ["play long after the eject", 240]] as const)("(4) %s: the door is drawn opening from the eject's tick; on the play's tick it stands where it stood (no jump), comes in on every tick and is shut shutTicks later, with one tape.load on the play's tick", (_what, wait) => {
    const shop = createShopEngine();
    const parent = new THREE.Group();
    const door = buildBoomDoor(parent);
    shop.advanceTicks(90);
    expect(drawnOut(door, parent, shop), "before any key: shut").toBe(0);
    key(shop, "play");
    shop.advanceTicks(30);
    expect(drawnOut(door, parent, shop), "the tape plays, the door shut").toBe(0);
    expect(fieldsOf(shop), "a play with the door shut moves nothing").toEqual([false, null, 0]);
    const eject = shop.tick;
    key(shop, "eject");
    expect(shop.recovery.room).toMatchObject({ tapeDoorOpen: true, tapeDoorMovedAtTick: eject, tapeDoorOpenAtMove: 0, boomboxPlaying: false });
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
    // Where the opening has the door on the play's tick, drawn BEFORE the key: the closing begins there.
    const stood = drawnOut(door, parent, shop);
    const share = doorShare(true, eject, 0, play);
    const got = key(shop, "play");
    expect(got.effect.sounds.filter((s) => s.id === "tape.load").map((s) => ({ tick: s.tick, source: s.source })), "one tape.load on the play's tick").toEqual([{ tick: play, source: "boombox" }]);
    expect(shop.recovery.room).toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: play, tapeDoorOpenAtMove: share, boomboxPlaying: true });
    expect(share, "the share kept is the opening's own on that tick").toBe(wait >= D.openTicks ? 1 : smooth(wait / D.openTicks));
    const closing: number[] = [];
    for (let k = 0; k <= D.shutTicks + 5; k++) {
      closing.push(drawnOut(door, parent, shop));
      shop.advanceTicks(1);
    }
    // NO JUMP, AND THE CLOSING IS A MOVE OF ITS OWN: on the play's tick the door is drawn where it stood, it comes
    // in on every tick after, and it is shut shutTicks after the play, not sooner (also from 3 ticks of opening).
    expect(closing[0], "the play's tick: the door is drawn where it stood before the key").toBe(stood);
    expect(closing[0], "and that is out of the deck").toBeGreaterThan(0.001);
    for (let k = 1; k <= D.shutTicks; k++) expect(closing[k], `closing, tick +${k}`).toBeLessThan(closing[k - 1]);
    expect(closing[D.shutTicks - 1], "not shut before its ticks are over").toBeGreaterThan(0);
    for (let k = D.shutTicks; k < closing.length; k++) expect(closing[k], `shut from tick +${D.shutTicks}`).toBe(0);
    // The largest step of the whole pair, a MEASURE: how far the frame's top moves in one tick at the most.
    const all = [...opening, ...closing];
    let step = 0;
    for (let k = 1; k < all.length; k++) step = Math.max(step, Math.abs(all[k] - all[k - 1]));
    console.log(`MEASURED ${_what}: eject on ${eject}, play on ${play}; the share kept ${share.toFixed(4)}; drawn out on the play's tick ${(closing[0] * 1000).toFixed(1)} mm (before the key ${(stood * 1000).toFixed(1)}), half way (+${Math.floor(D.shutTicks / 2)}) ${(closing[Math.floor(D.shutTicks / 2)] * 1000).toFixed(1)} mm, shut on +${D.shutTicks}; the largest step of one tick ${(step * 1000).toFixed(1)} mm`);
    door.dispose();
  });

  it("(4b) an eject in the middle of the closing turns the door round where it stands; a second eject, a stop and a second play move nothing; the tape's rows and the play's timing are the same as with no door", () => {
    const shop = createShopEngine();
    const parent = new THREE.Group();
    const door = buildBoomDoor(parent);
    shop.advanceTicks(40);
    key(shop, "eject");
    shop.advanceTicks(60);
    const play = shop.tick;
    const played = key(shop, "play");
    expect(fieldsOf(shop)).toEqual([false, play, 1]);
    // THE TAPE IS NOT HELD BACK BY THE DOOR: the same rows on the play's tick, the same end, as a play with the door shut.
    const plain = createShopEngine();
    plain.advanceTicks(play);
    const plainPlayed = key(plain, "play");
    expect(played.effect.sounds.filter((s) => s.id !== "tape.load")).toEqual(plainPlayed.effect.sounds);
    expect(shop.recovery.room.tapeEndsAtTick).toBe(plain.recovery.room.tapeEndsAtTick);
    shop.advanceTicks(6);
    const stood = drawnOut(door, parent, shop);
    const share = doorShare(false, play, 1, play + 6);
    const again = shop.tick;
    key(shop, "eject");
    expect(fieldsOf(shop), "the eject 6 ticks into the closing keeps where the door stood").toEqual([true, again, share]);
    expect(share).toBe(1 - smooth(6 / D.shutTicks));
    expect(drawnOut(door, parent, shop), "no jump on the eject's tick").toBe(stood);
    let was = stood;
    for (let k = 1; k <= D.openTicks; k++) {
      shop.advanceTicks(1);
      const out = drawnOut(door, parent, shop);
      expect(out, `opening again, tick +${k}`).toBeGreaterThan(was);
      was = out;
    }
    const wantOut = D.hingeZ + D.highM * Math.sin(D.openRad) + (D.frameFrontZ - D.hingeZ) * Math.cos(D.openRad) - D.frameFrontZ;
    expect(was, "full open openTicks after the eject").toBeCloseTo(wantOut, 5);
    // Keys that do not move the door leave the three fields as they are.
    const kept = fieldsOf(shop);
    shop.advanceTicks(3);
    key(shop, "eject");
    expect(fieldsOf(shop), "a second eject").toEqual(kept);
    shop.advanceTicks(3);
    key(shop, "stop");
    expect(fieldsOf(shop), "a stop").toEqual(kept);
    shop.advanceTicks(3);
    const shutOn = shop.tick;
    key(shop, "play");
    expect(fieldsOf(shop)).toEqual([false, shutOn, 1]);
    shop.advanceTicks(4);
    key(shop, "play");
    expect(fieldsOf(shop), "a second play, the door closing: nothing").toEqual([false, shutOn, 1]);
    key(shop, "stop");
    expect(fieldsOf(shop), "a stop, the door closing: nothing").toEqual([false, shutOn, 1]);
    console.log(`MEASURED the eject 6 ticks into the closing: the share kept ${share.toFixed(4)}, the frame's top ${(stood * 1000).toFixed(1)} mm out on that tick before and after the key, full open ${D.openTicks} ticks later`);
    door.dispose();
  });
});

describe("the door through a save and a replay (src/shop/memory.ts, src/shop/engine.ts)", () => {
  /** The door as world.shop says it after the engine's own writing, and the share drawn from it. */
  const seen = (shop: ReturnType<typeof createShopEngine>, world: World): string => {
    shop.syncWorld(world);
    (world as { tick: number }).tick = shop.tick;
    return JSON.stringify([shop.tick, world.shop.tapeDoorOpen, world.shop.tapeDoorMovedAtTick, world.shop.tapeDoorOpenAtMove, world.shop.boomboxPlaying, doorShareOf(world)]);
  };

  it.each([
    ["closing from the middle of an opening", ["eject", 5, "play", 4] as const],
    ["opening from the middle of a closing", ["eject", 30, "play", 5, "eject", 3] as const],
    ["closing a second time from a door turned twice", ["eject", 7, "play", 4, "eject", 6, "play", 2] as const],
  ] as const)("(5) a save %s, brought back: the three fields are the saved ones and the door stands the same on every later tick; the engine that went on and the one brought back answer the next key the same", (_what, script) => {
    const before = createShopEngine();
    before.advanceTicks(87);
    for (const s of script) {
      if (typeof s === "number") before.advanceTicks(s);
      else key(before, s);
    }
    const [open, moved, from] = fieldsOf(before);
    expect(from, "the save is in the middle of a swing begun in the middle of one").toBeGreaterThan(0);
    expect(from).toBeLessThan(1);
    const midShare = doorShare(open, moved, from, before.tick);
    expect(midShare).toBeGreaterThan(0);
    expect(midShare).toBeLessThan(1);
    const saved = JSON.stringify(before.exportMemory());
    expect(JSON.parse(saved)).toMatchObject({ tapeDoorOpen: open, tapeDoorMovedAtTick: moved, tapeDoorOpenAtMove: from });
    const after = createShopEngine();
    const read = after.restoreMemory(JSON.parse(saved));
    expect([read.tapeDoorOpen, read.tapeDoorMovedAtTick, read.tapeDoorOpenAtMove]).toEqual([open, moved, from]);
    expect(fieldsOf(after)).toEqual([open, moved, from]);
    expect(after.tick).toBe(before.tick);
    expect(after.sounds.filter((s) => s.id === "tape.load"), "bringing it back loads no tape").toEqual([]);
    const worldA = emptyWorld(config, 1987), worldB = emptyWorld(config, 1987);
    for (let k = 0; k <= 12; k++) {
      expect(seen(after, worldB), `tick +${k} after the save`).toBe(seen(before, worldA));
      before.advanceTicks(1);
      after.advanceTicks(1);
    }
    // The next key, in the middle of what is left of the swing, on both: the same share kept, the same door after.
    const next = open ? "play" : "eject";
    const a = key(before, next), b = key(after, next);
    expect(b.effect.sounds).toEqual(a.effect.sounds);
    expect(fieldsOf(after)).toEqual(fieldsOf(before));
    for (let k = 0; k <= 40; k++) {
      expect(seen(after, worldB), `tick +${k} after the next key`).toBe(seen(before, worldA));
      before.advanceTicks(1);
      after.advanceTicks(1);
    }
    expect(doorShareOf(worldB), "and the swing ends at its stop").toBe(open ? 0 : 1);
    console.log(`MEASURED a save ${_what}: saved on ${JSON.parse(saved).tick} with open ${open}, moved ${moved}, from ${from.toFixed(4)}, the door at ${midShare.toFixed(4)}; 54 later ticks the same on both engines`);
  });

  it("(5b) a save without the new number, or with one that is no share, reads as a whole swing; with no move kept it reads 0; a night that begins again and a new night shut the door", () => {
    const shop = createShopEngine();
    // An older save (the two fields only): an open door came from shut, a shut one from full open.
    expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: true, tapeDoorMovedAtTick: 195 })).toMatchObject({ tapeDoorOpen: true, tapeDoorMovedAtTick: 195, tapeDoorOpenAtMove: 0 });
    expect(fieldsOf(shop)).toEqual([true, 195, 0]);
    expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: false, tapeDoorMovedAtTick: 195 })).toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: 195, tapeDoorOpenAtMove: 1 });
    for (const bad of [-0.01, 1.01, Number.NaN, Infinity, "0.5", null, true, {}]) {
      expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: true, tapeDoorMovedAtTick: 195, tapeDoorOpenAtMove: bad }).tapeDoorOpenAtMove, `open, a start of ${JSON.stringify(bad)}`).toBe(0);
      expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: false, tapeDoorMovedAtTick: 195, tapeDoorOpenAtMove: bad }).tapeDoorOpenAtMove, `shut, a start of ${JSON.stringify(bad)}`).toBe(1);
    }
    for (const good of [0, 0.37, 1]) expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: true, tapeDoorMovedAtTick: 195, tapeDoorOpenAtMove: good }).tapeDoorOpenAtMove).toBe(good);
    // No move kept (none saved, or one from a tick to come): the number is not read; the door stands at its stop.
    expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: true, tapeDoorOpenAtMove: 0.4 })).toMatchObject({ tapeDoorMovedAtTick: null, tapeDoorOpenAtMove: 0 });
    expect(shop.restoreMemory({ tick: 200, tapeDoorOpen: true, tapeDoorMovedAtTick: 201, tapeDoorOpenAtMove: 0.4 })).toMatchObject({ tapeDoorMovedAtTick: null, tapeDoorOpenAtMove: 0 });
    const world = emptyWorld(config, 1987);
    shop.syncWorld(world);
    (world as { tick: number }).tick = shop.tick;
    expect(doorShareOf(world), "open with no move kept: full open").toBe(1);
    // A playing deck brought back is never open (the lead's rule in src/shop/memory.ts): its door closes from where the save says.
    expect(shop.restoreMemory({ tick: 200, boomboxPlaying: true, tapeDoorOpen: true, tapeDoorMovedAtTick: 198, tapeDoorOpenAtMove: 0.4 })).toMatchObject({ tapeDoorOpen: false, tapeDoorMovedAtTick: 198, tapeDoorOpenAtMove: 0.4 });
    // A new night: shut, never moved.
    key(shop, "eject");
    shop.advanceTicks(4);
    key(shop, "play");
    expect(fieldsOf(shop)[2]).toBeGreaterThan(0);
    shop.restoreMemory({});
    expect(fieldsOf(shop), "an empty save").toEqual([false, null, 0]);
  });

  it("(6) a replay: the same keys on the same ticks give the same three fields and the same door on every tick, twice over; a door drawn out of order (an older tick again) is the door of that tick", () => {
    const keys: Array<[number, "play" | "stop" | "eject"]> = [[20, "play"], [50, "eject"], [53, "play"], [60, "eject"], [64, "eject"], [70, "stop"], [75, "play"], [79, "play"], [81, "eject"], [130, "play"], [200, "stop"], [230, "eject"], [239, "play"]];
    const run = (): { lines: string[]; worlds: string[] } => {
      const shop = createShopEngine();
      const world = emptyWorld(config, 1987);
      const lines: string[] = [], worlds: string[] = [];
      for (let t = 0; t <= 280; t++) {
        for (const [at, k] of keys) if (at === shop.tick) key(shop, k);
        lines.push(seen(shop, world));
        worlds.push(JSON.stringify(world.shop));
        shop.advanceTicks(1);
      }
      return { lines, worlds };
    };
    const first = run(), second = run();
    expect(second.lines).toEqual(first.lines);
    expect(second.worlds).toEqual(first.worlds);
    // Not on nothing: the door moved in that run, turned in the middle of a swing, and never jumped.
    const shares = first.lines.map((l) => JSON.parse(l)[5] as number);
    const froms = new Set(first.lines.map((l) => JSON.parse(l)[3] as number));
    expect([...froms].filter((f) => f > 0 && f < 1).length, "starts in the middle of a swing").toBeGreaterThanOrEqual(4);
    expect(Math.max(...shares)).toBe(1);
    expect(shares[shares.length - 1]).toBe(0);
    let step = 0;
    for (let k = 1; k < shares.length; k++) step = Math.max(step, Math.abs(shares[k] - shares[k - 1]));
    // The steepest tick of the smooth swing over the shorter move: 1.5 / shutTicks of the whole way.
    expect(step, "no tick moves the door more than a whole swing's steepest tick").toBeLessThanOrEqual(1.5 / D.shutTicks + 1e-12);
    // An older tick drawn again from that tick's own world.shop: the door of that tick.
    const parent = new THREE.Group();
    const door = buildBoomDoor(parent);
    const drawn = (t: number): number => {
      const w = { tick: t, things: { list: [boombox()] }, shop: JSON.parse(first.worlds[t]) } as unknown as World;
      door.draw(w);
      return door.last().shown[0].share;
    };
    const forward = [55, 62, 83, 240].map(drawn);
    const back = [240, 83, 62, 55].map(drawn).reverse();
    expect(back).toEqual(forward);
    expect(forward).toEqual([55, 62, 83, 240].map((t) => shares[t]));
    console.log(`MEASURED the replay: 281 ticks, ${keys.length} keys, ${[...froms].filter((f) => f > 0 && f < 1).length} swings begun in the middle of one; the largest step of one tick ${(step * 100).toFixed(1)} % of the whole way (a whole swing's steepest: ${(150 / D.shutTicks).toFixed(1)} %)`);
    door.dispose();
  });
});

const turn = (q: Quat, v: Vec3): Vec3 => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)];
};
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
/** The shortest turn that lays the unit line `a` along the unit line `b`. */
const between = (a: Vec3, b: Vec3): Quat => {
  const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  if (d < -0.999999) return [1, 0, 0, 0];
  const c: Vec3 = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const q: Quat = [c[0], c[1], c[2], 1 + d];
  const l = Math.hypot(q[0], q[1], q[2], q[3]);
  return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
/** A fingertip's middle resting on a key's top, in the boombox's own space (as tests/shop.boomkeys.test.ts has it). */
const tipOn = (k: BoomKey): Vec3 => [BOOM_KEYS.x[k], BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius, BOOM_KEYS.z];

describe("a whole night: a fingertip on eject and on play moves the door the shop draws (kit/13-SHOP.md, section 5)", () => {
  it("(7) the boombox bought and served; the door is shut; the right index fingertip comes down on eject: world.shop says the door is open from that tick and it is drawn opening, the tape in view; on play: it is drawn closing from full open, shut shutTicks later, the tape playing (use.boombox.play)", () => {
    const side: HandSide = "right";
    const night = startNight({ preset: "night.later" });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    let lead: { from: number; over: number; p: Vec3; q: Quat; p0: Vec3; q0: Quat } | null = null;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:boombox");
        if (lead && n >= lead.from) {
          const u = Math.min(1, (n - lead.from + 1) / lead.over);
          const sign = lead.q0[0] * lead.q[0] + lead.q0[1] * lead.q[1] + lead.q0[2] * lead.q[2] + lead.q0[3] * lead.q[3] < 0 ? -1 : 1;
          const q = lead.q0.map((a, i) => a + (sign * lead!.q[i] - a) * u) as Quat;
          const l = Math.hypot(q[0], q[1], q[2], q[3]);
          inputs.hands[side].wrist = { p: lead.p0.map((a, i) => a + (lead!.p[i] - a) * u) as Vec3, q: q.map((a) => a / l) as Quat };
        }
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const known = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    for (let i = 0; i < 2400 && id === null; i++) {
      night.engine.step(1);
      const t = world.things.list.find((x) => !known.has(x.id) && x.kind === "boombox");
      if (t && t.asleep) id = t.id;
    }
    expect(id, "the boombox was served in 2,400 ticks").not.toBeNull();
    const thing = (): Thing => world.things.list.find((t) => t.id === id) as Thing;
    // THE DOOR AS THE SHOP DRAWS IT, on every tick of the night from here on, from the night's own world.
    const parent = new THREE.Group();
    const door = buildBoomDoor(parent);
    type Seen = { tick: number; open: boolean; moved: number | null; from: number; share: number; out: number; tapeUp: number; playing: boolean };
    const rows: Seen[] = [];
    const see = (): void => {
      door.draw(world);
      const shown = door.last().shown.find((s) => s.thing === id);
      expect(shown, `the served boombox's door is drawn on tick ${world.tick}`).toBeDefined();
      const mesh = parent.children.find((c) => c.visible) as THREE.Mesh;
      expect(mesh.position.toArray(), "where the boombox is").toEqual([...thing().p]);
      rows.push({
        tick: world.tick, open: world.shop.tapeDoorOpen, moved: world.shop.tapeDoorMovedAtTick, from: world.shop.tapeDoorOpenAtMove, share: shown!.share,
        // To a tenth of a micrometre (the shape keeps its corners in 32 bits); + 0 so that no 0 is a minus 0.
        out: Math.round((most(cornersOf(mesh, FRAME), 2) - D.frameFrontZ) * 1e7) / 1e7 + 0,
        tapeUp: Math.round((most(cornersOf(mesh, TAPE), 1) - D.tapeHighY) * 1e7) / 1e7 + 0,
        playing: world.shop.boomboxPlaying === true,
      });
    };
    const steps = (count: number): void => {
      for (let i = 0; i < count; i++) {
        night.engine.step(1);
        see();
      }
    };
    steps(60);
    expect(rows.every((r) => !r.open && r.moved === null && r.from === 0 && r.share === 0 && r.out === 0), "served and untouched: the door is shut and was never moved").toBe(true);
    expect(world.shop.boomboxPlaying, "no tape plays before the first key").toBe(false);
    const eventsOf = (): string[] => night.set.shop.dispatchedEvents().map((e) => e.event).filter((e) => e.startsWith("use.boombox."));
    const leadTo = (k: BoomKey, over: number, count: number): void => {
      const hand = world.hands[side];
      const off = indexTipOf(side, { p: [0, 0, 0], q: [0, 0, 0, 1] }, hand.pinch, hand.curl);
      const q = between([off[0] / len(off), off[1] / len(off), off[2] / len(off)], [0, -1, 0]);
      const t = thing();
      const tip = add(t.p as Vec3, turn(t.q as Quat, add(tipOn(k), [0, over, 0])));
      lead = { from: n, over: count, p: sub(tip, turn(q, off)), q, p0: [...hand.wrist.p] as Vec3, q0: [...hand.wrist.q] as Quat };
      steps(count + 4);
    };
    /** The fingertip over a key, down onto it, resting on it 60 ticks, and up again. The tick the lead down began. */
    const press = (k: BoomKey): number => {
      leadTo(k, 0.08, 90);
      expect(keyUnder(world, side), `before the press of ${k} the fingertip is on no key`).toBeNull();
      const from = world.tick;
      leadTo(k, 0, 40);
      expect(keyUnder(world, side), `the fingertip is on ${k}`).toEqual({ thing: id, key: k });
      expect(world.hands[side].holds ?? null, "the hand holds nothing").toBeNull();
      steps(60);
      leadTo(k, 0.08, 40);
      return from;
    };
    const at = (tick: number): Seen => rows.find((r) => r.tick === tick) as Seen;

    // EJECT, the tape not playing: the door opens.
    const beforeEject = press("eject");
    const opened = rows.find((r) => r.open);
    expect(opened, "world.shop says the door is open after the fingertip came down on eject").toBeDefined();
    const ejectTick = opened!.moved as number;
    expect(ejectTick, "the door's tick is in the lead down onto the key").toBeGreaterThanOrEqual(beforeEject);
    expect(ejectTick).toBeLessThanOrEqual(beforeEject + 44);
    expect(opened!.tick - ejectTick, "world.shop says so within 2 ticks of the door's own tick").toBeLessThanOrEqual(2);
    expect(opened!.tick - ejectTick).toBeGreaterThanOrEqual(0);
    expect(opened!.from, "it opens from shut").toBe(0);
    expect(rows.filter((r) => r.tick < opened!.tick).every((r) => r.share === 0), "shut on every tick before").toBe(true);
    for (let k = opened!.tick - ejectTick; k <= D.openTicks + 60; k++) {
      const r = at(ejectTick + k);
      expect(r.share, `opening, tick +${k}`).toBe(doorShare(true, ejectTick, 0, ejectTick + k));
      if (k > 0 && k <= D.openTicks && at(ejectTick + k - 1)) expect(r.out, `the frame's top goes out, tick +${k}`).toBeGreaterThan(at(ejectTick + k - 1).out);
    }
    const full = at(ejectTick + D.openTicks);
    expect(full.share).toBe(1);
    expect(full.out, "full open: the frame's top more than 40 mm out").toBeGreaterThan(0.04);
    expect(full.tapeUp, "the tape stands up out of the door, in view").toBeGreaterThan(0.003);
    expect(rows[rows.length - 1], "it stays open, the tape not playing, until play").toMatchObject({ open: true, share: 1, playing: false, moved: ejectTick });
    expect(eventsOf(), "an eject with no tape playing raises no event").toEqual([]);

    // PLAY: the tape is reseated, the door shuts, the tape plays.
    const beforePlay = press("play");
    const shut = rows.find((r) => r.tick > full.tick && !r.open);
    expect(shut, "world.shop says the door is shut after the fingertip came down on play").toBeDefined();
    const playTick = shut!.moved as number;
    expect(playTick).toBeGreaterThanOrEqual(beforePlay);
    expect(playTick).toBeLessThanOrEqual(beforePlay + 44);
    expect(shut!.tick - playTick).toBeLessThanOrEqual(2);
    expect(shut!.tick - playTick).toBeGreaterThanOrEqual(0);
    expect(shut!.from, "it closes from full open").toBe(1);
    expect(shut!.playing, "the tape plays on the tick world.shop says the door moved").toBe(true);
    for (let k = shut!.tick - playTick; k <= D.shutTicks + 60; k++) {
      const r = at(playTick + k);
      expect(r.share, `closing, tick +${k}`).toBe(doorShare(false, playTick, 1, playTick + k));
      if (k > 0 && k <= D.shutTicks) expect(r.out, `the frame's top comes in, tick +${k}`).toBeLessThan(at(playTick + k - 1).out);
    }
    expect(at(playTick + D.shutTicks - 1).out, "not shut before its ticks are over").toBeGreaterThan(0);
    expect(at(playTick + D.shutTicks)).toMatchObject({ share: 0, out: 0, tapeUp: 0, playing: true });
    expect(rows[rows.length - 1]).toMatchObject({ open: false, share: 0, playing: true, moved: playTick });
    expect(eventsOf()).toEqual(["use.boombox.play"]);
    // NO JUMP in the whole night: the largest step of one tick is a whole swing's steepest.
    let step = 0;
    for (let k = 1; k < rows.length; k++) step = Math.max(step, Math.abs(rows[k].share - rows[k - 1].share));
    expect(step).toBeLessThanOrEqual(3 * (1.5 / D.shutTicks) + 1e-12);
    console.log(`MEASURED a whole night (night.later): the boombox served at ${thing().p.map((x) => x.toFixed(3)).join(" ")}; eject: the door's tick ${ejectTick}, ${ejectTick - beforeEject} ticks into the lead down, world.shop said it on tick ${opened!.tick} (+${opened!.tick - ejectTick}), full open on ${full.tick}: the frame's top ${(full.out * 1000).toFixed(1)} mm out, the tape ${(full.tapeUp * 1000).toFixed(1)} mm up; play: the door's tick ${playTick}, world.shop said it on tick ${shut!.tick} (+${shut!.tick - playTick}), shut on ${playTick + D.shutTicks}; ${rows.length} ticks drawn, the largest step of one tick ${(step * 100).toFixed(1)} % of the way; events [${eventsOf().join(", ")}]`);
    door.dispose();
  }, 120000);
});
