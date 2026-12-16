// THE MEN'S ROWS OF parts/PARTS.json BROUGHT TRUE (the lead's B8028 rule i and B8030, Dec 15, 2026), as one change.
//   npx tsx src/scenes/men/partsrows.tool.ts --at "Dec 15, 2026, 2:40 AM MT" --commit <hash> [--write]
// Without --write it prints what it would write and changes nothing. Run from the repo root.
//
// Which rows: the model and action rows of the units sal, vince and donnie. The face-and-mouth rows (group
// performance) are the third reader's, the lights and the shared materials are the world's: none is touched.
//
// The rule, the one the third reader's re-cut stands on (the lead's B8034): a row is written built only with both
// proofs: (a) the files are real: every file named is on the disk and, for an action, the body's file of both tiers
// holds its performances `<id>.<n>`, at least as many as the row's own words ask for ("at least N performances");
// (b) the game reaches them: the scene's own played.ts starts them from an action of the puppet's table or from a
// line's act (READ in code), with the ticks each was drawn on in whole nights where it was (MEASURED,
// src/scenes/men/drawnnight.rows.json). A row with performances in the file that fails (a) by its count or (b)
// stays a stand-in, with its files named and one entry saying which and what it would take. A row with nothing
// in the file is not touched. A row's flag: a built row must have no standIn call with its id left under src/, a
// row that stays a stand-in keeps its call if it had one; the tool fails where the code says otherwise.
// standInHash is never touched. Every other line of the register is written back byte for byte; the two numbers
// of counts.byState are then made again by `node parts/make-parts.mjs`.
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ACTIONS } from "../sal/puppet/actions";
import * as salPlayed from "../sal/built/played";
import * as vincePlayed from "../vince/built/played";
import * as donniePlayed from "../donnie/built/played";

interface Row {
  id: string;
  unit: string;
  group: string;
  what: string;
  from: string;
  state: string;
  files: string[];
  standInHash: string;
  history: { state: string; at: string; by: string; commit?: string; note?: string }[];
}
interface Played {
  PART_OF: Readonly<Record<string, string>>;
  ACT_OF_LINE: Readonly<Record<string, string>>;
  playedFor(action: string, variant: number, names: ReadonlySet<string>): { kind: string; name: string | null };
}
const UNITS: Record<string, { man: "Sal" | "Vince" | "Donnie"; played: Played; own: string | null }> = {
  sal: { man: "Sal", played: salPlayed, own: "cigar" },
  vince: { man: "Vince", played: vincePlayed, own: "toothpick" },
  donnie: { man: "Donnie", played: donniePlayed, own: null },
};
const TIERS = ["film", "rough"] as const;
const BY = "men_builder on the lead's rulings B8028 (rule i) and B8030, by src/scenes/men/partsrows.tool.ts: proof (a) from the files on the disk, proof (b) from each scene's built/played.ts and src/scenes/men/drawnnight.rows.json";

const arg = (name: string): string | undefined => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? undefined : process.argv[i + 1];
};
const at = arg("at") ?? "";
const commit = arg("commit") ?? "";
if (!/^[A-Z][a-z]{2} \d{1,2}, \d{4}, \d{1,2}:\d{2} [AP]M MT$/.test(at)) throw new Error('give the time read from the clock, as: --at "Dec 15, 2026, 2:40 AM MT"');
if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error("give the commit the proofs were read on, whole: --commit <40 hex>");

/** The JSON of a .glb. */
const glb = (file: string): { nodes: { name?: string; mesh?: number }[]; meshes: { primitives: { targets?: unknown[] }[] }[]; skins?: { joints: number[] }[]; animations?: { name: string }[] } => {
  const bytes = readFileSync(file);
  return JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString("utf8"));
};
const meshNames = (file: string): string[] => glb(file).nodes.filter((n) => n.mesh !== undefined).map((n) => n.name ?? "");

/** Every standIn("id") or .standIn("id", ...) call under src/, comments blanked, as tools/parts.mjs reads them. */
const flagged = new Set<string>();
const walk = (dir: string): void => {
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(ts|tsx|js|mjs)$/.test(name) && !/\.d\.ts$/.test(name)) {
      const text = readFileSync(p, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
        .replace(/(^|[^:"'`\\])\/\/[^\n]*/gm, (c, lead: string) => lead + " ".repeat(c.length - lead.length));
      for (const m of text.matchAll(/(?<![A-Za-z0-9_$])standIn\(\s*(["'`])([^"'`]+)\1/g)) flagged.add(m[2]);
    }
  }
};
walk("src");

const measured = JSON.parse(readFileSync("src/scenes/men/drawnnight.rows.json", "utf8")) as {
  nights: { preset: string; seed: number; ticks: number }[];
  drawn: Record<string, Record<string, number[]>>;
};
const nightsWord = `${measured.nights.length} whole nights (${measured.nights.map((n) => `${n.preset} seed ${n.seed}, ${n.ticks} ticks`).join("; ")})`;

type Answer = { state: "built" | "stand-in"; kind: string; files: string[]; note: string };
const answers = new Map<string, Answer>();
/** Rows a test of record holds as they are: tests/scene.men.heads.test.ts, "the parts list keeps the two heads' rows at stand-in". */
const HELD_BY_A_TEST: ReadonlySet<string> = new Set(["vince.head", "donnie.head"]);
/** The three head rows are the head builder's by the lead's word (B8028 rule i, B8030; his mail of 2:44 AM MT, Dec 15, 2026). */
const THE_HEAD_BUILDERS: ReadonlySet<string> = new Set(["sal.head", "vince.head", "donnie.head"]);
const untouched: { id: string; why: string }[] = [];

const registerText = readFileSync("parts/PARTS.json", "utf8");
const lines = registerText.split("\n");
const rows: Row[] = lines.filter((l) => l.startsWith('  {"id":')).map((l) => JSON.parse(l.endsWith(",") ? l.slice(2, -1) : l.slice(2)) as Row);

for (const [unit, { man, played, own }] of Object.entries(UNITS)) {
  const body = TIERS.map((t) => `public/assets/men/${unit}-body.${t}.glb`);
  const head = TIERS.map((t) => `public/assets/men/${unit}-head.${t}.glb`);
  const built = `src/scenes/${unit}/built`;
  const bodies = body.map(glb);
  const heads = head.map(glb);
  const names = new Set((bodies[0].animations ?? []).map((a) => a.name));
  const roughNames = new Set((bodies[1].animations ?? []).map((a) => a.name));
  if (names.size !== roughNames.size || [...names].some((n) => !roughNames.has(n))) throw new Error(`${unit}: the film and the rough body do not hold the same performances`);
  const shipped = readFileSync(`${built}/shipped.ts`, "utf8");
  // The switch of each scene's shipped.ts: no `..._ON_MAIN = false` in it, and the scene's index gives the system the built drawer.
  const loads = /_ON_MAIN = true;/.test(shipped) && !/_ON_MAIN = false;/.test(shipped) && readFileSync(`src/scenes/${unit}/index.ts`, "utf8").includes(`drawer: built${man}()`);
  if (!loads) throw new Error(`${unit}: the scene does not load the built man`);
  const loaded = `the game loads them: src/scenes/${unit}/index.ts gives the man's system the drawer built${man}() of ${built}/index.ts`;

  // What the game can start: every variant of every action of the puppet's table that played.ts names a part for, and each line's act.
  const reached = new Set<string>();
  const startedBy = new Map<string, string[]>();
  for (const action of Object.keys(played.PART_OF)) {
    const def = (ACTIONS as Record<string, { variants: number; byArgs?: number }>)[action];
    if (!def) continue;
    for (let v = 0; v < (def.byArgs ?? def.variants); v++) {
      const name = played.playedFor(action, v, names).name;
      if (name === null || !names.has(name)) continue;
      reached.add(name);
      const by = startedBy.get(name) ?? [];
      if (!by.includes(action)) by.push(action);
      startedBy.set(name, by);
    }
  }
  for (const [line, action] of Object.entries(played.ACT_OF_LINE)) {
    const name = `${unit}.act.${line}.1`;
    if (!names.has(name)) continue;
    reached.add(name);
    startedBy.set(name, [`${action}, begun with the line ${line} (actFor)`]);
  }
  const ticksOf = (name: string): number[] => measured.drawn[man]?.[name] ?? measured.nights.map(() => 0);
  for (const name of Object.keys(measured.drawn[man] ?? {})) if (names.has(name) && ticksOf(name).some((t) => t > 0)) reached.add(name);

  for (const row of rows.filter((r) => r.unit === unit)) {
    if (row.group === "performance") continue;
    if (row.group !== "model" && row.group !== "action") {
      untouched.push({ id: row.id, why: `group ${row.group}: the world's (src/world), not the men's builder's` });
      continue;
    }
    if (THE_HEAD_BUILDERS.has(row.id) && !HELD_BY_A_TEST.has(row.id)) {
      untouched.push({ id: row.id, why: "the head builder's row (the lead gave him the three head rows): not the men's builder's to write" });
      continue;
    }
    if (HELD_BY_A_TEST.has(row.id)) {
      untouched.push({ id: row.id, why: "the head builder's row; the real head is what the game loads and no call flags it, but tests/scene.men.heads.test.ts (a test of record, B480 (5), not the men's builder's file) holds this row at stand-in with no file until the joiner's check has passed: the joiner's to move, with that test" });
      continue;
    }
    if (row.state !== "stand-in" || row.files.length) throw new Error(`${row.id} is not an untouched stand-in: this tool writes a row once`);
    const part = row.id.slice(unit.length + 1);
    let a: Answer | null = null;
    if (row.group === "model") {
      const skins = bodies.map((b) => b.skins?.[0]?.joints.length ?? 0);
      const targets = heads.map((h) => Math.max(0, ...h.meshes.map((m) => m.primitives[0]?.targets?.length ?? 0)));
      if (part === "body") a = { state: "built", kind: "built", files: [...body, `${built}/index.ts`, `${built}/load.ts`, `${built}/man.ts`], note: `Built by two proofs. (a) The files are real: ${body.join(" and ")} hold his body as skinned meshes (film: ${meshNames(body[0]).length} mesh nodes, rough: ${meshNames(body[1]).length}). (b) ${loaded}; the stand-in puppet is drawn only where a file is missing or does not join. READ in code and from the files.` };
      else if (part === "skeleton") a = { state: "built", kind: "built", files: [...body, `${built}/man.ts`], note: `Built by two proofs. (a) The files are real: the body's files hold one skin of ${skins[0]} joints (film) and ${skins[1]} (rough) and ${names.size} performances that move it. (b) ${loaded}, and ${built}/man.ts poses the joints from the performances on every drawn step. READ in code and from the files.` };
      else if (part === "clothes") a = { state: "built", kind: "built", files: [...body, `${built}/wear.ts`], note: `Built by two proofs. (a) The files are real: the body's film file holds his clothes as their own meshes (${meshNames(body[0]).filter((n) => !/standin_head|_body$|_skin$/.test(n)).join(", ")}); the rough file holds ${meshNames(body[1]).filter((n) => !/standin_head/.test(n)).join(", ")}, the clothes painted on. (b) ${loaded}, and ${built}/wear.ts changes their materials for the world's by name. READ in code and from the files.` };
      else if (part === "head") a = { state: "built", kind: "built", files: [...head, "src/faces/head.ts", `${built}/man.ts`], note: `Built by two proofs. (a) The files are real: ${head.join(" and ")}, the head builder's files (mesh nodes ${meshNames(head[0]).join(", ")}). (b) ${loaded}, which asks for the head's file with the body's and hangs it on the body's head mount in place of the body file's plain head (the lead's B480; tests/scene.men.heads.test.ts). The files are the head's builder's; the row is named here because its flag call stood in the men's folder (B8030). READ in code and from the files.` };
      else if (part === "face-shapes") a = { state: "built", kind: "built", files: [...head, "src/faces/face.ts", "src/faces/head.ts"], note: `Built by two proofs. (a) The files are real: the head's mesh holds ${targets[0]} shapes (film) and ${targets[1]} (rough). (b) ${loaded}; src/faces/head.ts drives the shapes from the face's rows on every frame. The files are the head's builder's and the faces' owner's; the row is named here because its flag call stood in the men's folder (B8030). READ in code and from the files.` };
      else if (part === "live-face-layer") a = { state: "built", kind: "built", files: ["src/faces/body.ts", "src/faces/face.ts", "src/faces/head.ts", "src/faces/live.ts", `${built}/man.ts`], note: `Built by two proofs. (a) The files are real: src/faces/live.ts (blinks, eye darts, where he looks, listening, breathing, his tell and his temper: kit/14-FACES.md, section 6) and src/faces/face.ts, which gives the face of a tick. (b) The built man lays it on each drawn frame: ${built}/man.ts calls faceAt and lays it with applyFace (the shapes and the eyes, src/faces/head.ts) and applyBody (neck and head, src/faces/body.ts). The code is the faces' owner's; no call flagged this row. READ in code, not judged by eye here.` };
      else if (own !== null && part === own) {
        const has = heads.map((h, i) => meshNames(head[i]).some((n) => n === own || n.startsWith(`${own}_`)));
        if (has.every(Boolean)) a = { state: "built", kind: "built", files: [...head, "src/faces/head.ts"], note: `Built by two proofs. (a) The files are real: the head's file of both tiers holds the mesh ${own}. (b) ${loaded}; the ${own} comes with his head (src/faces/names.ts, OWN_THING). The files are the head's builder's; the row is named here because the men's builder was given it (B8030). READ in code and from the files.` };
      }
      if (!a) {
        untouched.push({ id: row.id, why: "a model row this tool has no reading for" });
        continue;
      }
    } else {
      let count = 0;
      while (names.has(`${row.id}.${count + 1}`)) count += 1;
      if (count === 0) {
        untouched.push({ id: row.id, why: "the body's file holds no performance of it, and no code starts one" });
        continue;
      }
      const asked = Number(/at least (\d+) performances/.exec(row.what)?.[1] ?? 1);
      const all = Array.from({ length: count }, (_, i) => `${row.id}.${i + 1}`);
      const got = all.filter((n) => reached.has(n));
      const files = [...body, `${built}/played.ts`, `${built}/seconds.json`];
      const fileWord = `the body's file of both tiers holds ${count} performance${count === 1 ? "" : "s"} of it (${all.map((n) => n.slice(row.id.length + 1)).join(", ")}); its row asks for ${asked === 1 ? "one" : `at least ${asked}`}`;
      const drawnWord = (list: string[]): string => {
        const seen = list.filter((n) => ticksOf(n).some((t) => t > 0));
        return seen.length ? `MEASURED in ${nightsWord}, the ticks each was drawn on: ${seen.map((n) => `${n.slice(row.id.length + 1)}: ${ticksOf(n).join(", ")}`).join("; ")}` : `drawn on no tick of ${nightsWord}: READ in code, not seen in a night`;
      };
      const starts = [...new Set(got.flatMap((n) => startedBy.get(n) ?? []))];
      const startWord = starts.length ? `${built}/played.ts starts ${got.length === count ? "them" : `${got.length} of them (${got.map((n) => n.slice(row.id.length + 1)).join(", ")})`} for the puppet's ${starts.map((s) => `"${s}"`).join(", ")}` : "no action of the puppet's table and no line's act starts one of them";
      if (count < asked) a = { state: "stand-in", kind: "made short", files, note: `Made short; stays a stand-in. (a) ${fileWord}: ${asked - count} short. (b) ${startWord}; ${drawnWord(all)}. What it would take: ${asked - count} more performance${asked - count === 1 ? "" : "s"} of it in the body's file (pipeline/blender/${unit}), each in his own character, and the files made again.` };
      else if (got.length >= asked) a = { state: "built", kind: "built", files, note: `Built by two proofs. (a) The files are real: ${fileWord}. (b) The game reaches ${got.length === count ? "each" : `${got.length} of them`}: ${startWord}; ${drawnWord(all)}.` };
      else if (got.length === 0) a = { state: "stand-in", kind: "made, not played", files, note: `Made, not played; stays a stand-in. (a) The files are real: ${fileWord}. (b) The game does not reach it: ${startWord}; ${drawnWord(all)}. What it would take: a start for it in the puppet's table and in ${built}/played.ts, or a ruling that the part is done another way (a look is the live layer's, kit/14-FACES.md section 3).` };
      else a = { state: "stand-in", kind: "made, part played", files, note: `Made, ${got.length} of ${asked} played; stays a stand-in. (a) The files are real: ${fileWord}. (b) ${startWord}: the puppet has fewer variants of the action than the row asks performances; ${drawnWord(all)}. What it would take: the puppet's action given ${asked} variants, or a rule in ${built}/played.ts that picks among the file's ${count}.` };
    }
    for (const f of a.files) if (!existsSync(f)) throw new Error(`${row.id}: ${f} is not on the disk`);
    if (a.state === "built" && flagged.has(row.id)) throw new Error(`${row.id}: built by the proofs, and a standIn call with its id is left under src/`);
    answers.set(row.id, a);
  }
}

const count: Record<string, Record<string, number>> = {};
let written = 0;
for (const [i, line] of lines.entries()) {
  if (!line.startsWith('  {"id":')) continue;
  const comma = line.endsWith(",") ? "," : "";
  const text = line.slice(2, line.length - comma.length);
  const row = JSON.parse(text) as Row;
  const a = answers.get(row.id);
  if (!a) continue;
  if (JSON.stringify(row) !== text) throw new Error(`row ${row.id} is not in the register's own form`);
  row.state = a.state;
  row.files = [...a.files].sort();
  row.history.push({ state: a.state, at, by: BY, commit, note: a.note });
  lines[i] = `  ${JSON.stringify(row)}${comma}`;
  written += 1;
  ((count[row.unit] ??= {})[a.kind] ??= 0), (count[row.unit][a.kind] += 1);
  console.log([row.id, a.kind, flagged.has(row.id) ? "flag left" : "no flag"].join("\t"));
}
for (const u of untouched) console.log([u.id, "NOT TOUCHED", u.why].join("\t"));
console.log(JSON.stringify({ written, count, untouched: untouched.length }));
if (process.argv.includes("--write")) writeFileSync("parts/PARTS.json", lines.join("\n"));
else console.log("nothing written: give --write");
