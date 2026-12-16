// Incremental reader for the men's register. A file or a possible route alone
// never changes a row. Run the named tests with Vitest's JSON reporter, and
// merge the whole-night logs with drawnnight.tool.ts on the same revision.
//   npx tsx src/scenes/men/partsrows.tool.ts --commit <full hash> --at <MT> \
//     --reports sal.json,words.json,actors.json [--write]
// For just one live move on its tested revision, omit the whole-night merge:
//   npx tsx src/scenes/men/partsrows.tool.ts --commit <full hash> --at <MT> \
//     --part sal.action.swap-cards --reports men.salswap.json,table.handsteps.json [--write]
// Or use --part sal.act.B5.01 --reports men.storyphysical.json,men.salslideback.json.
// Follow --write with node parts/make-parts.mjs, npm run parts:made and npm run parts.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
// @ts-expect-error The register's checks are JavaScript shared with the command-line gate.
import { checkPart, flagsIn, unreadFlagsIn } from "../../../tools/parts.mjs";
import { checkReading, MEN, readNightProof } from "./nightproof.tool";
import { liveSalProof, passedCases, responseProofs, salProofs, tiers, vinceVoices, voiceProof, type Evidence } from "./actionproof.tool";

type Read = (file: string) => Buffer;
type Flag = { id: string; file: string; line: number };
type Actor = { names: Set<string>; files: string[] };
interface Row {
  id: string; unit: string; group: string; what: string; state: string; files: string[]; standInHash: string;
  history: { state: string; at: string; by: string; commit?: string; note?: string }[];
}
function requireProof(ok: unknown, why: string): asserts ok {
  if (!ok) throw new Error("Register: " + why);
}
const read: Read = file => readFileSync(file);
const source = (text: string) => text.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, " ");

export function allFlags(dir = "src"): Flag[] {
  const flags: Flag[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) flags.push(...allFlags(file));
    else if (/\.(ts|tsx|js|mjs)$/.test(file) && !file.endsWith(".d.ts")) {
      const text = read(file).toString();
      requireProof(!unreadFlagsIn(text, file).length, "unreadable flag in " + file);
      flags.push(...flagsIn(text, file));
    }
  }
  return flags;
}

interface Model {
  nodes: { mesh?: number; skin?: number }[];
  meshes: { primitives: { attributes: Record<string, number> }[] }[];
  skins: { joints: number[] }[];
  accessors: { count: number }[];
  animations: { name: string; channels: { sampler: number; target: { node: number } }[]; samplers: { input: number; output: number }[] }[];
}
export function readBody(b: Buffer, file: string): Set<string> {
  requireProof(b.length > 28 && b.toString("ascii", 0, 4) === "glTF" && b.readUInt32LE(4) === 2 &&
    b.readUInt32LE(8) === b.length && b.toString("ascii", 16, 20) === "JSON", file + " is not a GLB");
  const end = 20 + b.readUInt32LE(12);
  requireProof(end + 8 < b.length && b.readUInt32LE(end + 4) === 0x004e4942 && end + 8 + b.readUInt32LE(end) === b.length,
    file + " missing geometry");
  const m: Model = JSON.parse(b.toString("utf8", 20, end));
  const joints = new Set<number>();
  for (const node of m.nodes) {
    if (node.skin === undefined) continue;
    const skin = m.skins?.[node.skin], mesh = node.mesh === undefined ? null : m.meshes?.[node.mesh];
    requireProof(skin?.joints?.length && skin.joints.every(j => !!m.nodes[j]) && mesh?.primitives?.length &&
      mesh.primitives.every(({ attributes: p }) => {
        const vertices = m.accessors[p.POSITION]?.count;
        return vertices > 0 && m.accessors[p.JOINTS_0]?.count === vertices && m.accessors[p.WEIGHTS_0]?.count === vertices;
      }), file + " missing bound skin");
    for (const j of skin.joints) joints.add(j);
  }
  requireProof(joints.size, file + " has no bound skin");
  const names = new Set<string>();
  for (const a of m.animations) {
    requireProof(a.name && !names.has(a.name) && a.channels?.length && a.channels.every(c => {
      const s = a.samplers[c.sampler];
      return joints.has(c.target.node) && s && m.accessors[s.input]?.count > 1 &&
        m.accessors[s.output]?.count === m.accessors[s.input].count;
    }), file + " duplicate or empty clip " + a.name);
    names.add(a.name);
  }
  requireProof(names.size, file + " no motion");
  return names;
}

export function loadActor(man: typeof MEN[number], from: Read = read): Actor {
  const unit = man.toLowerCase(), dir = "src/scenes/" + unit + "/";
  const index = dir + "index.ts", ship = dir + "built/shipped.ts";
  const shipped = source(from(ship).toString());
  const paths = tiers.map(tier => "public/assets/men/" + unit + "-body." + tier + ".glb");
  requireProof(/(?:BODY|BUILT)_FILES_ON_MAIN\s*=\s*true;/.test(shipped) && !/_ON_MAIN\s*=\s*false/.test(shipped) &&
    paths.every(p => shipped.includes('"' + p + '"')) && source(from(index).toString()).includes("drawer: built" + man + "()"),
    unit + " does not load the built drawer");
  const [names, film] = paths.map(f => readBody(from(f), f));
  requireProof(names.size === film.size && [...names].every(n => film.has(n)), unit + " differs between tiers");
  return { names, files: [...paths, index, ship, dir + "built/index.ts"] };
}

// Pin every production file used as evidence to its git blob. The reports,
// tests and this reader are allowed to be newer than the tested runtime.
export function atRevision(commit: string): Read {
  const list = execFileSync("git", ["ls-tree", "-r", "-z", commit, "--", "src", "public"], { encoding: "utf8", maxBuffer: 16 << 20 });
  const blobs = new Map<string, string>();
  for (const row of list.split("\0")) {
    const m = /^100\d+ blob ([0-9a-f]{40})\t(.+)$/.exec(row);
    if (m) blobs.set(m[2], m[1]);
  }
  const checked = new Set<string>();
  return file => {
    requireProof(blobs.has(file), "file not in tested revision: " + file);
    const b = read(file);
    if (!checked.has(file)) {
      const sha = createHash("sha1").update("blob " + b.length + "\0").update(b).digest("hex");
      requireProof(sha === blobs.get(file), "changed since the reading: " + file);
      checked.add(file);
    }
    return b;
  };
}

export function advance(text: string, evidence: ReadonlyMap<string, Evidence>, at: string, commit: string,
  actors: Record<string, Actor>, flags: Flag[], from: Read = read) {
  checkReading(commit, at);
  const seen = new Set<string>(), added: string[] = [], checked = new Set<string>();
  const lines = text.split("\n");
  for (const [i, line] of lines.entries()) {
    if (!line.startsWith('  {"id":')) continue;
    const comma = line.endsWith(",") ? "," : "";
    const raw = line.slice(2, line.length - comma.length);
    const row: Row = JSON.parse(raw);
    const e = evidence.get(row.id);
    if (!e) continue;
    requireProof(!seen.has(row.id), "duplicate " + row.id);
    seen.add(row.id);
    requireProof(e.part === row.id, "measurement for a different action: " + row.id);
    if (row.state === "built") continue;
    const actor = actors[row.unit];
    requireProof(actor && row.id.startsWith(row.unit + ".") && row.state === "stand-in" &&
      row.history.at(-1)?.state === row.state && JSON.stringify(row) === raw && e.note.startsWith("MEASURED ") && e.files.length,
      "unrecognized row or no measurement: " + row.id);
    const face = row.id.startsWith("vince.performance.") && vinceVoices.some(id => row.id === "vince.performance." + id);
    requireProof(row.group === (face ? "performance" : "action"), "wrong group: " + row.id);
    const count = /at least (\d+) performances/.exec(row.what);
    if (count) requireProof(new Set(e.clips).size >= Number(count[1]), row.id + " missing variants");
    for (const clip of e.clips) requireProof(clip.startsWith(row.unit + ".") && actor.names.has(clip), row.id + " missing " + clip);
    const additions = face ? tiers.map(t => "public/assets/men/vince-head." + t + ".glb") : actor.files;
    row.files = [...new Set([...row.files, ...additions, ...e.files])].sort();
    for (const f of row.files) if (!checked.has(f)) {
      requireProof(from(f).length, "empty file " + f);
      checked.add(f);
    }
    row.state = "built";
    row.history.push({ state: row.state, at, by: "lead, src/scenes/men/partsrows.tool.ts; files at the runtime revision and an exercised path", commit, note: e.note });
    const result = checkPart(row, flags);
    requireProof(result.pass, row.id + ": " + result.why.join(", "));
    lines[i] = "  " + JSON.stringify(row) + comma;
    added.push(row.id);
  }
  for (const id of evidence.keys()) requireProof(seen.has(id), "missing row: " + id);
  return { text: lines.join("\n"), added };
}

export function livePartArg(args: string[]): string | null {
  const flags = args.filter(arg => arg === "--part" || arg.startsWith("--part="));
  if (!flags.length) return null;
  requireProof(flags.length === 1 && flags[0] === "--part", "give --part <id> once");
  const part = args[args.indexOf("--part") + 1];
  requireProof(part === "sal.action.swap-cards" || part === "sal.act.B5.01", "missing or unsupported --part id");
  return part;
}

function main() {
  const arg = (name: string) => {
    const i = process.argv.indexOf("--" + name);
    return i < 0 ? "" : process.argv[i + 1] ?? "";
  };
  const at = arg("at"), commit = arg("commit"), register = "parts/PARTS.json";
  const part = livePartArg(process.argv.slice(2));
  checkReading(commit, at);
  const from = atRevision(commit);
  const reports = arg("reports").split(",").filter(Boolean).map(file => JSON.parse(read(file).toString()));
  const passed = passedCases(reports);
  let evidence: Map<string, Evidence>;
  if (part !== null) {
    evidence = new Map([[part, liveSalProof(part, passed)]]);
  } else {
    const nights = readNightProof(JSON.parse(read("src/scenes/men/drawnnight.rows.json").toString()), commit);
    evidence = new Map([...responseProofs(passed), ...salProofs(passed, nights)]);
    for (const id of vinceVoices) evidence.set("vince.performance." + id, voiceProof(id, passed, from));
  }
  const actors = Object.fromEntries(MEN.map(man => [man.toLowerCase(), loadActor(man, from)]));
  const result = advance(read(register).toString(), evidence, at, commit, actors, allFlags(), from);
  console.log(JSON.stringify({ checked: evidence.size, added: result.added.length, ids: result.added }));
  if (process.argv.includes("--write") && result.added.length) writeFileSync(register, result.text);
  else console.log("Nothing written.");
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
