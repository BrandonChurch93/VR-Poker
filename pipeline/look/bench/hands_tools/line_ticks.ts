// WHEN EACH LINE IS SAID (B634). Plays a preset by the made-up player's hands and writes, for one seed, the tick at
// which every caption starts and ends, and the line that says where the game stands at the pinned ticks of
// tests/copy.seated.test.ts. Two of these, from two trees, go to line_ticks_cmp.py: lines started, dropped, moved.
//
//   npx tsx pipeline/look/bench/hands_tools/line_ticks.ts --seed cfg|<n> --out <file.json> [--ticks 9300] [--preset hand.whole] [--root <a tree>]
//
// --root: another tree of the same repo (an unpacked `git archive` with node_modules linked), to read a commit that
// is not checked out. A hand's reach takes its metres times hands.motion.reachSecondsPerMetre (sources/scripted.ts),
// and the game hears a move when the hands have made it: a pose that moves the wrist moves what follows.
import { writeFileSync } from "node:fs";

const arg = (name: string, or: string) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1]! : or; };
const R = `${arg("root", process.cwd())}/`;
const { startNight } = await import(`${R}src/capture/worldtake`);
const { tableLine } = await import(`${R}src/capture/pagewords`);
const { config } = await import(`${R}src/core/config`);
const seed = arg("seed", "cfg") === "cfg" ? config.seed : Number(arg("seed", "cfg"));
const last = Number(arg("ticks", "9300"));
const night = startNight({ preset: arg("preset", "hand.whole"), seed });
const w = night.engine.world;
const lines: { speaker: string; text: string; from: number; to: number; open?: true }[] = [];
const open = new Map<string, number>();
const pinned: Record<number, string> = {};
const row = (k: string, from: number, to: number, more: object = {}) => { const [speaker, ...rest] = k.split(": "); lines.push({ speaker: speaker!, text: rest.join(": "), from, to, ...more }); };
for (let t = 1; t <= last; t++) {
  night.engine.step(1);
  const now = new Set<string>();
  for (const c of w.ui.captions) { const k = `${c.speaker}: ${String(c.text).replace(/\n/g, " ")}`; now.add(k); if (!open.has(k)) open.set(k, t); }
  for (const [k, from] of [...open]) if (!now.has(k)) { row(k, from, t - 1); open.delete(k); }
  if ([1, 600, 2400, 4200, 6000, 9000].includes(t)) pinned[t] = tableLine(w, config.game.stackValue, t === 4200 ? [0, 3] : []);
}
for (const [k, from] of open) row(k, from, last, { open: true });
lines.sort((a, b) => a.from - b.from);
writeFileSync(arg("out", "/tmp/line_ticks.json"), JSON.stringify({ seed, ticks: last, lines, pinned }, null, 1));
console.log(`seed ${seed}: ${lines.length} lines over ${last} ticks`);
