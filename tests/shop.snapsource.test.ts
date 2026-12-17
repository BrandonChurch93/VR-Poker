// THE PICTURE, THE CAPTION AND THE EVENT OF ONE SNAP ARE OF THE SAME CAMERA AT THE SAME INSTANT (the lead's B9519,
// Dec 16, 2026: "capture the source id and lens pose at flash, do not sample a different camera or later aim").
//
// FOUND (B9510's check, 6:39 PM MT): the print's subject and the event are read on the lens of the camera the hand
// holds, on the snap's tick (src/shop/hears.ts); the print's PICTURE was drawn through the first camera in the
// room, as it stood on the first drawn sample after the flash (src/shop/printpicture3d.ts). With two cameras bought
// that is the one on the felt; with a hand turning at the snap it is a later aim.
//
// WHAT IS ASKED HERE, with no page: `pictureLensOf` (src/shop/printpicture.ts) is the one thing printpicture3d.ts
// asks for the lens of a print's draw. Each row asks it as that draw does, on the first two ticks the print's row
// is in the world (the draw is begun on one of them: snapInTime), and holds
//   (a) the lens is the SAME on both ticks (it is not the camera as it stands on the sample's tick);
//   (b) it is the lens of the camera THE HAND HOLDS, as the hand held it when the shop heard the snap: its place and
//       its line are those of world.hands.more[side].thing as the world stands at the end of the snap's own step
//       (the hands write the held pose in the step the shop reads it; the row's `tick` is that step's);
//   (c) the man in it (manInLens, the heads as drawn on that tick) is the print's subject, and the one event of a
//       shot is his; with no man in it: no subject and no event.
// THE ROWS: (1) both hands, the three men and the ceiling in one night each, the flash recharged between; a second
// closing of the finger inside the recharge makes nothing; (2) seven prints in one night: six are kept, and each
// kept row's subject is still the one its own snap gave it; (3) the hand turning at the snap; (4) two cameras
// bought, the newer one in the hand and the older on the felt, and the other way round.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Pose, Quat, ShopPrint, Thing, Vec3, World } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { eyesOf } from "../src/scenes/table/layout";
import { PRINT_PICTURE, lensOf, manInLens, pictureLensOf } from "../src/shop/printpicture";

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
const HOLD = 60;
const RECHARGE = Math.round(config.shop.cameraRechargeSeconds * config.clock.tickHz);
/** Where the held camera is asked to stand: before the eye (config.seat: the eye is at 0 1.2 0.9). */
const HELD_AT: Vec3 = [0, 1.12, 0.62];
type More = { thing?: Pose | null };
const moreOf = (w: Readonly<World>, side: HandSide): More | undefined => (w.hands as unknown as { more?: Record<HandSide, More> }).more?.[side];
const headOf = (w: Readonly<World>, man: ManName): Vec3 => {
  const h = w.men?.[man]?.headDrawn;
  return h && Array.isArray(h.p) && h.p.every((n) => Number.isFinite(n)) ? ([...h.p] as Vec3) : eyesOf(man);
};
const degBetween = (a: Vec3, b: Vec3): number => Math.acos(Math.min(1, Math.max(-1, dot(unit(a), unit(b))))) / RAD;
const axisTurn = (axis: Vec3, rad: number): Quat => { const u = unit(axis), s = Math.sin(rad / 2); return [u[0] * s, u[1] * s, u[2] * s, Math.cos(rad / 2)]; };

interface Shot {
  flashed: boolean;
  /** The print's row this snap made, or undefined when it made none. */
  print: ShopPrint | undefined;
  events: string[];
  /** The lens of the print's draw, asked on the first two ticks the print's row is in the world. */
  picture: ({ lens: Pose; hand: HandSide | null } | null)[];
  /** The man in that lens, by the heads as drawn when the shop heard the snap. */
  pictured: (ManName | null)[];
  /** Millimetres and degrees from that lens to the lens of the camera in the hand when the shop heard the snap (the nearer of the reads). */
  offMm: number[];
  offDegrees: number[];
  /** Degrees and millimetres between the two ticks' lenses. */
  betweenDegrees: number;
  betweenMm: number;
  /** The step whose held camera the picture's lens is nearest, counted from the snap's own: 0 is the snap's own step. Only a turning hand tells one step from the next. */
  whichRead: number;
  /** Degrees from the held camera's line to the place the lens was asked toward, at the end of the step before the snap's, of the snap's own, and of the next. */
  aimOff: number[];
  /** How far the held camera's line turned over the snap's own step, degrees. */
  turningDegrees: number;
  said: string;
}

/** One night: `count` cameras bought and lying still; a hand takes one; `shoot` leads it and closes the index finger. */
const nightOf = (count: 1 | 2) => {
  const night = startNight({ preset: "night.later", seed: config.seed });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let lead: { side: HandSide; from: number; p: Vec3; q: Quat; p0: Vec3; q0: Quat; about: Vec3; perTick: number; closings: number } | null = null;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      if (count === 2 && n === 60) inputs.presses.push("shop.buy:camera");
      if (lead && n >= lead.from) {
        const k = n - lead.from;
        const u = Math.min(1, (k + 1) / LEAD);
        const hand = inputs.hands[lead.side];
        if (k >= LEAD && k < LEAD + HOLD) {
          // The index finger closed for a sixth of the hold, once or (`closings` 2) twice with it open between.
          const sixth = Math.floor(((k - LEAD) / HOLD) * 6);
          hand.pinch = sixth === 1 || (lead.closings === 2 && sixth === 3) ? 1 : 0;
        }
        const sign = lead.q0[0] * lead.q[0] + lead.q0[1] * lead.q[1] + lead.q0[2] * lead.q[2] + lead.q0[3] * lead.q[3] < 0 ? -1 : 1;
        let q = lead.q0.map((a, i) => a + (sign * lead!.q[i] - a) * u) as Quat;
        const l = Math.hypot(q[0], q[1], q[2], q[3]);
        q = q.map((a) => a / l) as Quat;
        let p = lead.p0.map((a, i) => a + (lead!.p[i] - a) * u) as Vec3;
        // THE HAND TURNING AT THE SNAP: about the upright through the place the camera is held, `perTick` a tick,
        // the asked turn met on the tick the finger closes (a sixth into the hold).
        if (lead.perTick !== 0 && k >= LEAD - 10 && k < LEAD + HOLD) {
          const by = axisTurn([0, 1, 0], lead.perTick * (k - (LEAD + HOLD / 6)));
          q = mul(by, lead.q);
          p = add(lead.about, turn(by, sub(lead.p, lead.about)));
        }
        hand.wrist = { p, q };
      }
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const known = new Set(world.things.list.map((t) => t.id));
  const ids: string[] = [];
  for (let i = 0; i < 9000 && ids.length < count; i++) {
    night.engine.step(1);
    for (const t of world.things.list) if (!known.has(t.id) && t.kind === "camera" && t.asleep && t.where !== "away" && !ids.includes(t.id)) ids.push(t.id);
  }
  expect(ids.length, `${count} camera(s) were served and lay still in 9,000 ticks (tick ${world.tick})`).toBe(count);
  night.engine.step(120);
  const take = (side: HandSide, id: string): void => {
    hands.add([{ do: "take", hand: side, thing: id }]);
    for (let i = 0; i < 150; i++) night.engine.step(1);
    expect(world.hands[side].holds, `the ${side} hand holds ${id} after the take`).toBe(id);
  };
  const lensLine = (pose: Pose): { p: Vec3; way: Vec3 } => ({ p: add(pose.p, turn(pose.q, [...PRINT_PICTURE.lensAt] as Vec3)), way: turn(pose.q, [0, 0, 1]) });
  /** The hand's camera is led to `at` with its lens toward `aim(world)`; the index finger closes `closings` times; the hand turns `perTick` radians a tick about the upright as it does. */
  const shoot = (side: HandSide, aim: (w: Readonly<World>) => Vec3, opts: { at?: Vec3; closings?: 1 | 2; perTick?: number } = {}): Shot => {
    const id = world.hands[side].holds as string;
    const cam = (): Pose => {
      const held = moreOf(world, side)?.thing;
      const thing = world.things.list.find((t) => t.id === id) as Thing;
      return held && world.hands[side].holds === id ? { p: [...held.p] as Vec3, q: [...held.q] as Quat } : { p: [...thing.p] as Vec3, q: [...thing.q] as Quat };
    };
    const at = opts.at ?? HELD_AT;
    const wrist0: Pose = { p: [...world.hands[side].wrist.p] as Vec3, q: [...world.hands[side].wrist.q] as Quat };
    const cam0 = cam();
    const relQ = mul(conj(wrist0.q), cam0.q);
    const relP = turn(conj(wrist0.q), sub(cam0.p, wrist0.p));
    const want = aim(world);
    const wristQ = mul(facing(sub(want, at), 1), conj(relQ));
    lead = { side, from: n, p: sub(at, turn(wristQ, relP)), q: wristQ, p0: wrist0.p, q0: wrist0.q, about: at, perTick: opts.perTick ?? 0, closings: opts.closings ?? 1 };
    const eventsBefore = night.set.shop.dispatchedEvents().length;
    const flashWas = world.shop.flashTick;
    const printsWas = world.shop.prints.map((r) => r.id);
    type Read = { tick: number; cam: Pose; heads: Record<ManName, Vec3> };
    const reads: Read[] = [];
    let flashed = false;
    let print: ShopPrint | undefined;
    const picture: Shot["picture"] = [];
    for (let i = 0; i < LEAD + HOLD + 20; i++) {
      night.engine.step(1);
      // The held camera and the heads as the world stands at the end of each step.
      reads.push({ tick: world.tick, cam: cam(), heads: Object.fromEntries(MEN.map((m) => [m, headOf(world, m)])) as Record<ManName, Vec3> });
      if (world.shop.flashTick !== flashWas) flashed = true;
      if (print === undefined) print = world.shop.prints.find((r) => !printsWas.includes(r.id));
      if (print !== undefined && picture.length < 2) {
        const got = pictureLensOf(world, print);
        picture.push(got ? { lens: { p: [...got.lens.p] as Vec3, q: [...got.lens.q] as Quat }, hand: got.hand } : null);
      }
    }
    const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((e) => e.event);
    const lineOf = (pic: { lens: Pose } | null): { p: Vec3; way: Vec3 } | null => (pic ? { p: pic.lens.p, way: turn(pic.lens.q, [0, 0, -1]) } : null);
    // THE SNAP'S OWN STEP: the step that begins on the print's own tick and ends with the world's tick one on (the
    // world's tick is stepped at the end of a step). Told beside it: which step's held camera the picture's lens
    // is in fact nearest (by its line and its place), as steps from the snap's own.
    const at0 = print ? (reads.find((r) => r.tick === print!.tick + 1) ?? null) : null;
    const before = print ? (reads.find((r) => r.tick === print!.tick) ?? null) : null;
    let whichRead = Number.NaN;
    const first = lineOf(picture[0] ?? null);
    if (print && first) {
      let least = Infinity;
      for (const r of reads) { const l = lensLine(r.cam); const d = degBetween(l.way, first.way) + len(sub(l.p, first.p)); if (d < least) { least = d; whichRead = r.tick - 1 - print.tick; } }
    }
    const held = at0 ? lensLine(at0.cam) : null;
    const pictured = picture.map((pic) => (pic && at0 ? manInLens(pic.lens, MEN.map((m) => ({ man: m, p: at0.heads[m] }))) : null));
    const offMm = picture.map((pic) => { const l = lineOf(pic); return l && held ? len(sub(l.p, held.p)) * 1000 : Infinity; });
    const offDegrees = picture.map((pic) => { const l = lineOf(pic); return l && held ? degBetween(l.way, held.way) : Infinity; });
    const two = [lineOf(picture[0] ?? null), lineOf(picture[1] ?? null)];
    const betweenDegrees = two[0] && two[1] ? degBetween(two[0].way, two[1].way) : Infinity;
    const betweenMm = two[0] && two[1] ? len(sub(two[0].p, two[1].p)) * 1000 : Infinity;
    const after = print ? (reads.find((r) => r.tick === print!.tick + 2) ?? null) : null;
    const aimOff = [before, at0, after].map((r) => { if (!r) return Number.NaN; const l = lensLine(r.cam); return degBetween(l.way, sub(want, l.p)); });
    const turningDegrees = at0 && before ? degBetween(lensLine(at0.cam).way, lensLine(before.cam).way) : 0;
    const said = `the ${side} hand holds ${id}, lens asked toward ${want.map((x) => x.toFixed(2)).join(" ")}${opts.perTick ? `, the hand turning ${turningDegrees.toFixed(2)} degrees a tick at the snap, the held lens ${aimOff.map((x) => x.toFixed(2)).join(", ")} degrees off the asked place at the end of the step before the snap's, the snap's own and the next` : ""}: the flash ${flashed ? "fired" : "did NOT fire"}; the print ${print ? `${print.id} on tick ${print.tick}, subject ${String(print.subject)}` : "none"}; events ${events.filter((e) => e.startsWith("use.camera.")).join(" ") || "none"}; the picture's lens on the row's first two ticks has ${pictured.map(String).join(", ")} in it, ${offMm.map((x) => x.toFixed(2)).join(", ")} mm and ${offDegrees.map((x) => x.toFixed(3)).join(", ")} degrees from the held camera's lens at the end of the snap's own step (nearest the step ${whichRead} from it), ${betweenDegrees.toFixed(3)} degrees and ${betweenMm.toFixed(2)} mm between the two ticks, the hand left out of the draw: ${picture.map((pic) => String(pic?.hand)).join(", ")}`;
    return { flashed, print, events, picture, pictured, offMm, offDegrees, betweenDegrees, betweenMm, whichRead, aimOff, turningDegrees, said };
  };
  const rest = (ticks: number): void => { for (let i = 0; i < ticks; i++) night.engine.step(1); };
  return { night, world, ids, take, shoot, rest };
};

const shots = (got: Shot): string[] => got.events.filter((e) => e.startsWith("use.camera.shot."));
/** (a), (b) and (c) of the head of this file, of one snap that made a print. */
const agrees = (got: Shot, man: ManName | null, side: HandSide): void => {
  expect(got.flashed, `the flash: ${got.said}`).toBe(true);
  expect(got.print, `a print: ${got.said}`).toBeDefined();
  expect(got.picture.every((pic) => pic !== null), `the print's draw has a lens on both ticks: ${got.said}`).toBe(true);
  expect(got.betweenDegrees, `(a) the same lens on both ticks, its line: ${got.said}`).toBeLessThan(0.001);
  expect(got.betweenMm, `(a) the same lens on both ticks, its place: ${got.said}`).toBeLessThan(0.01);
  for (const k of [0, 1]) {
    expect(got.offDegrees[k], `(b) the line of the camera in the hand at the snap, tick ${k + 1}: ${got.said}`).toBeLessThan(0.001);
    expect(got.offMm[k], `(b) the place of the camera in the hand at the snap, tick ${k + 1}: ${got.said}`).toBeLessThan(0.01);
    expect(got.picture[k]!.hand, `the hand that holds the camera is the one left out of the draw, tick ${k + 1}: ${got.said}`).toBe(side);
  }
  if (got.turningDegrees > 1) expect(got.whichRead, `(b) of every step's held camera the snap's own is the nearest: ${got.said}`).toBe(0);
  expect(got.pictured, `(c) the man in the picture: ${got.said}`).toEqual([man, man]);
  expect(got.print!.subject, `(c) the print's subject: ${got.said}`).toBe(man);
  expect(shots(got), `(c) the one event: ${got.said}`).toEqual(man === null ? [] : [`use.camera.shot.${man.toLowerCase()}`]);
};
const CEILING = (): Vec3 => [0, 3.0, 0.5];

describe("one snap: the picture, the print's subject and the event are of the camera in the hand as it stood at the flash (B9519)", () => {
  for (const side of ["right", "left"] as HandSide[]) {
    it(`(1) the ${side} hand: Sal, a second closing inside the recharge, then Vince, Donnie and the ceiling, the flash recharged between`, () => {
      const n = nightOf(1);
      n.take(side, n.ids[0]!);
      const sal = n.shoot(side, (w) => headOf(w, "Sal"), { closings: 2 });
      console.log(`MEASURED ${sal.said}`);
      agrees(sal, "Sal", side);
      expect(n.world.shop.prints.length, `two closings ${HOLD / 3} ticks apart, the recharge ${RECHARGE}: one print: ${sal.said}`).toBe(1);
      // A closing at another man while the flash recharges: no flash, no print, no event.
      const early = n.shoot(side, (w) => headOf(w, "Vince"));
      console.log(`MEASURED inside the recharge: ${early.said}`);
      expect({ flashed: early.flashed, print: early.print?.id, events: shots(early) }, `inside the recharge: ${early.said}`).toEqual({ flashed: false, print: undefined, events: [] });
      for (const man of ["Vince", "Donnie", null] as (ManName | null)[]) {
        n.rest(RECHARGE);
        const got = n.shoot(side, man === null ? CEILING : (w) => headOf(w, man));
        console.log(`MEASURED ${got.said}`);
        agrees(got, man, side);
      }
      expect(n.world.shop.prints.map((r) => r.subject), "the four prints' subjects, oldest first, at the end").toEqual(["Sal", "Vince", "Donnie", null]);
    });
  }

  it(`(2) seven prints in one night, ${config.shop.printsKept} kept: each kept row's subject is still the one its own snap gave it`, () => {
    const n = nightOf(1);
    n.take("right", n.ids[0]!);
    const order: (ManName | null)[] = ["Sal", "Vince", "Donnie", null, "Donnie", "Sal", "Vince"];
    const made: { id: string; subject: ManName | null }[] = [];
    for (const man of order) {
      const got = n.shoot("right", man === null ? CEILING : (w) => headOf(w, man));
      agrees(got, man, "right");
      made.push({ id: got.print!.id, subject: got.print!.subject });
      n.rest(RECHARGE);
    }
    const kept = n.world.shop.prints.map((r) => ({ id: r.id, subject: r.subject }));
    console.log(`MEASURED seven snaps made ${made.map((m) => `${m.id} ${String(m.subject)}`).join(", ")}; kept at the end ${kept.map((m) => `${m.id} ${String(m.subject)}`).join(", ")}`);
    expect(kept, "the newest kept, each with its own subject").toEqual(made.slice(-config.shop.printsKept));
    expect(new Set(made.map((m) => m.id)).size, "seven prints, seven names").toBe(7);
  });

  it("(3) the hand turning at the snap: the picture is through the lens as it stood when the shop heard the snap, and not as it stands a tick or two later", () => {
    const n = nightOf(1);
    n.take("right", n.ids[0]!);
    // 4 degrees a tick (240 degrees a second, a quick turn of the wrist), the lens on Sal's head on the tick the finger closes.
    const got = n.shoot("right", (w) => headOf(w, "Sal"), { perTick: (4 * Math.PI) / 180 });
    console.log(`MEASURED ${got.said}`);
    expect(got.turningDegrees, `the hand is turning at the snap: ${got.said}`).toBeGreaterThan(2);
    agrees(got, "Sal", "right");
  });

  for (const [held, lying] of [[1, 0], [0, 1]] as const) {
    it(`(4) two cameras bought, the ${held === 1 ? "newer" : "older"} in the right hand with its lens on Sal, the other left on the felt: the picture is through the one in the hand`, () => {
      const n = nightOf(2);
      const other = n.world.things.list.find((t) => t.id === n.ids[lying]) as Thing;
      n.take("right", n.ids[held]!);
      const got = n.shoot("right", (w) => headOf(w, "Sal"));
      const otherLens = lensOf(other);
      const far = otherLens && got.picture[0] ? len(sub(otherLens.p, got.picture[0].lens.p)) : 0;
      console.log(`MEASURED ${got.said}; the other camera ${other.id} lies ${other.where} at ${other.p.map((x) => x.toFixed(3)).join(" ")}, its lens ${far.toFixed(3)} m from the picture's; the room's cameras in the list's order: ${n.world.things.list.filter((t) => t.kind === "camera" && t.where !== "away").map((t) => t.id).join(", ")}`);
      expect(other.where, "the other camera is in the room").not.toBe("away");
      agrees(got, "Sal", "right");
      expect(far, `the picture's lens is not the lying camera's: ${got.said}`).toBeGreaterThan(0.2);
    });
  }
});
