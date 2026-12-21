// Run from the checkout root: node tools/check-flow-audio.mjs
// No package imports, build, network, Git writes, WAV fallback or decoded files.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const manifest = "public/audio/manifest.json";
const loops = [["pour.stream", 7.75], ["ext.blast", 8.5]];
const formats = [["first", "opus", "ogg"], ["second", "mp3", "mp3"]];
const fileOf = (id, dir, ext) => `public/audio/${dir}/sfx/${id}.${ext}`;
const requireThat = (ok, message) => { if (!ok) throw Error(message); };

function run(command, args) {
  const r = spawnSync(command, args, {
    env: { ...process.env, GIT_NO_LAZY_FETCH: "1", GIT_ALLOW_PROTOCOL: "", GIT_OPTIONAL_LOCKS: "0" },
    timeout: 15000, killSignal: "SIGKILL", maxBuffer: 8 * 1024 * 1024,
  });
  if (r.error) throw r.error;
  requireThat(r.status === 0 && !r.stderr.length,
    `${command} ${r.status ?? r.signal}: ${r.stderr.toString().trim().slice(0, 500)}`);
  return r.stdout;
}

export function mapping(m, id, end, [key, dir, ext]) {
  const set = m?.sets?.[key], item = m?.items?.[id], p = item?.pieces?.[0];
  const rows = m?.record?.sfx?.filter(r => r.id === id), r = rows?.[0];
  const span = r?.loop?.sets?.[dir], f = r?.files?.[dir];
  requireThat(set?.dir === dir && set.ext === ext, `${manifest}: sets.${key} must be ${dir}/${ext}`);
  requireThat(item?.kind === "loop" && item.pieces?.length === 1 && p?.id === id &&
    p.index === 0 && p.take === 1 && p.file === "sfx/" + id && p.seconds === end + .5 &&
    p.loop?.start === .5 && p.loop.end === end, `${manifest}: invalid items.${id} loop or file`);
  requireThat(rows?.length === 1 && r.kind === "loop" && r.take === p.take && r.seconds === end - .5 &&
    r.loop?.seconds === r.seconds && span?.start === .5 && span.end === end &&
    f?.file === fileOf(id, dir, ext) && f.seconds === p.seconds && f.rate === 48000 && f.channels === 2 &&
    Number.isInteger(f.bytes) && f.bytes > 0 && /^[a-f0-9]{16}$/.test(f.sha256),
    `${manifest}: invalid record.sfx mapping for ${id}/${dir}`);
  return f;
}

export function decode(file, ext, frames) {
  // Seekable input matters for the MP3 gapless trim. No -t, resampling or channel conversion.
  const pcm = run("ffmpeg", ["-nostdin", "-v", "error", "-xerror", "-protocol_whitelist", "file",
    "-f", ext, "-i", file, "-map", "0:a:0", "-c:a", "pcm_f32le", "-f", "f32le", "pipe:1"]);
  requireThat(pcm.length === frames * 8, `incomplete decode: ${pcm.length} PCM bytes; expected ${frames * 8}`);
  const peak = [0, 0];
  for (let i = 0; i < pcm.length; i += 4) {
    const ch = (i / 4) % 2;
    peak[ch] = Math.max(peak[ch], Math.abs(pcm.readFloatLE(i)));
  }
  requireThat(peak.every(v => Number.isFinite(v) && v > 0), "silent or non-finite decoded channel");
  return peak;
}

function main() {
  const git = (...args) => run("git", args).toString().trim();
  requireThat(!git("rev-parse", "--show-prefix"), "run from the checkout root");
  const head = git("rev-parse", "--verify", "HEAD^{commit}");
  console.log("HEAD", head);
  let errors = 0;
  function check(file, inspect) {
    try {
      const entry = git("ls-tree", head, "--", file);
      const oid = /^100644 blob ([0-9a-f]+)\t/.exec(entry)?.[1];
      requireThat(oid, "not a tracked regular file in HEAD");
      requireThat(lstatSync(file, { throwIfNoEntry: false })?.isFile(),
        "missing regular file; include this exact path in the sparse checkout");
      const bytes = readFileSync(file);
      const actual = createHash(oid.length === 64 ? "sha256" : "sha1")
        .update("blob " + bytes.length + "\0").update(bytes).digest("hex");
      requireThat(actual === oid, `working blob ${actual} differs from HEAD ${oid}; inspect local changes`);
      const sha = createHash("sha256").update(bytes).digest("hex");
      const info = inspect(bytes, sha);
      console.log(`OK ${file} blob=${oid} bytes=${bytes.length} sha256=${sha} ${info}`);
    } catch (e) {
      errors++;
      console.error(`FAIL ${file}: ${e.message}`);
    }
  }
  let m;
  check(manifest, bytes => { m = JSON.parse(bytes); return "parsed"; });
  for (const [id, end] of loops) for (const format of formats) {
    const [, dir, ext] = format, file = fileOf(id, dir, ext);
    check(file, (bytes, sha) => {
      requireThat(m, "cannot validate until the tracked manifest is present and readable");
      const f = mapping(m, id, end, format);
      requireThat(bytes.length === f.bytes && sha.startsWith(f.sha256), "manifest byte count or SHA-256 mismatch");
      const frames = f.seconds * f.rate, peak = decode(file, ext, frames);
      return `frames=${frames} peaks=${peak.join(",")}`;
    });
  }
  requireThat(!errors, `${errors} input check(s) failed; no substitute assets accepted`);
  console.log("PASS: manifest and four shipped encodings");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); }
  catch (e) { console.error("Flow audio:", e.message); process.exitCode = 1; }
}
