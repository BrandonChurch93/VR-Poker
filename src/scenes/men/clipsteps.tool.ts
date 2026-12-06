// `npx tsx src/scenes/men/clipsteps.tool.ts`: reads Vince's and Donnie's body files and writes the table of
// their performances' puppet steps beside each man's played.ts (src/scenes/<man>/built/seconds.json).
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

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const check = process.argv.includes("--check");
  let wrong = 0;
  for (const man of MEN_WITH_TABLES) {
    const text = await tableText(man);
    const file = tableFile(man);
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
  if (wrong > 0) process.exit(1);
}
