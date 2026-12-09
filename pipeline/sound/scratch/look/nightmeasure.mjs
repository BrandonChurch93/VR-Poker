import fs from "node:fs";
const root = process.argv[2];
const t = JSON.parse(fs.readFileSync(`${root}/out/work/takes/night.first.s2.take.json`, "utf8"));
const m = JSON.parse(fs.readFileSync(`${root}/public/audio/manifest.json`, "utf8"));
const cfg = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8"));
const hz = 60, lock = Math.round(cfg.talk.betweenCausesSeconds * hz);
const secs = (r) => { const it = m.items[r.id]; if (!it) return null; const p = it.pieces[((r.take % it.pieces.length) + it.pieces.length) % it.pieces.length]; return p.seconds ?? null; };
const v = t.sound.filter((r) => r.kind === "line");
const plays = v.filter((r) => r.action === "play").map((r) => ({ ...r, man: r.key.replace("line:", ""), s: secs(r) })).map((r) => ({ ...r, end: r.s === null ? r.tick : r.tick + Math.ceil(r.s * hz) }));
console.log(`night ends tick ${t.endedAt}; ${t.sound.length} sound rows; voice rows played ${plays.length}, with a file ${plays.filter((r) => r.s !== null).length}; stops ${v.filter((r) => r.action === "stop").length}; keys ${[...new Set(plays.map((r) => r.key))].join(" ")}`);
const stops = v.filter((r) => r.action === "stop");
let over = [];
for (const man of [...new Set(plays.map((r) => r.man))]) {
  const mine = plays.filter((r) => r.man === man);
  for (let i = 1; i < mine.length; i++) {
    const a = mine[i - 1], b = mine[i];
    if (a.s === null) continue;
    const stopped = stops.find((x) => x.key === a.key && x.tick >= a.tick && x.tick <= b.tick);
    const end = stopped ? Math.min(a.end, stopped.tick + (stopped.fadeTicks ?? 0)) : a.end;
    if (b.tick < end) over.push(`${man}: ${a.id} (tick ${a.tick}, ${a.s} s, to ${a.end}) and ${b.id} at ${b.tick}: ${((end - b.tick) / hz).toFixed(2)} s`);
  }
}
console.log(`one man's row starting before his former row's file has ended: ${over.length}`); for (const o of over) console.log("  " + o);
const f1 = plays.filter((r) => /^F1\./.test(r.id));
console.log(`F1 rows played: ${f1.length}: ${f1.map((r) => `${r.id}@${r.tick}`).join(" ")}`);
for (const r of f1) {
  const sounding = plays.filter((x) => x !== r && x.s !== null && x.tick <= r.tick && x.end > r.tick);
  const next = plays.find((x) => x.man === r.man && x.tick > r.tick);
  const nextAny = plays.find((x) => x.tick > r.tick);
  console.log(`  ${r.id} ${r.man} tick ${r.tick} (${r.s} s, to ${r.end}); sounding at its start: ${sounding.map((x) => x.id).join(" ") || "none"}; his next row ${next ? `${next.id} at ${next.tick}, ${((next.tick - r.tick) / hz).toFixed(2)} s after its start, ${((next.tick - r.end) / hz).toFixed(2)} s after its end` : "none"}; inside the lockout of ${lock} ticks: ${next && next.tick <= r.tick + lock ? "YES" : "no"}; any man's next row ${nextAny ? `${nextAny.id} ${((nextAny.tick - r.end) / hz).toFixed(2)} s after its end` : "none"}`);
}
// any two voice rows of different men sounding together
let both = 0; const pairs = [];
for (let i = 0; i < plays.length; i++) for (let j = i + 1; j < plays.length && plays[j].tick < plays[i].end; j++) if (plays[i].s !== null && plays[j].s !== null && plays[j].man !== plays[i].man) { both++; if (/^F1\./.test(plays[i].id) || /^F1\./.test(plays[j].id)) pairs.push(`${plays[i].id}(${plays[i].man}, to ${plays[i].end}) with ${plays[j].id}(${plays[j].man}) at ${plays[j].tick}: ${((plays[i].end - plays[j].tick) / hz).toFixed(2)} s`); }
console.log(`two men's files sounding together (by the files' lengths): ${both} pairs; with an F1 row among them: ${pairs.length}`); for (const p of pairs) console.log("  " + p);
