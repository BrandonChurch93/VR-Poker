// node tests/B15158/clock.mjs — offline fixtures only; no take, replay, mix or render.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { fromSrc } from "../../tools/lib/src.mjs";
import { buildPhase6Take, phase6TimingOf, preparePhase6Timing } from "../../tools/phase6takes.mjs";

// The tuples are [line, startTick, endTick] from the two saved talk.started tracks.
// B15130 bb96209c691cf4a553a01f18189377c804704a86 (silent-length capture)
// B15145 fb928f50a3ffc144ce44858a5ba6d1749f9f4b6e (list-read capture)
const track = (ticks, lines) => ({
  startTick: 0, clock: { tickHz: 60 }, ticks,
  slices: { talk: [[0, { started: [] }], ...lines.map(([lineId,startTick,endTick,what="line"]) =>
    [startTick + 1, { started:[{ lineId,startTick,endTick,what }] }])] },
});
const old = track(2242, [
  ["E3.04",12,96], ["G1.01",102,470], ["A1.01",470,542], ["G4.21",1147,1359],
  ["A1.10",1359,1491], ["G4.22",1647,1719], ["C11.01",1737,1809], ["A1.11",1827,1983],
]);
const timed = track(2290, [
  ["E3.04",12,130], ["A1.01",130,189], ["G1.01",220,596], ["A1.10",956,1096],
  ["G4.21",1195,1419], ["A1.11",1496,1634], ["G4.22",1695,1862], ["C11.01",1862,1919],
]);
const { countTimed } = await fromSrc("sound", "testing", "listread.ts");
assert.equal(countTimed().linesTimed, 0, "guarded imports must not warm the sound loader");
const cold = await preparePhase6Timing({ list:false });
assert.equal(cold.unavailable,null);
assert.match(phase6TimingOf(old,cold).faults.join(),/silent lengths/);
// Unknown shot is a second barrier against recording if the conflict guard regresses.
await assert.rejects(buildPhase6Take("not-a-shot",{ list:false, checkSound:true }), /cannot be combined/);
const cli = fileURLToPath(new URL("../../tools/phase6takes.mjs",import.meta.url));
const conflict = spawnSync(process.execPath,[cli,"--shot","not-a-shot","--silent-lengths","--check-sound"],{encoding:"utf8"});
assert.equal(conflict.status,2);
assert.match(conflict.stderr,/cannot be combined/);
const clock = await preparePhase6Timing();
await assert.rejects(preparePhase6Timing({list:false}),/already read/);
assert.equal(phase6TimingOf(old,cold).lineTiming.withFile,0);
const load = path => JSON.parse(readFileSync(new URL("../../"+path,import.meta.url),"utf8"));
const items = load("public/audio/manifest.json").items;
const catalog = load("script/lines.json");
const absent = catalog.filter(r => !items[r.id]).map(({id,kind})=>({id,kind}));
assert.equal(absent.length,22);
assert(absent.every(r=>r.kind==="sound"));
assert.deepEqual(clock.unavailable,absent);
assert.equal(clock.read.linesTimed,catalog.length-absent.length);
const oldCheck = phase6TimingOf(old,clock);
assert.equal(oldCheck.lineTiming.offFile.length,8);
assert(oldCheck.faults.some(f=>f.includes("G4.22") && f.includes("72") && f.includes("167")));
const good = phase6TimingOf(timed,clock);
assert.deepEqual(good.faults,[]);
assert.equal(good.lineTiming.fromFiles,8);
assert.deepEqual(good.lineTiming.beyondTake,[]);
const earlyEnd = phase6TimingOf({ ...timed,ticks:1890 },clock);
assert.equal(earlyEnd.lineTiming.fromFiles,8);
assert.deepEqual(earlyEnd.lineTiming.beyondTake,[{id:"C11.01",fileEnd:1919,takeEnd:1890}]);
const unavailable = track(300,[["G4.22",0,167],["F1.17",190,262,"sound"]]);
const wordless = phase6TimingOf(unavailable,clock);
assert.deepEqual(wordless.lineTiming.noFile,["F1.17"]);
assert.equal(wordless.lineTiming.fromFiles,1);
assert.deepEqual(wordless.faults,[]);
for (const bad of [undefined,0,NaN,Infinity]) {
  const partial = phase6TimingOf(timed,{ ...clock,secondsOf:id=>id==="G4.22" ? bad : clock.secondsOf(id) });
  assert.equal(partial.lineTiming.fromFiles,7);
  assert.deepEqual(partial.lineTiming.noFile,["G4.22"]);
  assert(partial.faults.some(f=>f.includes("G4.22")));
}
assert(phase6TimingOf(track(1,[]),clock).faults.length);
const lengths = timed.slices.talk.flatMap(([,t])=>t.started.map(l=>({
  id:l.lineId, seconds:items[l.lineId].pieces[0].seconds, ticks:l.endTick-l.startTick,
})));
for (const l of lengths) assert.equal(l.ticks,Math.round(l.seconds*60));
console.log(JSON.stringify({ loader:clock.read, missing:absent, conflictExit:conflict.status,
  previousOffFile:oldCheck.lineTiming.offFile, timed:lengths, truncated:earlyEnd.lineTiming.beyondTake,
  unshippedSound:wordless.lineTiming.noFile, result:"guards passed; no recording generated" },null,2));
