// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5561 (3)(b), 7:16 PM MT, Dec 9, 2026): the bought camera in the
// right hand, held up before the player's eyes; the inputs of every tick written down so that the page can play
// the same night and draw its still. The whole night through every system (startNight, night.later, seed 1987) by
// the hands' own scripted source: the camera bought by the card's press, taken by the right hand (the source's own
// "take"), the wrist led so that the held camera comes before the eyes. Two leads: "asheld", the wrist's turn as
// the hands give it; "front", the wrist turned so that the camera's front (its +z) looks at the eye, its top up.
// No src line is changed; this file is copied into tests/, run and taken out.
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, Thing, Vec3, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

type Q = [number, number, number, number];
const rot = (q: readonly number[], v: readonly number[]): Vec3 => {
  const [x, y, z, w] = q, [a, b, c] = v;
  const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + (y * tz - z * ty), b + w * ty + (z * tx - x * tz), c + w * tz + (x * ty - y * tx)];
};
const mul = (a: readonly number[], b: readonly number[]): Q => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
];
const unit = (v: readonly number[]): Vec3 => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const cross = (a: readonly number[], b: readonly number[]): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: readonly number[], b: readonly number[]): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const fromTo = (a: readonly number[], b: readonly number[]): Q => {
  const d = dot(a, b);
  if (d < -0.999999) { const ax = unit(Math.abs(a[0]) < 0.9 ? cross(a, [1, 0, 0]) : cross(a, [0, 1, 0])); return [ax[0], ax[1], ax[2], 0]; }
  const c = cross(a, b); const q: Q = [c[0], c[1], c[2], 1 + d]; const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
const nlerp = (a: readonly number[], b: readonly number[], u: number): Q => {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1;
  const q = [0, 1, 2, 3].map((i) => a[i] + (s * b[i] - a[i]) * u); const l = Math.hypot(...q); return [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
};
const xyz = (p: readonly number[]): string => p.map((n) => n.toFixed(4)).join(" ");
const LEAD = 60, STAY = 90;
const SIDE = "right" as const;

const play = (name: "asheld" | "front"): string => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const eye: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
  const want: Vec3 = [eye[0], eye[1] - 0.08, eye[2] - 0.30];
  let n = 0; let lead: { from: number; p: Vec3; q: Q | null } | null = null;
  const rows: unknown[] = [];
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      if (lead && n >= lead.from) {
        const k = n - lead.from; const u = k < LEAD ? (k + 1) / LEAD : 1;
        const hand = inputs.hands[SIDE]; const p = hand.wrist.p; const q = hand.wrist.q;
        hand.wrist = { p: [p[0] + (lead.p[0] - p[0]) * u, p[1] + (lead.p[1] - p[1]) * u, p[2] + (lead.p[2] - p[2]) * u], q: lead.q ? nlerp(q, lead.q, u) : q };
      }
      rows.push(JSON.parse(JSON.stringify({ tick: tick - night.startTick, head: inputs.head, left: inputs.hands.left, right: inputs.hands.right, presses: inputs.presses })));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) return `HELD ${name}: the camera was not served in 2,400 ticks`;
  night.engine.step(120);
  hands.add([{ do: "take", hand: SIDE, thing: id }]);
  let held = 0;
  for (let i = 0; i < 150; i++) { night.engine.step(1); if (world.hands[SIDE].holds === id) held++; }
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const pose = (): { p: Vec3; q: Q } => {
    const t = (world.hands as unknown as { more?: Record<string, { thing?: { p: Vec3; q: Q } | null }> }).more?.[SIDE]?.thing;
    return t && world.hands[SIDE].holds === id ? { p: [...t.p] as Vec3, q: [...t.q] as Q } : { p: [...thing().p] as Vec3, q: [...thing().q] as Q };
  };
  const wrist = { p: [...world.hands[SIDE].wrist.p] as Vec3, q: [...world.hands[SIDE].wrist.q] as Q };
  const cam = pose();
  const off: Vec3 = [cam.p[0] - wrist.p[0], cam.p[1] - wrist.p[1], cam.p[2] - wrist.p[2]];
  if (name === "asheld") lead = { from: n, p: [want[0] - off[0], want[1] - off[1], want[2] - off[2]], q: null };
  else {
    const toEye = unit([eye[0] - want[0], eye[1] - want[1], eye[2] - want[2]]);
    const r1 = fromTo(unit(rot(cam.q, [0, 0, 1])), toEye);
    // The camera's top as far up as the front's line lets it: a roll about the front's line.
    const up1 = rot(r1, rot(cam.q, [0, 1, 0]));
    const upWant = unit([0 - toEye[0] * toEye[1], 1 - toEye[1] * toEye[1], 0 - toEye[2] * toEye[1]]);
    const r2 = fromTo(unit(up1), upWant);
    const r = mul(r2, r1);
    const o = rot(r, off);
    lead = { from: n, p: [want[0] - o[0], want[1] - o[1], want[2] - o[2]], q: mul(r, wrist.q) };
  }
  let heldIn = 0;
  for (let i = 0; i < LEAD + STAY; i++) { night.engine.step(1); if (world.hands[SIDE].holds === id) heldIn++; }
  const still = n - 30;                    // 30 ticks before the last played one: the hand has stood for 60 ticks
  const now = pose();
  const toEyeNow = unit([eye[0] - now.p[0], eye[1] - now.p[1], eye[2] - now.p[2]]);
  const front = rot(now.q, [0, 0, 1]), top = rot(now.q, [0, 1, 0]);
  writeFileSync(`/dev/shm/gp/held/rows.${name}.json`, JSON.stringify({ name, thing: id, still, ticks: n, rows }));
  return `HELD ${name}, the ${SIDE} hand: the camera ${id} held ${held} of 150 ticks at the take and ${heldIn} of ${LEAD + STAY} through the lead (holds now: ${String(world.hands[SIDE].holds)}; the thing's where: ${thing().where}); the eye at ${xyz(eye)}; the camera asked to ${xyz(want)} and stands at ${xyz(now.p)}, ${(Math.hypot(now.p[0] - eye[0], now.p[1] - eye[1], now.p[2] - eye[2]) * 1000).toFixed(0)} mm from the eye; its front (+z) is ${(Math.acos(Math.max(-1, Math.min(1, dot(front, toEyeNow)))) * 180 / Math.PI).toFixed(1)} degrees off the line to the eye; its top (+y) is ${(Math.acos(Math.max(-1, Math.min(1, top[1]))) * 180 / Math.PI).toFixed(1)} degrees off upright; the wrist at ${xyz(world.hands[SIDE].wrist.p)} (asked ${xyz(lead.p)}); ${rows.length} rows written, the still's tick ${still} of the take (the night's tick ${night.startTick + still}), the last played ${n}`;
};


const conj = (q: readonly number[]): Q => [-q[0], -q[1], -q[2], q[3]];
const about = (axis: readonly number[], deg: number): Q => { const a = unit(axis), h = (deg * Math.PI) / 360; return [a[0] * Math.sin(h), a[1] * Math.sin(h), a[2] * Math.sin(h), Math.cos(h)]; };
/**
 * Many poses in one take: the eye looks at the camera's front from below it by ALPHA degrees (the hand, by the hold
 * as it stands in this tree, lies over the front's upper part), the camera 300 mm before the eye on the head's own
 * line of sight, and the whole of hand and camera rolled about that line by GAMMA degrees. Each pose is led to in
 * 40 ticks and stood in for 20; its still is of the 16th of those 20.
 */
const POSES: { alpha: number; gamma: number }[] = [];
for (const alpha of [30, 50, 70]) for (const gamma of [0, 60, 120, 180, 240, 300]) POSES.push({ alpha, gamma });
const sweep = (): string => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0; let lead: { from: number; p0: Vec3; q0: Q; p: Vec3; q: Q } | null = null;
  const rows: unknown[] = [];
  let headP: Vec3 = [0, 0, 0], headQ: Q = [0, 0, 0, 1];
  let last: { p: Vec3; q: Q } | null = null;
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:camera");
      headP = [...inputs.head.p] as Vec3; headQ = [...inputs.head.q] as Q;
      if (lead) {
        const k = n - lead.from; const u = k < 40 ? (k + 1) / 40 : 1;
        inputs.hands[SIDE].wrist = { p: [lead.p0[0] + (lead.p[0] - lead.p0[0]) * u, lead.p0[1] + (lead.p[1] - lead.p0[1]) * u, lead.p0[2] + (lead.p[2] - lead.p0[2]) * u], q: nlerp(lead.q0, lead.q, u) };
        last = { p: [...inputs.hands[SIDE].wrist.p] as Vec3, q: [...inputs.hands[SIDE].wrist.q] as Q };
      }
      rows.push(JSON.parse(JSON.stringify({ tick: tick - night.startTick, head: inputs.head, left: inputs.hands.left, right: inputs.hands.right, presses: inputs.presses })));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  for (let i = 0; i < 2400 && id === null; i++) {
    night.engine.step(1);
    const t = world.things.list.find((x) => !before.has(x.id) && x.id.startsWith("bought"));
    if (t && t.asleep) id = t.id;
  }
  if (id === null) return "SWEEP: the camera was not served in 2,400 ticks";
  night.engine.step(120);
  hands.add([{ do: "take", hand: SIDE, thing: id }]);
  night.engine.step(150);
  const thing = (): Thing => world.things.list.find((t) => t.id === id)!;
  const pose = (): { p: Vec3; q: Q } => {
    const t = (world.hands as unknown as { more?: Record<string, { thing?: { p: Vec3; q: Q } | null }> }).more?.[SIDE]?.thing;
    return t && world.hands[SIDE].holds === id ? { p: [...t.p] as Vec3, q: [...t.q] as Q } : { p: [...thing().p] as Vec3, q: [...thing().q] as Q };
  };
  const wrist0 = { p: [...world.hands[SIDE].wrist.p] as Vec3, q: [...world.hands[SIDE].wrist.q] as Q };
  const cam0 = pose();
  // The grip, in the camera's own space: where the wrist stands and how it is turned.
  const offCam = rot(conj(cam0.q), [wrist0.p[0] - cam0.p[0], wrist0.p[1] - cam0.p[1], wrist0.p[2] - cam0.p[2]]);
  const wristInCam = mul(conj(cam0.q), wrist0.q);
  const eye = headP; const fwd = unit(rot(headQ, [0, 0, -1])); const up = unit(rot(headQ, [0, 1, 0]));
  const C: Vec3 = [eye[0] + fwd[0] * 0.30, eye[1] + fwd[1] * 0.30, eye[2] + fwd[2] * 0.30];
  const stills: { tick: number; alpha: number; gamma: number }[] = [];
  const told: string[] = [];
  let p0 = wrist0.p, q0 = wrist0.q;
  for (const { alpha, gamma } of POSES) {
    const a = (alpha * Math.PI) / 180;
    const s: Vec3 = [0, -Math.sin(a), Math.cos(a)];           // the camera's own line to the eye
    const back: Vec3 = [-fwd[0], -fwd[1], -fwd[2]];
    const r1 = fromTo(s, back);
    // The camera's own x as level in the picture as the line lets it, then rolled about the line.
    const x1 = rot(r1, [1, 0, 0]); const right = unit(cross(fwd, up));
    const r2 = fromTo(unit(x1), right);
    const R = mul(about(back, gamma), mul(r2, r1));
    const wq = mul(R, wristInCam); const o = rot(R, offCam);
    lead = { from: n, p0, q0, p: [C[0] + o[0], C[1] + o[1], C[2] + o[2]], q: wq };
    night.engine.step(60);
    const now = pose();
    stills.push({ tick: n - 4, alpha, gamma });
    told.push(`alpha ${alpha} gamma ${gamma}: holds ${String(world.hands[SIDE].holds)}, the camera ${(Math.hypot(now.p[0] - C[0], now.p[1] - C[1], now.p[2] - C[2]) * 1000).toFixed(1)} mm from the asked place, its own line to the eye ${(Math.acos(Math.max(-1, Math.min(1, dot(unit(rot(now.q, s)), back)))) * 180 / Math.PI).toFixed(1)} degrees off; the wrist asked ${xyz(lead.p)}, stands ${xyz(world.hands[SIDE].wrist.p)}`);
    p0 = last ? last.p : lead.p; q0 = last ? last.q : lead.q;
  }
  writeFileSync("/dev/shm/gp/held/rows.sweep.json", JSON.stringify({ name: "sweep", thing: id, stills, ticks: n, rows }));
  return `SWEEP, the ${SIDE} hand, ${POSES.length} poses: the eye at ${xyz(eye)}, its line ${xyz(fwd)}; the camera asked to ${xyz(C)}; the grip in the camera's own space: the wrist at ${offCam.map((c) => (c * 1000).toFixed(1)).join(" ")} mm; ${rows.length} rows written.\n  ${told.join("\n  ")}`;
};

describe("SCRATCH PRINT, NO BAR: the bought camera in the right hand before the eyes", () => {
  it("as held, and with its front to the eye", () => {
    if (process.env.HELD_SWEEP) console.log(sweep());
    else for (const name of ["asheld", "front"] as const) console.log(play(name));
    expect(true).toBe(true);
  }, 120_000);
});
