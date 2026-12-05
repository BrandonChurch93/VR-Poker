// How late an answer to a thing of the shop starts, and what held the floor until then.
// For each event of script/shop_events.json that has a moment, its gag (src/shop/gags.ts) is played in a night
// of its own preset. Written: the tick the event was raised, the tick its moment's first line started, and
// every line of any other moment that was being said, or started, between the two (who, which moment, from
// when to when), with the events of the shop raised before it in that night.
//
// Every number of seconds is measured from the tick the thing happened: what the player did (the press, the
// use, the hand on a man), which is the tick the shop's step took the event up on (`dispatchedTick`). It is not
// measured from the tick the game said `thing_done`, which is one tick later, nor from the tick the talk was
// told (the lead's ruling B429, point 3).
//
//   npx tsx pipeline/look/bench/shop_tools/late.ts --out /tmp/shop_passNN [--allow-changes]
//
// Three things are written apart (the lead's ruling B394, point 2):
//   - `buy.short` is also played in a night where the player is short of the price and not out of money, so that
//     its number is not the length of B12.m01 (the keys), which the gag's night says because its five boomboxes
//     leave the player with nothing for the ante;
//   - the six `temper.*` have two numbers, from the event and from the end of the answer to the event that
//     raised it, and are listed apart from the first answers;
//   - the rows of G4.m05 and G4.m06 (Sal's and Vince's own answers to the hairspray's fire) are marked "late by
//     the writing": their first line lands "long pause" and they are written as the closers of G4.m04.
//
// It writes late.json and late.md into --out (a folder outside the repo; kit/addenda/015), with the full commit
// and the count of changed files in the tree. Nothing is drawn; no browser is opened.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import { stillInputs } from "../../../../src/core/world";
import { presetOfGag, SHOP_GAGS } from "../../../../src/shop/gags";
import { SHOP_EVENTS } from "../../../../src/talk/data";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const argv = process.argv.slice(2);
const flag = (name: string): string | null => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : null;
};
const out = flag("out");
if (!out) throw new Error("--out <folder outside the repo> is needed.");
const outDir = resolve(out);
if (!relative(root, outDir).startsWith("..")) throw new Error(`--out must be outside the repo (kit/addenda/015): ${outDir}`);
const git = (...a: string[]) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
const commit = git("rev-parse", "HEAD");
const changes = git("status", "--porcelain").split("\n").filter((l) => l.trim().length > 0);
if (changes.length > 0 && !argv.includes("--allow-changes")) {
  console.error(`The tree has ${changes.length} changed or untracked file(s); a proof is made from a clean commit. First: ${changes[0]}`);
  process.exit(2);
}
mkdirSync(outDir, { recursive: true });

const json = (file: string) => JSON.parse(readFileSync(join(root, file), "utf8"));
const lines = new Map<string, { text: string; speaker: string }>((json("script/lines.json") as { id: string; text: string; speaker: string }[]).map((l) => [l.id, l]));
const moments = new Map<string, { level: number; when: string; entries: { id: string; lands?: string }[] }>((json("script/moments.json").moments as { id: string; level: number; when: string; entries: { id: string; lands?: string }[] }[]).map((m) => [m.id, m]));
const hz = config.clock.tickHz;
const secs = (ticks: number) => +(ticks / hz).toFixed(2);

interface Said { id: string; moment: string; level: number | null; speaker: string; text: string; startTick: number; endTick: number }
type Night = ReturnType<typeof startNight>;
/** Steps the night one tick and writes down every line that is being said. */
const stepAndListen = (night: Night, said: Map<string, Said>) => {
  night.engine.step(1);
  for (const l of night.engine.world.talk.speaking) {
    const key = `${l.lineId}@${l.startTick}`;
    const before = said.get(key);
    if (before) {
      before.endTick = l.endTick;
      continue;
    }
    said.set(key, { id: l.lineId, moment: l.momentId as string, level: moments.get(l.momentId as string)?.level ?? null, speaker: l.speaker, text: lines.get(l.lineId)?.text ?? "", startTick: l.startTick, endTick: l.endTick });
  }
};
/** Sal's and Vince's own answers to the hairspray's fire: written as the closers of G4.m04 (the lead's ruling B394, point 2 (c)). */
const LATE_BY_THE_WRITING: readonly string[] = ["G4.m05", "G4.m06"];
const rows = SHOP_EVENTS.filter((row) => row.moment).map((row) => {
  const gag = SHOP_GAGS[row.event];
  const night = startNight({ preset: presetOfGag(row.event) });
  const said = new Map<string, Said>();
  for (let t = 0; t < gag.seconds * hz; t++) stepAndListen(night, said);
  const all = [...said.values()].sort((a, b) => a.startTick - b.startTick);
  const raisedAll = night.set.shop.dispatchedEvents();
  const own = raisedAll.find((e) => e.event === row.event) ?? null;
  const first = all.find((l) => l.moment === row.moment && (!own || l.endTick >= own.dispatchedTick)) ?? null;
  const raised = own ? own.dispatchedTick : null;
  const between = raised !== null && first ? all.filter((l) => l.moment !== row.moment && l.endTick > raised && l.startTick < first.startTick) : [];
  const lastEnd = between.length ? Math.max(...between.map((l) => l.endTick)) : null;
  // A man who has had enough: the event that raised it is the last one of the shop before it that has a moment and
  // is not itself a `temper.*`; its answer is every line of that moment said from then until this one's first line.
  const isTemper = row.event.startsWith("temper.");
  const raiser = isTemper && own ? [...raisedAll].reverse().find((e) => e.dispatchedTick <= own.dispatchedTick && e.moment && !e.event.startsWith("temper.")) ?? null : null;
  const raisersAnswer = raiser && first ? all.filter((l) => l.moment === raiser.moment && l.endTick >= raiser.dispatchedTick && l.startTick < first.startTick) : [];
  const raisersAnswerEnd = raisersAnswer.length ? Math.max(...raisersAnswer.map((l) => l.endTick)) : null;
  return {
    event: row.event,
    kind: row.event.split(".")[0],
    lateByTheWriting: LATE_BY_THE_WRITING.includes(row.moment as string),
    /** For a `temper.*` alone: the event that raised it, the lines of that event's answer, and the seconds from the end of the last of them to this one's first line. */
    raisedBy: raiser ? { event: raiser.event, moment: raiser.moment, tick: raiser.dispatchedTick, answer: raisersAnswer.map((l) => ({ id: l.id, startTick: l.startTick, endTick: l.endTick })) } : null,
    secondsFromTheEndOfThatAnswer: raisersAnswerEnd !== null && first ? secs(first.startTick - raisersAnswerEnd) : null,
    moment: row.moment as string,
    level: moments.get(row.moment as string)?.level ?? null,
    firstLineLands: moments.get(row.moment as string)?.entries[0]?.lands ?? null,
    preset: presetOfGag(row.event),
    raisedTick: raised,
    firstLine: first ? { id: first.id, speaker: first.speaker, startTick: first.startTick } : null,
    secondsToTheAnswer: raised !== null && first ? secs(first.startTick - raised) : null,
    /** The lines of other moments on the floor between the use and the answer, in order. */
    heldTheFloor: between.map((l) => ({ id: l.id, moment: l.moment, level: l.level, speaker: l.speaker, text: l.text, startTick: l.startTick, endTick: l.endTick, startedAfterTheUse: raised !== null && l.startTick >= raised })),
    /** From the end of the last such line to the answer's start. */
    secondsAfterTheFloorWasFree: lastEnd !== null && first ? secs(first.startTick - lastEnd) : null,
    raisedBefore: raised === null ? [] : raisedAll.filter((e) => e.dispatchedTick <= raised && e.event !== row.event).map((e) => ({ event: e.event, tick: e.dispatchedTick })),
  };
});

// `buy.short` where the player is short of the price and not out of money (the lead's ruling B394, point 2 (2a)).
// The night of the lighter's own preset (a lighter is bought, 10 dollars of the 200); then three boomboxes at 50,
// each pressed after the one before was served; then, when nothing has been said for three seconds, a fourth,
// with 40 dollars on the table: short of 50, and the ante (10) can still be paid.
const shortNotBroke = (() => {
  const night = startNight({ preset: presetOfGag("buy.lighter") });
  const said = new Map<string, Said>();
  let pending: string[] = [];
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const presses = pending;
      pending = [];
      return { ...stillInputs(tick, config), presses };
    },
  });
  const world = night.engine.world;
  const speakingNow = () => world.talk.speaking.length > 0;
  const run = (seconds: number, until: () => boolean = () => false) => {
    for (let t = 0; t < seconds * hz && !until(); t++) stepAndListen(night, said);
    return until();
  };
  const steps: { did: string; tick: number; bought: number; dollars: number }[] = [];
  const log = (did: string) => steps.push({ did, tick: world.tick, bought: world.shop.bought.length, dollars: world.shop.card.dollars });
  if (!run(60, () => world.shop.bought.length >= 1)) return { set: false as const, why: "the lighter was not served within 60 s", steps };
  log("the lighter is served");
  for (let n = 1; n <= 3; n++) {
    const have = world.shop.bought.length;
    pending = ["shop.buy:boombox"];
    if (!run(90, () => world.shop.bought.length > have)) return { set: false as const, why: `boombox ${n} was not served within 90 s`, steps };
    log(`boombox ${n} is served`);
  }
  // The floor is free: nothing said for three seconds.
  let quiet = 0;
  const free = run(400, () => {
    quiet = speakingNow() ? 0 : quiet + 1;
    return quiet >= 3 * hz;
  });
  log(free ? "nothing has been said for 3 s" : "the floor was not free for 3 s within 400 s");
  const dollarsAtThePress = world.shop.card.dollars;
  const before = night.set.shop.dispatchedEvents().length;
  pending = ["shop.buy:boombox"];
  run(40);
  log("40 s after the press");
  const all = [...said.values()].sort((a, b) => a.startTick - b.startTick);
  const raisedAll = night.set.shop.dispatchedEvents();
  const own = raisedAll.slice(before).find((e) => e.event === "buy.short") ?? null;
  const moment = SHOP_EVENTS.find((e) => e.event === "buy.short")?.moment ?? null;
  const first = own ? all.find((l) => l.moment === moment && l.startTick >= own.dispatchedTick) ?? null : null;
  const between = own && first ? all.filter((l) => l.moment !== moment && l.endTick > own.dispatchedTick && l.startTick < first.startTick) : [];
  const saidInTheNight = new Set(all.map((l) => l.moment));
  return {
    set: own !== null,
    why: own ? null : "the press raised no `buy.short`",
    preset: presetOfGag("buy.lighter"),
    priceOfTheThingPressed: 50,
    dollarsAtThePress,
    anteDollars: config.game.anteStacks * config.game.stackValue,
    floorFreeAtThePress: free,
    raisedTick: own ? own.dispatchedTick : null,
    moment,
    firstLine: first ? { id: first.id, speaker: first.speaker, startTick: first.startTick } : null,
    secondsToTheAnswer: own && first ? secs(first.startTick - own.dispatchedTick) : null,
    heldTheFloor: between.map((l) => ({ id: l.id, moment: l.moment, level: l.level, speaker: l.speaker, startTick: l.startTick, endTick: l.endTick })),
    /** B12.m01, the player cannot pay the ante: said in this night or not. */
    theKeysWereOffered: saidInTheNight.has("B12.m01"),
    steps,
  };
})();

const answered = rows.filter((r) => r.secondsToTheAnswer !== null);
const sorted = answered.map((r) => r.secondsToTheAnswer as number).sort((a, b) => a - b);
const numbersOf = (list: typeof rows) => {
  const s = list.filter((r) => r.secondsToTheAnswer !== null).map((r) => r.secondsToTheAnswer as number).sort((a, b) => a - b);
  return { events: list.length, answered: s.length, medianSeconds: s.length ? s[Math.floor(s.length / 2)] : null, longestSeconds: s.length ? s[s.length - 1] : null, within2s: s.filter((x) => x <= 2).length, within5s: s.filter((x) => x <= 5).length, over10s: s.filter((x) => x > 10).length };
};
const firstAnswers = rows.filter((r) => r.kind !== "temper");
const tempers = rows.filter((r) => r.kind === "temper");
const summary = {
  eventsWithAMoment: rows.length,
  answered: answered.length,
  medianSeconds: sorted.length ? sorted[Math.floor(sorted.length / 2)] : null,
  longestSeconds: sorted.length ? sorted[sorted.length - 1] : null,
  within2s: sorted.filter((s) => s <= 2).length,
  within5s: sorted.filter((s) => s <= 5).length,
  over10s: sorted.filter((s) => s > 10).length,
  answeredWithNothingElseOnTheFloor: answered.filter((r) => r.heldTheFloor.length === 0).length,
  longestWithNothingElseOnTheFloor: Math.max(0, ...answered.filter((r) => r.heldTheFloor.length === 0).map((r) => r.secondsToTheAnswer as number)),
};
/** The same numbers with the six `temper.*` apart, and by the kind of event. */
const apart = {
  firstAnswers: numbersOf(firstAnswers),
  tempers: numbersOf(tempers),
  byKind: Object.fromEntries(["buy", "use", "hands", "temper"].map((k) => [k, numbersOf(rows.filter((r) => r.kind === k))])),
  lateByTheWriting: rows.filter((r) => r.lateByTheWriting).map((r) => ({ event: r.event, moment: r.moment, secondsToTheAnswer: r.secondsToTheAnswer })),
};
const record = { what: "how late the answer to each event of the shop starts in its gag's night, and the lines that held the floor until then (no browser, nothing drawn)", tool: "pipeline/look/bench/shop_tools/late.ts", commit, changes: changes.length, ...(changes.length ? { changedFiles: changes } : {}), seed: config.seed, tickHz: hz, summary, apart, shortNotBroke };
writeFileSync(join(outDir, "late.json"), JSON.stringify({ ...record, rows }, null, 2) + "\n");

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const floor = (held: { speaker: string; id: string; moment: string; level: number | null; startTick: number; endTick: number; text?: string }[], from: number) =>
  cell(held.map((l) => `${l.speaker} ${l.id} (${l.moment}, level ${l.level}) ${secs(l.startTick - from)} to ${secs(l.endTick - from)}${l.text ? `: "${l.text}"` : ""}`).join("; ")) || "-";
const numbersLine = (name: string, n: ReturnType<typeof numbersOf>) => `- ${name}: ${n.answered} of ${n.events} answered; median ${n.medianSeconds} s, longest ${n.longestSeconds} s; ${n.within2s} within 2 s, ${n.within5s} within 5 s, ${n.over10s} over 10 s`;
const longestFirst = (list: typeof rows) => list.filter((r) => r.secondsToTheAnswer !== null).sort((a, b) => (b.secondsToTheAnswer as number) - (a.secondsToTheAnswer as number));
const md = [
  "# How late the answer to each event of the shop starts",
  "",
  `Commit ${commit}, ${changes.length} changed file(s) in the tree. Seed ${config.seed}. Made by \`${record.tool}\`.`,
  "",
  "Every number of seconds is measured from the tick the thing happened (what the player did: the tick the shop took the event up on), not from the tick the game said `thing_done` one tick later.",
  "",
  "All the events that have a moment, the six `temper.*` among them:",
  "",
  ...Object.entries(summary).map(([k, v]) => `- ${k}: ${v}`),
  "",
  "The same, with the `temper.*` apart, and by the kind of event:",
  "",
  numbersLine("first answers (buy, use, hands)", apart.firstAnswers),
  numbersLine("temper", apart.tempers),
  ...Object.entries(apart.byKind).map(([k, n]) => numbersLine(k, n)),
  "",
  "## The first answers",
  "",
  "Longest first. \"On the floor\": the lines of other moments said between the use and the answer (speaker, line, moment, its level, seconds after the use it started and ended). \"Late by the writing\": the moment's first line lands \"long pause\" and it is written as the closer of the exchange on the same use, so it waits for that exchange to end (the lead's ruling B394, point 2 (c)).",
  "",
  "| event | moment | level | first line lands | seconds to the answer | on the floor until then | seconds after the floor was free | note |",
  "|---|---|---|---|---|---|---|---|",
  ...longestFirst(firstAnswers).map((r) => `| ${r.event} | ${r.moment} | ${r.level} | ${r.firstLineLands ?? "-"} | ${r.secondsToTheAnswer} | ${floor(r.heldTheFloor, r.raisedTick as number)} | ${r.secondsAfterTheFloorWasFree ?? "-"} | ${r.lateByTheWriting ? "late by the writing" : ""} |`),
  "",
  "## `buy.short` where the player is short of the price and not out of money",
  "",
  ...(shortNotBroke.set && "dollarsAtThePress" in shortNotBroke
    ? [
        `The night of the preset \`${shortNotBroke.preset}\`: a lighter and three boomboxes are bought and served; ${shortNotBroke.floorFreeAtThePress ? "when nothing had been said for 3 s" : "the floor was NOT free for 3 s within 400 s, and then"} a fourth boombox (${shortNotBroke.priceOfTheThingPressed} dollars) is pressed with ${shortNotBroke.dollarsAtThePress} dollars on the table (the ante is ${shortNotBroke.anteDollars}).`,
        "",
        `- seconds to the answer: ${shortNotBroke.secondsToTheAnswer ?? "not answered within 40 s"}${shortNotBroke.firstLine ? ` (${shortNotBroke.firstLine.speaker} ${shortNotBroke.firstLine.id}, moment ${shortNotBroke.moment})` : ""}`,
        `- on the floor until then: ${floor(shortNotBroke.heldTheFloor, shortNotBroke.raisedTick as number)}`,
        `- B12.m01 (the player cannot pay the ante) said in this night: ${shortNotBroke.theKeysWereOffered ? "yes" : "no"}`,
        `- the steps: ${shortNotBroke.steps.map((x) => `${x.did} (tick ${x.tick}, ${x.bought} bought, ${x.dollars} dollars)`).join("; ")}`,
      ]
    : [`This state was not set: ${shortNotBroke.why}. The steps: ${shortNotBroke.steps.map((x) => `${x.did} (tick ${x.tick}, ${x.bought} bought, ${x.dollars} dollars)`).join("; ") || "none"}.`]),
  "",
  "## A man who has had enough (`temper.*`)",
  "",
  "Two numbers: from the event, and from the end of the answer to the event that raised it (the last event of the shop before it that has a moment). They go ahead, after that answer (the lead's ruling B394, point 2 (2b)).",
  "",
  "| event | moment | first line lands | seconds from the event | raised by | that answer's lines | seconds from the end of that answer | on the floor until then |",
  "|---|---|---|---|---|---|---|---|",
  ...longestFirst(tempers).map((r) => `| ${r.event} | ${r.moment} | ${r.firstLineLands ?? "-"} | ${r.secondsToTheAnswer} | ${r.raisedBy ? `${r.raisedBy.event} (${r.raisedBy.moment})` : "-"} | ${r.raisedBy && r.raisedBy.answer.length ? r.raisedBy.answer.map((l) => `${l.id} ${secs(l.startTick - (r.raisedTick as number))} to ${secs(l.endTick - (r.raisedTick as number))}`).join("; ") : "no line of it was said before this one"} | ${r.secondsFromTheEndOfThatAnswer ?? "-"} | ${floor(r.heldTheFloor, r.raisedTick as number)} |`),
  "",
];
writeFileSync(join(outDir, "late.md"), md.join("\n"));
// A record beside each file: the commit it was made from and how many files of the tree were changed (rule: none).
const made = new Date().toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " MT";
for (const file of ["late.json", "late.md"]) writeFileSync(join(outDir, `${file}.record.json`), JSON.stringify({ made, agent: process.env.VRPOKER_AGENT ?? null, commit, changes: changes.length, tool: record.tool, seed: config.seed, what: record.what, file }, null, 2) + "\n");
console.log(JSON.stringify({ summary, apart, shortNotBroke: { ...shortNotBroke, steps: undefined } }, null, 1));
