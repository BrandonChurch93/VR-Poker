#!/usr/bin/env node
// npm run sound:listcheck -- [--dist DIR] [--list FILE]
// THE FAULTY LIST BEFORE AN UPLOAD (the manager's point 7 on B152, the lead's B170). It runs the
// page's own reading of the sound list over the built files in dist/, and exits 1 on any refusal.
// A list the page would refuse must be stopped before an upload, not at the page.
//
// The page's own reading, each the game's own function, imported and never copied:
//   1. `readManifest` (src/sound/manifest.ts): every row or piece it leaves out is a refusal.
//   2. The loader's start (`createLoader(...).start()`, src/sound/loader.ts): it must end "ready",
//      on the first set; and again with the first set's decode made to fail, on the second set
//      (kit/addenda/005, road A).
//   3. `checkBands` (src/sound/player.ts), a row at a time, so every such row is named: a row that
//      plays through a band with a `lufs` and no `lufsAfterBand` (M39, kit/addenda/011).
//   4. Every file the list names, in each set, is in the built site: the loader would fetch nothing.
//
// The probe files are decoded here by ffmpeg, not by a browser: whether a browser decodes them is
// the hostcheck's and the page's to say. Nothing is played and nobody hears a sound.
// --list FILE reads that list in the place of DIR/audio/manifest.json (the files stay DIR's).
// Exit 0: no refusal, with the count of rows and pieces read. Exit 1: each refusal with its row and
// why. Exit 2: it could not run (no dist/, no ffmpeg).
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fromSrc } from "../../../tools/lib/src.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");

/** The frames of a file as ffmpeg decodes it to one channel; throws when it cannot. */
const decodeByFfmpeg = (bytes) => {
  const r = spawnSync("ffmpeg", ["-v", "error", "-i", "pipe:0", "-f", "s16le", "-ac", "1", "pipe:1"], { input: Buffer.from(bytes), maxBuffer: 256 * 2 ** 20 });
  if (r.error || r.status !== 0) throw new Error(String(r.error?.message ?? r.stderr ?? "ffmpeg failed").trim().split("\n")[0]);
  return { length: r.stdout.length / 2 };
};

/**
 * The page's own reading of the list over a built site. `dist` is the built folder; `list`, when
 * given, is the text of a list read in the place of dist/audio/manifest.json.
 * Returns { refusals: [{ row, why }], rows, pieces, files, starts }.
 */
export const listcheck = async ({ dist, list = null, decode = decodeByFfmpeg }) => {
  const { readManifest, urlOfFile, SET_NAMES } = await fromSrc("sound", "manifest.ts");
  const { createLoader, MANIFEST_URL } = await fromSrc("sound", "loader.ts");
  const { checkBands } = await fromSrc("sound", "player.ts");
  const { config } = await fromSrc("core", "config.ts");
  const refusals = [];
  const refuse = (row, why) => refusals.push({ row, why });
  const inDist = (url) => join(dist, url.replace(/^\/+/, ""));
  const fetchBytes = async (url) => {
    if (url === MANIFEST_URL && list !== null) return new TextEncoder().encode(list).buffer;
    const file = inDist(url);
    if (!existsSync(file) || !statSync(file).isFile()) return null;
    const b = readFileSync(file);
    return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  };

  // The list as the page gets it.
  const listBytes = await fetchBytes(MANIFEST_URL);
  let raw = null;
  if (!listBytes) refuse("(the list)", `${MANIFEST_URL} is not in the built site`);
  else {
    try {
      raw = JSON.parse(new TextDecoder().decode(listBytes));
    } catch (e) {
      refuse("(the list)", `${MANIFEST_URL} cannot be read: ${String(e.message).split("\n")[0]}`);
    }
  }
  if (raw === null) return { refusals, rows: 0, pieces: 0, files: 0, starts: [] };

  // 1. readManifest: what it leaves out.
  const read = readManifest(raw);
  for (const p of read.problems) {
    const at = p.indexOf(": ");
    refuse(at > 0 ? p.slice(0, at) : "(the list)", at > 0 ? p.slice(at + 2) : p);
  }
  const manifest = read.manifest;

  // 2. The loader's start, as the page runs it; then with the first set's decode made to fail.
  const starts = [];
  for (const road of ["as the page starts", "with the first set not decoded"]) {
    const failFirst = road !== "as the page starts";
    // The first set's probe is the first thing the start decodes: on the second road that one fails.
    let decodes = 0;
    const loader = createLoader(
      {
        fetchBytes,
        decode: async (bytes) => {
          if (failFirst && decodes++ === 0) throw new Error("made to fail");
          return decode(bytes);
        },
        log: () => {},
      },
      { config },
    );
    const start = await loader.start();
    const wanted = failFirst ? "second" : "first";
    starts.push({ road, state: start.state, set: start.set, reason: start.reason });
    if (start.state !== "ready") refuse("(the start)", `${road}: the page's start ends "${start.state}": ${start.reason}`);
    else if (start.set !== wanted) refuse("(the start)", `${road}: the page loads the ${start.set} set where the ${wanted} set is asked: ${start.reason}`);
  }

  // 3. checkBands, a row at a time, so that every such row is named and not only the first.
  for (const [id, item] of Object.entries(manifest.items)) {
    try {
      checkBands({ ...manifest, items: { [id]: item } }, config.mix);
    } catch (e) {
      refuse(id, String(e.message));
    }
  }

  // 4. Every file the list names, in each set it names, is in the built site.
  let pieces = 0;
  let files = 0;
  for (const [id, item] of Object.entries(manifest.items)) {
    for (const piece of item.pieces) {
      pieces++;
      for (const name of SET_NAMES) {
        const url = urlOfFile(manifest, name, piece.file, MANIFEST_URL);
        if (!url) continue;
        files++;
        const file = inDist(url);
        if (!existsSync(file) || !(statSync(file).size > 0)) refuse(id, `the file ${url} (the ${name} set) is not in the built site, or is empty`);
      }
    }
  }
  return { refusals, rows: Object.keys(manifest.items).length, pieces, files, starts };
};

const main = async () => {
  const flag = (name, otherwise) => {
    const i = process.argv.indexOf(`--${name}`);
    return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : otherwise;
  };
  const dist = resolve(flag("dist", join(root, "dist")));
  const listFile = flag("list", null);
  if (!existsSync(dist)) {
    console.error(`sound:listcheck: no built site at ${dist}. Build it first: npm run build`);
    return 2;
  }
  if (spawnSync("ffmpeg", ["-version"]).status !== 0) {
    console.error("sound:listcheck: ffmpeg does not run here, so the probe files cannot be decoded.");
    return 2;
  }
  if (listFile && !existsSync(resolve(listFile))) {
    console.error(`sound:listcheck: no list at ${resolve(listFile)}.`);
    return 2;
  }
  const started = Date.now();
  const r = await listcheck({ dist, list: listFile ? readFileSync(resolve(listFile), "utf8") : null });
  const where = listFile ? `${resolve(listFile)} over the files of ${dist}` : join(dist, "audio", "manifest.json");
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  for (const s of r.starts) console.log(`sound:listcheck: the start, ${s.road}: "${s.state}", set ${s.set ?? "none"}`);
  if (r.refusals.length) {
    console.log(`sound:listcheck: FAIL. ${r.refusals.length} refusal${r.refusals.length === 1 ? "" : "s"} by the page's own reading of ${where} (${r.rows} rows, ${r.pieces} pieces read; ${seconds} s):`);
    for (const x of r.refusals) console.log(`  REFUSED  ${x.row}: ${x.why}`);
    return 1;
  }
  console.log(`sound:listcheck: PASS. The page's own reading refuses nothing in ${where}: ${r.rows} rows, ${r.pieces} pieces, ${r.files} files in the site (${seconds} s).`);
  return 0;
};

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(await main());
