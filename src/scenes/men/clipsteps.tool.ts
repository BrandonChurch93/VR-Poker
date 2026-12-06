// `npx tsx src/scenes/men/clipsteps.tool.ts`: reads Vince's and Donnie's body files and writes the table of
// their performances' puppet steps beside each man's played.ts (src/scenes/<man>/built/seconds.json) and the
// table of his arms' turns on every one of those steps (src/scenes/<man>/built/arms.json).
// `--check` writes nothing and fails when a file on disk is not what it would write. The lead's ruling
// B520 (2): "the puppet asks the clip's own length, read from the file's table, not typed by hand".
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../core/config";
import type { SipRow } from "./sip";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..");

/** The JSON part of a glb file. */
const glbJson = (file: string): { animations?: { name: string; samplers: { input: number }[] }[]; accessors: { max?: number[] }[] } => {
  const b = readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file} is not a glb file`);
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
};

/** The puppet steps of every performance of a body file, as the scene's own player counts them (man.ts, clipsOf): the last key's time in steps, and one. */
export const stepsOfFile = (file: string, stepHz: number): Record<string, number> => {
  const g = glbJson(file);
  const out: Record<string, number> = {};
  for (const a of g.animations ?? []) {
    let last = 0;
    for (const s of a.samplers) last = Math.max(last, g.accessors[s.input]?.max?.[0] ?? 0);
    out[a.name] = Math.round(last * stepHz) + 1;
  }
  return out;
};

export const MEN_WITH_TABLES = ["vince", "donnie"] as const;
export const tableFile = (man: string): string => join(repo, "src", "scenes", man, "built", "seconds.json");
export const bodyFile = (man: string, tier: "rough" | "film"): string => join(repo, "public", "assets", "men", `${man}-body.${tier}.glb`);

/**
 * The rows of a man's sips (src/scenes/men/sip.ts: the step his hand is at the glass, the step the glass is back,
 * the steps at the lips), read by joining his body's file as the scene does and posing every step of every sip.
 */
export const sipsOfFile = async (man: string, tier: "rough" | "film"): Promise<Record<string, SipRow>> => {
  const { parseGlb } = await import("../sal/built/testing");
  const body = await parseGlb(bodyFile(man, tier));
  const joined =
    man === "vince"
      ? (await import("../vince/built/man")).joinVince({ config, body: body.scene, animations: body.animations, tier } as never)
      : (await import("../donnie/built/man")).joinDonnie({ config, body: body.scene, animations: body.animations } as never);
  const out: Record<string, SipRow> = {};
  for (const name of [...joined.sips.keys()].sort()) out[name] = joined.sips.get(name)!;
  return out;
};

/** The text of a man's table, from his rough body file; the film file must count the same steps and give the same sips' rows. */
export const tableText = async (man: string): Promise<string> => {
  const stepHz = (config as unknown as { clock: { puppetStepHz: number } }).clock.puppetStepHz;
  const steps = stepsOfFile(bodyFile(man, "rough"), stepHz);
  if (existsSync(bodyFile(man, "film"))) {
    const film = stepsOfFile(bodyFile(man, "film"), stepHz);
    for (const name of new Set([...Object.keys(steps), ...Object.keys(film)])) {
      if (steps[name] !== film[name]) throw new Error(`${man}: ${name} has ${steps[name]} steps in the rough body file and ${film[name]} in the film one`);
    }
  }
  const sips = await sipsOfFile(man, "rough");
  if (existsSync(bodyFile(man, "film"))) {
    const film = await sipsOfFile(man, "film");
    if (JSON.stringify(film) !== JSON.stringify(sips)) throw new Error(`${man}: the sips' rows are ${JSON.stringify(sips)} in the rough body file and ${JSON.stringify(film)} in the film one`);
  }
  const about =
    "Made by `npx tsx src/scenes/men/clipsteps.tool.ts` from the body's file. Do not edit by hand. The puppet steps of every performance of the body file " +
    "(the last key's time in steps, and one: what the scene's player counts), for the puppet, which makes an action last as long as the performance drawn for it " +
    "(the lead's ruling B520 (2)). Seconds = steps / stepHz. `sips`: of each sip, the step his hand is at the glass (`grab`), the step the glass is back (`back`), " +
    "the first step the rim is at the lips (`top`) and the last (`lowers`), read from the clip as posed (src/scenes/men/sip.ts; the lead's rulings B706 (1) and (3)). " +
    "tests/men.clips.test.ts holds it equal to the file where the file is.";
  return `${JSON.stringify({ about, stepHz, steps, sips }, null, 2)}\n`;
};

export const armsFile = (man: string): string => join(repo, "src", "scenes", man, "built", "arms.json");
/** The bones of a hand's way up to the body's first bone, the first bone first. */
const ARM_HANDS = ["hand_L", "hand_R"] as const;
/** One part in this many of a turn's number is kept (the table holds whole numbers). */
export const ARMS_PARTS = 100000;

/**
 * The arms of a man's file, for the going-over paced by the wrists' way (src/scenes/men/drawn.ts, the lead's
 * B1456 (5)): the bones over his two wrists (each one's parent in the list and its place under it, metres), the
 * wrists' places under theirs, and of every performance's every step those bones' own turns (four numbers a
 * bone, each times ARMS_PARTS, rounded). Read by joining his body's file as the scene does and posing each step.
 * A bone of the list that a performance moves from its place, or scales, is an error: the table holds turns alone.
 */
export const armsOfFile = async (man: string, tier: "rough" | "film"): Promise<{ chain: { bones: string[]; parent: number[]; at: number[][]; hands: { parent: number; at: number[] }[] }; turns: Record<string, number[][]> }> => {
  const { parseGlb } = await import("../sal/built/testing");
  const body = await parseGlb(bodyFile(man, tier));
  const joined =
    man === "vince"
      ? (await import("../vince/built/man")).joinVince({ config, body: body.scene, animations: body.animations, tier } as never)
      : (await import("../donnie/built/man")).joinDonnie({ config, body: body.scene, animations: body.animations } as never);
  type Bone = { name: string; parent: Bone | null; isBone?: boolean; position: { toArray(): number[] }; quaternion: { toArray(): number[] }; scale: { toArray(): number[] } };
  const root = joined.root as unknown as { getObjectByName(name: string): Bone | undefined };
  const bones: Bone[] = [];
  const hands = ARM_HANDS.map((name) => {
    const hand = root.getObjectByName(name);
    if (!hand) throw new Error(`${man}: no bone ${name} in the ${tier} body file`);
    const up: Bone[] = [];
    for (let o = hand.parent; o && o.isBone; o = o.parent) up.unshift(o);
    for (const o of up) if (!bones.includes(o)) bones.push(o);
    return hand;
  });
  const r6 = (x: number): number => Math.round(x * 1e6) / 1e6;
  joined.pose("", 0);
  const at = bones.map((o) => o.position.toArray().map(r6));
  const chain = {
    bones: bones.map((o) => o.name),
    parent: bones.map((o) => (o.parent ? bones.indexOf(o.parent) : -1)),
    at,
    hands: hands.map((h) => ({ parent: bones.indexOf(h.parent!), at: h.position.toArray().map(r6) })),
  };
  const turns: Record<string, number[][]> = {};
  for (const name of [...joined.clips.keys()].sort()) {
    const rows: number[][] = [];
    const steps = joined.clips.get(name)!.steps;
    for (let s = 0; s < steps; s++) {
      joined.pose(name, s);
      bones.forEach((o, i) => {
        const p = o.position.toArray(), sc = o.scale.toArray();
        if (p.some((x, c) => Math.abs(x - at[i]![c]!) > 1e-5) || sc.some((x) => Math.abs(x - 1) > 1e-5))
          throw new Error(`${man}: ${name} step ${s} moves or scales the bone ${o.name} (place ${p.join(", ")}, scale ${sc.join(", ")}): the arms' table holds turns alone`);
      });
      rows.push(bones.flatMap((o) => o.quaternion.toArray().map((x) => Math.round(x * ARMS_PARTS) + 0)));
    }
    turns[name] = rows;
  }
  joined.pose("", 0);
  return { chain, turns };
};

/**
 * The most a turn's number of the film body file may stand off the rough file's, in parts of ARMS_PARTS, before
 * the tool stops. STARTING NUMBER: 500 (a bone turned about 0.6 degrees: each tier's sips are aimed at its own
 * head's lips, so their arms are not the same to the last part; a wrist stands about 2 mm off by it).
 */
export const ARMS_TIERS_APART_PARTS = 500;

/**
 * The text of a man's arms' table, from his rough body file. The film file must have the same bones in the same
 * places and the same performances and steps, and no number of its turns further off than ARMS_TIERS_APART_PARTS;
 * how far off the furthest is, is written into the table (`filmApart`).
 */
export const armsText = async (man: string): Promise<string> => {
  const arms = await armsOfFile(man, "rough");
  let filmApart: { parts: number; of: string } | null = null;
  if (existsSync(bodyFile(man, "film"))) {
    const film = await armsOfFile(man, "film");
    if (JSON.stringify(film.chain) !== JSON.stringify(arms.chain)) throw new Error(`${man}: the arms' bones are not the same in the rough body file and the film one`);
    if (Object.keys(film.turns).join() !== Object.keys(arms.turns).join()) throw new Error(`${man}: the performances are not the same in the rough body file and the film one`);
    filmApart = { parts: 0, of: "" };
    for (const [name, rows] of Object.entries(arms.turns)) {
      if (film.turns[name]!.length !== rows.length) throw new Error(`${man}: ${name} has ${rows.length} steps in the rough body file and ${film.turns[name]!.length} in the film one`);
      rows.forEach((row, s) =>
        row.forEach((x, i) => {
          const d = Math.abs(x - film.turns[name]![s]![i]!);
          if (d > filmApart!.parts) filmApart = { parts: d, of: `${name} step ${s}, ${arms.chain.bones[i >> 2]}` };
        }),
      );
    }
    if (filmApart.parts > ARMS_TIERS_APART_PARTS) throw new Error(`${man}: the film body file's arms stand ${filmApart.parts} parts off the rough one's (${filmApart.of}); the most let through is ${ARMS_TIERS_APART_PARTS}`);
  }
  const about =
    "Made by `npx tsx src/scenes/men/clipsteps.tool.ts` from the body's file. Do not edit by hand. `chain`: the bones over his two wrists " +
    "(`parent`: each one's parent in the list, -1 for the first; `at`: its place under it, metres) and the two wrists (`hands`). `turns`: of every " +
    `performance's every puppet step those bones' own turns, four numbers a bone (x, y, z, w), each times ${ARMS_PARTS} and rounded. ` +
    "From the rough body file; `filmApart`: the furthest any of those numbers stands off in the film body file, in the same parts, and where. " +
    "For the going-over paced by the wrists' way (src/scenes/men/drawn.ts; the lead's ruling B1456 (5)). tests/men.clips.test.ts holds it equal to the file where the file is.";
  const rows = Object.entries(arms.turns).map(([name, steps]) => `    ${JSON.stringify(name)}: [\n${steps.map((r) => `      [${r.join(",")}]`).join(",\n")}\n    ]`);
  return `{\n  "about": ${JSON.stringify(about)},\n  "parts": ${ARMS_PARTS},\n  "filmApart": ${JSON.stringify(filmApart)},\n  "chain": ${JSON.stringify(arms.chain)},\n  "turns": {\n${rows.join(",\n")}\n  }\n}\n`;
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  let wrong = 0;
  for (const man of MEN_WITH_TABLES) {
    for (const [file, text] of [[tableFile(man), await tableText(man)], [armsFile(man), await armsText(man)]] as const) {
      if (check) {
        if (!existsSync(file) || readFileSync(file, "utf8") !== text) {
          console.error(`${file} is not what the body's file gives`);
          wrong += 1;
        }
      } else {
        writeFileSync(file, text);
        console.log(`wrote ${file}`);
      }
    }
  }
  if (wrong > 0) process.exit(1);
}
