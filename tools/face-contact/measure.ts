import { Ray, Vector3 } from "three";
import { type Crossing, type Tree } from "./crossings";
import { loadContactHead, sources, type Source } from "./mesh";
import { catalogue, faceFor } from "./poses";
import type { Face } from "../../src/faces/types";

type Lab = Awaited<ReturnType<typeof loadContactHead>>;

// _PART 0 has no anatomical sub-labels. Locate *cores*, not a segmentation.
// Use the half-peak Roll rule from src/scenes/sal/built/places.tool.ts;
// likewise Blink and CheekSquint are motion markers, not new tolerances.
// Require all three corners to pass the SAME marker.
const regions = {
  lip: ["mouthRollUpper", "mouthRollLower"],
  cheek: ["cheekSquintLeft", "cheekSquintRight"],
  leftLid: ["eyeBlinkLeft"], rightLid: ["eyeBlinkRight"],
};
type Region = keyof typeof regions;

export function coreMasks(lab: Lab) {
  const { mesh, indices, points } = lab.skin;
  const part = mesh.geometry.getAttribute("_part");
  const masks = Array.from({ length: indices.length / 3 }, (): Region[] => []);
  const counts: Record<string, number> = {};
  for (const [key, names] of Object.entries(regions)) {
    const region = key as Region;
    counts[region] = 0;
    for (const name of names) {
      const index = mesh.morphTargetDictionary?.[name];
      if (index === undefined) throw new Error("Missing motion marker " + name);
      const delta = mesh.geometry.morphAttributes.position?.[index];
      if (!delta) throw new Error("Missing marker positions " + name);
      const distance = points.map((_, j) => part.getX(j) === 0 ?
        Math.hypot(delta.getX(j), delta.getY(j), delta.getZ(j)) : 0);
      const peak = distance.reduce((a, b) => Math.max(a, b), 0);
      if (!(peak > 0)) throw new Error("Inactive motion marker " + name);
      for (let i = 0; i < indices.length; i += 3) {
        const list = masks[i / 3];
        if (!list.includes(region) && [i, i + 1, i + 2].every(j => distance[indices[j]] > peak / 2)) {
          list.push(region);
          counts[region]++;
        }
      }
    }
  }
  return { masks, counts };
}

interface Witness extends Crossing {
  sourceTriangle: number;
  skinTriangle: number;
  markers: Region[];
}
interface Reading {
  skin: number;
  lining: number;
  cores: number;
  exposed: number;
  confirmed: number;
  example?: Witness;
}
const regionCounts = (): Record<Region, number> => ({ lip: 0, cheek: 0, leftLid: 0, rightLid: 0 });
type Breakdown = { corePairsByRegion: Record<Region, number>; exposedPairsByRegion: Record<Region, number> };

/** Keep every strict crossing as measured data. Count only an unoccluded,
 * forward-facing crossing on anchored skin as an exterior breach. An eye
 * normally meets an open socket: certify a lid breach only at full blink. */
export function readPair(hard: Tree, skin: Tree, lining: Tree, masks: Region[][], required: Region[], totals?: Breakdown): Reading {
  const ray = new Ray(new Vector3(), new Vector3(0, 0, 1));
  const normal = new Vector3();
  const reading: Reading = { skin: 0, lining: 0, cores: 0, exposed: 0, confirmed: 0 };
  hard.crosses(lining, () => reading.lining++);
  hard.crosses(skin, (a, b, crossing) => {
    reading.skin++;
    const markers = masks[b.id];
    if (!markers.length) return;
    reading.cores++;
    if (totals) for (const marker of markers) totals.corePairsByRegion[marker]++;
    if (a.tri.getNormal(normal).z <= 0 || b.tri.getNormal(normal).z <= 0) return;
    ray.origin.fromArray(crossing.pointM);
    if (skin.blocks(ray, b) || lining.blocks(ray, b) || hard.blocks(ray, a)) return;
    reading.exposed++;
    if (totals) for (const marker of markers) totals.exposedPairsByRegion[marker]++;
    if (!markers.some(m => required.includes(m))) return;
    reading.confirmed++;
    if (!reading.example || reading.example.segmentM < crossing.segmentM)
      reading.example = { ...crossing, sourceTriangle: a.id, skinTriangle: b.id, markers };
  });
  return reading;
}

export function measurePose(lab: Lab, masks: Region[][], face: Face, totals?: Record<string, Breakdown>) {
  lab.pose(face);
  const readings = {} as Record<Source, Reading>;
  const { trees } = lab;
  for (const k of sources) {
    const eye = k === "left" || k === "right" ? k : null;
    const shut = eye && (face.shapes[eye === "left" ? "eyeBlinkLeft" : "eyeBlinkRight"] ?? 0) >= lab.head.numbers.blinkShutAt[eye];
    const required: Region[] = eye ? (shut ? [eye === "left" ? "leftLid" : "rightLid"] : []) : ["lip", "cheek"];
    readings[k] = readPair(trees[k], trees.skin, trees.lining, masks, required, totals?.[k]);
  }
  return readings;
}

export function measure(lab: Lab) {
  const { poses, ...coverage } = catalogue(lab.head);
  const { masks, counts } = coreMasks(lab);
  const totals = Object.fromEntries(sources.map(k => [k, {
    skinPairs: 0, liningPairs: 0, corePairs: 0, exposedCorePairs: 0, confirmedPairs: 0,
    corePairsByRegion: regionCounts(), exposedPairsByRegion: regionCounts(),
    skinPoses: 0, liningPoses: 0, failedPoses: [] as string[], example: undefined as (Witness & { pose: string }) | undefined,
  }]));
  let base: Record<Source, Reading> | undefined;
  const oralSkin: Record<string, number[]> = {};
  const fullBlink: Partial<Record<Source, Reading>> = {};
  const failures: string[] = [];
  for (const pose of poses) {
    const readings = measurePose(lab, masks, faceFor(lab.head, pose), totals);
    if (pose.name === "base") base = readings;
    if (pose.name === "shape:eyeBlinkLeft") fullBlink.left = readings.left;
    if (pose.name === "shape:eyeBlinkRight") fullBlink.right = readings.right;
    const oral = [readings.upper.skin, readings.lower.skin, readings.tongue.skin];
    if (oral.some(n => n > 0)) oralSkin[pose.name] = oral;
    for (const k of sources) {
      const r = readings[k], t = totals[k];
      t.skinPairs += r.skin;
      t.liningPairs += r.lining;
      t.corePairs += r.cores;
      t.exposedCorePairs += r.exposed;
      t.confirmedPairs += r.confirmed;
      if (r.skin) t.skinPoses++;
      if (r.lining) t.liningPoses++;
      if (r.confirmed) {
        t.failedPoses.push(pose.name);
        if (!failures.includes(pose.name)) failures.push(pose.name);
        if (r.example && (!t.example || t.example.segmentM < r.example.segmentM))
          t.example = { pose: pose.name, ...r.example };
      }
    }
  }
  return {
    man: lab.head.man, tier: lab.head.set, status: failures.length ? "FAIL" : "NOT MEASURED",
    ...lab.geometry, coreTriangles: counts, ...coverage,
    shapes: lab.head.names.length, poses: poses.length, failedPoses: failures.length,
    base, fullBlink, oralSkinUpperLowerTongue: oralSkin, totals,
  };
}
