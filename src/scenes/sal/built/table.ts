// THE TABLE FROM THE GAME TO THE BODY'S FILE AND BACK, as text. Made by `npm run sal:played`
// (played.tool.ts) and never by hand; tests/scene.sal.played.test.ts holds that every row is in it once.
// No file is read here: the tool and the test hand in what they read.
import { clockNumbers, config } from "../../../core/config";
import { ACTIONS, ANSWER_WAITS, FINE_ANSWER, answerVariant } from "../puppet/actions";
import { FINE, TAKE_ACTION } from "./fine";
import { DRAW_SELF, DRAW_TO } from "../draw";
import { ACT_OF_LINE, ANTE_HOW, countOf, LOOKS, PART_OF, playedFor, POT_TO, SIDE_PARTS, TELL_ACTION, TELL_PERFORMANCE, TURN_MAN_HOW, TURN_PLAYER_HOW, type CigarStepsRow } from "./played";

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
  /** Lines of the repo the tool found at this run, "file:line" by a short key (played.tool.ts, WHERE); a key not found reads "file: not found". */
  where: Record<string, string>;
}
export interface GameRow {
  /** One per thing the puppet's system can make him do: "action <name> #<variant>", "pot to <whom>", "look <name> #<n>", "tell", "act <line>", "answer <id>". */
  id: string;
  kind: "PLAYS" | "NONE" | "UNKNOWN";
  name: string | null;
  /** An explicit duration overrides the generic puppet's fallback, as in system.ts. */
  seconds?: number;
  why: string;
}

/** The words that carry the meaning of a row's name or of a performance's own words: lower case, four letters and more, cut to their first four. */
const STOP = new Set(["with", "from", "that", "this", "then", "into", "onto", "over", "them", "they", "both", "each", "once", "twice", "back", "down", "away", "left", "right", "towards", "toward", "across"]);
export const wordsOf = (text: string): Set<string> =>
  new Set(
    text
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((w) => w.length >= 4 && !STOP.has(w))
      .map((w) => w.slice(0, 4)),
  );
/**
 * True when the row's name is not the name of the performance's own part, and not one meaning word of the
 * row's name is among the performance's own words. A count of letters, not a reading.
 */
export const saysSomethingElse = (rowName: string, performance: string, what: string): boolean => {
  if (what.trim() === "") return false;
  const part = performance.replace(/\.\d+$/, "").replace(/^sal\.(action|act|answer)\./, "").replace(/-/g, " ");
  if (part === rowName) return false;
  const own = wordsOf(what);
  const row = [...wordsOf(rowName)];
  return row.length > 0 && !row.some((w) => own.has(w));
};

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
  const w = (key: string): string => input.where[key] ?? `${key}: not found`;
  const rows: GameRow[] = [];
  // The action, fine event and two lines describe the SAME take. The hand is
  // posed against the actual stack, not by any of the old short-reach clips.
  const take = (id: string, why: string): GameRow => ({
    id, kind: "PLAYS", name: null, seconds: FINE.ticks / clockNumbers(config).tickHz, why,
  });
  for (const [action, def] of Object.entries(ACTIONS)) {
    for (let v = 0; v < def.variants; v++) {
      const id = `action ${action} #${v}`;
      rows.push(action === TAKE_ACTION
        ? take(id, `live reach for money owed: ${w("takeStart")} starts a ${FINE.ticks}-tick take; ${w("takeArm")} puts his palm on the stack; ${w("takeMoney")} records the transfer at contact`)
        : { id, ...playedFor(action, v, names) });
    }
  }
  // The pot's other two (actions.ts, byArgs): no variant of the puppet's, picked by whom the pot goes to.
  for (let v = 1; v < POT_TO.length; v++) rows.push({ id: `pot to ${POT_TO[v]}`, ...playedFor("push the pot", v, names) });
  // The slide back's other one (actions.ts, byArgs): number 0 is the player's extra; number 1 is money the pot gives back to a man.
  rows.push({ id: "slide stacks back: the pot's money back to a man", ...playedFor("slide stacks back", 1, names) });
  for (const [action, draws] of [["deal the draw", DRAW_TO], ["dealer draws", DRAW_SELF]] as const) {
    for (const [v, d] of draws.entries()) {
      if (v === 0) continue; // the action row itself
      const what = d.count ? `${d.count} to ${d.seat} at steps ${d.releases.join(", ")}` : "stand pat";
      rows.push({ id: `${action}: ${what}`, ...playedFor(action, v, names) });
    }
  }
  // The ante's other two (actions.ts, byArgs): no variant of the puppet's, picked by the hand's number.
  for (let v = 1; v < ANTE_HOW.length; v++) rows.push({ id: `ante of hand ${v + 1}, ${v + 4}, ... (${ANTE_HOW[v]})`, ...playedFor("call the ante", v, names) });
  // The other two of each of his body's turns (actions.ts, byArgs): no variant of the puppet's, picked by the seat, the hand and the round.
  for (let v = 1; v < TURN_PLAYER_HOW.length; v++) rows.push({ id: `turn to the player, way ${v + 1} (${TURN_PLAYER_HOW[v]})`, ...playedFor("turn to the player", v, names) });
  for (let v = 1; v < TURN_MAN_HOW.length; v++) rows.push({ id: `turn to a man, way ${v + 1} (${TURN_MAN_HOW[v]})`, ...playedFor("turn to a man", v, names) });
  for (const look of LOOKS.actions) {
    const part = look === "look at the player" ? "sal.action.look-at-the-player" : "sal.action.look-at-another-man";
    for (let v = 0; v < LOOKS.variants; v++) {
      rows.push({
        id: `look ${look} #${v}`,
        kind: "PLAYS",
        name: null,
        why: `the live layer, no performance. A look is not an action of the puppet: it writes lookPoint, lookFromPoint and lookSince (${w("puppetLook")}); faceAt reads them (${w("liveLook")}) and gives the head's and the eyes' turn; the built man lays them on each frame: faceAt ${w("manFaceAt")}, applyFace (the eyes) ${w("manApplyFace")}, applyBody (the bones neck and head) ${w("manApplyBody")}, and face.shoulders.yaw on the bone chest ${w("manShoulders")}. The puppet's way of turning (variant ${v}) changes nothing on the built man. The file has ${countOf(part, names)} of ${part}, each a move of the trunk of its own: no code starts one today`,
      });
    }
  }
  const tellWords = input.performances.filter((p) => /\bbluff|\btell\b/i.test(p.what ?? ""));
  rows.push({
    id: "tell sal_puffs_faster",
    kind: names.has(TELL_PERFORMANCE) ? "PLAYS" : "UNKNOWN",
    name: names.has(TELL_PERFORMANCE) ? TELL_PERFORMANCE : null,
    why: `a tell starts no action of its own. The kit's word (${w("kitTell")}): "He puffs faster when he is bluffing". In the code it is the word sal_puffs_faster in world.men.Sal.tells (${w("gameTell")}), which makes his business come sooner (${w("puppetTell")}, ${w("characterTell")}) and lays the tell's mix on his face (${w("contractTell")}). A "${TELL_ACTION}" he begins while the word shows plays the tell's own performance in place of the puff's (played.ts, rule 3b, tellFor), unless he plays a line's own act. F1.13: three quick puffs in the action's two seconds. Of the file's four, the third is omitted between identical low poses (played.ts, SKIPPED_STEPS); shoulders, face, ember and cigar.draw all follow the three played beats (puff.json; man.ts, puffTold; sound/system.ts, laterDrawsOf). The file has ${countOf("sal.action.his-tell", names)} of sal.action.his-tell. Performances whose own words have "bluff" or "tell": ${tellWords.length === 0 ? "none" : tellWords.map((p) => `${p.name}: "${p.what}"`).join("; ")}`,
  });
  for (const id of input.acts) {
    const line = id.slice("sal.act.".length);
    const action = ACT_OF_LINE[line];
    const name = `${id}.1`;
    if (line === "H2.02" || line === "H2.03") rows.push(take(`act ${line}`, `the ${line === "H2.02" ? "first" : "second"} fine: "${TAKE_ACTION}" is the act, not a second reach when the line is said`));
    else if (line === "B5.01") rows.push({ id: `act ${line}`, kind: "PLAYS", name: null, why: 'the overbet starts "slide stacks back" (slideback.ts, handsteps.ts, table/money.ts). The extra rides his right hand back to the player; this is not a fine. No second reach or act clip starts with the line.' });
    else if (action && names.has(name)) rows.push({ id: `act ${line}`, kind: "PLAYS", name, why: `parts.ts, ACTS: the line starts "${action}" when he is free; that action then plays the act's own performance` });
    else if (action) rows.push({ id: `act ${line}`, kind: "NONE", name: null, why: `parts.ts, ACTS, starts "${action}", and the file holds no ${name}` });
    else rows.push({ id: `act ${line}`, kind: "NONE", name: null, why: "the puppet starts no action for this line (parts.ts, ACTS, does not name it)" });
  }
  for (const id of input.answers) {
    const event = id.slice("sal.answer.".length);
    const name = `${id}.1`;
    const v = answerVariant(event);
    if (event === FINE_ANSWER) rows.push(take(`answer ${event}`, `he looks at the player; the actual fine, not the event alone, starts "${TAKE_ACTION}" through world.things.owed`));
    else if (v >= 0 && names.has(name)) rows.push({ id: `answer ${event}`, kind: "PLAYS", name, why: `respond.ts: thing_done with this name starts "answer" when he is free (actions.ts, ANSWER_EVENTS, place ${v}); that action plays the answer's own performance` });
    else if (v >= 0) rows.push({ id: `answer ${event}`, kind: "NONE", name: null, why: `respond.ts starts "answer" for it, and the file holds no ${name}` });
    else if (ANSWER_WAITS[event]) rows.push({ id: `answer ${event}`, kind: "NONE", name: null, why: `the puppet starts no action for this answer. It waits: ${ANSWER_WAITS[event]}` });
    else rows.push({ id: `answer ${event}`, kind: "NONE", name: null, why: "the puppet starts no action for this answer: respond.ts answers the thing with a look (actions.ts, ANSWER_EVENTS, does not name it)" });
  }
  return rows;
};

export interface FileRow {
  name: string;
  /** Rows of the game that play it (PLAYS). */
  playedBy: string[];
  /** Rows of the game that play it as number 1 of several while it is not ruled which (UNKNOWN with a name). */
  notRuled: string[];
  /** Rows of the game that may be meant to play it, where no word says which. */
  unknown: string[];
  /** PLAYED, NUMBER 1 (not ruled which, plays), BUILT NEVER STARTED (a number 2 or 3 of a row that plays number 1), NO WORD WHICH, or NEVER. */
  state: "PLAYED" | "NUMBER 1" | "BUILT, NEVER STARTED" | "NO WORD WHICH" | "NEVER";
}
export const fileRows = (input: TableInput): FileRow[] => {
  const rows = gameRows(input);
  const names = new Set(input.performances.map((p) => p.name));
  return input.performances.map((p) => {
    const playedBy = rows.filter((r) => r.kind === "PLAYS" && r.name === p.name).map((r) => r.id);
    const notRuled = rows.filter((r) => r.kind === "UNKNOWN" && r.name === p.name).map((r) => r.id);
    const part = p.name.replace(/\.\d+$/, "");
    const unknown: string[] = [];
    let numberOnePlays = false;
    for (const [action, def] of Object.entries(ACTIONS)) {
      if (PART_OF[action] !== part) continue;
      const played = playedFor(action, 0, names);
      if (played.kind !== "UNKNOWN") continue;
      if (played.name !== null) numberOnePlays = true;
      unknown.push(`action ${action} (${def.variants} in the puppet)`);
    }
    if (SIDE_PARTS[part]) unknown.push(SIDE_PARTS[part]!);
    const state = playedBy.length > 0 ? "PLAYED" : notRuled.length > 0 ? "NUMBER 1" : numberOnePlays ? "BUILT, NEVER STARTED" : unknown.length > 0 ? "NO WORD WHICH" : "NEVER";
    return { name: p.name, playedBy, notRuled, unknown, state };
  });
};

const cell = (s: string): string => s.replace(/\|/g, "/").replace(/\s+/g, " ").trim();

export const tableText = (input: TableInput): string => {
  const rows = gameRows(input);
  const files = fileRows(input);
  const count = (k: string) => rows.filter((r) => r.kind === k).length;
  const state = (k: FileRow["state"]) => files.filter((f) => f.state === k);
  const stepsOf = new Map(input.performances.map((p) => [p.name, p.steps]));
  const whatOf = new Map(input.performances.map((p) => [p.name, p.what ?? ""]));
  const nameOfRow = (id: string): string => (id.startsWith("pot to ") ? "push the pot" : id.replace(/^(action|look|act|answer|tell) /, "").replace(/ #\d+$/, ""));
  const ofAnAction = (id: string): boolean => id.startsWith("action ") || id.startsWith("pot to ");
  const out: string[] = [];
  out.push("# What plays what: the game and Sal's body file");
  out.push("");
  out.push("Made by `npm run sal:played` (src/scenes/sal/built/played.tool.ts). Do not edit by hand: run the tool.");
  out.push(`Read: ${input.from}.`);
  out.push("");
  out.push("The rule (src/scenes/sal/built/played.ts): parts.ts names the part of a puppet action; the file names its");
  out.push("performances `<part>.<number>`; where the puppet has as many variants as the file has performances, variant");
  out.push("v plays number v + 1; an action that began with a line whose act it is plays `sal.act.<line>.1`. Where the");
  out.push("puppet has one of an action and the file has several, it is not ruled which: the row stays UNKNOWN and number 1");
  out.push("plays until it is ruled (the lead, Dec 2, 2026). Anything else is UNKNOWN (no word says which) or NONE (nothing");
  out.push("to play): he then holds the home pose, step 0 of `sal.action.idle-at-the-table.1`. Nothing is guessed.");
  out.push("");
  out.push(
    `Counts: ${rows.length} rows of the game: ${count("PLAYS")} PLAYS (${rows.filter((r) => r.kind === "PLAYS" && r.name === null).length} of them the live layer, no performance), ${count("UNKNOWN")} UNKNOWN (${rows.filter((r) => r.kind === "UNKNOWN" && r.name !== null).length} of them play number 1 until ruled), ${count("NONE")} NONE. ${files.length} performances in the file: ${state("PLAYED").length} played, ${state("NUMBER 1").length} played as number 1 of a row not ruled, ${state("BUILT, NEVER STARTED").length} built and never started (the other numbers of those rows), ${state("NO WORD WHICH").length} with no word which row plays them, ${state("NEVER").length} that no code starts today.`,
  );
  out.push("");
  out.push("The length: a performance is played one step of the file each puppet step, from the action's first tick.");
  out.push("If the puppet's action is shorter, the performance is cut where the action ends; if longer, its last step holds.");
  out.push("");
  out.push("## A. From the game to the file");
  out.push("");
  out.push("| Row of the game | Plays | Performance | Steps in the file | Seconds in the file | Seconds of the puppet's action | The performance's own words (the body's record) | Why |");
  out.push("| --- | --- | --- | --- | --- | --- | --- | --- |");
  for (const r of rows) {
    const steps = r.name ? stepsOf.get(r.name) : undefined;
    const action = ofAnAction(r.id) ? nameOfRow(r.id) : null;
    const seconds = r.seconds?.toFixed(2) ?? (action ? secondsOf(action) : "");
    out.push(
      `| ${cell(r.id)} | ${r.kind} | ${r.name ? `\`${r.name}\`` : ""} | ${steps ?? ""} | ${steps ? (steps / input.stepHz).toFixed(2) : ""} | ${seconds} | ${r.name ? cell(whatOf.get(r.name) ?? "") : ""} | ${cell(r.why)} |`,
    );
  }
  out.push("");
  out.push("## B. From the file to the game");
  out.push("");
  out.push("| Performance | Steps | Played by | The cigar (cigar.json) | The file's own words |");
  out.push("| --- | --- | --- | --- | --- |");
  for (const f of files) {
    const by =
      f.state === "PLAYED"
        ? f.playedBy.join("; ")
        : f.state === "NUMBER 1"
          ? `NUMBER 1, not ruled which: ${f.notRuled.join("; ")}`
          : f.state === "BUILT, NEVER STARTED"
            ? `BUILT, NEVER STARTED: number 1 plays for ${f.unknown.join("; ")}`
            : f.state === "NO WORD WHICH"
              ? `UNKNOWN: ${f.unknown.join("; ")}`
              : "NEVER: no code starts it today";
    const c = input.cigar[f.name];
    const p = input.performances.find((x) => x.name === f.name)!;
    out.push(`| \`${f.name}\` | ${p.steps} | ${cell(by)} | ${c ? `hand ${c.hand} from step ${c.out}, mouth from step ${c.back}` : "in his mouth"} | ${cell(p.what ?? "")} |`);
  }
  out.push("");
  out.push("## C. Plays, but the performance's own words say something else");
  out.push("");
  out.push("For the body's builder; not mended here. The tool's test is a count of letters, not a reading: a row is listed when");
  out.push("its name is not the name of the performance's own part, and not one word of four letters or more of the row's name");
  out.push("(cut to its first four letters) is among the performance's own words in the body's record. A row not listed is");
  out.push("not thereby the same thing.");
  out.push("");
  const other = rows.filter((r) => r.name !== null && saysSomethingElse(nameOfRow(r.id), r.name, whatOf.get(r.name) ?? ""));
  if (other.length === 0) out.push("None by this test.");
  for (const r of other) out.push(`- ${r.id} ${r.kind === "PLAYS" ? "plays" : "plays (number 1, not ruled)"} \`${r.name}\`, whose own words are: "${cell(whatOf.get(r.name!) ?? "")}"`);
  out.push("");
  out.push("## D. Built and never started");
  out.push("");
  const list = (title: string, k: FileRow["state"], say: (f: FileRow) => string): void => {
    const these = state(k);
    out.push(`### ${title}: ${these.length}`);
    out.push("");
    if (these.length === 0) out.push("None.");
    for (const f of these) out.push(`- \`${f.name}\`: ${say(f)}`);
    out.push("");
  };
  list("No code starts it today", "NEVER", () => "no code starts it today");
  list("Built, never started: the other numbers of a row that plays number 1 until it is ruled", "BUILT, NEVER STARTED", (f) => `number 1 plays for ${cell(f.unknown.join("; "))}`);
  list("No word says which row plays it", "NO WORD WHICH", (f) => cell(f.unknown.join("; ")));
  out.push(`All three: ${state("NEVER").length + state("BUILT, NEVER STARTED").length + state("NO WORD WHICH").length} of ${files.length} performances are started by no code today.`);
  out.push("");
  out.push("## F. The lengths: the file's performance against the puppet's action");
  out.push("");
  out.push("Every row of the game that plays a performance and whose two lengths differ by a puppet step or more. Kind is the");
  out.push("puppet's own word (src/scenes/sal/puppet/actions.ts): `game` is paced by the game; `react`, `business` and `rest` are");
  out.push("his own. Today the puppet's seconds rule: a longer performance is cut where the action ends (he goes to the home");
  out.push("pose, and a cigar in his hand is back in his mouth in one frame); a shorter one holds its last step. The steps of every");
  out.push("performance are in seconds.json beside this file, for the puppet to read (the lead, B191: not done yet).");
  out.push("");
  for (const kind of ["game", "react", "business", "rest"]) {
    const these = rows.filter((r) => r.name !== null && ofAnAction(r.id) && ACTIONS[nameOfRow(r.id)]?.kind === kind);
    const lines: string[] = [];
    for (const r of these) {
      const steps = stepsOf.get(r.name!);
      const puppet = Number(secondsOf(nameOfRow(r.id)));
      if (steps === undefined || !Number.isFinite(puppet)) continue;
      const file = steps / input.stepHz;
      if (Math.abs(file - puppet) < 1 / input.stepHz) continue;
      lines.push(`| ${cell(r.id)} | \`${r.name}\` | ${file.toFixed(2)} | ${puppet.toFixed(2)} | ${file > puppet ? `cut ${(file - puppet).toFixed(2)} s before its end` : `its last step holds ${(puppet - file).toFixed(2)} s`} |`);
    }
    out.push(`### Kind \`${kind}\`: ${lines.length} of ${these.length} rows differ`);
    out.push("");
    if (lines.length > 0) {
      out.push("| Row of the game | Performance | Seconds in the file | Seconds of the puppet's action | Today |");
      out.push("| --- | --- | --- | --- | --- |");
      out.push(...lines);
      out.push("");
    }
  }
  out.push("## E. The rows that stay UNKNOWN: what the tool looked for and did not find");
  out.push("");
  for (const r of rows.filter((x) => x.kind === "UNKNOWN")) out.push(`- ${r.id}: ${cell(r.why)}`);
  out.push("");
  return out.join("\n");
};
