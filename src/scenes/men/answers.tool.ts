// A MAN'S ANSWERS TO WHAT THE PLAYER DOES TO HIM, AS DRAWN (Dec 15, 2026). A reading, no bar.
//
// For every name of ANSWER_EVENTS (src/scenes/sal/puppet/actions.ts) it starts a night with no made-up player,
// gives the game the thing by the night's own script (`{ do: "thing", name, man }`, as the shop's events
// arrive), and draws the built man of the rough tier on every tick after it. It prints, for each thing: the
// ticks from the thing to his action's start, the ticks his own answer was drawn, and his two hands against the
// table's top through it (handsunder.tool.ts's reading: the lowest point of a hand inside the table's edge).
// Two settings: the night's first minute, his hands empty (night.first), and a hand's betting, his cards in his
// left hand (hand.before-draw).
//
// Run: npx tsx src/scenes/men/answers.tool.ts [--seed 1987] [--only hands.slap.sal] [--preset night.first] [--at 60]
import * as THREE from "three";
import { startNight } from "../../capture/worldtake";
import type { World } from "../../core/world";
import { readTheList } from "../../sound/testing/listread";
import { ANSWER_EVENTS } from "../sal/puppet/actions";
import { TABLE } from "../table/layout";
import { UNDER_MM } from "./handsunder.tool";
import { seatThree, type SeatedMen, type Side } from "./nightwrists.tool";

const HAND_JOINT = /^(hand|thumb|index|middle|ring|little|pinky)(_\d)?_([LR])$/;
const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};
const topUnder = (x: number, z: number): number | null => {
  const r = Math.hypot(x, z);
  return r < TABLE.feltRadius ? TABLE.feltY : r < TABLE.radius ? TABLE.feltY + TABLE.railRise : null;
};

/** The points of a man's skin that his hand and finger joints carry most, by side. */
export interface HandPoint { s: THREE.SkinnedMesh; i: number; side: Side }
export const handPointsOf = (root: THREE.Object3D): HandPoint[] => {
  const points: HandPoint[] = [];
  root.traverse((o) => {
    const s = o as THREE.SkinnedMesh;
    if (!s.isSkinnedMesh) return;
    const si = s.geometry.getAttribute("skinIndex"), sw = s.geometry.getAttribute("skinWeight");
    for (let i = 0; i < s.geometry.getAttribute("position").count; i++) {
      let best = 0;
      for (let k = 1; k < 4; k++) if (sw.getComponent(i, k) > sw.getComponent(i, best)) best = k;
      const mt = HAND_JOINT.exec(s.skeleton.bones[si.getComponent(i, best)]?.name ?? "");
      if (mt) points.push({ s, i, side: mt[3] as Side });
    }
  });
  return points;
};
/** The lowest point of each hand over the table's top as the man is drawn now, mm (under 0: under the top; Infinity: no point inside the table's edge). */
export const handsOverTop = (root: THREE.Object3D, points: readonly HandPoint[]): Record<Side, number> => {
  const v = new THREE.Vector3();
  root.updateMatrixWorld(true);
  const seen = new Set<THREE.Skeleton>();
  const low: Record<Side, number> = { L: Infinity, R: Infinity };
  for (const q of points) {
    if (!seen.has(q.s.skeleton)) { q.s.skeleton.update(); seen.add(q.s.skeleton); }
    q.s.getVertexPosition(q.i, v).applyMatrix4(q.s.matrixWorld);
    const top = topUnder(v.x, v.z);
    if (top !== null) low[q.side] = Math.min(low[q.side], (v.y - top) * 1000);
  }
  return low;
};

export interface AnswerRead {
  event: string; preset: string; at: number;
  /** Ticks from the thing to the start of "answer"; -1 where he did not start it. */
  startsAfter: number;
  /** Ticks the action lasted and ticks his own answer was what his body drew. */
  ticks: number; drawn: number;
  /** Reads of each hand through the action (every tick), those under the top, and the deepest, mm (under 0: under the top). */
  reads: number; underL: number; underR: number; deepestMm: number;
  /** What cut it, if an action of the game did before its end. */
  cutBy: string | null;
}

/** One thing given `at` ticks into the preset; the man is drawn for `more` ticks after it. */
export const readAnswer = (seated: SeatedMen, event: string, preset: string, seed: number, at: number, more = 240): AnswerRead => {
  const night = startNight({ preset, seed, mode: "capture", autoplay: false, script: [{ tick: at, moves: [{ do: "thing", name: event, man: "Sal" }] }] as never });
  const world = night.engine.world as World;
  const sal = seated.men.Sal;
  const points = handPointsOf(sal.root);
  const start = world.tick;
  const out: AnswerRead = { event, preset, at, startsAfter: -1, ticks: 0, drawn: 0, reads: 0, underL: 0, underR: 0, deepestMm: Infinity, cutBy: null };
  const name = `sal.answer.${event}.1`;
  let since = -1, until = -1;
  for (let n = 0; n < at + more; n++) {
    night.engine.step(1);
    const s = world.men.Sal!;
    if (since < 0 && s.action === "answer" && s.args[0] === event) { since = s.actionSince; until = s.actionUntil; out.startsAfter = since - (start + at); out.ticks = until - since; }
    if (since < 0) continue;
    if (world.tick >= until) break;
    if (s.action !== "answer") { out.cutBy = s.action; break; }
    const shown = sal.drawAt(world, world.tick) as unknown as { drawn?: { name?: string | null }; now?: { name?: string | null } };
    if ((shown.drawn?.name ?? shown.now?.name) === name) out.drawn++;
    const low = handsOverTop(sal.root, points);
    out.reads++;
    if (low.L < -UNDER_MM) out.underL++;
    if (low.R < -UNDER_MM) out.underR++;
    out.deepestMm = Math.min(out.deepestMm, low.L, low.R);
  }
  return out;
};

export const sayRead = (r: Readonly<AnswerRead>): string =>
  r.startsAfter < 0
    ? `${r.event}\t${r.preset}\tNOT STARTED in the ticks read`
    : `${r.event}\t${r.preset}\tstarts ${r.startsAfter} ticks after\t${r.ticks} ticks\tdrawn ${r.drawn}\tunder the top L ${r.underL} R ${r.underR} of ${r.reads}\tdeepest ${Number.isFinite(r.deepestMm) ? r.deepestMm.toFixed(1) : "none inside the edge"} mm${r.cutBy ? `\tCUT by ${r.cutBy}` : ""}`;

const main = async (): Promise<void> => {
  await readTheList();
  const seed = Number(arg("seed") ?? 1987);
  const only = arg("only");
  const settings: [string, number][] = arg("preset") ? [[arg("preset")!, Number(arg("at") ?? 60)]] : [["night.first", 60], ["hand.before-draw", 40]];
  const seated = await seatThree("rough");
  for (const [preset, at] of settings) for (const event of ANSWER_EVENTS) if (!only || only === event) console.log(sayRead(readAnswer(seated, event, preset, seed, at)));
  seated.leave();
};

if (process.argv[1] && process.argv[1].endsWith("answers.tool.ts")) void main();
