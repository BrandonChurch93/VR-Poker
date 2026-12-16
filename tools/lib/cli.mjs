// Shared by the helper commands added in Phase 2 (hostcheck, crops, compare, seq, keep, measure, pack,
// parts, clip, mix): the command line, the exit codes, safe reading of an approved picture, what ffprobe
// says about a file, and the record every output carries (kit/05-ARCHITECTURE.md, The helper commands).
// Exit codes of every command here: 0 done or pass; 2 wrong usage, with a usage line; 1 any failure or a
// failed check, with a plain reason.
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync, statfsSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { dirname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import os from "node:os";
import { root, config, mountainTime, commit, dirty, machine, agentName, at } from "./paths.mjs";
import { readPlan } from "../sheet.mjs";

export class UsageError extends Error {}

// The largest picture a reviewer sees unscaled, on its longest edge. MEASURED in Phase 0 and written under
// "Workspace record" in kit/PROGRESS.md; the config holds no key for it, so it lives here once.
export const REVIEWER_EDGE = 1568;

/** Reads a command line: valued options take the next word (or --name=value), switches take none. */
export const parse = (argv, { valued = [], switches = [] } = {}) => {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      o._.push(...argv.slice(i + 1));
      break;
    }
    if (!a.startsWith("--")) {
      o._.push(a);
      continue;
    }
    const eq = a.indexOf("=");
    const name = a.slice(2, eq < 0 ? undefined : eq);
    if (name === "help") o.help = true;
    else if (switches.includes(name) && eq < 0) o[name] = true;
    else if (valued.includes(name)) {
      let value = eq >= 0 ? a.slice(eq + 1) : argv[++i];
      if (value === undefined || (eq < 0 && value.startsWith("--"))) throw new UsageError(`--${name} needs a value.`);
      o[name] = value;
    } else throw new UsageError(`Unknown option ${a}.`);
  }
  return o;
};

export const whole = (text, name, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  if (!/^\d+$/.test(String(text)) || Number(text) < min || Number(text) > max) throw new UsageError(`--${name} is a whole number from ${min}${max === Number.MAX_SAFE_INTEGER ? "" : ` to ${max}`}, not ${text}.`);
  return Number(text);
};

export const sha256 = (data) => createHash("sha256").update(data).digest("hex");
export const sha256Of = (file) => sha256(readFileSync(file));
export const shown = (p) => {
  const rel = relative(root, p);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? rel : p;
};
export const oneLine = (e) => String(e?.message ?? e).split("\n")[0].trim() || "unknown failure";
export const safeName = (text) => String(text).replace(/[^a-zA-Z0-9._-]+/g, "_").replace(/^_+|_+$/g, "") || "x";

/** True when this file is the one node was started with. */
export const isMain = (metaUrl) => {
  try {
    return !!process.argv[1] && metaUrl === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return false;
  }
};

/** Runs a command's body and turns what it returns or throws into the exit code. */
export const main = async (metaUrl, name, usage, run) => {
  if (!isMain(metaUrl)) return;
  let code = 0;
  try {
    const argv = process.argv.slice(2);
    if (argv.includes("--help")) console.log(usage);
    else code = (await run(argv)) ?? 0;
  } catch (e) {
    if (e instanceof UsageError) {
      console.error(e.message);
      console.error(usage);
      code = 2;
    } else {
      console.error(`${name} failed: ${oneLine(e)}`);
      code = 1;
    }
  }
  process.exit(code);
};

/**
 * An input file, read safely. A file inside references/approved/ is copied once, read-only, to
 * out/work/copies/ under the same name, and the copy's path is returned; the original is never handed on.
 */
export const safeInput = (file, { cwd = process.cwd() } = {}) => {
  const first = readPlan(file, { cwd });
  if (!existsSync(first.path)) throw new Error(`Input not found: ${file}`);
  if (!statSync(first.path).isFile()) throw new Error(`Input is not a file: ${file}`);
  const real = readPlan(realpathSync(first.path), { cwd });
  const plan = first.approved ? first : real.approved ? { ...real, path: first.path } : first;
  if (plan.approved) {
    mkdirSync(dirname(plan.readFrom), { recursive: true });
    const part = `${plan.readFrom}.${process.pid}.part`;
    copyFileSync(plan.path, part); // the one read-only opening of the original
    renameSync(part, plan.readFrom);
  }
  return { given: file, path: plan.path, approved: plan.approved, readFrom: plan.readFrom };
};

/** Refuses a place to write that lies in a references/approved/ folder. */
export const safeOutput = (file, { cwd = process.cwd() } = {}) => {
  const plan = readPlan(file, { cwd });
  if (plan.approved || relative(at("references", "approved"), plan.path) === "") throw new UsageError("Nothing is ever written inside references/approved/.");
  mkdirSync(dirname(plan.path), { recursive: true });
  return plan.path;
};

export const ffmpeg = (args, options = {}) => execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-y", ...args], { maxBuffer: 1 << 30, ...options });

/** What ffprobe says about a picture, a video or a sound file. Never called on an approved original. */
export const probe = (file) => {
  if (readPlan(file).approved) throw new Error(`An approved picture is probed only through its copy: ${file}`);
  const text = execFileSync("ffprobe", ["-v", "error", "-count_packets", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_packets,sample_rate,channels,pix_fmt:format=duration,format_name", "-of", "json", file], { encoding: "utf8", maxBuffer: 1 << 26 });
  const data = JSON.parse(text);
  const video = (data.streams || []).find((s) => s.codec_type === "video");
  const audio = (data.streams || []).find((s) => s.codec_type === "audio");
  const rate = video?.r_frame_rate ? video.r_frame_rate.split("/").map(Number) : null;
  return {
    format: data.format?.format_name ?? "",
    seconds: data.format?.duration !== undefined ? Number(data.format.duration) : null,
    video: video ? { codec: video.codec_name, width: video.width, height: video.height, pixFmt: video.pix_fmt, fps: rate && rate[1] ? rate[0] / rate[1] : null, frames: Number(video.nb_read_packets ?? 0) } : null,
    audio: audio ? { codec: audio.codec_name, rate: Number(audio.sample_rate), channels: audio.channels } : null,
  };
};

/** Every pixel of a picture as 8-bit RGB, row by row. */
export const rawRgb = (file) => {
  const size = probe(file).video;
  if (!size) throw new Error(`Not a picture: ${file}`);
  const data = ffmpeg(["-i", file, "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"]);
  if (data.length !== size.width * size.height * 3) throw new Error(`Could not read every pixel of ${file}.`);
  return { width: size.width, height: size.height, data };
};

export const freeDiskGb = (dir = root) => {
  const s = statfsSync(dir);
  return (s.bavail * s.bsize) / 2 ** 30;
};
/**
 * A tree that stands in memory (a worktree in /dev/shm on a machine whose disk is nearly full; the lead's B8451)
 * writes its frames to memory, not to the disk. Then, and only then, VRPOKER_FLOOR_AT names a folder on the disk
 * whose floor is kept: work.freeDiskGb is asked of that disk, unchanged, and the kit's stop rule (a run stops
 * under 1,000 MB of free disk or memory) is asked of the memory the tree stands in and of the machine's memory.
 * A tree on a disk is measured on its own disk, whatever the variable says.
 */
export const MEMORY_TREE = { env: "VRPOKER_FLOOR_AT", stopMb: 1000, tmpfs: 0x01021994 };
/** What is wrong with the room left, or null. Pure. GB here are 2^30 bytes, MB 2^20, as freeDiskGb counts. */
export const diskFaultOf = ({ floorGb, treeFreeGb, treeInMemory = false, floorAt = null, floorAtFreeGb = null, memAvailableMb = null, stopMb = MEMORY_TREE.stopMb }) => {
  if (!treeInMemory || !floorAt) return treeFreeGb < floorGb ? `Only ${treeFreeGb.toFixed(1)} GB of disk is free; work.freeDiskGb asks for ${floorGb}.` : null;
  if (!(floorAtFreeGb >= floorGb)) return `Only ${(floorAtFreeGb ?? 0).toFixed(1)} GB is free on the disk of ${floorAt}; work.freeDiskGb asks for ${floorGb}.`;
  if (treeFreeGb * 1024 < stopMb) return `The tree stands in memory with ${Math.round(treeFreeGb * 1024)} MB free there; a run stops under ${stopMb} MB.`;
  if (memAvailableMb !== null && memAvailableMb < stopMb) return `${Math.round(memAvailableMb)} MB of memory is free; a run stops under ${stopMb} MB.`;
  return null;
};
const memAvailableMb = () => {
  try {
    const m = /MemAvailable:\s+(\d+) kB/.exec(readFileSync("/proc/meminfo", "utf8"));
    return m ? Number(m[1]) / 1024 : null;
  } catch {
    return null;
  }
};
/** Every capture checks free disk against work.freeDiskGb before it writes frames. */
export const needDisk = (cfg = config()) => {
  const free = freeDiskGb();
  const floorAt = process.env[MEMORY_TREE.env] || null;
  const treeInMemory = statfsSync(root).type === MEMORY_TREE.tmpfs;
  const inMemory = treeInMemory && Boolean(floorAt);
  const fault = diskFaultOf({ floorGb: cfg.work.freeDiskGb, treeFreeGb: free, treeInMemory, floorAt, floorAtFreeGb: inMemory ? freeDiskGb(floorAt) : null, memAvailableMb: inMemory ? memAvailableMb() : null });
  if (fault) throw new Error(fault);
  return inMemory ? freeDiskGb(floorAt) : free;
};

let browserLine;
const browserText = async () => {
  if (browserLine === undefined) {
    try {
      browserLine = (await import("./browser.mjs")).browserVersion().version;
    } catch (e) {
      browserLine = `unknown (${oneLine(e)})`;
    }
  }
  return browserLine;
};

/** The record an output carries: when, who, the commit, the hashes of the code and the config, the machine. */
export const recordOf = async (metaUrl, extra = {}, { browser = false } = {}) => {
  const tool = fileURLToPath(metaUrl);
  const lib = fileURLToPath(import.meta.url);
  const look = at("config", "look.json");
  return {
    made: mountainTime(),
    agent: agentName(),
    commit: commit() + (dirty() ? "+changes" : ""),
    code: { [shown(tool)]: sha256Of(tool), [shown(lib)]: sha256Of(lib) },
    configSha256: sha256Of(at("config", "showcase.json")),
    lookSha256: existsSync(look) ? sha256Of(look) : "",
    ...(browser ? { browser: await browserText() } : {}),
    machine: machine(),
    ...extra,
  };
};
export const writeJson = (file, data) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(data, null, 2) + "\n");
  return file;
};
export const writeRecordFor = async (metaUrl, file, extra, options) => writeJson(`${file}.record.json`, await recordOf(metaUrl, extra, options));

/** A PASS or FAIL line, printed and kept. */
export const lines = () => {
  const all = [];
  return {
    all,
    say: (ok, name, detail) => {
      all.push({ name, pass: !!ok, detail });
      console.log(`${ok ? "PASS" : "FAIL"}  ${name}: ${detail}`);
      return !!ok;
    },
    failed: () => all.filter((l) => !l.pass).length,
  };
};

export const mb = (bytes) => (bytes / 1e6).toFixed(2) + " MB";
export const tmp = () => os.tmpdir();
export { root, config, at, resolve };
