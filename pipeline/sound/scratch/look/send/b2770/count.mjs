// The lead's B2770 (3): a count, no call. On each seed, a whole night.first run in Node with the made-up player and the
// list read (as src/sound/testing/nightguard.mjs makes its nights): for each man, how many times each file of the pool
// the game chooses from (laughRowsFor) is started, by whom (his own asking, momentId null, or a moment of the talk), and
// the shortest gap between two starts of the same file. Reads; writes only its own record outside the clone.
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
const { register } = await import("file:///home/user/workspace/VR-Poker/node_modules/tsx/dist/esm/api/index.mjs");
const root = "/home/user/workspace/VR-Poker";
register();
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const { readTheList } = await imp("src/sound/testing/listread.ts");
const read = await readTheList();
console.log(read.said);
const { startNight } = await imp("src/capture/worldtake.ts");
const { laughRowsFor, REACTIVE_LAUGH_ROWS } = await imp("src/scenes/sal/puppet/system.ts");
const MEN = ["Sal", "Vince", "Donnie"];
const seeds = (process.argv[2] ?? "1987,2,3").split(",").map(Number);
const out = { read: read.said, nights: [] };
for (const seed of seeds) {
  const t0 = Date.now();
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = () => night.engine.world;
  const hz = night.engine.ctx.clock.tickHz;
  const pools = Object.fromEntries(MEN.map((m) => [m, laughRowsFor(world(), m)]));
  const files = new Map(); for (const m of MEN) for (const id of pools[m].shipped) files.set(id, m);
  const talkStarts = []; // every started spoken row of the talk whose file is a pool file
  const allWordless = [];
  let t = 0; const LIMIT = 60 * 60 * 90;
  const note = () => { for (const l of world().talk.started) { if (files.has(l.lineId)) talkStarts.push({ id: l.lineId, speaker: l.speaker, tick: world().tick, startTick: l.startTick, endTick: l.endTick, what: l.what, moment: l.momentId }); if (l.what !== "line") allWordless.push({ id: l.lineId, speaker: l.speaker, tick: world().tick, what: l.what, moment: l.momentId }); } };
  while (!world().game.over && t < LIMIT) { night.engine.step(1); t++; note(); }
  const endedAt = t;
  for (let more = 0; more < 120; more++) { night.engine.step(1); t++; note(); }
  const plays = world().sound.events.filter((e) => e.action === "play" && files.has(e.id)).map((e) => ({ id: e.id, tick: e.tick, kind: e.kind, source: e.source ?? null }));
  const per = {};
  for (const m of MEN) {
    per[m] = { pool: pools[m].shipped, leftOut: pools[m].plannedOnly, files: {} };
    let starts = 0, shortest = null;
    for (const id of pools[m].shipped) {
      const ticks = plays.filter((p) => p.id === id).map((p) => p.tick).sort((a, b) => a - b);
      const gaps = ticks.slice(1).map((x, i) => x - ticks[i]);
      const least = gaps.length ? Math.min(...gaps) : null;
      const mine = talkStarts.filter((s) => s.id === id);
      per[m].files[id] = { starts: ticks.length, byHimself: mine.filter((s) => s.moment === null).length, inAMoment: mine.filter((s) => s.moment !== null).length, talkStarts: mine.length, shortestGapTicks: least, shortestGapSeconds: least === null ? null : +(least / hz).toFixed(3), startsAtSeconds: ticks.map((x) => +((x - night.startTick) / hz).toFixed(2)) };
      starts += ticks.length; if (least !== null && (shortest === null || least < shortest)) shortest = least;
    }
    per[m].startsOfAllHisFiles = starts; per[m].shortestGapOfOneFileSeconds = shortest === null ? null : +(shortest / hz).toFixed(3);
  }
  const rec = { seed, preset: "night.first", over: world().game.over, endedAtTick: endedAt, nightSeconds: +(endedAt / hz).toFixed(1), tickHz: hz, soundRows: world().sound.events.length, men: per, wordlessRowsStarted: allWordless.length, madeInSeconds: +((Date.now() - t0) / 1000).toFixed(1) };
  out.nights.push(rec);
  console.log(`seed ${seed}: night over ${rec.over}, ${endedAt} ticks = ${rec.nightSeconds} s, ${rec.soundRows} sound rows, made in ${rec.madeInSeconds} s`);
  for (const m of MEN) { console.log(`  ${m}: pool ${per[m].pool.join(", ")}${per[m].leftOut.length ? ` (no file: ${per[m].leftOut.join(", ")})` : ""}; ${per[m].startsOfAllHisFiles} starts; shortest gap of one file ${per[m].shortestGapOfOneFileSeconds} s`); for (const [id, f] of Object.entries(per[m].files)) console.log(`    ${id}: ${f.starts} starts (${f.byHimself} by himself, ${f.inAMoment} in a moment; the talk's own count ${f.talkStarts}); shortest gap ${f.shortestGapSeconds} s; at ${f.startsAtSeconds.join(", ")}`); }
  writeFileSync("/tmp/look/mend/b2770/count.json", JSON.stringify(out, null, 1));
}
console.log(JSON.stringify(REACTIVE_LAUGH_ROWS));
