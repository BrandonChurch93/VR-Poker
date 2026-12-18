// Writes src/scenes/table/serve-places.json and serve-ahead.json: the places each order may land on
// (ruling B371, 4). The maker and what a list holds: src/scenes/table/serve-list.ts.
//   npx tsx pipeline/table/make_serve_places.ts          writes the file
//   npx tsx pipeline/table/make_serve_places.ts --check  exit 1 if the file is not what the maker makes now
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { aheadFileText, makeAheadFile, makeServeFile, serveFileText } from "../../src/scenes/table/serve-list";

const path = fileURLToPath(new URL("../../src/scenes/table/serve-places.json", import.meta.url));
const aheadPath = fileURLToPath(new URL("../../src/scenes/table/serve-ahead.json", import.meta.url));
const started = performance.now();
const file = makeServeFile();
const text = serveFileText(file);
const ahead = aheadFileText(makeAheadFile());
const counts = Object.entries(file.places).map(([item, places]) => `${item} ${places.length}`).join(", ");
if (process.argv.includes("--check")) {
  const same = readFileSync(path, "utf8") === text && readFileSync(aheadPath, "utf8") === ahead;
  console.log(`${same ? "the same" : "NOT THE SAME"} as ${path} and ${aheadPath} (${counts}; ${Math.round(performance.now() - started)} ms)`);
  process.exit(same ? 0 : 1);
}
writeFileSync(path, text);
writeFileSync(aheadPath, ahead);
console.log(`wrote ${path} and ${aheadPath}: ${counts} (${Math.round(performance.now() - started)} ms)`);
