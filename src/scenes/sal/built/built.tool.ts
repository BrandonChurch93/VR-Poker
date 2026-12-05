// `npm run sal:built`: ONE command that generates everything Sal's scene reads from the built body + head pair:
//   PLAYED.md, cigar.json, seconds.json, glass.json, puff.json, and places.json.
// Flags: --body <glb> --head <glb> --record <json> --check
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { config } from "../../../core/config";
import { headOf } from "../../../faces/head";
import { joinSal, type BuiltSal } from "./man";
import { placesOf } from "./places.tool";
import { cigarOf, readInput } from "./played.tool";
import { tableText } from "./table";
import { builtPaths, parseGlb } from "./testing";

const here = dirname(fileURLToPath(import.meta.url));
const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");

/** Last integer step in [first, next) where `sal_hold_L` stays within 0.5 mm of its position at `first`. */
export const makeLastHoldStep = (man: BuiltSal) => {
  const p0 = new THREE.Vector3();
  const p = new THREE.Vector3();
  return (name: string, first: number, next: number): number => {
    man.pose(name, first);
    man.root.updateMatrixWorld(true);
    man.body.holds.L.getWorldPosition(p0);
    let last = first;
    for (let s = first + 1; s < next; s++) {
      man.pose(name, s);
      man.root.updateMatrixWorld(true);
      man.body.holds.L.getWorldPosition(p);
      if (p.distanceTo(p0) <= 0.0005) last = s;
      else break;
    }
    return last;
  };
};

export interface BuiltOutputs {
  "PLAYED.md": string;
  "cigar.json": string;
  "seconds.json": string;
  "glass.json": string;
  "puff.json": string;
  "places.json": string;
}

export const generateAllFromBuilt = async (paths: { body: string; head: string; record: string }): Promise<BuiltOutputs> => {
  const [bodyFile, headFile] = await Promise.all([parseGlb(paths.body), parseGlb(paths.head)]);
  const record = existsSync(paths.record)
    ? (JSON.parse(readFileSync(paths.record, "utf8")) as { actions: { performances: Parameters<typeof cigarOf>[0] } })
    : null;
  const man = joinSal({
    config,
    body: bodyFile.scene,
    animations: bodyFile.animations,
    head: headOf("Sal", "film", headFile.scene),
    cigar: record ? cigarOf(record.actions.performances) : undefined,
  });
  const lastHoldStep = makeLastHoldStep(man);
  const { input, cigarText, secondsText, glassText, puffText } = readInput(paths.body, paths.record, lastHoldStep);
  const playedText = tableText(input);
  const places = placesOf(man, { body: sha256(paths.body), head: sha256(paths.head) });
  const placesText = `${JSON.stringify(places, null, 1)}\n`;
  return {
    "PLAYED.md": playedText,
    "cigar.json": cigarText,
    "seconds.json": secondsText,
    "glass.json": glassText,
    "puff.json": puffText,
    "places.json": placesText,
  };
};

const main = async (): Promise<void> => {
  const args = process.argv.slice(2);
  const arg = (name: string): string | undefined => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? args[i + 1]! : undefined;
  };
  const defaults = builtPaths("film");
  const body = arg("--body") ?? defaults.body;
  const head = arg("--head") ?? defaults.head;
  const record = arg("--record") ?? (arg("--body") && existsSync(join(dirname(body), "record.seated.film.json")) ? join(dirname(body), "record.seated.film.json") : defaults.record);
  if (!existsSync(body) || !existsSync(head)) {
    console.error(`sal:built: missing built files (body=${body}, head=${head})`);
    process.exit(2);
  }
  const outputs = await generateAllFromBuilt({ body, head, record });
  const names = Object.keys(outputs) as (keyof BuiltOutputs)[];
  if (args.includes("--check")) {
    const diffs: string[] = [];
    for (const name of names) {
      const file = join(here, name);
      if (!existsSync(file) || readFileSync(file, "utf8") !== outputs[name]) diffs.push(name);
    }
    if (diffs.length === 0) {
      console.log(`sal:built: all ${names.length} generated files match (${names.join(", ")})`);
      process.exit(0);
    }
    console.error(`sal:built: out of date (${diffs.join(", ")}); run npm run sal:built`);
    process.exit(1);
  }
  for (const name of names) {
    writeFileSync(join(here, name), outputs[name]);
  }
  console.log(`sal:built: wrote ${names.join(", ")} from ${body} + ${head}`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}
