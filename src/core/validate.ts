// Startup validation of config/showcase.json (kit/05-ARCHITECTURE.md, The config).
// Pure: it reads only what it is given, so the same function runs in the browser at startup,
// in the build (tools/build.mjs, with everything read from disk) and in the tests.
import { clockRuleProblems } from "./tick";
import required from "./required-keys.json";

export interface LineRow {
  id: string;
  speaker: string;
  kind: string;
  lands?: string | null;
  gap_seconds?: number | null;
  sound_id?: string;
}

/** What validation is told about the files around the config. A fact that is not given is not checked. */
export interface ConfigFacts {
  /** Paths that exist, written as the config writes them: the approved pictures, the look file, the review set. */
  files?: readonly string[];
  /** File names inside music.sourceDir. */
  musicFiles?: readonly string[];
  lines?: readonly LineRow[];
  sounds?: readonly { id: string }[];
  reviewSet?: { pieces: readonly { key: string; ids: readonly string[] }[] };
  look?: unknown;
  /** parts/PARTS.json, made in Phase 2. A part that a hand holds names its grip. */
  parts?: { rows: readonly { id: string; unit?: string; state: string; grip?: string }[] };
  /** The grips that have been authored. */
  grips?: readonly string[];
}

/** The unit names of parts/PARTS.json that stand for the kit's "none": the row belongs to no unit (kit/03-METHOD.md, the parts table; src/core/CONTRACT.md, section F). */
export const NO_UNIT: readonly string[] = ["code", "sound"];

export class ConfigError extends Error {
  constructor(readonly problems: string[]) {
    super(`config/showcase.json failed its startup check (${problems.length}):\n- ${problems.join("\n- ")}`);
    this.name = "ConfigError";
  }
}

const requiredKeys: readonly string[] = required.keys;

type Dict = Record<string, unknown>;
const isDict = (v: unknown): v is Dict => v !== null && typeof v === "object" && !Array.isArray(v);
const get = (o: unknown, path: string): unknown => path.split(".").reduce<unknown>((v, k) => (isDict(v) ? v[k] : undefined), o);
const dict = (o: unknown, path: string): Dict => {
  const v = get(o, path);
  return isDict(v) ? v : {};
};
const list = (o: unknown, path: string): unknown[] => {
  const v = get(o, path);
  return Array.isArray(v) ? v : [];
};
const num = (o: unknown, path: string): number => {
  const v = get(o, path);
  return typeof v === "number" ? v : Number.NaN;
};

/** Every problem found, in plain words. An empty list means the config is good. */
export const validateConfig = (cfg: unknown, facts: ConfigFacts = {}): string[] => {
  const problems: string[] = [];
  const say = (text: string) => problems.push(text);
  if (!isDict(cfg)) return ["config: not an object"];

  // 1. Missing keys.
  for (const key of requiredKeys) if (get(cfg, key) === undefined) say(`config: missing key ${key}`);

  // The project's name is Brandon's name for it, on everything (HOUSE-RULES, Project names).
  const name = get(cfg, "name");
  if (name !== "VR Poker") say(`config: name must be "VR Poker", not ${JSON.stringify(name)}`);
  for (const [k, v] of Object.entries(dict(cfg, "export.files"))) if (typeof v !== "string" || !v.startsWith(`${String(name)} - `)) say(`config: export.files.${k} does not start with the project name`);
  if (num(cfg, "quality.aim") !== 9 || num(cfg, "quality.minimum") !== 7) say("config: quality.aim must be 9 and quality.minimum 7 (HOUSE-RULES 3)");

  // 2. References to things that do not exist.
  const keys = dict(cfg, "keys");
  const units = dict(cfg, "units");
  for (const [k, v] of Object.entries(keys)) for (const field of ["file", "shows"]) if (typeof get(v, field) !== "string" || !get(v, field)) say(`config: missing key keys.${k}.${field}`);
  for (const [unit, u] of Object.entries(units)) {
    if (typeof get(u, "what") !== "string") say(`config: missing key units.${unit}.what`);
    if (!Array.isArray(get(u, "keys"))) say(`config: missing key units.${unit}.keys`);
    if (typeof get(u, "lookSample") !== "boolean") say(`config: missing key units.${unit}.lookSample`);
  }
  if (Object.values(units).filter((u) => get(u, "lookSample") === true).length !== 1) say("config: exactly one unit must be the look sample (units.<unit>.lookSample)");
  for (const [unit, u] of Object.entries(units)) for (const k of list(u, "keys")) if (!(String(k) in keys)) say(`config: unit ${unit} names key ${String(k)}, which is not in keys`);
  const men = Object.keys(dict(cfg, "elevenlabs.voices"));
  const isMan = (v: unknown) => men.includes(String(v));
  for (const who of list(cfg, "game.order")) if (who !== "You" && !isMan(who)) say(`config: game.order names ${String(who)}, who has no voice in elevenlabs.voices`);
  if (!isMan(get(cfg, "game.dealer"))) say(`config: game.dealer ${String(get(cfg, "game.dealer"))} has no voice in elevenlabs.voices`);
  for (const path of ["game.men", "faces.shapes.extras", "faces.live.breathsPerMinute", "seat.heightsRelativeToVince"]) {
    for (const who of Object.keys(dict(cfg, path))) if (!isMan(who)) say(`config: ${path} names ${who}, who has no voice in elevenlabs.voices`);
    for (const who of men) if (get(cfg, path) !== undefined && !(who in dict(cfg, path))) say(`config: ${path} has nothing for ${who}`);
  }
  for (const [who, v] of Object.entries(dict(cfg, "elevenlabs.voices"))) if (typeof get(v, "id") !== "string" || !get(v, "id")) say(`config: elevenlabs.voices.${who} has no voice id`);
  const categories = list(cfg, "shop.categories");
  const seenItems = new Set<string>();
  for (const item of list(cfg, "shop.items")) {
    const id = String(get(item, "id"));
    if (seenItems.has(id)) say(`config: shop.items has ${id} twice`);
    seenItems.add(id);
    if (!categories.includes(get(item, "category"))) say(`config: shop item ${id} is in category ${String(get(item, "category"))}, which is not in shop.categories`);
    // 9. A thing with no price.
    const price = get(item, "price");
    if (typeof price !== "number" || !(price > 0)) say(`config: shop item ${id} has no price`);
  }
  const lightGroups = list(cfg, "look.lightGroups").map(String);
  if (facts.look !== undefined) for (const g of lightGroups) if (!(g in dict(facts.look, "lightGroups"))) say(`config: look.lightGroups names ${g}, which ${String(get(cfg, "look.file"))} does not have`);
  if (facts.sounds) {
    const ids = new Set(facts.sounds.map((s) => s.id));
    const priceSound = String(get(cfg, "elevenlabs.priceTest.sound"));
    if (!ids.has(priceSound)) say(`config: elevenlabs.priceTest.sound ${priceSound} is not a sound id in sound/sounds.json`);
  }
  const lineIds = facts.lines ? new Set(facts.lines.map((r) => r.id)) : null;
  if (facts.reviewSet) {
    const pieces = new Set(facts.reviewSet.pieces.map((p) => p.key));
    for (const p of list(cfg, "faces.earlyPieces")) if (!pieces.has(String(p))) say(`config: faces.earlyPieces names ${String(p)}, which is not a piece of ${String(get(cfg, "talk.reviewSet"))}`);
    if (lineIds) for (const piece of facts.reviewSet.pieces) for (const id of piece.ids) if (!lineIds.has(id)) say(`config: review piece ${piece.key} names line ${id}, which is not in script/lines.json`);
  }
  if (facts.lines) {
    for (const row of facts.lines) {
      if (!isMan(row.speaker)) say(`config: line ${row.id} is spoken by ${row.speaker}, who has no voice in elevenlabs.voices`);
      if (row.sound_id !== undefined && lineIds && !lineIds.has(row.sound_id)) say(`config: line ${row.id} names sound row ${row.sound_id}, which is not in script/lines.json`);
    }
    // 7. talk.gapSeconds against the script.
    const gaps = dict(cfg, "talk.gapSeconds");
    const told = new Set<string>();
    for (const row of facts.lines) {
      if (row.lands === undefined || row.lands === null) continue;
      if (!(row.lands in gaps)) {
        if (!told.has(row.lands)) say(`config: talk.gapSeconds has no entry for "${row.lands}", which script/lines.json uses (first on line ${row.id})`);
        told.add(row.lands);
        continue;
      }
      const want = gaps[row.lands] ?? null;
      const has = row.gap_seconds ?? null;
      if (want !== has && !told.has(row.lands)) {
        say(`config: talk.gapSeconds["${row.lands}"] is ${String(want)} but script/lines.json has ${String(has)} (first on line ${row.id})`);
        told.add(row.lands);
      }
    }
  }
  if (facts.parts) {
    for (const part of facts.parts.rows) {
      // The register's "code" and "sound" are the kit's "none (code)" and "none (sound)": rows that belong to no unit.
      if (part.unit === undefined || NO_UNIT.includes(part.unit)) continue;
      if (!(part.unit in units)) say(`config: part ${part.id} belongs to unit ${part.unit}, which is not in units`);
    }
    // 8. A core grip whose thing is built must have been authored.
    const core = list(cfg, "hands.coreGrips").map(String);
    const authored = new Set(facts.grips ?? []);
    for (const part of facts.parts.rows) {
      if (part.state !== "built" || part.grip === undefined) continue;
      if (core.includes(part.grip) && !authored.has(part.grip)) say(`config: grip "${part.grip}" is in hands.coreGrips and its thing (${part.id}) is built, but no grip has been authored for it`);
    }
  }
  for (const stop of list(cfg, "review.stops")) {
    const phase = get(stop, "phase");
    if (typeof phase !== "number" || phase < 0 || phase > 8) say(`config: review stop ${String(get(stop, "id"))} names phase ${String(phase)}`);
    if (!get(stop, "holds")) say(`config: review stop ${String(get(stop, "id"))} does not say what it holds`);
  }

  // 3. A missing approved picture, and the other files the config names.
  if (facts.files) {
    const have = new Set(facts.files);
    for (const [k, v] of Object.entries(keys)) {
      const file = String(get(v, "file"));
      if (!have.has(file)) say(`config: the approved picture ${k} is missing (${file})`);
    }
    for (const path of ["look.file", "talk.reviewSet"]) {
      const file = get(cfg, path);
      if (typeof file === "string" && !have.has(file)) say(`config: ${path} names ${file}, which does not exist`);
    }
  }
  if (facts.musicFiles) {
    const have = new Set(facts.musicFiles);
    for (const piece of [...list(cfg, "music.radio"), get(cfg, "music.tape")]) {
      const file = String(get(piece, "file"));
      if (!have.has(file)) say(`config: music file ${file} is not in ${String(get(cfg, "music.sourceDir"))}`);
    }
  }

  // 4. The clock rule (clock.note).
  if (isDict(get(cfg, "clock")) && get(cfg, "faces.stepHz") !== undefined) {
    problems.push(
      ...clockRuleProblems({
        tickHz: num(cfg, "clock.tickHz"),
        physicsSubsteps: num(cfg, "clock.physicsSubsteps"),
        puppetStepHz: num(cfg, "clock.puppetStepHz"),
        captureFps: num(cfg, "clock.captureFps"),
        maxCatchUpTicks: num(cfg, "clock.maxCatchUpTicks"),
        faceStepHz: num(cfg, "faces.stepHz"),
      }),
    );
  }
  // 5 and 6. Two numbers that are written twice and must agree.
  if (num(cfg, "formats.preview.fps") !== num(cfg, "clock.captureFps")) say(`config: formats.preview.fps ${num(cfg, "formats.preview.fps")} is not equal to clock.captureFps ${num(cfg, "clock.captureFps")}`);
  if (num(cfg, "budgets.site.largestFileMb") !== num(cfg, "repo.hostedFileMaxMb")) say(`config: budgets.site.largestFileMb ${num(cfg, "budgets.site.largestFileMb")} is not equal to repo.hostedFileMaxMb ${num(cfg, "repo.hostedFileMaxMb")}`);

  for (const tier of ["rough", "preview", "film"]) {
    const samples = num(cfg, `tiers.${tier}.samples`);
    if (!Number.isInteger(samples) || samples < 1) say(`config: tiers.${tier}.samples must be a whole number of 1 or more`);
  }
  return problems;
};

/** Fails loudly: throws one error that lists every problem. */
export const assertConfig = (cfg: unknown, facts: ConfigFacts = {}): void => {
  const problems = validateConfig(cfg, facts);
  if (problems.length) throw new ConfigError(problems);
};
