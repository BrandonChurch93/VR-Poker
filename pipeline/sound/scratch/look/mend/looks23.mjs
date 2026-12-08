#!/usr/bin/env node
// The speaker's look and body through every row he says, over whole nights (the lead's B1512 (4), B1524 (3)).
// Nobody's ear is in this: it reads the men's state after every tick of a night played in node, nothing else.
//
//   node pipeline/sound/looks.mjs [--seeds 1,2,...,10] [--out DIR]
//   node pipeline/sound/looks.mjs --read DIR/looks.sayings.jsonl [--out DIR]     (the counts again, no night played)
//
// Run in the tree to be read (its src/, script/lines.json, public/faces). Nights: night.first, capture, autoplay,
// the sound's list read first (src/sound/testing/listread.ts), so every line has its sound's own length.
// Writes DIR/looks.sayings.jsonl (one line a saying: its runs of [lookAt, action, ticks]) and DIR/looks.checks.txt,
// and prints the four counts of B1524 (3):
//   (a) every saying of a row of LAUGH_ROWS (the lead's B1549 (1): a named list, the rows whose text in the script
//       names a laugh, a giggle, a chuckle, a cackle, a snicker or a snort of laughter, and the cues that play one of
//       them; breaths, sighs, groans, hums and coughs are out). A saying in which the body's action "laugh" never
//       runs FAILS (B1542 (2)). Else the action begins and ends within 12 ticks (0.2 s) of the face's first and last
//       pulse (face file made by the route "pulses": the first and last "beat" of its accents), else of the row's
//       first and last tick; a row with ONE pulse (the lead's B1533 (3)): it begins within 12 ticks of that pulse,
//       ends within 12 ticks of the sound's last tick and is never shorter than 24 ticks. A saying of a row outside
//       the list in which the body's "laugh" runs is counted in a line of its own and not judged; the rows of
//       WATCH_ROWS (the lead's B1556 (2): F1.17 and its cue D2.r04, out of the list, kept in the men's
//       REACTIVE_LAUGH_ROWS until the lead has seen them) are counted by the same bar in a line of their own;
//       the three rows of kind line of LINE_ROWS (the lead's B1560 (3)) are counted and judged in a line of their
//       own: the body's "laugh" begins no later than 12 ticks after the face file's first beat, ends no sooner than
//       12 ticks before its last beat and no later than the last letter's end; a saying in which it never runs fails;
//   (b) a row said to you, the body idle in at least 90% of its ticks: the look is on the seat in at least 60% of them;
//   (c) a row said to the table, the body idle in at least 90% of its ticks, longer than 120 ticks: the look visits the
//       seat and at least one other man, and is on a thing in at most 40% of the ticks;
//   (d) a row said to you or to a man that begins inside one of HANDS_ACTIONS: one unbroken look of at least 30 ticks
//       at that one inside the row's first 120 ticks.
// A count, not a judgement: which actions "take the hands and not the head" is the list below, the lead's three.
//
// "The body's laugh" (the lead's B1651 (4)): where the tree holds the men's own function laughWholeAt
// (src/scenes/men/laughs.ts), every tick of a saying is read by it: true while the man's action is "laugh" or the
// laugh is laid over his action at its whole size (its falling end is not counted). The saying then carries
// `whole`: { from, to, ticks } (first true tick, the tick after the last, how many were true) or null, and (a), the
// watch line, the three line rows and the rows outside the list are counted by it. On a tree without the function,
// and for sayings saved before it, the runs of the action "laugh" are read as before. The first line of the counts
// says which reading it was. The function reads the men's rule, not the drawn body (STATED by the men's builder).
import { register } from "tsx/esm/api";
import { pathToFileURL } from "node:url";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export const MEN = ["Sal", "Vince", "Donnie"];
/** The rows check (a) holds, by the script's field text (the lead's B1549 (1)). Sound rows, then the cues that play one of them. */
export const LAUGH_ROWS = ["F1.01", "F1.02", "F1.03", "F1.04", "F1.05", "F1.31", "F1.32", "F1.33", "F1.34", "F1.35", "D2.106",
  "B2.r01", "B6.r01", "C10.r01", "D1.r01", "D1.r02", "D1.r03", "D2.r02", "G5.r01"];
/** Out of the list, counted by the bar of (a) in a line of their own (the lead's B1556 (2)). */
export const WATCH_ROWS = ["F1.17", "D2.r04"];
/** Rows of kind line whose sound begins with a stretch with no letter, judged by the bar of B1560 (3) in a line of their own. */
export const LINE_ROWS = ["D2.10", "D2.38", "D2.78"];
/** The words of B1549 (1), read in a row's field text. */
export const LAUGH_WORDS = /laugh|giggl|chuckl|cackl|snicker/i;
export const HANDS_ACTIONS = ["shuffle", "deal", "push the pot"];
export const BAR = { idleShare: 0.9, laughWithinTicks: 12, laughLeastTicks: 24, seatShare: 0.6, tableLongerThanTicks: 120, thingShare: 0.4, glanceTicks: 30, glanceInsideTicks: 120 };

/** The span of a saying's ticks on which the men's laughWholeAt was true: `flags` one a tick from the saying's first tick `firstTick`. Null: never. */
export const wholeSpan = (flags, firstTick) => {
  const first = flags.indexOf(true);
  if (first < 0) return null;
  return { from: firstTick + first, to: firstTick + flags.lastIndexOf(true) + 1, ticks: flags.filter(Boolean).length };
};

/** By which reading the sayings hold the body's laugh: "laughWholeAt" (every saying carries `whole`), "action" (none does) or "mixed". */
export const readingOf = (sayings) => {
  const n = sayings.filter((s) => s.whole !== undefined).length;
  return n === 0 ? "action" : n === sayings.length ? "laughWholeAt" : "mixed";
};

/** Where a look is: "man", "seat", "thing" or "none". */
export const lookKind = (l) => (MEN.includes(l) ? "man" : l === "You" ? "seat" : l === "none" ? "none" : "thing");

/** The four checks of one saying. Each is null when the saying is outside the check, else { ok, ... }. */
export const checksOf = (s, row, face) => {
  const ticks = s.runs.reduce((a, r) => a + r[2], 0);
  const share = (p) => s.runs.filter(p).reduce((a, r) => a + r[2], 0) / (ticks || 1);
  const idle = share((r) => r[1] === "idle") >= BAR.idleShare;
  const out = { a: null, b: null, c: null, d: null, outside: null, watch: null, line: null };
  let at = s.firstTick, from = null, to = null;
  for (const [, action, n] of s.runs) { if (action === "laugh") { from ??= at; to = at + n; } at += n; }
  // The men's own function was read on every tick of this saying (B1651 (4)): it stands, the runs of the action do not.
  if (s.whole !== undefined) { from = s.whole ? s.whole.from : null; to = s.whole ? s.whole.to : null; }
  const beats = face?.made?.route === "pulses" ? (face.accents ?? []).filter((x) => x[0] === "beat") : [];
  const listed = LAUGH_ROWS.includes(s.row), watched = WATCH_ROWS.includes(s.row);
  if (LINE_ROWS.includes(s.row)) {
    const hz = face?.hz ?? 60, tick = (frame) => Math.round((frame * 60) / hz);
    const all = (face?.accents ?? []).filter((x) => x[0] === "beat"), words = face?.words ?? [];
    const want = { firstBeat: all.length ? tick(all[0][1]) : null, lastBeat: all.length ? tick(all[all.length - 1][1]) : null, lastLetter: words.length ? tick(words[words.length - 1][1]) : null };
    out.line = from === null || want.firstBeat === null || want.lastLetter === null ? { ok: false, never: from === null, from, to, want }
      : { ok: from <= want.firstBeat + BAR.laughWithinTicks && to >= want.lastBeat - BAR.laughWithinTicks && to <= want.lastLetter, never: false, from, to, want };
  } else if (!listed && !watched) { if (from !== null) out.outside = { from, to }; }
  else {
    const tick = (beat) => Math.round((beat[1] * 60) / face.hz);
    const want = beats.length > 1 ? { from: tick(beats[0]), to: tick(beats[beats.length - 1]), by: "pulses" }
      : beats.length === 1 ? { from: tick(beats[0]), to: face.seconds ? Math.round(face.seconds * 60) : s.rowTicks, by: "one pulse", least: BAR.laughLeastTicks }
      : { from: 0, to: s.rowTicks, by: "row" };
    out[listed ? "a" : "watch"] = from === null ? { ok: false, never: true, from, to, want }
      : { ok: Math.abs(from - want.from) <= BAR.laughWithinTicks && Math.abs(to - want.to) <= BAR.laughWithinTicks && to - from >= (want.least ?? 0), never: false, from, to, want };
  }
  const said = row?.to;
  if (said === "you" && idle) { const seat = share((r) => r[0] === "You"); out.b = { ok: seat >= BAR.seatShare, seat }; }
  if (said === "the table" && idle && s.rowTicks > BAR.tableLongerThanTicks) {
    const seat = s.runs.some((r) => r[0] === "You"), man = s.runs.some((r) => MEN.includes(r[0]) && r[0] !== s.man), thing = share((r) => lookKind(r[0]) === "thing");
    out.c = { ok: seat && man && thing <= BAR.thingShare, seat, man, thing };
  }
  const one = said === "you" ? "You" : MEN.includes(said) && said !== s.man ? said : null;
  if (one && HANDS_ACTIONS.includes(s.runs[0]?.[1])) {
    let t = 0, run = 0, best = 0;
    for (const [look, , n] of s.runs) { const inside = Math.max(0, Math.min(n, BAR.glanceInsideTicks - t)); run = look === one ? run + inside : 0; best = Math.max(best, run); t += n; if (inside < n) run = 0; }
    out.d = { ok: best >= BAR.glanceTicks, glance: best, one, action: s.runs[0][1] };
  }
  return out;
};

/** Plays the nights and returns every saying. */
export const count = async (seeds, root = process.cwd()) => {
  register();
  const at = (p) => pathToFileURL(join(root, p)).href;
  const { readTheList } = await import(at("src/sound/testing/listread.ts"));
  await readTheList();
  const { startNight } = await import(at("src/capture/worldtake.ts"));
  // The men's own reading of the body's laugh, where the tree holds it (B1651 (4)); k: the puppet's step in ticks.
  let laughWholeAt = null, k = 4;
  if (existsSync(join(root, "src/scenes/men/laughs.ts"))) {
    const laughs = await import(at("src/scenes/men/laughs.ts"));
    if (typeof laughs.laughWholeAt === "function") {
      laughWholeAt = laughs.laughWholeAt;
      const { config } = await import(at("src/core/config.ts"));
      k = config.clock.tickHz / config.clock.puppetStepHz;
    }
  }
  const done = [];
  for (const seed of seeds) {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true }), w = () => night.engine.world;
    let t = 0; const open = {};
    const shut = (man) => { if (open[man]) { const s = open[man]; if (laughWholeAt) s.whole = wholeSpan(s.flags, s.firstTick); delete s.flags; done.push(s); delete open[man]; } };
    while (!w().game.over && t < 60 * 60 * 90) {
      night.engine.step(1); t++;
      for (const man of MEN) {
        const m = w().men[man];
        if (!m.lineId) { shut(man); continue; }
        const key = m.lineId + "@" + m.lineSince;
        if (open[man]?.key !== key) { shut(man); open[man] = { seed, man, row: m.lineId, key, since: m.lineSince - night.startTick, firstTick: t + night.startTick - m.lineSince, rowTicks: m.lineUntil - m.lineSince, runs: [], flags: [] }; }
        const runs = open[man].runs, last = runs[runs.length - 1], look = m.lookAt ?? "none";
        if (last && last[0] === look && last[1] === m.action) last[2]++; else runs.push([look, m.action, 1]);
        if (laughWholeAt) open[man].flags.push(laughWholeAt(m, w().tick, k) === true);
      }
    }
    for (const man of MEN) shut(man);
  }
  return done;
};

/** The text of the four counts. */
export const report = (sayings, root = process.cwd()) => {
  const script = Object.fromEntries(JSON.parse(readFileSync(join(root, "script/lines.json"), "utf8")).map((r) => [r.id, r]));
  const faces = {}; const face = (id) => { if (!(id in faces)) { try { faces[id] = JSON.parse(readFileSync(join(root, "public/faces", id + ".json"), "utf8")); } catch { faces[id] = null; } } return faces[id]; };
  const by = { a: {}, b: {}, c: {}, d: {} }, outside = {}, watch = {}, line = {};
  for (const s of sayings) { const c = checksOf(s, script[s.row], face(s.row)); for (const k of "abcd") if (c[k]) (by[k][s.row + " " + s.man] ??= []).push(c[k]); if (c.outside) (outside[s.row + " " + s.man] ??= []).push(c.outside); if (c.watch) (watch[s.row + " " + s.man] ??= []).push(c.watch); if (c.line) (line[s.row + " " + s.man] ??= []).push(c.line); }
  const pct = (x) => Math.round(100 * x) + "%";
  const show = {
    a: (l) => { const ran = l.filter((x) => !x.never), never = l.length - ran.length;
      return `${never ? `the body's "laugh" never runs in ${never}; ` : ""}${ran.length ? `body "laugh" ticks ${Math.min(...ran.map((x) => x.from))}-${Math.max(...ran.map((x) => x.from))} to ${Math.min(...ran.map((x) => x.to))}-${Math.max(...ran.map((x) => x.to))}; ` : ""}wanted ${l[0].want.from} to ${l[0].want.to} (${l[0].want.by})`; },
    b: (l) => `seat ${pct(Math.min(...l.map((x) => x.seat)))} to ${pct(Math.max(...l.map((x) => x.seat)))} of the ticks`,
    c: (l) => `seat visited in ${l.filter((x) => x.seat).length}, another man in ${l.filter((x) => x.man).length}, thing ${pct(Math.min(...l.map((x) => x.thing)))} to ${pct(Math.max(...l.map((x) => x.thing)))}`,
    d: (l) => `longest look at ${[...new Set(l.map((x) => x.one))].join("/")} in the first ${BAR.glanceInsideTicks} ticks: ${Math.min(...l.map((x) => x.glance))} to ${Math.max(...l.map((x) => x.glance))} ticks; begins in ${[...new Set(l.map((x) => x.action))].join("/")}`,
  };
  const lines = [`sayings ${sayings.length}, rows ${new Set(sayings.map((s) => s.row + s.man)).size}, nights ${new Set(sayings.map((s) => s.seed)).size}, ticks ${sayings.reduce((a, s) => a + s.runs.reduce((b, r) => b + r[2], 0), 0)}; the body's laugh read by ${{ laughWholeAt: "the men's laughWholeAt on every tick", action: 'the runs of the action "laugh"', mixed: "BOTH (some sayings by laughWholeAt, some by the action): not one count" }[readingOf(sayings)]}`];
  const totals = {};
  for (const k of "abcd") {
    const rows = Object.entries(by[k]).map(([name, l]) => ({ name, l, bad: l.filter((x) => !x.ok).length })).sort((x, y) => y.bad - x.bad || x.name.localeCompare(y.name, "en", { numeric: true }));
    const n = rows.reduce((a, r) => a + r.l.length, 0), bad = rows.reduce((a, r) => a + r.bad, 0);
    totals[k] = { sayings: n, failing: bad, rows: rows.length, rowsFailing: rows.filter((r) => r.bad).length };
    const never = k === "a" ? rows.filter((r) => r.l.every((x) => x.never)) : [];
    if (k === "a") totals.a.neverRows = never.map((r) => r.name);
    lines.push(`(${k}) ${n} sayings of ${rows.length} rows in the check: ${bad} sayings fail it, in ${totals[k].rowsFailing} rows${k === "a" ? `; the body's "laugh" never runs in ${rows.reduce((a, r) => a + r.l.filter((x) => x.never).length, 0)} sayings, and in no saying of ${never.length} rows` : ""}`);
    for (const r of rows) lines.push(`    ${r.name.padEnd(15)} ${String(r.bad).padStart(3)} of ${String(r.l.length).padStart(3)} fail | ${show[k](r.l)}`);
    if (k === "a") {
      const w = Object.entries(watch).sort((x, y) => x[0].localeCompare(y[0], "en", { numeric: true }));
      totals.a.watch = { sayings: w.reduce((n, [, l]) => n + l.length, 0), failing: w.reduce((n, [, l]) => n + l.filter((x) => !x.ok).length, 0), rows: w.map(([name]) => name) };
      lines.push(`    out of the list, by the same bar, in a line of their own (${WATCH_ROWS.join(", ")}): ${totals.a.watch.sayings} sayings of ${w.length} rows, ${totals.a.watch.failing} fail`);
      for (const [name, l] of w) lines.push(`        ${name.padEnd(15)} ${String(l.filter((x) => !x.ok).length).padStart(3)} of ${String(l.length).padStart(3)} fail | ${show.a(l)}`);
      const li = Object.entries(line).sort((x, y) => x[0].localeCompare(y[0], "en", { numeric: true }));
      totals.a.line = { sayings: li.reduce((n, [, l]) => n + l.length, 0), failing: li.reduce((n, [, l]) => n + l.filter((x) => !x.ok).length, 0), rows: li.map(([name]) => name) };
      lines.push(`    rows of kind line, by the bar of B1560 (3), in a line of their own (${LINE_ROWS.join(", ")}): ${totals.a.line.sayings} sayings of ${li.length} rows, ${totals.a.line.failing} fail`);
      for (const [name, l] of li) { const ran = l.filter((x) => !x.never), never = l.length - ran.length, w = l[0].want;
        lines.push(`        ${name.padEnd(15)} ${String(l.filter((x) => !x.ok).length).padStart(3)} of ${String(l.length).padStart(3)} fail | ${never ? `the body's "laugh" never runs in ${never}; ` : ""}${ran.length ? `body "laugh" ticks ${Math.min(...ran.map((x) => x.from))}-${Math.max(...ran.map((x) => x.from))} to ${Math.min(...ran.map((x) => x.to))}-${Math.max(...ran.map((x) => x.to))}; ` : ""}beats ${w.firstBeat} to ${w.lastBeat}, last letter ends ${w.lastLetter}`); }
      const o = Object.entries(outside).sort((x, y) => x[0].localeCompare(y[0], "en", { numeric: true }));
      totals.a.outside = { sayings: o.reduce((n, [, l]) => n + l.length, 0), rows: o.map(([name]) => name) };
      lines.push(`    outside the list, counted and not judged: the body's "laugh" runs in ${totals.a.outside.sayings} sayings of ${o.length} rows${o.length ? ": " + o.map(([name, l]) => `${name} ${l.length}`).join(", ") : ""}`);
    }
  }
  return { text: lines.join("\n") + "\n", totals };
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
  const seeds = arg("seeds", "1,2,3,4,5,6,7,8,9,10").split(",").map(Number), out = arg("out", null);
  const read = arg("read", null);
  const sayings = read ? readFileSync(read, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : await count(seeds);
  const r = report(sayings);
  if (out) { mkdirSync(out, { recursive: true }); if (!read) writeFileSync(join(out, "looks.sayings.jsonl"), sayings.map((s) => JSON.stringify(s)).join("\n") + "\n"); writeFileSync(join(out, "looks.checks.txt"), r.text); }
  console.log(r.text.split("\n").filter((l) => !l.startsWith("    ")).join("\n"));
  process.exit(0);
}
