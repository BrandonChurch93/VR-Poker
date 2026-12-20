// Read-only verification of saved CLI results; run with node compare.mjs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8').trim();
const rows = read('strict.jsonl').split('\n').map(line => JSON.parse(line));
assert.deepEqual(rows.pop(), {passed:6});
const timing = rows.shift().timing;
assert.match(timing, /THE LIST READ .*635 of 657/);
assert.equal(rows.length, 6);
let deckTicks = 0;
const results = {};
for (const mode of ['capture','autopilot']) {
  const gate = JSON.parse(read(mode+'.json'));
  assert.equal(gate.listRead, timing);
  assert.equal(gate.mode, mode);
  assert.deepEqual(gate.nights.map(n=>n.seed), [1987,1988,1989]);
  results[mode] = gate.nights.map(({mode:actual, ...n}) => {
    assert.equal(actual, mode);
    const s = rows.find(r=>r.seed===n.seed && r.mode===mode);
    // Strict observes the initial world before step(1); gate observes only after step(1).
    assert.ok(s && s.first===0 && s.counted===s.end+1 && n.cardTicks===n.ticks);
    assert.ok(n.ended && !n.stuck && n.linesSaid>0 && n.happenings>0 && Number.isFinite(n.playerDollars));
    assert.deepEqual([n.cardsWrongAtTick,n.cardsWrong,n.linesTwice,n.threw],[null,null,[],null]);
    assert.deepEqual([n.ticks,n.reason,n.handsPlayed,n.linesSaid,n.longestQuietTicks,n.cardTicks],
      [s.end,s.reason,s.hands,s.lines,s.longestQuiet,s.counted-1]);
    deckTicks += s.counted;
    return {...n, once:s.once, first:s.first};
  });
}
assert.deepEqual(results.capture,results.autopilot);
console.log(JSON.stringify({pairs:3,strictDeckTicks:deckTicks,strictCardObservations:52*deckTicks,
  sameInBothModes:results.capture.map(({seed,reason,handsPlayed,ticks,happenings,playerDollars})=>
    ({seed,reason,handsPlayed,ticks,happenings,playerDollars}))},null,2));
