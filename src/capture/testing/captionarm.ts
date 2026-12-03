// A MEASURE of the engine's tenth owner (Dec 2, 2026; the lead's ask of 7:07 PM MT, the manager's M97 point 1:
// the caption and the arm). Not read by the game or by any test. It reads the night and changes nothing.
//
//   npx tsx src/capture/testing/captionarm.ts [seeds] [--list] [--at=TICK]
//
// A caption is drawn over everything (src/ui/words3d.ts: its sheet has `depthTest: false` and `renderOrder`
// 1000), so a man's arm that is nearer to the player's eye than the caption does not hide it: the caption
// shows on top of the arm. This counts, over a whole night with the made-up player, the puppet steps on which
// a caption shows and a man's arm, hand or held thing lies between the player's eye and the caption's box.
//
// HOW IT IS MEASURED. The caption's box is its place in the room (world.ui.captions[i].place: middle, turn,
// width and height). The box is sampled at 32 by 12 points. For each point the line of sight from the eye
// (world.hands.head.p) to the point is tested against each man's arms as the puppet has them (`poseOf`:
// shoulder, elbow, hand): the upper arm as a round bar of radius 5.5 cm, the forearm 4.5 cm, the hand a ball
// of 5.5 cm, and a thing in a hand a ball of 7 cm at the hand. The radii are this tool's, not the kit's, and
// the body the page draws for a man with a built row is not the puppet's to the millimetre: the share is a
// measure of the puppet's arms, not of the drawn picture. "Covered" is the share of the box's points whose
// line of sight passes through an arm before it reaches the box.
//
// `--list`: the sound's list is read first, as the page does in a capture (src/main.ts, `sound.prepareList`),
// so that a line with a voice file lasts its file's length and the night is the page's night, tick for tick.
// Without it the lines last their silent lengths (the night of the tests). `--at=TICK`: the captions and what
// lies before them on that one step, in full. About 25 s a night.
import { readFileSync } from "node:fs";
import { startNight } from "../worldtake";
import { config } from "../../core/config";
import type { World } from "../../core/world";
import { CHARACTERS, MEN } from "../../scenes/sal/puppet/api";
import { poseOf } from "../../scenes/sal/puppet/pose";
import { sound } from "../../sound";

type V = readonly [number, number, number];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V, s: number): V => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a: V, b: V): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const turn = (q: readonly number[], v: V): V => {
  const [x, y, z, w] = q;
  const u: V = [x, y, z];
  const c1: V = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const t = mul(c1, 2);
  const c2: V = [u[1] * t[2] - u[2] * t[1], u[2] * t[0] - u[0] * t[2], u[0] * t[1] - u[1] * t[0]];
  return add(add(v, mul(t, w)), c2);
};
/** The least distance between the segments p1-q1 and p2-q2, and how far along the first (0 to 1) it is reached. */
const between = (p1: V, q1: V, p2: V, q2: V): { d: number; s: number } => {
  const d1 = sub(q1, p1);
  const d2 = sub(q2, p2);
  const r = sub(p1, p2);
  const a = dot(d1, d1);
  const e = dot(d2, d2);
  const f = dot(d2, r);
  let s = 0;
  let t = 0;
  const clamp = (v: number) => Math.min(1, Math.max(0, v));
  if (a <= 1e-12 && e <= 1e-12) return { d: Math.sqrt(dot(r, r)), s: 0 };
  if (a <= 1e-12) t = clamp(f / e);
  else {
    const c = dot(d1, r);
    if (e <= 1e-12) s = clamp(-c / a);
    else {
      const b = dot(d1, d2);
      const den = a * e - b * b;
      s = den > 1e-12 ? clamp((b * f - c * e) / den) : 0;
      t = (b * s + f) / e;
      if (t < 0) {
        t = 0;
        s = clamp(-c / a);
      } else if (t > 1) {
        t = 1;
        s = clamp((b - c) / a);
      }
    }
  }
  const x = sub(add(p1, mul(d1, s)), add(p2, mul(d2, t)));
  return { d: Math.sqrt(dot(x, x)), s };
};

/** The radii of this measure, in metres. */
export const RADII = { upperArm: 0.055, forearm: 0.045, hand: 0.055, held: 0.07 } as const;
const ACROSS = 32;
const DOWN = 12;

interface Bar {
  man: string;
  part: string;
  a: V;
  b: V;
  r: number;
}
export interface Covered {
  seed: number;
  tick: number;
  lineId: string;
  speaker: string;
  text: string;
  /** The share of the box's points with an arm before them, 0 to 1. */
  share: number;
  /** By man and part: the share each covers alone. */
  by: Record<string, number>;
  place: { p: V; widthM: number; heightM: number; atEdge: boolean };
  eye: V;
}
export interface CaptionArmNight {
  seed: number;
  lastTick: number;
  /** Puppet steps of the night, steps on which a caption shows, and a caption on a step (two captions on one step count twice). */
  steps: number;
  stepsWithCaption: number;
  captionSteps: number;
  /** A caption on a step with an arm, a hand or a held thing before its box; and the steps that have one. */
  covered: number;
  stepsCovered: number;
  over10: number;
  over25: number;
  over50: number;
  worst: Covered | null;
  byMan: Record<string, number>;
  byLine: Map<string, { steps: number; most: number; speaker: string }>;
  at: Covered[];
}

const barsOf = (world: World): Bar[] => {
  const bars: Bar[] = [];
  for (const man of MEN) {
    const p = poseOf(world.men[man], world.tick, world.seed, CHARACTERS[man], config);
    for (const [side, shoulder, elbow, hand, holds] of [["left", p.shoulderL, p.elbowL, p.handL, p.holdsL], ["right", p.shoulderR, p.elbowR, p.handR, p.holdsR]] as const) {
      bars.push({ man, part: `${side} upper arm`, a: shoulder, b: elbow, r: RADII.upperArm });
      bars.push({ man, part: `${side} forearm`, a: elbow, b: hand, r: RADII.forearm });
      bars.push({ man, part: `${side} hand`, a: hand, b: hand, r: RADII.hand });
      if (holds) bars.push({ man, part: `${holds} in his ${side} hand`, a: hand, b: hand, r: RADII.held });
    }
  }
  return bars;
};

const coveredOf = (world: World): Covered[] => {
  const out: Covered[] = [];
  const eye = world.hands.head.p as V;
  let bars: Bar[] | null = null;
  for (const c of world.ui.captions) {
    if (!c.place) continue;
    bars ??= barsOf(world);
    const right = turn(c.place.q, [1, 0, 0]);
    const up = turn(c.place.q, [0, 1, 0]);
    const by: Record<string, number> = {};
    let any = 0;
    for (let i = 0; i < ACROSS; i++)
      for (let j = 0; j < DOWN; j++) {
        const at = add(add(c.place.p as V, mul(right, ((i + 0.5) / ACROSS - 0.5) * c.place.widthM)), mul(up, ((j + 0.5) / DOWN - 0.5) * c.place.heightM));
        let hit = false;
        for (const b of bars) {
          const m = between(eye, at, b.a, b.b);
          // Before the box: the nearest point of the line of sight to the arm is short of the box itself.
          if (m.d < b.r && m.s < 0.999) {
            hit = true;
            const key = `${b.man}'s ${b.part}`;
            by[key] = (by[key] ?? 0) + 1;
          }
        }
        if (hit) any++;
      }
    const n = ACROSS * DOWN;
    for (const k of Object.keys(by)) by[k] = by[k] / n;
    out.push({ seed: world.seed, tick: world.tick, lineId: c.lineId, speaker: c.speaker, text: c.text, share: any / n, by, place: { p: c.place.p as V, widthM: c.place.widthM, heightM: c.place.heightM, atEdge: c.place.atEdge }, eye });
  }
  return out;
};

export const captionArmNight = (seed: number, atTick: number | null = null): CaptionArmNight => {
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const n: CaptionArmNight = { seed, lastTick: 0, steps: 0, stepsWithCaption: 0, captionSteps: 0, covered: 0, stepsCovered: 0, over10: 0, over25: 0, over50: 0, worst: null, byMan: {}, byLine: new Map(), at: [] };
  while (!world.game.over && world.tick < 400_000) {
    night.engine.step(1);
    if (world.tick % k !== 0) continue;
    n.steps++;
    const list = coveredOf(world);
    if (atTick !== null && world.tick === atTick) n.at = list;
    if (!list.length) continue;
    n.stepsWithCaption++;
    n.captionSteps += list.length;
    let some = false;
    for (const c of list) {
      if (c.share <= 0) continue;
      some = true;
      n.covered++;
      if (c.share >= 0.1) n.over10++;
      if (c.share >= 0.25) n.over25++;
      if (c.share >= 0.5) n.over50++;
      for (const man of new Set(Object.keys(c.by).map((key) => key.split("'s ")[0]))) n.byMan[man] = (n.byMan[man] ?? 0) + 1;
      const key = `${c.lineId}`;
      const line = n.byLine.get(key) ?? { steps: 0, most: 0, speaker: c.speaker };
      line.steps++;
      line.most = Math.max(line.most, c.share);
      n.byLine.set(key, line);
      if (!n.worst || c.share > n.worst.share) n.worst = c;
    }
    if (some) n.stepsCovered++;
  }
  n.lastTick = world.tick;
  return n;
};

const pct = (v: number) => `${(v * 100).toFixed(1)} %`;
const f3 = (v: V) => `(${v.map((x) => x.toFixed(3)).join(", ")})`;
export const wordsOfCovered = (c: Covered): string =>
  `seed ${c.seed}, tick ${c.tick}, line ${c.lineId} (${c.speaker}: "${c.text.replace(/\n/g, " / ")}"): ${pct(c.share)} of the box has an arm before it; ` +
  `${Object.entries(c.by).sort((a, b) => b[1] - a[1]).map(([key, v]) => `${key} ${pct(v)}`).join(", ") || "nothing before it"}; ` +
  `the box ${c.place.widthM.toFixed(3)} by ${c.place.heightM.toFixed(3)} m at ${f3(c.place.p)}${c.place.atEdge ? " (at the edge of view)" : ""}, the eye at ${f3(c.eye)}`;

/** Reads the sound's list from public/ as the page does in a capture, so that a voiced line lasts its file's length. */
export const readTheList = async (): Promise<number> => {
  (globalThis as { fetch?: unknown }).fetch = async (url: string) => {
    const b = readFileSync(`public/${url}`);
    return { ok: true, headers: { get: () => "application/json" }, arrayBuffer: async () => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) };
  };
  const list = await sound.prepareList();
  return list ? Object.keys(list.items).length : 0;
};

const ranByHand = typeof process !== "undefined" && /captionarm\.ts$/.test(process.argv[1] ?? "");
if (ranByHand) {
  const args = process.argv.slice(2);
  const seeds = args.filter((a) => /^\d+$/.test(a)).map(Number);
  const at = args.find((a) => a.startsWith("--at="));
  const main = async () => {
    const items = args.includes("--list") ? await readTheList() : 0;
    console.log(items ? `the sound's list is read (${items} items): the lines last their voice files' lengths, as on the page` : "no list is read: the lines last their silent lengths, as in the tests");
    for (const seed of seeds.length ? seeds : [2, 3, 1987]) {
      const n = captionArmNight(seed, at ? Number(at.slice(5)) : null);
      console.log(
        `seed ${seed}: last tick ${n.lastTick}; ${n.steps} puppet steps, a caption shows on ${n.stepsWithCaption}; a caption on a step ${n.captionSteps} times; ` +
          `with an arm, a hand or a held thing before its box ${n.covered} times, on ${n.stepsCovered} steps (${pct(n.stepsCovered / Math.max(1, n.stepsWithCaption))} of the steps with a caption); ` +
          `10 % of the box or more ${n.over10}, 25 % or more ${n.over25}, 50 % or more ${n.over50}; by man ${JSON.stringify(n.byMan)}; lines touched ${n.byLine.size}`,
      );
      if (n.worst) console.log(`  the worst: ${wordsOfCovered(n.worst)}`);
      for (const [line, v] of [...n.byLine.entries()].sort((a, b) => b[1].most - a[1].most).slice(0, 5)) console.log(`    ${line} (${v.speaker}): ${v.steps} steps, at most ${pct(v.most)}`);
      for (const c of n.at) console.log(`  at tick ${c.tick}: ${wordsOfCovered(c)}`);
    }
  };
  void main();
}
