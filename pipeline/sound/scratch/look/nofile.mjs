#!/usr/bin/env node
// A count for the lead's mail B1146 (2), Dec 5, 2026. No call, nothing written but its own JSON beside it.
// The page's night (the list read) of each seed, stepped in Node as nightguard does: every row the talk starts,
// and of those the rows with words that have no file in the list (said with the caption alone, the silent length).
// The wordless rows the join's gate leaves unsaid are read from a probe line in the scratch tree's
// src/talk/system.ts (globalThis.__unsaid), which changes nothing in the night.
import { writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { register } from "tsx/esm/api";

const root = resolve(dirname(new URL(import.meta.url).pathname));
const seeds = String(process.argv[2] ?? "2,5,9").split(",").map(Number);
register();
const at = (p) => pathToFileURL(join(root, p)).href;
const { readTheList } = await import(at("src/sound/testing/listread.ts"));
const { LINE } = await import(at("src/talk/data.ts"));
const { sound } = await import(at("src/sound/index.ts"));
const { startNight } = await import(at("src/capture/worldtake.ts"));
const read = await readTheList();
const HZ = 60;
const out = { said: read.said, seeds: [] };
for (const seed of seeds) {
  globalThis.__unsaid = [];
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = () => night.engine.world;
  const started = [];
  let t = 0;
  const LIMIT = 60 * 60 * 90;
  while (!world().game.over && t < LIMIT) {
    night.engine.step(1);
    t++;
    for (const l of world().talk.started) started.push(l);
  }
  const endedAt = t;
  for (let more = 0; more < 120; more++) {
    night.engine.step(1);
    t++;
    for (const l of world().talk.started) started.push(l);
  }
  const rows = started.map((l) => {
    const row = LINE.get(l.lineId);
    const end = l.cutTick === null || l.cutTick === undefined ? l.endTick : Math.min(l.endTick, l.cutTick);
    return { id: l.lineId, man: l.speaker, what: l.what, kind: row?.kind, start: l.startTick, seconds: (end - l.startTick) / HZ, whole: (l.endTick - l.startTick) / HZ, cut: l.cutTick !== null && l.cutTick !== undefined && l.cutTick < l.endTick, file: sound.lineSeconds(l.lineId) !== undefined, spoken: row?.spoken ?? "" };
  });
  const worded = rows.filter((r) => r.kind === "line");
  const noFile = worded.filter((r) => !r.file);
  const byMan = {};
  for (const r of noFile) {
    byMan[r.man] ??= { times: 0, seconds: 0 };
    byMan[r.man].times++;
    byMan[r.man].seconds += r.seconds;
  }
  const longest = noFile.slice().sort((a, b) => b.seconds - a.seconds)[0] ?? null;
  const sum = (a) => a.reduce((s, r) => s + r.seconds, 0);
  out.seeds.push({
    seed,
    endedAt,
    nightSeconds: endedAt / HZ,
    rowsStarted: rows.length,
    worded: worded.length,
    wordedSeconds: sum(worded),
    noFile: noFile.length,
    noFileSeconds: sum(noFile),
    noFileCut: noFile.filter((r) => r.cut).length,
    noFileIds: [...new Set(noFile.map((r) => r.id))].sort(),
    byMan,
    longest,
    wordlessStarted: rows.filter((r) => r.kind !== "line").length,
    wordlessStartedNoFile: rows.filter((r) => r.kind !== "line" && !r.file).map((r) => r.id),
    unsaid: globalThis.__unsaid.slice(),
    noFileRows: noFile,
  });
}
writeFileSync(join(root, "zz.nofile.json"), JSON.stringify(out, null, 1));
for (const s of out.seeds) {
  console.log(`SEED ${s.seed}: night ${s.nightSeconds.toFixed(1)} s (ends in tick ${s.endedAt}); rows started ${s.rowsStarted}; with words ${s.worded} (${s.wordedSeconds.toFixed(1)} s); with words and NO FILE ${s.noFile} times, ${s.noFileSeconds.toFixed(1)} s, ${s.noFileIds.length} different rows, ${s.noFileCut} cut short; by man ${Object.entries(s.byMan).map(([m, v]) => `${m} ${v.times} times ${v.seconds.toFixed(1)} s`).join(", ")}; longest ${s.longest ? `${s.longest.id} ${s.longest.man} ${s.longest.seconds.toFixed(2)} s "${s.longest.spoken}"` : "none"}; wordless rows started ${s.wordlessStarted} (of them with no file of their own id: ${s.wordlessStartedNoFile.join(" ") || "none"}); wordless rows left unsaid ${s.unsaid.length}: ${s.unsaid.map((u) => `${u.id} ${u.speaker} @${u.tick}`).join(", ") || "none"}`);
}
console.log(out.said);
