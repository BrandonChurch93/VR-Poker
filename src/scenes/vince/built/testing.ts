// FOR THE TESTS AND TOOLS OF THIS FOLDER, in Node: the built Vince body joined from files on this machine,
// with three.js and no drawing. Never part of the site (nothing under src/ imports it).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { config } from "../../../core/config";
import { joinVince, type BuiltVince } from "./man";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
export const repoPath = (...p: string[]): string => join(repo, ...p);

export type FileSet = "film" | "rough";

/** Exercise the shipped bodies by default, or a named build directory for a bench run. */
export const builtPaths = (set: FileSet): { body: string; record: string } => {
  const bodyDir = process.env.VINCE_BODY_DIR ?? repoPath("public", "assets", "men");
  return {
    body: join(bodyDir, `vince-body.${set}.glb`),
    record: join(process.env.VINCE_BODY_DIR ?? repoPath("out", "work", "vince"), `record.seated.${set}.json`),
  };
};

export const builtOnDisk = (set: FileSet): boolean => existsSync(builtPaths(set).body);

const parseGlb = (file: string): Promise<{ scene: THREE.Group; animations: THREE.AnimationClip[] }> =>
  new Promise((ok, no) => {
    const b = readFileSync(file);
    new GLTFLoader().parse(
      b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer,
      "",
      (g) => ok({ scene: g.scene, animations: g.animations }),
      no,
    );
  });

/** `ownGlass`, `ownFan`: his own glass, his own fan is built, as on a bench with no table (never in the game: B510, B505). */
export const joinFromDisk = async (set: FileSet, options: { ownGlass?: boolean; ownFan?: boolean } = {}): Promise<BuiltVince> => {
  const paths = builtPaths(set);
  const body = await parseGlb(paths.body);
  return joinVince({ config, body: body.scene, animations: body.animations, ownGlass: options.ownGlass, ownFan: options.ownFan });
};

/** Every bone's local position & quaternion in bone order: for deterministic STEP playback equality checks. */
export const boneNumbers = (man: BuiltVince): number[] => {
  const out: number[] = [];
  for (const b of man.bones) {
    out.push(b.position.x, b.position.y, b.position.z, b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w);
  }
  return out;
};
