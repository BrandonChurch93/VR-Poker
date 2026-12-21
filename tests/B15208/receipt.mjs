// Offline only: no game modules, requests, browser or media processing.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

const blob = path => execFileSync("git", ["--no-lazy-fetch", "show", path], { maxBuffer: 16 << 20 });
const json = path => JSON.parse(blob(path));
const sha = bytes => createHash("sha256").update(bytes).digest("hex");
const visitor = "7dfc7a02b1:deliver/looks/B15040/";
const m = "6ab0e8c78:deliver/looks/B15163/";
const k = "230124b23:deliver/looks/";
const lists = ["df7cd43343", "857045c7e", "12ae87145"].map(r => blob(r + ":public/audio/manifest.json"));
for (const bytes of lists) assert.equal(sha(bytes), "60d0b0e2e7afceccb073d47b763ac649ac61261e0c2e0b62c8e1078801c8870a");
const { items } = JSON.parse(lists[0]);
const lineRows = take => take.slices.talk.flatMap(([, t]) => t.started.filter(l => l.what === "line"));
function audit(label, events, rows, end) {
  const plays = events.filter(e => e.kind === "line");
  const words = [], missed = [], outside = [];
  let observed = 0;
  for (const e of plays) {
    assert.deepEqual([e.action, !!e.silent, e.rate, e.offsetTicks, e.take], ["play", false, 1, 0, 0]);
    const item = items[e.id];
    assert.equal(item.kind, "line");
    const duration = 60 * item.pieces[0].seconds;
    const match = rows.filter(r => r.lineId === e.id && r.startTick === e.tick);
    assert.ok(match.length <= 1);
    if (match.length) {
      observed++;
      const r = match[0];
      assert.deepEqual([e.key, r.cutTick, !!r.notLoaded], ["line:" + r.speaker, null, false]);
      const booked = r.endTick - r.startTick;
      if (booked !== Math.round(duration)) missed.push([e.id, booked, Math.round(duration)]);
    }
    if (e.tick + duration > end) outside.push(e.id);
    assert.ok(item.timing.words.length);
    for (const w of item.timing.words) {
      assert.ok(w.end > w.start);
      words.push({ e, w: w.w, a: e.tick + 60 * w.start, b: e.tick + 60 * w.end });
    }
  }
  assert.equal(observed, rows.length);
  const collisions = [];
  for (const [i, a] of words.entries()) for (const b of words.slice(i + 1)) {
    if (a.e === b.e) continue;
    const span = Math.min(a.b, b.b) - Math.max(a.a, b.a);
    if (span > 1e-6) collisions.push([a.e.key, a.w, b.e.key, b.w, +span.toFixed(3)]);
  }
  console.log(label, JSON.stringify({ plays: plays.length, observed, unknown: plays.length - observed,
    words: words.length, missed, collisions, outside }));
  return [plays.length, observed, missed, collisions, outside];
}
const [before, after] = ["before", "after"].map(p => json(visitor + "state." + p + ".json"));
const v = json(visitor + "visitor.json");
assert.deepEqual([v.whole, v.passed, after.mode, after.seed, after.shop.bought.length], [true, true, "live", 1987, 0]);
const live = [...before.talk.speaking, ...after.talk.speaking];
assert.deepEqual(live.map(r => [r.lineId, r.startTick, r.endTick]), [["E1.01", 0, 239], ["A1.06", 9572, 9766]]);
assert.deepEqual(audit("visitor", after.sound.events, live, after.tick), [50, 2, [], [], ["A1.06"]]);

const mr = json(m + "phase6.menu-in-hand.s15163.take.json.record.json");
assert.deepEqual([mr.lineTiming.fromFiles, mr.lineTiming.rows, mr.faults], [6, 6, []]);
const published = blob(m + "lines.tsv").toString().trim().split("\n").map(l => l.split("\t"))
  .filter(r => r[0] === "menu-in-hand").map(r => [r[1], r[2], +r[5], +r[6]]);
assert.equal(published.length, 6);
for (const [id,, start, end] of published) assert.equal(end - start, Math.round(items[id].pieces[0].seconds * 60));
console.log("M published", JSON.stringify(published));
if (process.argv[2]) {
  const bytes = readFileSync(process.argv[2]);
  assert.equal(sha(bytes), mr.takeSha256);
  const take = JSON.parse(bytes), rows = lineRows(take);
  assert.deepEqual(rows.map(r => [r.lineId, r.speaker, r.startTick, r.endTick]), published);
  assert.deepEqual(audit("M full", take.sound, rows, take.ticks), [6, 6, [], [], []]);
  assert.deepEqual(audit("M select", take.sound.filter(e => e.tick < 1410),
    rows.filter(r => r.startTick < 1410), 1410), [5, 5, [], [], []]);
} else console.log("Private M audio-event check NOT RUN; published schedule only");

const raw = gunzipSync(blob(k + "B15130/phase6.menu-in-hand.s1987.take.json.gz"));
const movie = json(k + "B15135/B15135-menu.mp4.record.json");
assert.equal(sha(raw), movie.take.sha256);
assert.deepEqual([movie.from, movie.frames, movie.fps], [0, 600, 30]);
const cold = JSON.parse(raw);
assert.deepEqual(audit("K full", cold.sound, lineRows(cold), cold.ticks),
  [4, 4, [["E3.04",84,118], ["G1.01",368,376], ["A1.01",72,59], ["A1.10",132,140]],
    [["line:Donnie","seat.","line:Sal","House",8.22]], []]);
