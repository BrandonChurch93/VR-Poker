// THE PICTURE IS OF THE MAN IN THE LENS, HOWEVER NEAR ANOTHER HEAD THE CAMERA IS HELD (the lead's B9510, Dec 16, 2026,
// from addendum 001: "Camera. One event a picture, for the man nearest the middle of it, and none when no man is in
// it." "No flash proximity fallback for this trigger.").
//
// FOUND: a snap worked by the hand named the man whose head the held camera was within HEAD_REACH_M (0.4 m) of
// (src/shop/hears.ts, manAt) and asked the lens only when no head was that near. A camera held beside Donnie and
// looking away from him at Sal made a print whose subject was Donnie and raised use.camera.shot.donnie.
//
// THE ROWS, each a whole night through every system (startNight, night.later), by the hands' scripted source as
// tests/shop.snapnames.test.ts plays it (its harness, with the place the camera is held made a parameter):
//  (1) the camera held between a NEAR man and a FAR man, 0.3 m from the near man's head, its lens on the far
//      man's head: the print's subject and the one event are the FAR man's. Three pairs.
//  (2) the camera held there, its lens tipped up at the ceiling: the flash and a print with no subject, no event.
//  (3) the camera held as near a man, its lens ON him: he is in it, and he is named.
// NOT ON NOTHING: each row holds by its own arithmetic, from world.hands.more and the heads as drawn on the tick
// before the flash, that the camera is within HEAD_REACH_M of the near man (the old rule named HIM), that he is
// BEHIND the lens in (1) and (2) (over 90 degrees off its line), and that the far man is within 5 degrees of it.
// THE PICTURE'S OWN POSE: the print's picture is drawn through the lens of the camera's row in world.things on the
// first drawn sample after the flash (src/shop/printpicture3d.ts). Each row asks the same rule of that row on the
// two ticks after the flash and holds that it has the same man in it as the print names.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Pose, Quat, Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { eyesOf } from "../src/scenes/table/layout";
import { HEAD_REACH_M } from "../src/shop/hears";
import { PRINT_PICTURE, lensOf, manInLens } from "../src/shop/printpicture";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const HALF = PRINT_PICTURE.lensDegrees / 2;
const RAD = Math.PI / 180;
const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const dot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
const unit = (a: Vec3): Vec3 => { const l = len(a); return [a[0] / l, a[1] / l, a[2] / l]; };
const turn = (q: Quat, v: Vec3): Vec3 => {
  const u: Vec3 = [q[0], q[1], q[2]];
  const c1 = cross(u, v);
  const c2 = cross(u, c1);
  return [v[0] + 2 * (q[3] * c1[0] + c2[0]), v[1] + 2 * (q[3] * c1[1] + c2[1]), v[2] + 2 * (q[3] * c1[2] + c2[2])];
};
const conj = (q: Quat): Quat => [-q[0], -q[1], -q[2], q[3]];
const mul = (a: Quat, b: Quat): Quat => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
/** The turn whose own `axis` (+z or -z) lies along `way`, its +y as near up as that leaves. */
const facing = (way: Vec3, axis: 1 | -1): Quat => {
  const z = unit(axis === 1 ? way : [-way[0], -way[1], -way[2]]);
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const t = x[0] + y[1] + z[2];
  let q: Quat;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [(y[2] - z[1]) / s, (z[0] - x[2]) / s, (x[1] - y[0]) / s, s / 4]; }
  else if (x[0] > y[1] && x[0] > z[2]) { const s = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; q = [s / 4, (y[0] + x[1]) / s, (z[0] + x[2]) / s, (y[2] - z[1]) / s]; }
  else if (y[1] > z[2]) { const s = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; q = [(y[0] + x[1]) / s, s / 4, (z[1] + y[2]) / s, (z[0] - x[2]) / s]; }
  else { const s = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; q = [(z[0] + x[2]) / s, (z[1] + y[2]) / s, s / 4, (x[1] - y[0]) / s]; }
  return q;
};
/** Degrees between a line from `from` along `way` and the point `to`. */
const offLine = (from: Vec3, way: Vec3, to: Vec3): number => Math.acos(Math.min(1, Math.max(-1, dot(unit(way), unit(sub(to, from)))))) / RAD;
/** A place `ahead` metres along the lens's line (its own -z) and `off` degrees to its own +x side of it. */
const before = (lens: Pose, ahead: number, off: number): Vec3 => add(lens.p, turn(lens.q, [ahead * Math.tan(off * RAD), 0, -ahead]));

// ---- the whole night, by hands ----
const LEAD = 60;
const HOLD = 120;
type More = { thing?: Pose | null };
const moreOf = (w: Readonly<World>, side: HandSide): More | undefined => (w.hands as unknown as { more?: Record<HandSide, More> }).more?.[side];
const headOf = (w: Readonly<World>, man: ManName): Vec3 => {
  const h = w.men?.[man]?.headDrawn;
  return h && Array.isArray(h.p) && h.p.every((n) => Number.isFinite(n)) ? ([...h.p] as Vec3) : eyesOf(man);
};

interface Snapped {
  /** The man in the lens of the camera's own row in world.things on each of the two ticks after the flash: the pose the print's picture is drawn through (src/shop/printpicture3d.ts, cameraOf and lensOf). */
  drawnThrough: (ManName | null)[];
  /** Degrees between the lens's line the name was read on and the line of the row the picture is drawn through, the most of the two ticks. */
  drawnOffDegrees: number;
  notes: string[];
  said: string;
  flashed: boolean;
  subject: ManName | null | undefined;
  events: string[];
  /** On the tick before the flash: the camera's metres from each head, and the degrees from the lens's line to each head. */
  metres: Record<ManName, number>;
  degrees: Record<ManName, number>;
  ahead: Record<ManName, number>;
}

/** One night: the camera bought, taken by `side`, led to `at(world)` with its lens toward `aim(world)`, the index finger closed once. */
const snapByHand = (side: HandSide, at: (w: Readonly<World>) => Vec3, aim: (w: Readonly<World>) => Vec3): Snapped => {
  const night = startNight({ preset: "night.later", seed: config.seed });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: { from: number; p: Vec3; q: Quat; p0: Vec3; q0: Quat } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      if (lead && n >= lead.from) {
        const k = n - lead.from;
        const u = Math.min(1, (k + 1) / LEAD);
        const hand = inputs.hands[side];
        if (k >= LEAD && k < LEAD + HOLD) {
          const h = (k - LEAD) / HOLD;
          hand.pinch = h >= 1 / 6 && h < 1 / 3 ? 1 : 0;
        }
        // The shorter way round from the turn at the take to the asked turn, laid straight and made a unit again.
        const sign = lead.q0[0] * lead.q[0] + lead.q0[1] * lead.q[1] + lead.q0[2] * lead.q[2] + lead.q0[3] * lead.q[3] < 0 ? -1 : 1;
        const q = lead.q0.map((a, i) => a + (sign * lead!.q[i] - a) * u) as Quat;
        const l = Math.hypot(q[0], q[1], q[2], q[3]);
        hand.wrist = { p: lead.p0.map((a, i) => a + (lead!.p[i] - a) * u) as Vec3, q: q.map((a) => a / l) as Quat };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const known = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !known.has(x.id) && x.kind === "camera");
    if (t && t.asleep) id = t.id;
  }
  expect(id, "the camera was served in 2,400 ticks").not.toBeNull();
  night.engine.step(120);
  hands.add([{ do: "take", hand: side, thing: id! }]);
  for (let i = 0; i < 150; i++) night.engine.step(1);
  expect(world.hands[side].holds, `the ${side} hand holds the camera after the take`).toBe(id);
  const cam = (): Pose => {
    const held = moreOf(world, side)?.thing;
    const thing = world.things.list.find((t) => t.id === id) as Thing;
    return held && world.hands[side].holds === id ? { p: [...held.p] as Vec3, q: [...held.q] as Quat } : { p: [...thing.p] as Vec3, q: [...thing.q] as Quat };
  };
  // The camera in the wrist's own axes, as the grip holds it now; the wrist that puts the camera at HELD_AT, its +z toward the aim.
  const wrist0: Pose = { p: [...world.hands[side].wrist.p] as Vec3, q: [...world.hands[side].wrist.q] as Quat };
  const cam0 = cam();
  const relQ = mul(conj(wrist0.q), cam0.q);
  const relP = turn(conj(wrist0.q), sub(cam0.p, wrist0.p));
  const want = aim(world);
  const HELD_AT = at(world);
  const camQ = facing(sub(want, HELD_AT), 1);
  const wristQ = mul(camQ, conj(relQ));
  lead = { from: n, p: sub(HELD_AT, turn(wristQ, relP)), q: wristQ, p0: wrist0.p, q0: wrist0.q };
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const flashWas = world.shop.flashTick;
  const printsWas = world.shop.prints.length;
  type Read = { cam: Pose; heads: Record<ManName, Vec3> };
  let last: Read | null = null;
  let atFlash: Read | null = null;
  const rowsAfter: Pose[] = [];
  const headsAfter: Record<ManName, Vec3>[] = [];
  for (let i = 0; i < LEAD + HOLD + 30; i++) {
    const beforeStep = { cam: cam(), heads: Object.fromEntries(MEN.map((m) => [m, headOf(world, m)])) as Record<ManName, Vec3> };
    night.engine.step(1);
    if (atFlash === null && world.shop.flashTick !== flashWas) atFlash = last ?? beforeStep;
    else if (atFlash !== null && rowsAfter.length < 2) {
      const row = world.things.list.find((t) => t.id === id) as Thing;
      rowsAfter.push({ p: [...row.p] as Vec3, q: [...row.q] as Quat });
      headsAfter.push(Object.fromEntries(MEN.map((m) => [m, headOf(world, m)])) as Record<ManName, Vec3>);
    }
    last = beforeStep;
  }
  const read = atFlash ?? last!;
  // The lens by the row's own arithmetic: the front of the glass in the camera's axes, the line along the camera's +z.
  const lensAt = add(read.cam.p, turn(read.cam.q, [...PRINT_PICTURE.lensAt] as Vec3));
  const way = turn(read.cam.q, [0, 0, 1]);
  const per = <T>(f: (m: ManName) => T): Record<ManName, T> => Object.fromEntries(MEN.map((m) => [m, f(m)])) as Record<ManName, T>;
  const metres = per((m) => len(sub(read.heads[m], read.cam.p)));
  const degrees = per((m) => offLine(lensAt, way, read.heads[m]));
  const ahead = per((m) => dot(sub(read.heads[m], lensAt), unit(way)));
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
  const print = world.shop.prints.length > printsWas ? world.shop.prints[world.shop.prints.length - 1] : undefined;
  const heard = night.set.shop.heardByHands().map((h) => JSON.stringify(h)).filter((s) => s.includes("camera"));
  const drawnThrough = rowsAfter.map((row, k) => {
    const lens = lensOf(row);
    return lens === null ? null : manInLens(lens, MEN.map((m) => ({ man: m, p: headsAfter[k][m] })));
  });
  const drawnOffDegrees = Math.max(0, ...rowsAfter.map((row) => Math.acos(Math.min(1, Math.max(-1, dot(unit(way), unit(turn(row.q, [0, 0, 1])))))) / RAD));
  const notes = night.set.shop.heardByHands().map((h) => JSON.stringify(h)).filter((s) => s.includes("camera"));
  const said = `the ${side} hand, the camera at ${read.cam.p.map((x) => x.toFixed(3)).join(" ")} (asked ${HELD_AT.join(" ")}), the lens toward ${want.map((x) => x.toFixed(3)).join(" ")}: ${MEN.map((m) => `${m} ${metres[m].toFixed(3)} m from the camera, ${degrees[m].toFixed(1)} degrees off the lens's line, ${ahead[m].toFixed(3)} m ahead`).join("; ")}; the flash ${atFlash ? "fired" : "did NOT fire"}; the print's subject ${print ? String(print.subject) : "no print"}; events ${events.join(" ") || "none"}; heard by hands ${heard.join(" ") || "nothing"}; the picture's own lens (the camera's row, the two ticks after the flash) has ${drawnThrough.map(String).join(", ")} in it, ${drawnOffDegrees.toFixed(2)} degrees from the line the name was read on`;
  return { drawnThrough, drawnOffDegrees, notes, said, flashed: atFlash !== null, subject: print ? print.subject : undefined, events, metres, degrees, ahead };
};

/** The middle of a man's head as drawn, the hand's head, and a place `m` metres from `near`'s head toward `to`. */
const from = (w: Readonly<World>, near: ManName, to: Vec3, m: number): Vec3 => {
  const h = headOf(w, near);
  const u = unit(sub(to, h));
  return [h[0] + u[0] * m, h[1] + u[1] * m, h[2] + u[2] * m];
};
const NEAR_M = 0.3;
const shots = (got: Snapped): string[] => got.events.filter((e) => e.startsWith("use.camera.shot."));

describe("a snap by a hand that holds the camera near one man's head: the picture is of the man in the lens (B9510)", () => {
  const pairs: readonly [ManName, ManName][] = [["Donnie", "Sal"], ["Vince", "Sal"], ["Donnie", "Vince"]];
  it.each(pairs)(`(1) the camera ${NEAR_M} m from %s's head, he behind it, its lens on %s's head: the print's subject is the man in the lens and his is the one event`, (near, far) => {
    const got = snapByHand("right", (w) => from(w, near, headOf(w, far), NEAR_M), (w) => headOf(w, far));
    console.log(`MEASURED ${got.said}`);
    expect(got.flashed, `the flash: ${got.said}`).toBe(true);
    expect(got.metres[near], `the camera is within reach of ${near}'s head, where the old rule named him: ${got.said}`).toBeLessThanOrEqual(HEAD_REACH_M);
    expect(got.degrees[near], `${near} is behind the lens: ${got.said}`).toBeGreaterThan(90);
    expect(got.degrees[far], `the lens's line passes ${far}'s head: ${got.said}`).toBeLessThan(5);
    expect(got.ahead[far] >= PRINT_PICTURE.nearM && got.ahead[far] <= PRINT_PICTURE.subjectFarM, `${far}'s head is in the range: ${got.said}`).toBe(true);
    expect(got.subject, `the print's subject: ${got.said}`).toBe(far);
    expect(shots(got), `the shop's events: ${got.said}`).toEqual([`use.camera.shot.${far.toLowerCase()}`]);
    expect(got.drawnThrough, `the picture's own lens has the same man in it: ${got.said}`).toEqual([far, far]);
  });

  it(`(2) the camera ${NEAR_M} m from Donnie's head, he behind it, its lens up over Sal's head at the ceiling: the flash and a print with no subject, and no event of a shot`, () => {
    // Held where row (1) holds it at Donnie, the lens half way up from Sal's head to straight up.
    const at = (w: Readonly<World>): Vec3 => from(w, "Donnie", headOf(w, "Sal"), NEAR_M);
    const up = (w: Readonly<World>): Vec3 => { const c = at(w); const u = unit(sub(headOf(w, "Sal"), headOf(w, "Donnie"))); return [c[0] + 3 * u[0], c[1] + 3, c[2] + 3 * u[2]]; };
    const got = snapByHand("right", at, up);
    console.log(`MEASURED ${got.said}`);
    expect(got.flashed, `the flash: ${got.said}`).toBe(true);
    expect(got.metres.Donnie, `the camera is within reach of Donnie's head, where the old rule named him: ${got.said}`).toBeLessThanOrEqual(HEAD_REACH_M);
    expect(got.degrees.Donnie, `Donnie is behind the lens: ${got.said}`).toBeGreaterThan(90);
    for (const m of MEN) expect(got.degrees[m], `${m}'s head is outside the lens's angle: ${got.said}`).toBeGreaterThan(HALF);
    expect(got.subject, `the print's subject: ${got.said}`).toBeNull();
    expect(shots(got), `the shop's events: ${got.said}`).toEqual([]);
    expect(got.drawnThrough, `the picture's own lens has no man in it: ${got.said}`).toEqual([null, null]);
  });

  it(`(3) the camera ${NEAR_M} m from Donnie's head on the line to the player's head, its lens on Donnie's head: he is in it and he is named`, () => {
    const got = snapByHand("right", (w) => from(w, "Donnie", [...w.hands.head.p] as Vec3, NEAR_M), (w) => headOf(w, "Donnie"));
    console.log(`MEASURED ${got.said}`);
    expect(got.flashed, `the flash: ${got.said}`).toBe(true);
    expect(got.metres.Donnie, `the camera is within reach of Donnie's head: ${got.said}`).toBeLessThanOrEqual(HEAD_REACH_M);
    expect(got.degrees.Donnie, `the lens's line passes Donnie's head: ${got.said}`).toBeLessThan(HALF);
    expect(got.ahead.Donnie >= PRINT_PICTURE.nearM, `Donnie's head is past the lens's near plane: ${got.said}`).toBe(true);
    expect(got.subject, `the print's subject: ${got.said}`).toBe("Donnie");
    expect(shots(got), `the shop's events: ${got.said}`).toEqual(["use.camera.shot.donnie"]);
    expect(got.drawnThrough, `the picture's own lens has the same man in it: ${got.said}`).toEqual(["Donnie", "Donnie"]);
  });
});
