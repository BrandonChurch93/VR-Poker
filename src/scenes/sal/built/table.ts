// THE TABLE FROM THE GAME TO THE BODY'S FILE AND BACK, as text. Made by `npm run sal:played`
// (played.tool.ts) and never by hand; tests/scene.sal.played.test.ts holds that every row is in it once.
// No file is read here: the tool and the test hand in what they read.
import { ACTIONS } from "../puppet/actions";
import { ACT_OF_LINE, BUSINESS, countOf, IDLE_ROWS_DRAWN, idleRows, LOOKS, PART_OF, playedFor, SIDE_PARTS, TELL_PERFORMANCE, type CigarStepsRow, type Shows } from "./played";

export interface TableInput {
  /** Every performance name of the body's file, in the file's order, with its steps. */
  performances: { name: string; steps: number; what?: string }[];
  /** Sal's rows of parts/PARTS.json whose id starts "sal.act." or "sal.answer.". */
  acts: string[];
  answers: string[];
  /** One line saying which file was read. */
  from: string;
  cigar: Record<string, CigarStepsRow>;
  /** The record's `shows` turned round (played.tool.ts, showsOf): word -> the performances that show it, in the file's order. */
  shows: Shows;
  /** The performances whose `shows` in the record is an empty list: they show no asked action. */
  emptyShows: string[];
  stepHz: number;
  /** Lines of the repo the tool found at this run, "file:line" by a short key (played.tool.ts, WHERE); a key not found reads "file: not found". */
  where: Record<string, string>;
}
export interface GameRow {
  /** One per thing the puppet's system can make him do: "action <name> #<variant>", "look <name> #<n>", "tell", "act <line>", "answer <id>". */
  id: string;
  kind: "PLAYS" | "NONE" | "UNKNOWN";
  name: string | null;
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
  for (const [action, def] of Object.entries(ACTIONS)) {
    for (let v = 0; v < def.variants; v++) rows.push({ id: `action ${action} #${v}`, ...playedFor(action, v, names, input.shows) });
  }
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
  if (names.has(TELL_PERFORMANCE)) {
    rows.push({
      id: "tell sal_puffs_faster",
      kind: "PLAYS",
      name: TELL_PERFORMANCE,
      why: `a tell starts no action of the puppet. The kit's word (${w("kitTell")}): "He puffs faster when he is bluffing". In the code it is the word sal_puffs_faster in world.men.Sal.tells (${w("gameTell")}), which makes his business come sooner (${w("puppetTell")}, ${w("characterTell")}) and the face's puff beats shorter (${w("contractTell")}). The built man draws this row himself while the word is in tells and his action is idle, from the tick the engine wrote for the word in tellSince (src/core/CONTRACT.md, section M), whole and once, eased in (played.ts, tellAt and easeAt; the lead, Dec 2, 2026, 3:25 PM MT). In any other action, and after the row's last step, he is drawn as without it`,
    });
  } else {
    rows.push({
      id: "tell sal_puffs_faster",
      kind: "UNKNOWN",
      name: null,
      why: `a tell starts no action. The kit's word (${w("kitTell")}): "He puffs faster when he is bluffing". In the code it is the word sal_puffs_faster in world.men.Sal.tells (${w("gameTell")}), which makes his business come sooner (${w("puppetTell")}, ${w("characterTell")}) and the face's puff beats shorter (${w("contractTell")}). The file has ${countOf("sal.action.his-tell", names)} of sal.action.his-tell. Performances whose own words have "bluff" or "tell": ${tellWords.length === 0 ? "none" : tellWords.map((p) => `${p.name}: "${p.what}"`).join("; ")}. Looked for a line of code that starts sal.action.his-tell: found none, so no code starts it today`,
    });
  }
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
      const played = playedFor(action, 0, names, input.shows);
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
  const w = (key: string): string => input.where[key] ?? `${key}: not found`;
  const nameOfRow = (id: string): string => id.replace(/^(action|look|act|answer|tell) /, "").replace(/ #\d+$/, "");
  const out: string[] = [];
  out.push("# What plays what: the game and Sal's body file");
  out.push("");
  out.push("Made by `npm run sal:played` (src/scenes/sal/built/played.tool.ts). Do not edit by hand: run the tool.");
  out.push(`Read: ${input.from}.`);
  out.push("");
  out.push("Rule 0, first (the lead, B232, Dec 2, 2026): the body's record says of each performance which asked action it");
  out.push("shows (its key `shows`; shows.json is that key turned round). Where performances show an action's word, variant v");
  out.push("draws the v-th of them in the file's order. A business of his (src/scenes/sal/character.ts) is drawn only so:");
  out.push("with no performance that shows its word he holds the home pose, and a performance whose `shows` is empty is never");
  out.push("drawn for a business. No number in a performance's name is read for it.");
  out.push("");
  out.push("The rule for every other action (src/scenes/sal/built/played.ts): parts.ts names the part of a puppet action; the file names its");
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
    const action = r.id.startsWith("action ") ? r.id.slice(7).replace(/ #\d+$/, "") : null;
    out.push(
      `| ${cell(r.id)} | ${r.kind} | ${r.name ? `\`${r.name}\`` : ""} | ${steps ?? ""} | ${steps ? (steps / input.stepHz).toFixed(2) : ""} | ${action ? secondsOf(action) : ""} | ${r.name ? cell(whatOf.get(r.name) ?? "") : ""} | ${cell(r.why)} |`,
    );
  }
  out.push("");
  out.push("## A2. His business, and where an idle is asked");
  out.push("");
  out.push(`His \`business\`, word for word (${w("businessList")}): ${BUSINESS().map((b) => `"${b}"`).join(", ")}. The puppet picks one by weight when his action is idle and his next business is due (${w("businessPick")}).`);
  out.push("");
  out.push("| Word | Variants in the puppet | Performances that show it (the record's `shows`), in the file's order |");
  out.push("| --- | --- | --- |");
  for (const b of BUSINESS()) out.push(`| ${b} | ${ACTIONS[b]?.variants ?? "not an action of the puppet"} | ${(input.shows[b] ?? []).map((n) => `\`${n}\``).join(", ") || "none"} |`);
  const otherWords = Object.keys(input.shows).filter((k) => !BUSINESS().includes(k));
  out.push("");
  out.push(`Words in the record's \`shows\` that are not a business of his: ${otherWords.length ? otherWords.map((k) => `"${k}" (${input.shows[k]!.length})`).join(", ") : "none"}.`);
  out.push("");
  out.push(`Where an idle is asked: the puppet starts its action \`idle\` when he sits down (${w("idleFirst")}) and when an action of his is over (${w("idleAfterAction")}). The puppet has one \`idle\` and it has no end. While his action is \`idle\` the built man draws no performance: he holds the home pose, step 0 of \`sal.action.idle-at-the-table.1\` (${w("idleHeld")}), with the face player's breath on top.`);
  const idles = input.performances.filter((p) => p.name.startsWith("sal.action.idle-at-the-table."));
  const drawnNames = new Set(rows.filter((r) => r.kind !== "NONE" && r.name).map((r) => r.name));
  const neverIdles = idles.filter((p) => !drawnNames.has(p.name)).map((p) => p.name);
  out.push(`So a performance named \`sal.action.idle-at-the-table.<n>\` is drawn only when a business word shows it. Of the file's ${idles.length}: drawn ${idles.length - neverIdles.length}; drawn by nothing today ${neverIdles.length}${neverIdles.length ? ` (${neverIdles.map((n) => `\`${n}\``).join(", ")})` : ""}. Performances whose \`shows\` is an empty list in the record: ${input.emptyShows.length}.`);
  const idleOwn = idleRows(new Set(input.performances.map((p) => p.name)), input.shows);
  out.push(`THE IDLE'S OWN ROWS (the lead, B237 (3)): the engine draws a number for each idle (\`idlePick\`, src/core/CONTRACT.md, section K), and the row it names is row \`idlePick % ${idleOwn.length}\` of the file's idle performances that show no asked action: ${idleOwn.map((n) => `\`${n}\``).join(", ") || "none"} (played.ts, \`idleRows\`, \`performanceAt\`). ${IDLE_ROWS_DRAWN ? "They are drawn in the game." : "THEY ARE NOT DRAWN IN THE GAME TODAY: `IDLE_ROWS_DRAWN` in played.ts is false, because with them drawn the check of the ease fails (the numbers and the two causes are at `performanceAt`)."} The tell's row is not one of them: a tell is honest (kit/02-SUBJECT.md), and a draw that knows nothing of his cards would show it when he is not bluffing; what starts it is not ruled.`);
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
    const these = rows.filter((r) => r.name !== null && r.id.startsWith("action ") && ACTIONS[nameOfRow(r.id)]?.kind === kind);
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
