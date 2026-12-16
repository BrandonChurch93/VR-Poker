// WHO A SNAP NAMES WHEN THE CAMERA IS HELD AWAY FROM EVERY HEAD (the lead's B5321 and B5338 (c), Dec 9, 2026).
//
// FOUND (the hands, B5321): a snap worked by the hand names the man whose head the held camera is within
// HEAD_REACH_M (0.4 m) of (src/shop/hears.ts, manAt). A camera held up from the seat is 0.83 to 1.075 m from the
// three heads, so every such snap named no man: the flash and the print, the note no_man_in_frame, no event
// (src/shop/items.ts lines 384 to 396).
//
// THE RULE (the lead's B5338 (c): "a snap with no man named names the man nearest the lens's line (22.5 degrees
// either way, 0.05 to 2.0 m ahead)"). A man within reach is named as before. With none within reach, the snap
// names the man the middle of whose head (as drawn, where his system writes one; else his eyes of the layout) is
// the least angle off the lens's line, of those no more than half the lens's own angle off it (PRINT_PICTURE
// .lensDegrees 45, so 22.5 degrees) and from PRINT_PICTURE.nearM (0.05 m) to PRINT_PICTURE.subjectFarM (2.0 m)
// ahead along it. The lens is the held camera's own (lensOf: the thing's +z, from the front of its glass).
//
// THE ROWS. (1) to (5): the pure rule, on lenses and heads given here. (6): a whole night through every system
// (startNight, night.later), by the hands' own scripted source as tests/shop.by-hands.test.ts plays it: the camera
// bought, taken by a hand, the wrist led and turned so that the held camera stands before the eye with its lens
// on a man's head, the index finger closed once; the print's subject and the shop's event are that man's. (7): the
// same with the lens on the ceiling: no man, as before.
// NOT ON NOTHING: row (6) holds, by its own arithmetic from world.hands.more and the men's heads on the tick
// before the flash, that the camera is over HEAD_REACH_M from every head (the old rule alone names no one), and
// that the lens's line passes within 5 degrees of the aimed man's head and over 22.5 degrees from the other two.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Pose, Quat, Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { eyesOf } from "../src/scenes/table/layout";
import { HEAD_REACH_M } from "../src/shop/hears";
import { PRINT_PICTURE, manInLens } from "../src/shop/printpicture";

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

describe("who a snap names when no man is within reach: the man nearest the lens's line (B5321, B5338 (c))", () => {
  const plain: Pose = { p: [0, 1.1, 0.6], q: [0, 0, 0, 1] };
  const turned: Pose = { p: [0.2, 1.0, 0.3], q: facing([-1, 0.1, -0.4], -1) };

  it("(1) a head straight before the lens, 1 m ahead, is named, whichever way the lens is turned; with no head, no one", () => {
    for (const lens of [plain, turned]) {
      expect(manInLens(lens, [{ man: "Vince", p: before(lens, 1, 0) }])).toBe("Vince");
      expect(manInLens(lens, [{ man: "Sal", p: before(lens, -1, 0) }]), "a head 1 m behind the lens").toBeNull();
      expect(manInLens(lens, [])).toBeNull();
    }
    expect(offLine(turned.p, turn(turned.q, [0, 0, -1]), before(turned, 1, 0)), "the row's own place straight ahead lies on the line").toBeLessThan(1e-6);
  });

  it("(2) of two heads before the lens the one the least angle off its line is named, though the other is nearer in metres, and whatever their order", () => {
    for (const lens of [plain, turned]) {
      const near = { man: "Donnie" as ManName, p: before(lens, 0.5, 15) };
      const far = { man: "Sal" as ManName, p: before(lens, 1.6, -4) };
      expect(manInLens(lens, [near, far])).toBe("Sal");
      expect(manInLens(lens, [far, near])).toBe("Sal");
    }
  });

  it(`(3) the angle: a head ${HALF} degrees off the line less a hundredth is named, and one a hundredth over is not`, () => {
    for (const lens of [plain, turned]) {
      for (const side of [1, -1]) {
        expect(manInLens(lens, [{ man: "Vince", p: before(lens, 1, side * (HALF - 0.01)) }]), `${side * (HALF - 0.01)} degrees`).toBe("Vince");
        expect(manInLens(lens, [{ man: "Vince", p: before(lens, 1, side * (HALF + 0.01)) }]), `${side * (HALF + 0.01)} degrees`).toBeNull();
      }
    }
  });

  it(`(4) the range: from ${PRINT_PICTURE.nearM} m to 2 m ahead along the line, and no nearer and no farther`, () => {
    expect(PRINT_PICTURE.subjectFarM, "the far end of the range (the lead's B5338 (c))").toBe(2);
    for (const lens of [plain, turned]) {
      for (const [ahead, named] of [[PRINT_PICTURE.nearM - 0.001, false], [PRINT_PICTURE.nearM + 0.001, true], [1.999, true], [2.001, false]] as const) {
        expect(manInLens(lens, [{ man: "Donnie", p: before(lens, ahead, 0) }]), `${ahead} m ahead`).toBe(named ? "Donnie" : null);
      }
      // 2 m ahead is 2 m along the line, not 2 m from the lens: a head 1.95 m ahead and 20 degrees off is 2.075 m from it.
      expect(manInLens(lens, [{ man: "Sal", p: before(lens, 1.95, 20) }]), "1.95 m ahead, 20 degrees off").toBe("Sal");
    }
  });

  it("(5) a lens or a head that is not numbers names no one and throws nothing", () => {
    const head = { man: "Sal" as ManName, p: before(plain, 1, 0) };
    expect(manInLens({ p: [NaN, 0, 0], q: [0, 0, 0, 1] }, [head])).toBeNull();
    expect(manInLens({ p: [0, 1.1, 0.6], q: [0, 0, 0, 0] }, [head])).toBeNull();
    expect(manInLens(plain, [{ man: "Sal", p: [NaN, 1, 0] }, { man: "Vince", p: before(plain, 1.2, 3) }])).toBe("Vince");
  });
});

// ---- the whole night, by hands ----
const LEAD = 60;
const HOLD = 120;
/** Where the held camera is asked to stand: before the eye (config.seat: the eye is at 0 1.2 0.9). */
const HELD_AT: Vec3 = [0, 1.12, 0.62];
type More = { thing?: Pose | null };
const moreOf = (w: Readonly<World>, side: HandSide): More | undefined => (w.hands as unknown as { more?: Record<HandSide, More> }).more?.[side];
const headOf = (w: Readonly<World>, man: ManName): Vec3 => {
  const h = w.men?.[man]?.headDrawn;
  return h && Array.isArray(h.p) && h.p.every((n) => Number.isFinite(n)) ? ([...h.p] as Vec3) : eyesOf(man);
};

interface Snapped {
  said: string;
  flashed: boolean;
  subject: ManName | null | undefined;
  events: string[];
  /** On the tick before the flash: the camera's metres from each head, and the degrees from the lens's line to each head. */
  metres: Record<ManName, number>;
  degrees: Record<ManName, number>;
  ahead: Record<ManName, number>;
}

/** One night: the camera bought, taken by `side`, led before the eye with its lens toward `aim(world)`, the index finger closed once. */
const snapByHand = (side: HandSide, aim: (w: Readonly<World>) => Vec3): Snapped => {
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
  const camQ = facing(sub(want, HELD_AT), 1);
  const wristQ = mul(camQ, conj(relQ));
  lead = { from: n, p: sub(HELD_AT, turn(wristQ, relP)), q: wristQ, p0: wrist0.p, q0: wrist0.q };
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const flashWas = world.shop.flashTick;
  const printsWas = world.shop.prints.length;
  type Read = { cam: Pose; heads: Record<ManName, Vec3> };
  let last: Read | null = null;
  let atFlash: Read | null = null;
  for (let i = 0; i < LEAD + HOLD + 30; i++) {
    const beforeStep = { cam: cam(), heads: Object.fromEntries(MEN.map((m) => [m, headOf(world, m)])) as Record<ManName, Vec3> };
    night.engine.step(1);
    if (atFlash === null && world.shop.flashTick !== flashWas) atFlash = last ?? beforeStep;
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
  const said = `the ${side} hand, the camera at ${read.cam.p.map((x) => x.toFixed(3)).join(" ")} (asked ${HELD_AT.join(" ")}), the lens toward ${want.map((x) => x.toFixed(3)).join(" ")}: ${MEN.map((m) => `${m} ${metres[m].toFixed(3)} m from the camera, ${degrees[m].toFixed(1)} degrees off the lens's line, ${ahead[m].toFixed(3)} m ahead`).join("; ")}; the flash ${atFlash ? "fired" : "did NOT fire"}; the print's subject ${print ? String(print.subject) : "no print"}; events ${events.join(" ") || "none"}; heard by hands ${heard.join(" ") || "nothing"}`;
  return { said, flashed: atFlash !== null, subject: print ? print.subject : undefined, events, metres, degrees, ahead };
};

describe("a snap by the hand with the camera held before the eye, a whole night (B5321, B5338 (c))", () => {
  for (const side of ["right", "left"] as HandSide[]) {
    for (const man of MEN) {
      it(`(6) the ${side} hand holds the camera before the eye with its lens on ${man}'s head and closes the index finger once: the print's subject is ${man} and use.camera.shot.${man.toLowerCase()} is raised`, () => {
        const got = snapByHand(side, (w) => headOf(w, man));
        console.log(`MEASURED ${got.said}`);
        expect(got.flashed, `the flash: ${got.said}`).toBe(true);
        for (const m of MEN) expect(got.metres[m], `the camera is out of reach of ${m}'s head: ${got.said}`).toBeGreaterThan(HEAD_REACH_M);
        expect(got.degrees[man], `the lens's line passes ${man}'s head: ${got.said}`).toBeLessThan(5);
        expect(got.ahead[man] >= PRINT_PICTURE.nearM && got.ahead[man] <= PRINT_PICTURE.subjectFarM, `${man}'s head is in the range: ${got.said}`).toBe(true);
        for (const m of MEN) if (m !== man) expect(got.degrees[m], `${m}'s head is outside the lens's angle: ${got.said}`).toBeGreaterThan(HALF);
        expect(got.subject, `the print's subject: ${got.said}`).toBe(man);
        expect(got.events.filter((e) => e.startsWith("use.camera.shot.")), `the shop's events: ${got.said}`).toEqual([`use.camera.shot.${man.toLowerCase()}`]);
      });
    }
  }

  it("(7) the right hand holds the camera before the eye with its lens on the ceiling and closes the index finger once: the flash and a print with no subject, and no event of a shot", () => {
    const got = snapByHand("right", () => [0, 3.0, 0.5]);
    console.log(`MEASURED ${got.said}`);
    expect(got.flashed, `the flash: ${got.said}`).toBe(true);
    for (const m of MEN) expect(got.degrees[m], `${m}'s head is outside the lens's angle: ${got.said}`).toBeGreaterThan(HALF);
    expect(got.subject, `the print's subject: ${got.said}`).toBeNull();
    expect(got.events.filter((e) => e.startsWith("use.camera.shot.")), `the shop's events: ${got.said}`).toEqual([]);
  });
});
