// A tool of table_builder_twenty's, no bar: writes the read of one whole night by tests/table.keysrow.read.ts
// to ZZ_OUT as gzip of JSON (the line's reads for K8's new row are made with it on the line's own tree).
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { it } from "vitest";
import { readNight } from "./table.keysrow.read";
it("keysrowmake", { timeout: 900_000 }, async () => {
  const seed = Number(process.env.ZZ_SEED ?? 8);
  const t0 = performance.now();
  const r = await readNight(seed);
  const ms = performance.now() - t0;
  const json = JSON.stringify({ tree: String(process.env.ZZ_TREE ?? ""), ...r });
  const gz = gzipSync(Buffer.from(json), { level: 9 });
  if (process.env.ZZ_OUT) writeFileSync(String(process.env.ZZ_OUT), gz);
  console.log(`KEYSROWMAKE seed ${seed}: ${r.ticks} ticks, over ${r.over}, staked ${r.staked}, happenings ${r.happenings}, things ${Object.keys(r.things).length}, ends ${r.ends.length}, card events ${r.cards.length}; read in ${(ms / 1000).toFixed(2)} s; json ${json.length} bytes, gz ${gz.length} bytes`);
});
