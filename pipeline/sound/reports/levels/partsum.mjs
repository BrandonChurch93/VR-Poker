#!/usr/bin/env node
// B2919 (4): the summary of parts.mjs's records, numbers only. It reads no sound and makes no call.
// usage: node pipeline/sound/reports/levels/partsum.mjs RECORDS.jsonl > SUMMARY.txt
import { readFileSync } from "node:fs";
const file = process.argv[2];
if (!file) { console.error("usage: partsum.mjs RECORDS.jsonl"); process.exit(2); }
const rows = readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const BANDS = ["125-250", "250-500", "500-1k", "1k-2k", "2k-4k", "4k-8k", "8k-16k"];
const s = (v, n = 2) => (v == null || !Number.isFinite(v) ? "  n/a" : (v >= 0 ? "+" : "") + v.toFixed(n));
const u = (v, n = 2) => (v == null || !Number.isFinite(v) ? "n/a" : v.toFixed(n));
const pad = (t, n) => String(t).padEnd(n);
const out = [];
const say = (t = "") => out.push(t);
// The nearer ear is the one that holds more energy with the line at its place on the page.
const near = (r) => (r.page.S1.leftEnergyDb >= r.page.S1.rightEnergyDb ? "left" : "right");
const far = (r) => (near(r) === "left" ? "right" : "left");
const d = (r, road, a, b, key) => r[road][a][key] - r[road][b][key];
say("THE READ BY PARTS (B2919 (4)): why the page and the clip tool's mixer differ by row. Numbers only.");
say(`Records: ${file} (${rows.length} rows). Every render is read before any guard and before the tool's own gain.`);
say("S0 the line alone with no place, the room off; S1 at its place, the room off; S2 at its place, the room on;");
say("S3 the whole take, the room on. page = the page's player on the shipped files; shipped / source = mixTake of");
say("tools/mix.mjs from the shipped files / from the source files. dB throughout; true peak in dBTP.");
say();
say("1. TRUE PEAK AT EACH STAGE");
say(pad("row", 8) + pad("man", 8) + pad("road", 9) + ["S0", "S1", "S2", "S3"].map((x) => pad(x, 9)).join(""));
for (const r of rows) for (const road of ["page", "mixerShipped", "mixerSource"])
  say(pad(r.id, 8) + pad(r.speaker, 8) + pad(road.replace("mixer", "").toLowerCase(), 9) + ["S0", "S1", "S2", "S3"].map((x) => pad(u(r[road][x].truePeakDb, 3), 9)).join(""));
say();
say("2. THE PAGE MINUS THE MIXER FROM THE SOURCE FILES, WHOLE TAKE (S3), AND ITS PARTS (the parts add to the total)");
say("   file   = shipped S0 - source S0: the shipped file against the source file, the level rule the same");
say("   bare   = page S0 - shipped S0: the page's player against the mixer with no place and no room");
say("   place  = (page S1 - S0) - (shipped S1 - S0): the browser's head model against the mixer's own place");
say("   room   = (page S2 - S1) - (shipped S2 - S1)");
say("   under  = (page S3 - S2) - (shipped S3 - S2): what lies under the voice");
say("   stages = (shipped S3 - source S3) - (shipped S0 - source S0): how the two files' difference moves in the mixer");
say(pad("row", 8) + ["total", "file", "bare", "place", "room", "under", "stages"].map((x) => pad(x, 9)).join(""));
const tp = (r, road, st) => r[road][st].truePeakDb;
const parts = [];
for (const r of rows) {
  const p = {
    id: r.id,
    total: tp(r, "page", "S3") - tp(r, "mixerSource", "S3"),
    file: tp(r, "mixerShipped", "S0") - tp(r, "mixerSource", "S0"),
    bare: tp(r, "page", "S0") - tp(r, "mixerShipped", "S0"),
    place: d(r, "page", "S1", "S0", "truePeakDb") - d(r, "mixerShipped", "S1", "S0", "truePeakDb"),
    room: d(r, "page", "S2", "S1", "truePeakDb") - d(r, "mixerShipped", "S2", "S1", "truePeakDb"),
    under: d(r, "page", "S3", "S2", "truePeakDb") - d(r, "mixerShipped", "S3", "S2", "truePeakDb"),
    stages: (tp(r, "mixerShipped", "S3") - tp(r, "mixerSource", "S3")) - (tp(r, "mixerShipped", "S0") - tp(r, "mixerSource", "S0")),
  };
  parts.push(p);
  say(pad(r.id, 8) + ["total", "file", "bare", "place", "room", "under", "stages"].map((k) => pad(s(p[k], 3), 9)).join(""));
}
const span = (k) => `${s(Math.min(...parts.map((p) => p[k])), 3)} to ${s(Math.max(...parts.map((p) => p[k])), 3)}`;
say("over the rows: " + ["total", "file", "bare", "place", "room", "under", "stages"].map((k) => `${k} ${span(k)}`).join("; "));
say();
say("3. WHAT THE PLACE DOES (S1 - S0), EACH ROAD: the true peak, and each ear's energy (the sum of squares)");
say(pad("row", 8) + pad("road", 9) + pad("nearer", 8) + pad("peak", 9) + pad("near E", 9) + pad("far E", 9) + pad("peak-nearE", 11));
for (const r of rows) for (const road of ["page", "mixerShipped"]) {
  const n = near(r), f = far(r);
  const pk = d(r, road, "S1", "S0", "truePeakDb"), ne = d(r, road, "S1", "S0", `${n}EnergyDb`), fe = d(r, road, "S1", "S0", `${f}EnergyDb`);
  say(pad(r.id, 8) + pad(road.replace("mixer", "").toLowerCase(), 9) + pad(n, 8) + pad(s(pk, 3), 9) + pad(s(ne), 9) + pad(s(fe), 9) + pad(s(pk - ne), 11));
}
say("peak-nearE: how far the peak moves apart from the nearer ear's energy; 0 means the wave kept its shape.");
say();
say("4. THE PLACE BY BAND (S1 - S0 of each ear's energy in the band, Hz), THE PAGE; the mixer's line under it");
say(pad("row", 8) + pad("ear", 7) + BANDS.map((b) => pad(b, 9)).join(""));
for (const r of rows) {
  for (const [name, ear] of [["near", near(r)], ["far", far(r)]]) {
    say(pad(r.id, 8) + pad(name, 7) + BANDS.map((_, i) => pad(s(r.page.S1[`${ear}BandsDb`][i] - r.page.S0[`${ear}BandsDb`][i]), 9)).join(""));
  }
  for (const [name, ear] of [["near", near(r)], ["far", far(r)]]) {
    say(pad("", 8) + pad(name === "near" ? "mix n" : "mix f", 7) + BANDS.map((_, i) => pad(s(r.mixerShipped.S1[`${ear}BandsDb`][i] - r.mixerShipped.S0[`${ear}BandsDb`][i]), 9)).join(""));
  }
}
say();
say("5. THE ROOM (S2 - S1) AND WHAT LIES UNDER THE VOICE (S3 - S2): the true peak and the nearer ear's energy");
say(pad("row", 8) + pad("road", 9) + pad("room pk", 9) + pad("room E", 9) + pad("under pk", 10) + pad("under E", 9));
for (const r of rows) for (const road of ["page", "mixerShipped"]) {
  const n = near(r);
  say(pad(r.id, 8) + pad(road.replace("mixer", "").toLowerCase(), 9) + pad(s(d(r, road, "S2", "S1", "truePeakDb"), 3), 9) + pad(s(d(r, road, "S2", "S1", `${n}EnergyDb`)), 9) + pad(s(d(r, road, "S3", "S2", "truePeakDb"), 3), 10) + pad(s(d(r, road, "S3", "S2", `${n}EnergyDb`)), 9));
}
say();
say("6. THE LINE AT ITS PLACE, THE ROOM ON (S2): the page against the mixer from the shipped files");
say(pad("row", 8) + pad("ticks", 7) + pad("nearE p-m", 11) + pad("farE p-m", 10) + pad("near-far page", 15) + pad("near-far mix", 14) + pad("LUFS page", 11) + pad("LUFS mix", 10) + pad("p-m", 7));
for (const r of rows) {
  const n = near(r), f = far(r), p = r.page.S2, m = r.mixerShipped.S2;
  say(pad(r.id, 8) + pad(r.ticks, 7) + pad(s(p[`${n}EnergyDb`] - m[`${n}EnergyDb`]), 11) + pad(s(p[`${f}EnergyDb`] - m[`${f}EnergyDb`]), 10) + pad(s(p[`${n}EnergyDb`] - p[`${f}EnergyDb`]), 15) + pad(s(m[`${n}EnergyDb`] - m[`${f}EnergyDb`]), 14) + pad(u(p.lufs), 11) + pad(u(m.lufs), 10) + pad(s(p.lufs - m.lufs), 7));
}
say("The loudness (LUFS) of a row under 1 s (60 ticks) is moved by the meter's own gate and by the render's length;");
say("the energy is not.");
process.stdout.write(out.join("\n") + "\n");
