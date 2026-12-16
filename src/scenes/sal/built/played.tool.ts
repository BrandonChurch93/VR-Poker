// `npm run sal:played`: reads the body's built file and its record and writes PLAYED.md, cigar.json and seconds.json
// beside this file. `--body <glb>` and `--record <json>` name other files than the ones under out/work/sal/;
// `--check` writes nothing and fails when the two files on disk are not what it would write.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../../core/config";
import { ACTIONS } from "../puppet/actions";
import { playedFor, type CigarStepsRow } from "./played";
import { tableText, type TableInput } from "./table";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..", "..", "..", "..");

/** The JSON part of a glb file. */
export const glbJson = (file: string): { animations?: { name: string; samplers: { input: number }[] }[]; accessors: { max?: number[] }[] } => {
  const b = readFileSync(file);
  if (b.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file} is not a glb file`);
  return JSON.parse(b.subarray(20, 20 + b.readUInt32LE(12)).toString("utf8"));
};

interface RecordRow {
  name: string;
  what?: string;
  steps: number;
  held?: number[];
  heldNames?: string[];
  handBeforeFaceSteps?: { L: number[]; R: number[] };
  /** The cigar's steps, written by the body's code from its beats: the hold node it hangs on, the step the fingers close on it, the step it is back in his mouth. */
  cigar?: { node: string; close: { step: number }; away?: { step: number }; back: { step: number }; leaves?: { step: number } };
}
/** The hand of a hold node of the body's file: `sal_hold_R` is his right, `sal_hold_L` his left; any other name is no hand. */
const handOfNode = (node: string): "L" | "R" | null => (node === "sal_hold_R" ? "R" : node === "sal_hold_L" ? "L" : null);
/**
 * The steps the cigar leaves his mouth and comes back, read from the body's record and from nothing else.
 * The record names the pose: its key "cigarAtTheHoldNode (pose puff_reach, the frame the fingers close)".
 * Each performance's `held` and `heldNames` give the step each pose is reached. So: in a performance that
 * reaches `puff_reach` twice, the cigar leaves at the first and is back at the last; the hand is the one
 * the record has in front of his face at that step (`handBeforeFaceSteps`). A performance whose words say
 * "takes the cigar out" and that never reaches `puff_reach` names no step: the cigar stays in his mouth.
 */
export const cigarOf = (rows: readonly RecordRow[]): Record<string, CigarStepsRow> => {
  const out: Record<string, CigarStepsRow> = {};
  // A record that has the key `cigar` in any row is read by that key alone (the body's builder, Dec 2, 2026):
  // the cigar hangs on `node` from `close.step` and is back in his mouth at `back.step`. A row without the
  // key keeps the cigar in his mouth. No pose's name is read then.
  if (rows.some((r) => r.cigar)) {
    for (const r of rows) {
      const hand = r.cigar ? handOfNode(r.cigar.node) : null;
      if (!r.cigar || !hand) continue;
      out[r.name] = { hand, out: r.cigar.close.step, back: r.cigar.back.step, steps: r.steps };
    }
    return out;
  }
  // An older record, with no such key in any row: the poses' names.
  for (const r of rows) {
    const at = (r.heldNames ?? []).map((n, i) => (n === "puff_reach" ? r.held![i]! : -1)).filter((s) => s >= 0);
    if (at.length < 2) continue;
    const first = at[0]!;
    const hand = r.handBeforeFaceSteps?.R.includes(first) ? "R" : r.handBeforeFaceSteps?.L.includes(first) ? "L" : null;
    if (!hand) continue;
    out[r.name] = { hand, out: first, back: at[at.length - 1]!, steps: r.steps };
  }
  return out;
};

export interface GlassStepsRow {
  grab: number;
  back: number;
  steps: number;
}
export interface PuffStepsRow {
  steps: number;
  knots: [number, number][];
}
/**
 * The sip-glass carry windows, read from the body's record (`glass_grab` beats) and optionally refined
 * by the body GLB's `sal_hold_L` stationary hold (`lastHoldStep(name, first, next)` returns the last step
 * before `next` where `sal_hold_L` stays within 0.5 mm of its position at `first`).
 */
export const glassOf = (
  rows: readonly RecordRow[],
  lastHoldStep?: (name: string, first: number, next: number) => number,
): Record<string, GlassStepsRow> => {
  const out: Record<string, GlassStepsRow> = {};
  for (const r of rows) {
    const names = r.heldNames ?? [];
    const held = r.held ?? [];
    const indices: number[] = [];
    for (let i = 0; i < names.length; i++) {
      if (names[i] === "glass_grab" && held[i] !== undefined) indices.push(i);
    }
    if (indices.length < 2) continue;
    const firstIdx = indices[0]!;
    const lastIdx = indices[indices.length - 1]!;
    const first = held[firstIdx]!;
    const next = held[firstIdx + 1] ?? held[lastIdx]!;
    const back = held[lastIdx]!;
    const grab = lastHoldStep ? lastHoldStep(r.name, first, next) : first;
    out[r.name] = { grab, back, steps: r.steps };
  }
  return out;
};
/**
 * Puff ember/cheek draw envelopes for built performances where Sal keeps the cigar in his mouth
 * (`!r.cigar`) and plays `puff_*` beats. Derived purely from `record.seated.film.json` (`held`, `heldNames`):
 * `home` / `puff_*_out` -> 0, `puff_*_chest` -> 1, `puff_*_in` -> 0.35 when between two `puff_*_chest` beats
 * (mid-dip of a double puff), else 1. His tell's four quick puffs are named `tell_in` (1) and `tell_out` (0).
 */
export const puffOf = (rows: readonly RecordRow[]): Record<string, PuffStepsRow> => {
  const out: Record<string, PuffStepsRow> = {};
  for (const r of rows) {
    if (r.cigar) continue;
    const names = r.heldNames ?? [];
    const held = r.held ?? [];
    const hasPuff = names.some((n) => (n.startsWith("puff_") && n !== "puff_reach" && n !== "puff_away") || n === "tell_in");
    if (!hasPuff || names.length !== held.length) continue;
    const knots: [number, number][] = [];
    for (let i = 0; i < names.length; i++) {
      const n = names[i]!;
      const s = held[i]!;
      let v = 0;
      if (n.endsWith("_chest")) v = 1;
      else if (n.endsWith("_out") || n === "home") v = 0;
      else if (n.endsWith("_in")) {
        const prev = names[i - 1] ?? "";
        const next = names[i + 1] ?? "";
        v = prev.endsWith("_chest") && next.endsWith("_chest") ? 0.35 : 1;
      }
      knots.push([s, v]);
    }
    if (knots.some(([, v]) => v > 0)) out[r.name] = { steps: r.steps, knots };
  }
  return out;
};

/** The lines the table names, found at each run: [file, the words looked for on the line]. */
const WHERE: Record<string, [string, string]> = {
  puppetLook: ["src/scenes/sal/puppet/system.ts", "s.lookPoint = point;"],
  liveLook: ["src/faces/live.ts", "if (!m || !seat || !m.lookPoint)"],
  manFaceAt: ["src/scenes/sal/built/man.ts", "face = faceAt({"],
  manApplyFace: ["src/scenes/sal/built/man.ts", "applyFace(head, face);"],
  manApplyBody: ["src/scenes/sal/built/man.ts", "applyBody(body, face);"],
  // the words stop before the call's close: at a take-off the same call adds his chest's turn to the face's yaw
  manShoulders: ["src/scenes/sal/built/man.ts", "yawOnTop(chest, face.shoulders.yaw"],
  takeStart: ["src/scenes/sal/puppet/system.ts", "start(s, TAKE_ACTION, fineArgs("],
  takeArm: ["src/scenes/sal/built/man.ts", "fineRig.arm(fineStep)"],
  takeMoney: ["src/scenes/table/owed.ts", "things.owedTakes = paid.map("],
  kitTell: ["kit/02-SUBJECT.md", "| His tell |"],
  gameTell: ["src/game/game.ts", 'want.push("sal_puffs_faster")'],
  puppetTell: ["src/scenes/sal/puppet/system.ts", 's.tells.includes("sal_puffs_faster")'],
  characterTell: ["src/scenes/sal/character.ts", 'tell: "sal_puffs_faster"'],
  contractTell: ["src/faces/CONTRACT.md", "`sal_puffs_faster` shortens"],
};
export const whereNow = (): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const [key, [file, words]] of Object.entries(WHERE)) {
    const at = existsSync(join(repo, file)) ? readFileSync(join(repo, file), "utf8").split("\n").findIndex((l) => l.includes(words)) : -1;
    out[key] = at >= 0 ? `${file}:${at + 1}` : `${file}: the words \`${words}\` were not found`;
  }
  return out;
};

export const readInput = (
  bodyFile: string,
  recordFile: string,
  lastHoldStep?: (name: string, first: number, next: number) => number,
): { input: TableInput; cigarText: string; secondsText: string; glassText: string; puffText: string } => {
  const gltf = glbJson(bodyFile);
  const stepHz = config.clock.puppetStepHz;
  const record = existsSync(recordFile) ? (JSON.parse(readFileSync(recordFile, "utf8")) as { actions: { performances: RecordRow[] } }) : null;
  const rows = record?.actions.performances ?? [];
  const words = new Map(rows.map((r) => [r.name, r.what ?? ""]));
  const performances = (gltf.animations ?? []).map((a) => {
    const last = Math.max(...a.samplers.map((s) => gltf.accessors[s.input]!.max?.[0] ?? 0));
    return { name: a.name, steps: Math.round(last * stepHz) + 1, what: words.get(a.name) };
  });
  const parts = JSON.parse(readFileSync(join(repo, "parts", "PARTS.json"), "utf8")) as { rows: { id: string }[] };
  const ids = parts.rows.map((r) => r.id);
  const cigar = cigarOf(rows);
  const glass = glassOf(rows, lastHoldStep);
  const puff = puffOf(rows);
  const input: TableInput = {
    performances,
    acts: ids.filter((id) => id.startsWith("sal.act.")),
    answers: ids.filter((id) => id.startsWith("sal.answer.")),
    from: `the body's file (${performances.length} performances; its bytes and sha256 are not kept here, so a new body with the same performances and words gives the same table)${record ? ", and its record beside it" : "; no record was beside it, so no words and no cigar steps"}; parts/PARTS.json; src/scenes/sal/puppet/actions.ts; src/scenes/sal/parts.ts`,
    cigar,
    stepHz,
    where: whereNow(),
  };
  const cigarText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:built` from the body's record (record.seated.film.json). Do not edit by hand. The step the cigar leaves his mouth for a hand (`out`) and the step it is back (`back`), for each performance whose record has the key `cigar` (`close.step` and `back.step`; an older record without the key: each performance that reaches the pose `puff_reach` twice); `steps` is the performance's length then: the player leaves the cigar in his mouth when the file's length is another.",
      performances: cigar,
    },
    null,
    2,
  )}\n`;
  const glassText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:built` from the body's built file and record (record.seated.film.json). Do not edit by hand. Step windows during which built Sal lifts and carries `glass.Sal` in his left hand (`sal_hold_L`), derived from `glass_grab` beats and the opening stationary hold of `sal_hold_L`.",
      performances: glass,
    },
    null,
    2,
  )}\n`;
  const puffText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:built` from the body's record (record.seated.film.json). Do not edit by hand. Piecewise-linear puff draw envelopes `[step, strength]` for mouth-held cigar performances with `puff_*` beats.",
      performances: puff,
    },
    null,
    2,
  )}\n`;
  const stepsOf = new Map(performances.map((p) => [p.name, p.steps]));
  const namesOf = new Set(stepsOf.keys());
  const drawnSeconds = (action: string, v: number): number | null => {
    const name = playedFor(action, v, namesOf).name;
    return name === null ? null : Math.round((stepsOf.get(name)! / stepHz) * 1e6) / 1e6;
  };
  const secondsText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:built` from the body's file. Do not edit by hand. The puppet steps of every performance of Sal's body file, for code that must know a performance's length on a machine that does not hold the file (the engine). Seconds = steps / stepHz. tests/scene.sal.played.test.ts holds it equal to the file where the file is.",
      stepHz,
      steps: Object.fromEntries(performances.map((p) => [p.name, p.steps])),
      aboutDrawn: "The seconds of the performance that is drawn for each of the puppet's actions and each of its variants (played.ts says which performance), by the man's unit; null where no performance is drawn. src/scenes/sal/puppet/actions.ts reads it for the actions he picks on his own (the lead, B191).",
      drawn: { sal: Object.fromEntries(Object.entries(ACTIONS).map(([action, def]) => [action, Array.from({ length: def.variants }, (_x, v) => drawnSeconds(action, v))])) },
      aboutDrawnByArgs: "The same for an action whose performance its arguments pick and the puppet does not draw (actions.ts, byArgs: whom the pot goes to, the thing done to him): the seconds of each of them, by its number.",
      drawnByArgs: { sal: Object.fromEntries(Object.entries(ACTIONS).filter(([, def]) => def.byArgs).map(([action, def]) => [action, Array.from({ length: def.byArgs! }, (_x, v) => drawnSeconds(action, v))])) },
    },
    null,
    1,
  )}\n`;
  return { input, cigarText, secondsText, glassText, puffText };
};

const main = (): void => {
  const args = process.argv.slice(2);
  const arg = (name: string, otherwise: string): string => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? args[i + 1]! : otherwise;
  };
  const body = arg("--body", join(repo, "out", "work", "sal", "sal-body.film.glb"));
  const record = arg("--record", join(dirname(body), "record.seated.film.json"));
  if (!existsSync(body)) {
    console.error(`sal:played: no body file at ${body}. Build it first (bash pipeline/blender/sal/make_body.sh) or name one with --body.`);
    process.exit(2);
  }
  const { input, cigarText, secondsText } = readInput(body, record);
  const text = tableText(input);
  const table = join(here, "PLAYED.md");
  const cigar = join(here, "cigar.json");
  const seconds = join(here, "seconds.json");
  if (args.includes("--check")) {
    const same = existsSync(table) && readFileSync(table, "utf8") === text && existsSync(cigar) && readFileSync(cigar, "utf8") === cigarText && existsSync(seconds) && readFileSync(seconds, "utf8") === secondsText;
    console.log(same ? "sal:played: PLAYED.md and cigar.json are what this body file gives" : "sal:played: PLAYED.md or cigar.json is NOT what this body file gives; run npm run sal:played");
    process.exit(same ? 0 : 1);
  }
  writeFileSync(table, text);
  writeFileSync(cigar, cigarText);
  writeFileSync(seconds, secondsText);
  console.log(`sal:played: wrote ${table} (${text.split("\n").length} lines) and ${cigar} (${Object.keys(input.cigar).length} performances move the cigar)`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
