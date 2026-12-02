// THE TABLE FROM THE GAME TO THE BODY'S FILE AND BACK, as text. Made by `npm run sal:played`
// (played.tool.ts) and never by hand; tests/scene.sal.played.test.ts holds that every row is in it once.
// No file is read here: the tool and the test hand in what they read.
import { ACTIONS } from "../puppet/actions";
import { ACT_OF_LINE, countOf, LOOKS, PART_OF, playedFor, SIDE_PARTS, type CigarStepsRow } from "./played";

export interface TableInput {
  /** Every performance name of the body's file, in the file's order, with its steps. */
  performances: { name: string; steps: number; what?: string }[];
  /** Sal's rows of parts/PARTS.json whose id starts "sal.act." or "sal.answer.". */
  acts: string[];
  answers: string[];
  /** One line saying which file was read. */
  from: string;
  cigar: Record<string, CigarStepsRow>;
  stepHz: number;
}
export interface GameRow {
  /** One per thing the puppet's system can make him do: "action <name> #<variant>", "look <name> #<n>", "tell", "act <line>", "answer <id>". */
  id: string;
  kind: "PLAYS" | "NONE" | "UNKNOWN";
  name: string | null;
  why: string;
}

const secondsOf = (action: string): string => {
  try {
    const s = ACTIONS[action]!.seconds([]);
    return Number.isFinite(s) ? s.toFixed(2) : "?";
  } catch {
    return "needs its arguments";
  }
};

/** Every row of the game's side, in a fixed order. */
export const gameRows = (input: TableInput): GameRow[] => {
  const names = new Set(input.performances.map((p) => p.name));
  const rows: GameRow[] = [];
  for (const [action, def] of Object.entries(ACTIONS)) {
    for (let v = 0; v < def.variants; v++) rows.push({ id: `action ${action} #${v}`, ...playedFor(action, v, names) });
  }
  for (const look of LOOKS.actions) {
    const part = look === "look at the player" ? "sal.action.look-at-the-player" : "sal.action.look-at-another-man";
    for (let v = 0; v < LOOKS.variants; v++) {
      rows.push({
        id: `look ${look} #${v}`,
        kind: "UNKNOWN",
        name: null,
        why: `a look is not an action of the puppet: it lies over every action (lookAt, lookVariant) and the face player aims the head. The file has ${countOf(part, names)} of ${part}, each a move of the trunk of its own; no word says whether one plays at a look, or which`,
      });
    }
  }
  rows.push({
    id: "tell sal_puffs_faster",
    kind: "UNKNOWN",
    name: null,
    why: `a tell starts no action: it is a word in world.men.Sal.tells and his business comes sooner (system.ts). The file has ${countOf("sal.action.his-tell", names)} of sal.action.his-tell; no word says when it plays`,
  });
  for (const id of input.acts) {
    const line = id.slice("sal.act.".length);
    const action = ACT_OF_LINE[line];
    const name = `${id}.1`;
    if (action && names.has(name)) rows.push({ id: `act ${line}`, kind: "PLAYS", name, why: `parts.ts, ACTS: the line starts "${action}" when he is free; that action then plays the act's own performance` });
    else if (action) rows.push({ id: `act ${line}`, kind: "NONE", name: null, why: `parts.ts, ACTS, starts "${action}", and the file holds no ${name}` });
    else rows.push({ id: `act ${line}`, kind: "NONE", name: null, why: "the puppet starts no action for this line (parts.ts, ACTS, names six lines; this is not one)" });
  }
  for (const id of input.answers) {
    rows.push({ id: `answer ${id.slice("sal.answer.".length)}`, kind: "NONE", name: null, why: "the puppet starts no action for an answer: respond.ts answers thing_done with a look, drink_poured_for with \"sip\", money_spent with \"take the money\"" });
  }
  return rows;
};

export interface FileRow {
  name: string;
  /** What in the game plays it; empty with `unknown` empty too: NEVER. */
  playedBy: string[];
  /** Rows of the game that may be meant to play it, where no word says which. */
  unknown: string[];
}
export const fileRows = (input: TableInput): FileRow[] => {
  const rows = gameRows(input);
  const names = new Set(input.performances.map((p) => p.name));
  return input.performances.map((p) => {
    const playedBy = rows.filter((r) => r.kind === "PLAYS" && r.name === p.name).map((r) => r.id);
    const part = p.name.replace(/\.\d+$/, "");
    const unknown: string[] = [];
    for (const [action, def] of Object.entries(ACTIONS)) {
      if (PART_OF[action] !== part) continue;
      if (playedFor(action, 0, names).kind === "UNKNOWN") unknown.push(`action ${action} (${def.variants} in the puppet)`);
    }
    if (SIDE_PARTS[part]) unknown.push(SIDE_PARTS[part]!);
    return { name: p.name, playedBy, unknown };
  });
};

const cell = (s: string): string => s.replace(/\|/g, "/").replace(/\s+/g, " ").trim();

export const tableText = (input: TableInput): string => {
  const rows = gameRows(input);
  const files = fileRows(input);
  const count = (k: string) => rows.filter((r) => r.kind === k).length;
  const never = files.filter((f) => f.playedBy.length === 0 && f.unknown.length === 0).length;
  const maybe = files.filter((f) => f.playedBy.length === 0 && f.unknown.length > 0).length;
  const stepsOf = new Map(input.performances.map((p) => [p.name, p.steps]));
  const out: string[] = [];
  out.push("# What plays what: the game and Sal's body file");
  out.push("");
  out.push("Made by `npm run sal:played` (src/scenes/sal/built/played.tool.ts). Do not edit by hand: run the tool.");
  out.push(`Read: ${input.from}.`);
  out.push("");
  out.push("The rule (src/scenes/sal/built/played.ts): parts.ts names the part of a puppet action; the file names its");
  out.push("performances `<part>.<number>`; where the puppet has as many variants as the file has performances, variant");
  out.push("v plays number v + 1; an action that began with a line whose act it is plays `sal.act.<line>.1`. Anything");
  out.push("else is UNKNOWN (no word says which) or NONE (nothing to play): he then holds the home pose, step 0 of");
  out.push("`sal.action.idle-at-the-table.1`. Nothing is guessed.");
  out.push("");
  out.push(`Counts: ${rows.length} rows of the game: ${count("PLAYS")} PLAYS, ${count("UNKNOWN")} UNKNOWN, ${count("NONE")} NONE. ${files.length} performances in the file: ${files.length - never - maybe} played, ${maybe} with no word which row plays them, ${never} NEVER.`);
  out.push("");
  out.push("The length: a performance is played one step of the file each puppet step, from the action's first tick.");
  out.push("If the puppet's action is shorter, the performance is cut where the action ends; if longer, its last step holds.");
  out.push("");
  out.push("## A. From the game to the file");
  out.push("");
  out.push("| Row of the game | Plays | Performance | Steps in the file | Seconds in the file | Seconds of the puppet's action | Why |");
  out.push("| --- | --- | --- | --- | --- | --- | --- |");
  for (const r of rows) {
    const steps = r.name ? stepsOf.get(r.name) : undefined;
    const action = r.id.startsWith("action ") ? r.id.slice(7).replace(/ #\d+$/, "") : null;
    out.push(`| ${cell(r.id)} | ${r.kind} | ${r.name ? `\`${r.name}\`` : ""} | ${steps ?? ""} | ${steps ? (steps / input.stepHz).toFixed(2) : ""} | ${action ? secondsOf(action) : ""} | ${cell(r.why)} |`);
  }
  out.push("");
  out.push("## B. From the file to the game");
  out.push("");
  out.push("| Performance | Steps | Played by | The cigar (cigar.json) | The file's own words |");
  out.push("| --- | --- | --- | --- | --- |");
  for (const f of files) {
    const by = f.playedBy.length > 0 ? f.playedBy.join("; ") : f.unknown.length > 0 ? `UNKNOWN: ${f.unknown.join("; ")}` : "NEVER";
    const c = input.cigar[f.name];
    const p = input.performances.find((x) => x.name === f.name)!;
    out.push(`| \`${f.name}\` | ${p.steps} | ${cell(by)} | ${c ? `hand ${c.hand} from step ${c.out}, mouth from step ${c.back}` : "in his mouth"} | ${cell(p.what ?? "")} |`);
  }
  out.push("");
  return out.join("\n");
};
