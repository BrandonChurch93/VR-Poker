// pool.mjs (the lead's B4117 (4), Dec 8, 2026): how many rows the men's reactive pool holds for each man today.
// Scratch (B3599); a print; no call; nothing written. Run from the clone's root with VRPOKER_AGENT set:
//   node pipeline/sound/scratch/look/mend/b4057/pool.mjs
// It builds the night as tests/sound.laughpool.test.ts does (seed 1987, night.first, the shipped list's lengths) and
// asks laughRowsFor (src/scenes/sal/puppet/system.ts) for each man.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const { register } = await import(pathToFileURL(path.join(root, "node_modules/tsx/dist/esm/api/index.mjs")).href);
register();
const at = (p) => import(pathToFileURL(path.join(root, p)).href);
const { config } = await at("src/core/config.ts");
const { createEngine } = await at("src/core/engine.ts");
const { makeSystems } = await at("src/core/systems.ts");
const { gameSystem } = await at("src/game/system.ts");
const { laughRowsFor, REACTIVE_LAUGH_ROWS } = await at("src/scenes/sal/puppet/system.ts");
const { lineSecondsFrom, readManifest } = await at("src/sound/manifest.ts");
const { talkJoin } = await at("src/talk/system.ts");
const { manifest } = readManifest(JSON.parse(fs.readFileSync("public/audio/manifest.json", "utf8")));
const lineSeconds = lineSecondsFrom(manifest);
const talk = talkJoin({ lineSeconds });
const game = gameSystem({ hook: talk.hook });
const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems, autoplay: true });
for (const man of ["Sal", "Vince", "Donnie"]) {
  const { shipped, plannedOnly } = laughRowsFor(engine.world, man);
  console.log(`MEASURED ${man}: the list names ${REACTIVE_LAUGH_ROWS[man].length} (${REACTIVE_LAUGH_ROWS[man].join(", ")}); the pool the game chooses from holds ${shipped.length}: ${shipped.map((id) => `${id} (${lineSeconds(id)} s)`).join(", ") || "none"}; left out, no file by its name or a cue's: ${plannedOnly.join(", ") || "none"}`);
}
