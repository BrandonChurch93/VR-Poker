// Independent one-row dry runs; no combined grant, splice or switch.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const rows = JSON.parse(readFileSync("tests/B16938/diagnostic.json"));
const root = "out/work/B16938-input";
mkdirSync(root);
for (const row of rows) {
  assert.match(row.id,/^F1\.(10|11|12|14|36|43)$/);
  const list = root + "/" + row.id + ".json";
  writeFileSync(list, JSON.stringify([row]), { flag:"wx" });
  const args = ["pipeline/sound/gesture-batch.mjs","--list",list,"--out","out/work/B16938-" + row.id];
  execFileSync(process.execPath,args);
  execFileSync(process.execPath,[...args,"--verify"]);
  console.log(row.id,"individually verified");
}
