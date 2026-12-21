import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const base = "fec3d08d4b55ddc8fb1b095ec72073ad2c838ea3";
const identity = "8e9c338827acdd516d1521b6add11df9f8ead89a";
const queue = "45aeafdd33112fb2f8f367eb368f12c2535537df";
const git = (...args) => execFileSync("git", ["--no-lazy-fetch", ...args], {maxBuffer: 16 << 20});
const blob = path => git("show", identity + ":" + path);
const check = (bytes, sha) => assert.equal(createHash("sha256").update(bytes).digest("hex"), sha);
git("diff", "--exit-code", "--quiet", base, "--", "src", "pipeline/sound", "public/audio/manifest.json",
  "public/faces", "audio/voice/cuts/F1.42.*", "vite.config.ts");
const plan = git("show", queue + ":tests/B16965/closure.json");
check(plan, "f7dee0365f0e3c5886869ea9ac889bc62ad3cab4ad87957307c56ad0b662e690");
const ticket = JSON.parse(plan).rows.find(r => r.id === "F1.42").ticket;
const prefix = "tests/B16933/private/";
check(blob(prefix + "delta.json"), "31fe0dcb87002a6d512bd1241ffdfce5d5a8d3299eb2c603580cd81a7cc7a1e3");
const dir = mkdtempSync("tests/B16976/run-");
const put = (path, data) => {
  const file = join(dir,path);
  mkdirSync(dirname(file), {recursive:true});
  writeFileSync(file,data);
  return file;
};
try {
  for (const path of git("ls-tree","-r","--name-only",identity,prefix).toString().trim().split("\n"))
    put(path,blob(path));
  put("ticket.json", JSON.stringify(ticket));
  // Relocate imports and the fixture root only. No reader or verifier changes.
  const move = path => blob(path).toString().replaceAll('from "../../','from "../../../');
  put("packet.ts",move("tests/B16933/packet.ts").replace('"' + prefix + '"', JSON.stringify(dir + "/" + prefix)));
  put("store.ts",blob("src/faces/store.ts").toString()
    .replaceAll('from "../','from "../../../src/').replaceAll('from "./','from "../../../src/faces/'));
  put("pcm.mjs",move("tools/lib/gesture-pcm.mjs"));
  put("inventory.ts",move("tests/B16829/inventory.ts").replace("../../../tools/lib/gesture-pcm.mjs","./pcm.mjs"));
  const test = put("impact.test.ts",readFileSync("tests/B16976/impact.ts"));
  execFileSync("node_modules/.bin/vitest",["run",test,"--project","unit"],{stdio:"inherit",timeout:210000});
} finally { rmSync(dir,{recursive:true,force:true}); }
