// B3628 (1): the check "one sound, no hole" beside a rule that does not count slivers. No call; writes nothing in the tree.
// A sounding part counts only if it lasts at least N s or its loudest sample stands within M dB of the take's peak.
// Read: every shipped row of kind one (the take the list names), the held rows' takes, and any file named on the command line.
import fs from "node:fs";
import path from "node:path";
const root = "/home/user/workspace/VR-Poker";
const { soundingParts, peak, db, checkOne, checkOneKept, strayTicks, PIECE_MIN_SECONDS } = await import(`${root}/tools/lib/audiochecks.mjs`);
const { decode } = await import(`${root}/pipeline/sound/lib/files.mjs`);
const { checksFor } = await import(`${root}/pipeline/sound/lib/shape.mjs`);
const cfg = JSON.parse(fs.readFileSync(`${root}/config/showcase.json`, "utf8")).elevenlabs.checks;
const sounds = JSON.parse(fs.readFileSync(`${root}/sound/sounds.json`, "utf8")).sounds;
const list = JSON.parse(fs.readFileSync(`${root}/public/audio/manifest.json`, "utf8"));
const N = [0.02, 0.03, 0.05];
const M = [20, 23, 24, 27, 30, 33, 36, 39];
const partsOf = (mono, rate, checks) => {
  const top = peak(mono);
  return soundingParts(mono, rate, checks).map((p) => {
    let pk = 0;
    for (let i = Math.round(p.start * rate); i < Math.min(mono.length, Math.round(p.end * rate)); i++) pk = Math.max(pk, Math.abs(mono[i]));
    return { ...p, seconds: p.end - p.start, under: db(top) - db(pk) };
  });
};
const worst = (parts) => { let w = 0; for (let i = 1; i < parts.length; i++) w = Math.max(w, parts[i].start - parts[i - 1].end); return w; };
const read = (label, file, row) => {
  const d = decode(file);
  const checks = checksFor(row, cfg, path.basename(file));
  const allowed = checks.oneSilenceMaxSeconds;
  const parts = partsOf(d.mono, d.rate, checks);
  const old = checkOne(d.mono, d.rate, checks)[0];
  const kept = checkOneKept(d.mono, d.rate, checks)[0];
  const short = parts.filter((p) => p.seconds < 0.05 - 1e-9);
  const cells = [];
  for (const n of N) for (const m of M) {
    let c = parts.filter((p) => p.seconds >= n - 1e-9 || p.under <= m + 1e-9);
    const whole = worst(c);
    // The stray ticks of kit/addenda/008, section 3.2, as strayTicks of tools/lib/audiochecks.mjs reads them, on the parts that count.
    let trimmed = 0;
    for (;;) {
      let at = -1;
      for (let i = 1; i < c.length; i++) if (c[i].start - c[i - 1].end > allowed + 1e-9) at = i;
      if (at < 0) break;
      if (!c.slice(at).every((p) => p.seconds < PIECE_MIN_SECONDS - 1e-9)) break;
      trimmed += c.length - at;
      c = c.slice(0, at);
    }
    const w = worst(c);
    cells.push({ n, m, parts: c.length, whole, trimmed, worst: w, pass: c.length > 0 && w <= allowed + 1e-9 });
  }
  return { label, file: path.basename(file), seconds: d.mono.length / d.rate, allowed, parts: parts.length, old: worst(parts), oldPass: old.pass, keptPass: kept.pass, keptDetail: kept.pass !== old.pass ? kept.detail : "", short: short.length, shortQuietest: short.length ? Math.max(...short.map((p) => p.under)) : null, shortLoudest: short.length ? Math.min(...short.map((p) => p.under)) : null, cells, list: parts };
};
const out = [];
const entries = list.record.sfx.filter((e) => e.kind === "one");
const seen = new Set();
for (const e of entries) {
  const key = `${e.row}/${e.take_file}`;
  if (seen.has(key)) continue;
  seen.add(key);
  const row = sounds.find((s) => s.id === e.row);
  out.push(read(`shipped ${e.id}`, `${root}/audio/sfx/source/${e.take_file}`, row));
}
for (const f of process.argv.slice(2)) {
  const id = path.basename(f).replace(/\.take\d.*$/, "");
  out.push(read(`not shipped ${id}`, f, sounds.find((s) => s.id === id)));
}
const t3 = (x) => x.toFixed(3);
const head = ["row", "take file", "allowed s", "parts", "parts under 0.05 s", "their peaks under the take's peak, dB (loudest to quietest)", "longest silence now, s", "check now", ...N.flatMap((n) => M.map((m) => `N ${n} M ${m}: longest silence, s / reads`))];
const lines = [head.join("\t")];
for (const r of out) lines.push([r.label, r.file, r.allowed, r.parts, r.short, r.short ? `${r.shortLoudest.toFixed(1)} to ${r.shortQuietest.toFixed(1)}` : "", t3(r.old), r.oldPass ? "PASS" : r.keptPass ? "PASS with stray ticks trimmed" : "FAIL", ...r.cells.map((c) => `${t3(c.worst)}${c.trimmed ? ` (${c.trimmed} stray ticks trimmed; ${t3(c.whole)} whole)` : ""} ${c.pass ? "PASS" : "FAIL"}${c.pass !== (r.oldPass || r.keptPass) ? " TURNS" : ""}`)].join("\t"));
fs.writeFileSync("/tmp/look/mend/b3628/slivers.tsv", lines.join("\n") + "\n");
fs.writeFileSync("/tmp/look/mend/b3628/slivers.json", JSON.stringify(out, null, 1));
console.log(`${out.length} takes read; shipped rows of kind one: ${entries.length} entries, ${seen.size} takes`);
for (const n of N) for (const m of M) {
  const turns = out.filter((r) => r.label.startsWith("shipped") && r.cells.find((c) => c.n === n && c.m === m).pass !== (r.oldPass || r.keptPass));
  const third = out.find((r) => r.file === "rocket.launch.take1.third.wav")?.cells.find((c) => c.n === n && c.m === m);
  const moved = out.filter((r) => r.label.startsWith("shipped") && Math.abs(r.cells.find((c) => c.n === n && c.m === m).whole - r.old) > 1e-9);
  console.log(`N ${n} s, M ${m} dB: shipped rows that turn: ${turns.length}${turns.length ? ` (${turns.map((r) => r.label.slice(8)).join(", ")})` : ""}; shipped rows whose longest silence reads otherwise: ${moved.length}; the third take: ${third ? `${t3(third.worst)} s ${third.pass ? "PASS" : "FAIL"}` : "not read"}`);
}
