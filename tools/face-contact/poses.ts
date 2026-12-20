import { config, shapeNames } from "../../src/core/config";
import type { Head } from "../../src/faces/head";
import { ownShapes } from "../../src/faces/names";
import { betweenLinesRestOf, restOf } from "../../src/faces/rest";
import type { Face, Turn } from "../../src/faces/types";
// @ts-expect-error The bake is plain JS.
import { loadAll } from "../../pipeline/faces/faces.mjs";
// @ts-expect-error The bake is plain JS.
import { moodFace } from "../../pipeline/faces/lib/perform.mjs";

type Mix = Record<string, number>;
type Presets = Record<string, Mix>;
interface Pose {
  name: string;
  shapes: Mix;
  // An isolated slider does not itself rotate an eyeball (viewer.ts).
  // Exercise the matching eye turn separately, alongside the isolated slider.
  turn?: boolean;
}

export function catalogue(head: Head) {
  const man = head.man;
  const bake = loadAll({ needDict: false });
  const { moods, style } = bake.data;
  const actor = bake.presets[man];
  const extra = ownShapes(man);
  const banned = new Set([...moods.neverFromAPreset, ...extra]);
  // Same exclusions and strength interpolation as perform.mjs §4.
  const presets: Presets = {};
  for (const [name, weights] of Object.entries(actor.presets as Presets))
    presets[name] = Object.fromEntries(Object.entries(weights).filter(([k, w]) => !banned.has(k) && w !== 0));
  const own = Object.fromEntries(Object.entries({
    ...actor.presets.neutral, ...style.men[man].own,
  } as Mix).filter(([k]) => extra.includes(k)));
  const poses: Pose[] = [
    { name: "base", shapes: {} },
    { name: "betweenLines", shapes: { ...restOf(man), ...betweenLinesRestOf(man) } },
  ];
  const configured = shapeNames(man);
  const missing = configured.filter(k => !head.names.includes(k));
  const omitted = head.set === "rough" ? config.faces.budgets.rough.shapesLeftOut : [];
  const top = config.faces.checks.maxShapeValue;
  for (const k of head.names) {
    poses.push({ name: "shape:" + k, shapes: { [k]: top } });
    if (k.startsWith("eyeLook")) poses.push({ name: "turn:" + k, shapes: { [k]: top }, turn: true });
  }
  const addMood = (name: string, strength: number) => {
    const full: Mix = moodFace(moods, presets, name);
    const shapes: Mix = {};
    for (const k of new Set([...Object.keys(presets.neutral), ...Object.keys(full)])) {
      const neutral = presets.neutral[k] ?? 0;
      const v = neutral + strength * ((full[k] ?? 0) - neutral);
      if (v !== 0) shapes[k] = v;
    }
    poses.push({ name: "mood:" + name + "@" + strength, shapes: { ...shapes, ...own } });
  };
  for (const name of Object.keys(moods.moods)) addMood(name, 1);
  const fullCount = poses.length;
  for (const row of bake.rows) {
    if (row.speaker !== man) continue;
    const spans = bake.rowMoods?.rows[row.id];
    if (!spans?.length) throw new Error("Missing mood spans: " + row.id);
    for (const [name, w] of spans)
      if (!poses.some(p => p.name === "mood:" + name + "@" + w)) addMood(name, w);
  }
  const missingRequiredShapes = missing.filter(k => !omitted.includes(k));
  for (const pose of poses) {
    for (const [key, w] of Object.entries(pose.shapes)) {
      if (!Number.isFinite(w) || w < 0 || w > top || (w && !head.names.includes(key)))
        throw new Error(pose.name + ": unsupported " + key + "=" + w);
    }
  }
  return {
    poses, missingRequiredShapes, allowedOmissions: missing.filter(k => omitted.includes(k)),
    additionalSliders: head.names.filter(k => !configured.includes(k)),
    matchedTurns: poses.filter(p => p.turn).length,
    presetSource: actor.from as string, moods: Object.keys(moods.moods).length, additionalStrengths: poses.length - fullCount,
  };
}

/** Faces injected at the same boundary as the viewer's applyFace. Not a
 * reading of continuous speech, line transitions or live overlays. */
export function faceFor(head: Head, pose: Pose): Face {
  const { man, numbers } = head, { shapes } = pose;
  const lim = numbers.eyeTurnDegrees;
  const rad = Math.PI / 180;
  const eye = (side: "Left" | "Right"): Turn => {
    const w = (way: string) => pose.turn ? (shapes["eyeLook" + way + side] ?? 0) : 0;
    return {
      yaw: (side === "Left" ? 1 : -1) * rad * (lim.out * w("Out") - lim.in * w("In")),
      pitch: rad * (lim.down * w("Down") - lim.up * w("Up")),
    };
  };
  return {
    man, tick: 0, step: 0, shapes,
    eyes: { left: eye("Left"), right: eye("Right") },
    head: { yaw: 0, pitch: 0, roll: 0 }, shoulders: { yaw: 0 },
    breath: { chest: 0, depth: 1, beat: 0 }, blink: 0, gaze: { point: [0, 0, 0], held: true, away: false },
    line: { id: null, state: "none", frame: -1, closed: false, silent: true, mood: null },
    layers: { mouth: "live", lids: "live", ease: 0 },
  };
}
