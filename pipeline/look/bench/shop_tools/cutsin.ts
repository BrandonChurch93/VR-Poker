// A moment outside the shop whose first line lands "cuts in": how long after its event the line starts, and what
// becomes of what was being said (the lead's rulings B394, point 3, and B407, point 3).
//
// For each such moment of script/moments.json that no event of script/shop_events.json names, three nights of
// the talk's own bench (src/talk/bench.ts: the talk's engine, no browser, nothing drawn), each with the event
// set off four ticks into a line:
//   quiet     nothing is being said;
//   exchange  the first line of a level 2 exchange is being said (the player overfills a glass, C2.m02; for
//             C2.m02 itself, the lamp goes out, C8.m01);
//   story     an entry of a story is being said.
// A4.m02 (the others nudge Sal, who is busy talking) has no event of the game's: it is set off when the game
// wants Sal to move while he is saying a line of level 3 or 4. It has one night here, "sal talking": the first
// such line of Sal's in the night, and the game asking four ticks into it.
// Written for each: the tick of the event, the tick its first line started, the line that was being said, the
// lines said between the two, and whether what was left of the exchange or story was said afterwards.
//
//   npx tsx pipeline/look/bench/shop_tools/cutsin.ts --out /tmp/shop_passNN [--allow-changes]
//
// It writes cutsin.json and cutsin.md into --out (a folder outside the repo; kit/addenda/015), with the full
// commit and the count of changed files in the tree.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../../../../src/core/config";
import { createBench, type Bench } from "../../../../src/talk/bench";
import { LINE, MOMENT, SHOP_EVENTS } from "../../../../src/talk/data";
import type { Happening, Said } from "../../../../src/talk/facts";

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

const hz = config.clock.tickHz;
const secs = (ticks: number) => +(ticks / hz).toFixed(2);
const moments = JSON.parse(readFileSync(join(root, "script/moments.json"), "utf8")).moments as { id: string; level: number; when: string; entries: { id: string; lands?: string }[] }[];
const ofTheShop = new Set(SHOP_EVENTS.map((e) => e.moment).filter((m): m is string => !!m));
const outside = moments.filter((m) => m.entries[0]?.lands === "cuts in" && !ofTheShop.has(m.id));

const voices = (said: Said[]) => said.filter((s) => s.what === "line" || s.what === "sound" || s.what === "cue");
const tell = (b: Bench, kind: string, fields: Partial<Happening> = {}) => b.tell(kind as Happening["kind"], fields);
const oneTick = (b: Bench, n = 1) => b.run(n / hz);

/** How each is set off on the bench: what has to have happened before, and the event with its fields. */
interface Way { before?: (b: Bench) => void; event: string; fields?: Partial<Happening>; note?: string; salTalking?: boolean }
const WAYS: Record<string, Way> = {
  "A4.m02": { event: "talk.turn_waits", salTalking: true },
  "B5.m01": { event: "move", fields: { who: "You", move: "bet", overBet: true } as Partial<Happening> },
  "B9.m01": { event: "money.take.pot" },
  "B10.m01": { event: "move.out_of_turn" },
  "B12.m03": { event: "keys.won" },
  "B13.m01": { event: "player.shows", fields: { handKind: "nothing" } as Partial<Happening> },
  "C1.m03": { event: "drink.bottle" },
  "C2.m02": { event: "pour.overfill" },
  "C5.m02": { event: "glass.over", fields: { who: "Sal" } as Partial<Happening> },
  "C5.m04": { event: "glass.over", fields: { who: "Donnie" } as Partial<Happening> },
  "C6.m05": { event: "peanut.in_glass" },
  "C8.m01": { event: "lamp.out" },
  // Level 3: the lamp has to have been put out earlier tonight.
  "E5.m02": {
    before: (b) => {
      tell(b, "lamp.out");
      b.run(60);
      b.settle();
    },
    event: "lamp.reach",
    fields: { distance: 0 } as Partial<Happening>,
  },
};

type Scene = "quiet" | "exchange" | "story" | "sal talking";
interface Row {
  moment: string;
  level: number;
  event: string;
  scene: Scene;
  setOff: boolean;
  why?: string;
  eventTick?: number;
  beingSaid?: { id: string; moment: string; level: number; startTick: number; endTick: number } | null;
  firstLine?: { id: string; startTick: number } | null;
  secondsFromTheEvent?: number | null;
  secondsFromTheEndOfTheLineBeingSaid?: number | null;
  saidBetween?: { id: string; moment: string; level: number; startTick: number; endTick: number }[];
  /** What was left of the exchange or story that was being said: its lines said after the first line, and the engine's note. */
  restSaidAfterwards?: string[];
  stopped?: { id: string; atTick: number }[];
  notes?: string[];
}

const line = (s: Said) => ({ id: s.lineId as string, moment: s.moment, level: s.level, startTick: s.tick, endTick: s.endTick });

/** A night in the player's turn with nothing being said. */
const quietNight = (seed: number): Bench => {
  const b = createBench({ seed });
  b.dealHand(1);
  tell(b, "turn.start", { who: "You", toCall: 0 });
  b.run(30);
  b.settle();
  return b;
};

const measure = (m: (typeof moments)[number], scene: Scene): Row => {
  const way = WAYS[m.id];
  const base = { moment: m.id, level: m.level, event: way?.event ?? "-", scene };
  if (!way) return { ...base, setOff: false, why: "this tool has no way to set it off on the bench" };
  let b: Bench;
  let being: Said | null = null;
  if (way.salTalking && scene !== "sal talking") return { ...base, setOff: false, why: "it is set off only while Sal is saying a line of level 3 or 4: see its night \"sal talking\"" };
  if (scene === "sal talking") {
    b = createBench({ seed: 1 });
    const salsLine = () => b.said.find((s) => s.what === "line" && s.level >= 3 && s.endTick > b.tick() && LINE.get(s.lineId as string)?.speaker === "Sal");
    for (let hand = 1; hand <= 40 && !salsLine(); hand++) {
      b.dealHand(hand);
      tell(b, "turn.start", { who: "You", toCall: 0 });
      for (let i = 0; i < 40 && !salsLine(); i++) b.run(0.25);
      if (!salsLine()) b.endHand({ winners: ["Vince"] });
    }
    being = salsLine() ?? null;
    if (!being) return { ...base, setOff: false, why: "Sal said no line of level 3 or 4 in 40 hands of this night" };
    oneTick(b, 4);
  } else if (scene === "story") {
    b = createBench({ seed: 1 });
    way.before?.(b);
    const storyLine = () => b.said.find((s) => s.what === "line" && MOMENT.get(s.moment)?.teller);
    for (let hand = 1; hand <= 24 && !storyLine(); hand++) {
      b.dealHand(hand);
      tell(b, "turn.start", { who: "You", toCall: 0 });
      for (let i = 0; i < 20 && !storyLine(); i++) b.run(0.5);
      if (!storyLine()) b.endHand({ winners: ["Vince"] });
    }
    being = storyLine() ?? null;
    if (!being) return { ...base, setOff: false, why: "no story started in 24 hands of this night" };
    oneTick(b, 4);
  } else {
    b = quietNight(3);
    way.before?.(b);
    if (scene === "exchange") {
      const older = m.id === "C2.m02" ? { event: "lamp.out", first: "C8.01" } : { event: "pour.overfill", first: "C2.03" };
      tell(b, older.event);
      for (let i = 0; i < 40 * hz && !voices(b.said).some((s) => s.lineId === older.first); i++) oneTick(b);
      being = voices(b.said).find((s) => s.lineId === older.first) ?? null;
      if (!being) return { ...base, setOff: false, why: `${older.first} was not said` };
      oneTick(b, 4);
    }
  }
  const from = b.said.length;
  const eventTick = b.tick();
  if (way.salTalking) b.talk.mayMove("Sal", true);
  else tell(b, way.event, way.fields ?? {});
  b.run(180);
  b.settle();
  const after = voices(b.said).filter((s) => s.tick >= eventTick || (being !== null && s === being));
  const first = voices(b.said.slice(from)).find((s) => s.moment === m.id && s.setOffTick === eventTick) ?? voices(b.said).find((s) => s.moment === m.id && s.tick >= eventTick) ?? null;
  const notes = b.talk.takeNotes().filter((n) => n.moment === m.id || (being !== null && n.moment === being.moment)).map((n) => `${n.moment}: ${n.note}`);
  const stopped = b.said.filter((s) => s.what === "stop" && s.tick >= eventTick).map((s) => ({ id: s.lineId as string, atTick: s.tick }));
  if (!first) return { ...base, setOff: false, why: "its line was not said", eventTick, beingSaid: being ? line(being) : null, notes, stopped };
  return {
    ...base,
    setOff: true,
    eventTick,
    beingSaid: being ? line(being) : null,
    firstLine: { id: first.lineId as string, startTick: first.tick },
    secondsFromTheEvent: secs(first.tick - eventTick),
    secondsFromTheEndOfTheLineBeingSaid: being ? secs(first.tick - being.endTick) : null,
    saidBetween: after.filter((s) => s !== being && s.moment !== m.id && s.tick >= eventTick && s.tick < first.tick).map(line),
    restSaidAfterwards: being ? voices(b.said).filter((s) => s.moment === (being as Said).moment && s.tick > first.tick).map((s) => s.lineId as string) : [],
    stopped,
    notes,
  };
};

const rows: Row[] = [];
for (const m of outside) for (const scene of (WAYS[m.id]?.salTalking ? ["sal talking"] : ["quiet", "exchange", "story"]) as Scene[]) rows.push(measure(m, scene));

const what = "how long after its event the first line of each moment outside the shop that lands \"cuts in\" starts, and what becomes of the exchange or story that was being said (the talk's bench; no browser, nothing drawn)";
const tool = "pipeline/look/bench/shop_tools/cutsin.ts";
writeFileSync(join(outDir, "cutsin.json"), JSON.stringify({ what, tool, commit, changes: changes.length, seed: config.seed, tickHz: hz, moments: outside.map((m) => m.id), rows }, null, 2) + "\n");

const cell = (s: string) => s.replace(/\|/g, "\\|").replace(/\n/g, " ");
const became = (r: Row): string => {
  if (!r.setOff) return `not measured: ${r.why}`;
  if (!r.beingSaid) return "-";
  const stoppedIt = (r.stopped ?? []).some((s) => s.id === r.beingSaid?.id);
  const rest = r.restSaidAfterwards ?? [];
  const head = stoppedIt ? "the line was stopped" : "the line was said whole";
  return `${head}; ${rest.length ? `said afterwards: ${rest.join(", ")}` : "nothing more of it was said"}`;
};
const md = [
  "# A first line that lands \"cuts in\", outside the shop: from the event to the line",
  "",
  `Commit ${commit}, ${changes.length} changed file(s) in the tree. Seed ${config.seed}; ${hz} ticks a second; silent line lengths. Made by \`${tool}\`.`,
  "",
  `${outside.length} moments of script/moments.json have a first entry that lands "cuts in" and are named by no event of the shop: ${outside.map((m) => `${m.id} (level ${m.level})`).join(", ")}.`,
  "",
  "The event is set off four ticks into the line named. \"quiet\": nothing is being said. \"exchange\": the first line of a level 2 exchange. \"story\": an entry of a story. \"sal talking\": a line of level 3 or 4 of Sal's own, and the game wanting him to move.",
  "",
  "| moment | level | event | night | line being said | seconds from the event to its first line | seconds from the end of the line being said | said between | what became of what was being said |",
  "|---|---|---|---|---|---|---|---|---|",
  ...rows.map((r) => {
    const being = r.beingSaid ? `${r.beingSaid.id} (${r.beingSaid.moment}, level ${r.beingSaid.level}), ticks ${r.beingSaid.startTick} to ${r.beingSaid.endTick}` : "none";
    const between = (r.saidBetween ?? []).map((l) => `${l.id} (${l.moment}, level ${l.level})`).join("; ") || "nothing";
    return `| ${r.moment} | ${r.level} | ${r.event} | ${r.scene} | ${r.setOff || r.beingSaid ? being : "-"} | ${r.setOff ? `${r.secondsFromTheEvent} (${r.firstLine?.id})` : "-"} | ${r.setOff && r.secondsFromTheEndOfTheLineBeingSaid !== null ? r.secondsFromTheEndOfTheLineBeingSaid : "-"} | ${r.setOff ? cell(between) : "-"} | ${cell(became(r))} |`;
  }),
  "",
  "The engine's notes on these nights:",
  "",
  ...rows.filter((r) => (r.notes ?? []).length).map((r) => `- ${r.moment}, ${r.scene}: ${cell((r.notes ?? []).join(" / "))}`),
  "",
];
writeFileSync(join(outDir, "cutsin.md"), md.join("\n"));
const made = new Date().toLocaleString("en-US", { timeZone: "America/Denver", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " MT";
for (const file of ["cutsin.json", "cutsin.md"]) writeFileSync(join(outDir, `${file}.record.json`), JSON.stringify({ made, agent: process.env.VRPOKER_AGENT ?? null, commit, changes: changes.length, tool, seed: config.seed, what, file }, null, 2) + "\n");
console.log(md.slice(8).join("\n"));
