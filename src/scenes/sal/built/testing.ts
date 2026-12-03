// FOR THE TESTS AND THE TOOLS OF THIS FOLDER, in Node: the built Sal joined from files on this machine,
// with three.js and no drawing. Never part of the site (nothing under src/ imports it).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../../core/config";
import { headOf } from "../../../faces/head";
import { readPerformance } from "../../../faces/performance";
import type { Performance } from "../../../faces/types";
import { type BeatAcross, joinSal, type Beat, type BuiltSal } from "./man";
import { beatOf, cigarOf, showsOf } from "./played.tool";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
export const repoPath = (...p: string[]): string => join(repo, ...p);

export type FileSet = "film" | "rough";
/** Where the built files lie on this machine: FACES_BODY_DIR and FACES_HEAD_DIR name other folders (as tests/faces.*.test.ts read them). */
export const builtPaths = (set: FileSet): { body: string; head: string; record: string } => {
  const bodyDir = process.env.FACES_BODY_DIR ?? repoPath("out", "work", "sal");
  const headDir = process.env.FACES_HEAD_DIR ?? repoPath("out", "work", "look", "ict_facekit");
  return { body: join(bodyDir, `sal-body.${set}.glb`), head: join(headDir, `sal-head.${set}.glb`), record: join(bodyDir, `record.seated.${set}.json`) };
};
export const builtOnDisk = (set: FileSet): boolean => existsSync(builtPaths(set).body) && existsSync(builtPaths(set).head);

const parse = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> =>
  new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (g) => ok({ scene: g.scene, animations: g.animations }), no);
  });

/** The baked face file of a row (public/faces/<row>.json), or null. */
export const lineOnDisk = (id: string): Performance | null => {
  const file = repoPath("public", "faces", `${id}.json`);
  return existsSync(file) ? readPerformance(JSON.parse(readFileSync(file, "utf8"))) : null;
};

/** The laugh's shoulder beat as the files on disk give it: the record beside the body's file, else body.json beside it (played.tool.ts, beatOf); null where neither holds it. */
export const beatOnDisk = (set: FileSet): ReturnType<typeof beatOf> => {
  const paths = builtPaths(set);
  return beatOf(paths.record, join(dirname(paths.body), "body.json"));
};

export const joinFromDisk = async (set: FileSet, options: { lines?: readonly string[]; stepped?: boolean; ease?: boolean; cutSeconds?: number; beat?: Beat | null; beatAcross?: BeatAcross; beatAtMarks?: boolean; beatFallSeconds?: number } = {}): Promise<BuiltSal> => {
  const paths = builtPaths(set);
  const [body, headFile] = await Promise.all([parse(paths.body), parse(paths.head)]);
  const held = new Map<string, Performance | null>((options.lines ?? []).map((id) => [id, lineOnDisk(id)]));
  // A line that is not held is read when it is first asked for: a night says many rows.
  const lines = {
    get: (id: string | null | undefined): Performance | null => {
      if (!id) return null;
      if (!held.has(id)) held.set(id, lineOnDisk(id));
      return held.get(id) ?? null;
    },
  };
  // The cigar's steps from the record beside this body file, so a new body brings its own; with no record, cigar.json.
  const record = existsSync(paths.record) ? (JSON.parse(readFileSync(paths.record, "utf8")) as { actions: { performances: Parameters<typeof cigarOf>[0] } }) : null;
  return joinSal({ config, body: body.scene, animations: body.animations, head: headOf("Sal", set, headFile.scene), lines, stepped: options.stepped, ease: options.ease, cutSeconds: options.cutSeconds, beatAcross: options.beatAcross, beatAtMarks: options.beatAtMarks, beatFallSeconds: options.beatFallSeconds, beat: options.beat !== undefined ? options.beat : (beatOnDisk(set)?.beat ?? undefined), cigar: record ? cigarOf(record.actions.performances) : undefined, shows: record ? showsOf(record.actions.performances, body.animations.map((a) => a.name)) : undefined });
};

/** Every bone's place and turn (its own, under its parent), as plain numbers in the bones' order: for a sha256 over a pose. */
export const boneNumbers = (man: BuiltSal): number[] => {
  const out: number[] = [];
  for (const b of man.bones) out.push(b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
  return out;
};
