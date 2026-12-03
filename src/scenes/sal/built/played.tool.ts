// `npm run sal:played`: reads the body's built file and its record and writes PLAYED.md, cigar.json, shows.json
// and seconds.json beside this file. `--body <glb>` and `--record <json>` name other files than the ones under out/work/sal/;
// `--check` writes nothing and fails when the two files on disk are not what it would write.
// It writes beat.json too (the laugh's shoulder beat, the body's key `laughBeat`), when the key is on disk: in the
// record, or else in `body.json` beside the body's file (`--bodyjson <json>` names another). See `beatOf`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../../core/config";
import { ACTIONS } from "../puppet/actions";
import { chainFor, chainMetrics, playedFor, type ChainInfo, type ChainRow, type CigarStepsRow, type Shows } from "./played";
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
  /** The asked actions this performance shows, in the words of character.ts `business` and puppet/actions.ts; `[]` where none. */
  shows?: string[];
  /** M83 chain metadata for draw pieces (absent on today's body). */
  chain?: ChainInfo;
  /** Steps within the performance at which a card leaves Sal's hand. */
  cardLeaves?: readonly { step: number; to?: string }[];
}

/**
 * M83 `drawnByPlace` table for seconds.json (matches src/scenes/sal/puppet/rowseconds.ts):
 * { sal: { "deal the draw": { Donnie: [s1..], You: [s1..], Vince: [s1..] }, "dealer draws": { Sal: [s1..] } } }
 * Only populated for places where EVERY piece of the chain exists; returns null when no place has a whole chain
 * (so today's seconds.json is byte-for-byte unchanged).
 */
export const drawnByPlaceOf = (
  rows: readonly RecordRow[],
  names: ReadonlySet<string>,
  stepHz: number,
  maxSwap: number,
): Record<string, Record<string, Record<string, number[]>>> | null => {
  const chains: ChainRow[] = rows.filter((r): r is RecordRow & { chain: ChainInfo } => Boolean(r.chain)).map((r) => ({ name: r.name, steps: r.steps, chain: r.chain, cardLeaves: r.cardLeaves }));
  if (chains.length === 0) return null;
  const out: Record<string, Record<string, number[]>> = {};
  const specs: readonly { action: string; places: readonly string[]; argsOf: (place: string, count: number) => (string | number)[] }[] = [
    { action: "deal the draw", places: ["Donnie", "You", "Vince"], argsOf: (place, count) => [place, count] },
    { action: "dealer draws", places: ["Sal"], argsOf: (_place, count) => [count] },
  ];
  for (const spec of specs) {
    const byPlace: Record<string, number[]> = {};
    for (const place of spec.places) {
      const secs: number[] = [];
      let ok = true;
      for (let count = 1; count <= maxSwap; count++) {
        const seq = chainFor(spec.action, spec.argsOf(place, count), names, chains);
        if (!seq) {
          ok = false;
          break;
        }
        const { steps } = chainMetrics(seq);
        secs.push(Math.round((steps / stepHz) * 1e6) / 1e6);
      }
      if (ok && secs.length === maxSwap) byPlace[place] = secs;
    }
    if (Object.keys(byPlace).length > 0) out[spec.action] = byPlace;
  }
  return Object.keys(out).length > 0 ? { sal: out } : null;
};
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

/**
 * The record's `shows` turned round: for each word, the performances that show it, in the order of `names`
 * (the file's own order of animations). A record with no `shows` key gives an empty table.
 */
export const showsOf = (rows: readonly RecordRow[], names: readonly string[]): Record<string, string[]> => {
  const of = new Map(rows.map((r) => [r.name, r.shows ?? []]));
  const out: Record<string, string[]> = {};
  for (const name of names) for (const word of of.get(name) ?? []) (out[word] ??= []).push(name);
  return out;
};

/** The lines the table names, found at each run: [file, the words looked for on the line]. */
const WHERE: Record<string, [string, string]> = {
  puppetLook: ["src/scenes/sal/puppet/system.ts", "s.lookPoint = point;"],
  liveLook: ["src/faces/live.ts", "if (!m || !seat || !m.lookPoint)"],
  manFaceAt: ["src/scenes/sal/built/man.ts", "face = faceAt({"],
  manApplyFace: ["src/scenes/sal/built/man.ts", "applyFace(head, face);"],
  manApplyBody: ["src/scenes/sal/built/man.ts", "applyBody(body, face);"],
  manShoulders: ["src/scenes/sal/built/man.ts", "yawOnTop(chest, face.shoulders.yaw);"],
  idleFirst: ["src/scenes/sal/puppet/system.ts", 'start(s, "idle", [], 0, world, ctx, k);'],
  idleAfterAction: ["src/scenes/sal/puppet/system.ts", 'if (T >= s.actionUntil && s.action !== "idle") start(s, "idle", [], T, world, ctx, k);'],
  idleHeld: ["src/scenes/sal/built/played.ts", 'if (s.action === "idle") return tellAt(s, tick, k, names, stepsOf) ?? (!idles ? hold : idleAt('],
  businessList: ["src/scenes/sal/character.ts", "business: ["],
  businessPick: ["src/scenes/sal/puppet/system.ts", 'if (s.action === "idle" && T >= s.nextBusinessAt) {'],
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

/** The laugh's shoulder beat as the body states it (its key `laughBeat`): the turn at beat 1 and each bone's share. */
export interface LaughBeat {
  shoulderTurnDegAtBeat1: number;
  shoulderRiseAtBeat1M: number;
  bones: Record<string, number>;
}
/**
 * THE LAUGH'S SHOULDER BEAT, read by its name and from the body alone (the lead, Dec 2, 2026, 3:04 PM MT). First the
 * record beside the body's file, key `laughBeat`. The records built from `agent/blender-sal` d296d74d do NOT hold
 * the key (MEASURED Dec 2, 2026, 4:03 PM MT: the word is in five rows' `what` and nowhere as a key), so until the
 * body's builder writes it there the key is read from the builder's own `pipeline/blender/sal/body.json`, a copy of
 * which lies beside the body's file as `body.json`. Neither on disk: null, and beat.json on disk is left as it is.
 */
export const beatOf = (recordFile: string, bodyJsonFile: string): { beat: LaughBeat; from: string } | null => {
  const read = (file: string): LaughBeat | null => {
    if (!existsSync(file)) return null;
    const b = (JSON.parse(readFileSync(file, "utf8")) as { laughBeat?: Partial<LaughBeat> }).laughBeat;
    if (!b) return null;
    if (typeof b.shoulderTurnDegAtBeat1 !== "number" || typeof b.shoulderRiseAtBeat1M !== "number" || !b.bones) throw new Error(`${file}: laughBeat does not hold shoulderTurnDegAtBeat1, shoulderRiseAtBeat1M and bones`);
    return { shoulderTurnDegAtBeat1: b.shoulderTurnDegAtBeat1, shoulderRiseAtBeat1M: b.shoulderRiseAtBeat1M, bones: { ...b.bones } };
  };
  const ofRecord = read(recordFile);
  if (ofRecord) return { beat: ofRecord, from: "the body's record (record.seated.film.json), key laughBeat" };
  const ofBody = read(bodyJsonFile);
  if (ofBody) return { beat: ofBody, from: "body.json beside the body's file (a copy of pipeline/blender/sal/body.json of the body's branch), key laughBeat; the record beside the body's file does not hold the key" };
  return null;
};
/** beat.json's text for what `beatOf` gave. */
export const beatText = (got: { beat: LaughBeat; from: string }): string =>
  `${JSON.stringify(
    {
      about: "Made by `npm run sal:played` from the body's key `laughBeat`. Do not edit by hand. In a laugh each bone named here turns about its own X axis by face.breath.beat x shoulderTurnDegAtBeat1 x the bone's share, on top of the action's pose (src/scenes/sal/built/man.ts, step 5). The numbers are the body's; the scene adds none. shoulderRiseAtBeat1M is the body's word for how far the shoulder's joint rises at beat 1; tests/scene.sal.beat.test.ts measures it.",
      from: got.from,
      ...got.beat,
    },
    null,
    2,
  )}\n`;

export const readInput = (bodyFile: string, recordFile: string): { input: TableInput; cigarText: string; showsText: string; secondsText: string } => {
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
  const shows: Shows = showsOf(rows, performances.map((p) => p.name));
  const input: TableInput = {
    performances,
    acts: ids.filter((id) => id.startsWith("sal.act.")),
    answers: ids.filter((id) => id.startsWith("sal.answer.")),
    from: `the body's file (${performances.length} performances; its bytes and sha256 are not kept here, so a new body with the same performances and words gives the same table)${record ? ", and its record beside it" : "; no record was beside it, so no words and no cigar steps"}; parts/PARTS.json; src/scenes/sal/puppet/actions.ts; src/scenes/sal/parts.ts`,
    cigar,
    shows,
    emptyShows: rows.filter((r) => r.shows && r.shows.length === 0).map((r) => r.name),
    stepHz,
    where: whereNow(),
  };
  const cigarText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:played` from the body's record (out/work/sal/record.seated.film.json). Do not edit by hand. The step the cigar leaves his mouth for a hand (`out`) and the step it is back (`back`), for each performance whose record has the key `cigar` (`close.step` and `back.step`; an older record without the key: each performance that reaches the pose `puff_reach` twice); `steps` is the performance's length then: the player leaves the cigar in his mouth when the file's length is another.",
      performances: cigar,
    },
    null,
    2,
  )}\n`;
  const showsText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:played` from the body's record (out/work/sal/record.seated.film.json). Do not edit by hand. The record's key `shows` turned round: for each asked action's word, the performances that show it, in the file's order. src/scenes/sal/built/played.ts draws a business of his from these rows alone; a performance that is in no list here shows no asked action.",
      shows,
    },
    null,
    2,
  )}\n`;
  const stepsOf = new Map(performances.map((p) => [p.name, p.steps]));
  const namesOf = new Set(stepsOf.keys());
  const drawnSeconds = (action: string, v: number): number | null => {
    const name = playedFor(action, v, namesOf, shows).name;
    return name === null ? null : Math.round((stepsOf.get(name)! / stepHz) * 1e6) / 1e6;
  };
  const drawnByPlace = drawnByPlaceOf(rows, namesOf, stepHz, config.game.maxSwap);
  const secondsText = `${JSON.stringify(
    {
      about: "Made by `npm run sal:played` from the body's file. Do not edit by hand. The puppet steps of every performance of Sal's body file, for code that must know a performance's length on a machine that does not hold the file (the engine). Seconds = steps / stepHz. tests/scene.sal.played.test.ts holds it equal to the file where the file is.",
      stepHz,
      steps: Object.fromEntries(performances.map((p) => [p.name, p.steps])),
      aboutDrawn: "The seconds of the performance that is drawn for each of the puppet's actions and each of its variants (played.ts says which performance), by the man's unit; null where no performance is drawn. src/scenes/sal/puppet/actions.ts reads it for the actions he picks on his own (the lead, B191).",
      drawn: { sal: Object.fromEntries(Object.entries(ACTIONS).map(([action, def]) => [action, Array.from({ length: def.variants }, (_x, v) => drawnSeconds(action, v))])) },
      ...(drawnByPlace ? { drawnByPlace } : {}),
    },
    null,
    1,
  )}\n`;
  return { input, cigarText, showsText, secondsText };
};

const main = (): void => {
  const args = process.argv.slice(2);
  const arg = (name: string, otherwise: string): string => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? args[i + 1]! : otherwise;
  };
  const body = arg("--body", join(repo, "out", "work", "sal", "sal-body.film.glb"));
  const record = arg("--record", join(dirname(body), "record.seated.film.json"));
  const bodyJson = arg("--bodyjson", join(dirname(body), "body.json"));
  if (!existsSync(body)) {
    console.error(`sal:played: no body file at ${body}. Build it first (bash pipeline/blender/sal/make_body.sh) or name one with --body.`);
    process.exit(2);
  }
  const { input, cigarText, showsText, secondsText } = readInput(body, record);
  const text = tableText(input);
  const table = join(here, "PLAYED.md");
  const cigar = join(here, "cigar.json");
  const seconds = join(here, "seconds.json");
  const shows = join(here, "shows.json");
  const beat = join(here, "beat.json");
  const beatGot = beatOf(record, bodyJson);
  const beatSame = !beatGot || (existsSync(beat) && readFileSync(beat, "utf8") === beatText(beatGot));
  if (args.includes("--check")) {
    const same = beatSame && existsSync(table) && readFileSync(table, "utf8") === text && existsSync(cigar) && readFileSync(cigar, "utf8") === cigarText && existsSync(shows) && readFileSync(shows, "utf8") === showsText && existsSync(seconds) && readFileSync(seconds, "utf8") === secondsText;
    console.log(same ? "sal:played: PLAYED.md, cigar.json, shows.json and seconds.json are what this body file gives" : "sal:played: PLAYED.md, cigar.json, shows.json, seconds.json or beat.json is NOT what this body file gives; run npm run sal:played");
    console.log(beatGot ? `sal:played: beat.json ${beatSame ? "is" : "is NOT"} what ${beatGot.from} gives` : "sal:played: no laughBeat on disk (not in the record, no body.json beside the body's file): beat.json was not checked");
    process.exit(same ? 0 : 1);
  }
  writeFileSync(table, text);
  writeFileSync(cigar, cigarText);
  writeFileSync(shows, showsText);
  writeFileSync(seconds, secondsText);
  if (beatGot) writeFileSync(beat, beatText(beatGot));
  console.log(beatGot ? `sal:played: wrote ${beat} from ${beatGot.from}` : `sal:played: no laughBeat on disk (not in the record, no body.json beside the body's file): ${beat} is left as it is`);
  console.log(`sal:played: wrote ${table} (${text.split("\n").length} lines) and ${cigar} (${Object.keys(input.cigar).length} performances move the cigar), ${shows} (${Object.keys(input.shows).length} words) and ${seconds}`);
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
