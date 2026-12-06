#!/usr/bin/env node
// Each picture of the whole-game join beside its approved picture, at the same size (Stage 4).
//   node pipeline/look/bench/whole_game_join1/beside.mjs --tier film|rough --approved /tmp/approved
// The build is on the LEFT and the approved picture on the RIGHT, always; nothing is written on a picture.
// The approved pictures are read from COPIES outside the repo (AGENTS.md: a file inside references/approved/
// is never handed to a tool): --approved names the folder of the copies, R4_V1.png, R4_V2.png, R4_V3.png,
// R4_T.png and R5_H3.png, and a copy of MANIFEST.sha256, against which each copy's hash is checked. The approved picture is scaled to the build's size; R5 H3 (2752x1536) is not the
// build's shape, so it is scaled to the build's height and the middle is kept (at film size 2741x1530, with
// 10 or 11 columns cut from each side). Written as JPEG (quality 2 of ffmpeg, 4:4:4) to out/work/whole_game_join1/
// with a record; the build's picture alone is the PNG beside it, bit for bit as drawn.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { args, writeRecord } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const tier = a.flag("tier", "rough");
const [w, h] = tier === "film" ? [2720, 1530] : [1280, 720];
const approvedDir = resolve(a.flag("approved", "/tmp/approved"));
if (approvedDir.startsWith(resolve(root, "references", "approved"))) throw new Error("Give copies of the approved pictures, outside references/approved/.");
const outDir = join(root, "out", "work", "whole_game_join1");
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const sha256 = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
const PAIRS = [
  ["v1", "R4_V1.png", "VR Poker - R4 V1 - 2720x1530.png"],
  ["v2", "R4_V2.png", "VR Poker - R4 V2 - 2720x1530.png"],
  ["v3", "R4_V3.png", "VR Poker - R4 V3 - 2720x1530.png"],
  ["top", "R4_T.png", "VR Poker - R4 T - 2720x1530.png"],
  ["hands", "R5_H3.png", "VR Poker - R5 H3 - 2752x1536.png"],
];
const manifest = Object.fromEntries(readFileSync(join(approvedDir, "MANIFEST.sha256"), "utf8").split("\n").filter(Boolean).map((l) => [l.slice(66), l.slice(0, 64)]));
let code = 0;
for (const [name, copy, approvedName] of PAIRS) {
  const build = join(outDir, `${name}_${tier}.png`);
  const approved = join(approvedDir, copy);
  if (!existsSync(build) || !existsSync(approved)) {
    console.error(`Missing ${existsSync(build) ? approved : build}`);
    code = 1;
    continue;
  }
  const copySha = sha256(approved);
  if (manifest[approvedName] !== copySha) throw new Error(`${copy} is not a copy of ${approvedName}: its hash is not the manifest's.`);
  const out = join(outDir, `${name}_${tier}_beside.jpg`);
  const fit = name === "hands" ? `scale=-2:${h}:flags=lanczos,crop=${w}:${h}` : `scale=${w}:${h}:flags=lanczos`;
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", build, "-i", approved, "-filter_complex", `[1:v]${fit},setsar=1[a];[0:v]setsar=1[b];[b][a]hstack=inputs=2,format=yuvj444p`, "-q:v", "2", "-frames:v", "1", out]);
  const buildRecord = JSON.parse(readFileSync(build + ".record.json", "utf8"));
  writeRecord(out, {
    commit: git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : ""),
    what: `whole-game join: ${name}, the build (left) beside the approved picture (right)`,
    tier,
    size: { width: w * 2, height: h },
    left: { file: `${name}_${tier}.png`, sha256: sha256(build), commit: buildRecord.commit },
    right: { approved: `references/approved/${approvedName}`, readFromCopy: true, sha256: copySha, fit },
  });
  console.log(relative(root, out));
}
process.exit(code);
