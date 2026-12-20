#!/usr/bin/env node
// npm run build, or npm run build:embedded for the storage-free preview.
// The whole static site in dist/ from a clean clone with only the repo's packages: relative paths, no
// server code, no Blender and no Python (kit/05-ARCHITECTURE.md, Hosting and the live address).
// First the startup validation runs with what is on disk, so a bad config stops the build loudly.
// Then the sizes are printed against budgets.site; a file over the hosted limit fails the build.
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { build, createServer } from "vite";
import { root, config, at, workDir, commit, mountainTime } from "./lib/paths.mjs";
import { diskFacts } from "./lib/facts.mjs";
import { prepareReferences } from "./lib/reference-setup.mjs";
import { STAMP_NAME, clearDistStamp, treeMark, writeDistStamp } from "./lib/diststamp.mjs";
import { captureLobbyStill } from "./lobby-still.mjs";
import { packDistAssets } from "./pack-assets.mjs";
import { embeddedMembers } from "./lib/embedded-packs.mjs";
import { playerAssets, playerAudioList, playerOpening } from "./lib/play-site.mjs";
import { soundRow } from "./hostcheck.mjs";

prepareReferences();
const cfg = config();
// This host accepts no browser storage API, including the test emulator's
// persistent anchors. Do not ship the emulator there. Native WebXR stays in.
// Keep BOTH the folder and its stamp separate: a visitor or emulator check of
// the standalone game must never reuse an embedded build at the same commit.
const play = process.argv.includes("--play");
const embedded = play || process.argv.includes("--embedded");
const reportDir = workDir(play ? "play" : embedded ? "embedded" : "build");
const dist = embedded ? join(reportDir, "site") : at("dist");
const site = relative(root, dist);
// B4837: the tree as it lies when the build begins. The stamp of an earlier build goes at once, so that a build
// that stops half way leaves a dist no test takes for the tree's.
const treeAtStart = treeMark(root);
const stampPath = embedded ? join(reportDir, STAMP_NAME) : at(STAMP_NAME);
clearDistStamp(stampPath);
const t0 = process.hrtime.bigint();
const secs = () => Number(process.hrtime.bigint() - t0) / 1e9;

const loader = await createServer({ root, logLevel: "error", appType: "custom", server: { middlewareMode: true, hmr: false, ws: false } });
let problems = "";
let player;
try {
  const { assertConfig } = await loader.ssrLoadModule("/src/core/validate.ts");
  assertConfig(cfg, diskFacts(cfg));
  if (play) {
    const { tierGlbPaths } = await loader.ssrLoadModule("/src/core/prefetch.ts");
    const { look } = await loader.ssrLoadModule("/src/core/config.ts");
    const { copy } = await loader.ssrLoadModule("/src/copy.ts");
    const { readManifest } = await loader.ssrLoadModule("/src/sound/manifest.ts");
    player = { glbs: tierGlbPaths("rough", ""), pixels: look.materials.pixels.rough, copy, readManifest };
  }
} catch (e) {
  problems = e instanceof Error ? e.message : String(e);
}
await loader.close();
if (problems) {
  console.error(`Build stopped: the config is not valid.\n${problems}`);
  process.exit(1);
}
console.log("Config: valid with what is on disk.");

// B4502 (2): the config check's createServer above leaves NODE_ENV at "development" in this process; left so,
// vite builds the page as a development one (its env tables read DEV true, PROD false). This is the players' page.
process.env.NODE_ENV = "production";
process.env.VRPOKER_PLAY_BUILD = play ? "1" : "0";
if (embedded) process.env.VITE_XR_EMULATOR = "off";
await build({
  root, logLevel: "warn",
  build: { outDir: dist },
  define: { __VR_POKER_EMBEDDED__: JSON.stringify(embedded), __VR_POKER_PLAY_ONLY__: JSON.stringify(play) },
});

const fullAudio = play ? playerAudioList(dist, player.readManifest) : null;
const buildCommit = commit();
// B2821 (3): Pack faces/*.json + laugh-sound sidecars + audio/opus/*.ogg into content-hashed packs and write dist/sw.js.
const packed = packDistAssets({ distDir: dist, commitSha: buildCommit, compact: embedded, holdForWorker: !play });
if (embedded) {
  // Vite has just made this copy, separate from public/ and standalone dist/.
  // Check the complete release before removing a single duplicate member.
  const members = embeddedMembers(dist, true);
  const expected = packed.packedOggCount + packed.packedMp3Count + packed.packedTimingCount + packed.packedFaceCount + 1;
  if (members.length !== expected || !packed.packedMp3Count || members.filter((m) => m.probe).length !== 2) {
    throw new Error(`Incomplete embedded release: ${members.length} of ${expected} members or missing decoder probes`);
  }
  if (play) {
    // The production record also names timing sidecars. Check those against
    // the actual, byte-compared members before discarding any unpacked file.
    const audit = soundRow(fullAudio, members, { strict: true });
    if (!audit.pass) throw new Error(audit.detail);
    console.log("Player sound: " + audit.detail);
  }
  for (const m of members) if (!m.direct) unlinkSync(join(dist, m.file));
  console.log(`Embedded: ${members.length} checked members. Kept the face index and both direct decoder probes.`);
}
console.log(
  `Packs: ${packed.packedFaceCount} faces + ${packed.packedSidecarCount} sidecars -> ${packed.facesRel}; ${packed.packedOggCount} Opus, ${packed.packedMp3Count} MP3 and ${packed.packedTimingCount} timing files -> ${packed.audioPackCount} packs; sw cache ${packed.cacheName}.`,
);
if (play) {
  const count = playerAssets(dist, player);
  const index = join(dist, "index.html");
  writeFileSync(index, playerOpening(readFileSync(index, "utf8"), player.copy));
  console.log("Player: retained the live tier and both sound sets; omitted " + count + " recording-only files.");
}
// B2821 (1): Capture the lobby still from this exact built folder so its commit matches the page's.
if (process.env.VRP_SKIP_LOBBY_STILL !== "1") {
  const still = await captureLobbyStill({ distDir: dist, commitSha: buildCommit });
  console.log(`Lobby still: ${site}/lobby-still.png (${(still.bytes / 1024).toFixed(1)} KB, commit ${still.meta.commit.slice(0, 9)}).`);
}
const files = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) walk(p);
    else files.push({ file: relative(dist, p), bytes: s.size });
  }
};
walk(dist);
files.sort((x, y) => y.bytes - x.bytes);
const mb = (b) => (b / 1e6).toFixed(2) + " MB";
const total = files.reduce((n, f) => n + f.bytes, 0);
const html = readFileSync(join(dist, "index.html"), "utf8");
const asked = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]);
const absolute = asked.filter((u) => /^(\/|https?:)/.test(u));
const code = asked.map((u) => files.find((f) => f.file === u.replace(/^\.\//, ""))).filter(Boolean);
const codeBytes = code.reduce((n, f) => n + f.bytes, 0) + Buffer.byteLength(html);
const b = cfg.budgets.site;
const fails = [];
if (embedded) {
  for (const { file } of files) {
    if (!/\.(?:m?js|html)$/i.test(file)) continue;
    const api = /\b(?:localStorage|sessionStorage|indexedDB|requestPointerLock|exitPointerLock|requestFullscreen|exitFullscreen)\b/.exec(readFileSync(join(dist, file), "utf8"));
    if (api) fails.push(`${file} still includes ${api[0]} in the embedded game`);
  }
}
if (files[0].bytes > b.largestFileMb * 1e6) fails.push(`the largest file, ${files[0].file}, is ${mb(files[0].bytes)}, over budgets.site.largestFileMb (${b.largestFileMb})`);
if (total > b.totalMb * 1e6) fails.push(`the site is ${mb(total)}, over budgets.site.totalMb (${b.totalMb})`);
if (codeBytes > b.firstLoadMb * 1e6) fails.push(`the page and the code it asks for at once are ${mb(codeBytes)}, over budgets.site.firstLoadMb (${b.firstLoadMb})`);
if (absolute.length) fails.push(`index.html asks for paths that are not relative: ${absolute.join(", ")}`);
// B2821 (1): Verify lobby-still.png and lobby-still.json exist and match this build's commit.
if (process.env.VRP_SKIP_LOBBY_STILL !== "1") {
  const stillPng = join(dist, "lobby-still.png");
  const stillMetaPath = join(dist, "lobby-still.json");
  if (!existsSync(stillPng) || !existsSync(stillMetaPath)) {
    fails.push("dist/lobby-still.png or dist/lobby-still.json is missing");
  } else {
    const stillMeta = JSON.parse(readFileSync(stillMetaPath, "utf8"));
    if (stillMeta.commit !== buildCommit) {
      fails.push(`dist/lobby-still.json commit (${stillMeta.commit}) differs from build commit (${buildCommit})`);
    }
  }
}

console.log(`Site: ${site}/, ${files.length} files, ${mb(total)} of ${b.totalMb} MB.`);
console.log(`Largest file: ${files[0].file}, ${mb(files[0].bytes)} of ${b.largestFileMb} MB.`);
console.log(`The page and the code it asks for at once: ${mb(codeBytes)} of ${b.firstLoadMb} MB (what the game then loads is measured by hostcheck).`);
for (const f of files.slice(0, 6)) console.log(`  ${mb(f.bytes).padStart(9)}  ${f.file}`);
writeFileSync(join(reportDir, "build.json"), JSON.stringify({ made: mountainTime(), commit: commit(), embedded, play, files: files.length, totalBytes: total, largest: files[0], firstCodeBytes: codeBytes, seconds: secs(), fails, list: files }, null, 2) + "\n");
if (fails.length) {
  for (const f of fails) console.error(`Build failed: ${f}.`);
  process.exit(1);
}
// B4837: the stamp beside dist (outside the published folder, ignored by git): the commit and the uncommitted
// changes this dist was built from. Not written when the tree changed while the build ran.
const treeAtEnd = treeMark(root);
if (treeAtStart.commit && treeAtStart.commit === treeAtEnd.commit && treeAtStart.changes === treeAtEnd.changes) {
  writeDistStamp({ root, distDir: dist, stampPath, embedded, tree: treeAtStart, extra: { lobbyStill: process.env.VRP_SKIP_LOBBY_STILL !== "1", made: mountainTime() } });
  console.log(`Stamp: ${STAMP_NAME}, commit ${treeAtStart.commit.slice(0, 12)}, ${treeAtStart.changes ? `uncommitted changes ${treeAtStart.changes.slice(0, 12)}` : "nothing uncommitted"}.`);
} else {
  console.log(`Stamp: none written (${treeAtStart.commit ? "the tree changed while the build ran" : "the tree's commit cannot be read"}); the next test that reads dist builds anew.`);
}
console.log(`Build done in ${secs().toFixed(1)} s.`);
