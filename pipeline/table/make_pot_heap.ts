// Writes src/scenes/table/pot-heap.json: the row of places the pot's heap is laid by (the lead's B8037 item 4).
// The maker: src/scenes/table/potheap-make.ts; the rules a row keeps: src/scenes/table/potheap.ts.
//   npx tsx pipeline/table/make_pot_heap.ts          writes the file
//   npx tsx pipeline/table/make_pot_heap.ts --check  exit 1 if the file is not what the maker makes now
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { heapFileText, makeHeapPlaces } from "../../src/scenes/table/potheap-make";

const path = fileURLToPath(new URL("../../src/scenes/table/pot-heap.json", import.meta.url));
const started = performance.now();
const text = heapFileText(makeHeapPlaces());
if (process.argv.includes("--check")) {
  const same = readFileSync(path, "utf8") === text;
  console.log(`${same ? "the same" : "NOT THE SAME"} as ${path} (${Math.round(performance.now() - started)} ms)`);
  process.exit(same ? 0 : 1);
}
writeFileSync(path, text);
console.log(`wrote ${path} (${Math.round(performance.now() - started)} ms)`);
