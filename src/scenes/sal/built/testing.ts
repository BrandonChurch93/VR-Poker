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
import { joinSal, type BuiltSal } from "./man";
import { cigarOf } from "./played.tool";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
export const repoPath = (...p: string[]): string => join(repo, ...p);

export type FileSet = "film" | "rough";
/** Where the built files lie on this machine: FACES_BODY_DIR and FACES_HEAD_DIR override; otherwise out/work/ if present, falling back to public/assets/men/ in the tree. */
export const builtPaths = (set: FileSet): { body: string; head: string; record: string } => {
  const workBody = repoPath("out", "work", "sal");
  const workHead = repoPath("out", "work", "look", "ict_facekit");
  const treeMen = repoPath("public", "assets", "men");
  const bodyDir = process.env.FACES_BODY_DIR ?? (existsSync(join(workBody, `sal-body.${set}.glb`)) ? workBody : treeMen);
  const headDir = process.env.FACES_HEAD_DIR ?? (existsSync(join(workHead, `sal-head.${set}.glb`)) ? workHead : treeMen);
  const recInBody = join(bodyDir, `record.seated.${set}.json`);
  const recFilmInBody = join(bodyDir, "record.seated.film.json");
  const recInTree = repoPath("src", "scenes", "sal", "built", "record.seated.film.json");
  const record = existsSync(recInBody) ? recInBody : existsSync(recFilmInBody) ? recFilmInBody : recInTree;
  return { body: join(bodyDir, `sal-body.${set}.glb`), head: join(headDir, `sal-head.${set}.glb`), record };
};
export const builtOnDisk = (set: FileSet): boolean => existsSync(builtPaths(set).body) && existsSync(builtPaths(set).head);

const ensureNodeGlbEnv = (): void => {
  const g = globalThis as unknown as Record<string, unknown>;
  if (typeof g.self === "undefined") g.self = globalThis;
  if (typeof g.createImageBitmap === "undefined") {
    g.createImageBitmap = async () => ({ width: 1, height: 1, close() {} });
  }
};

export const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> => {
  ensureNodeGlbEnv();
  return new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer, "", (g) => ok({ scene: g.scene, animations: g.animations }), no);
  });
};
const parse = parseGlb;

/** The baked face file of a row (public/faces/<row>.json), or null. */
export const lineOnDisk = (id: string): Performance | null => {
  const file = repoPath("public", "faces", `${id}.json`);
  return existsSync(file) ? readPerformance(JSON.parse(readFileSync(file, "utf8"))) : null;
};

export const joinFromDisk = async (set: FileSet, options: { lines?: readonly string[]; stepped?: boolean } = {}): Promise<BuiltSal> => {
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
  return joinSal({ config, body: body.scene, animations: body.animations, head: headOf("Sal", set, headFile.scene), lines, stepped: options.stepped, cigar: record ? cigarOf(record.actions.performances) : undefined });
};

/** Every bone's place and turn (its own, under its parent), as plain numbers in the bones' order: for a sha256 over a pose. */
export const boneNumbers = (man: BuiltSal): number[] => {
  const out: number[] = [];
  for (const b of man.bones) out.push(b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
  return out;
};
