// Read two committed reporter outputs only. No game imports, workspace inputs or network.
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";
import { stripVTControlCharacters } from "node:util";

const evidence = "5e60bb0a00d9c1d98239785981ad5b16cfa0bedf:deliver/looks/B14875/";
function read(name) {
  return execFileSync("git", ["show", evidence + name], {
    encoding: "utf8", env: { ...process.env, GIT_NO_LAZY_FETCH: "1" },
  });
}
const log = stripVTControlCharacters(read("P2.log")).split(/\r?\n/);
function lineOf(match) {
  const hits = log.flatMap((line, i) => match(line) ? [i] : []);
  assert.equal(hits.length, 1, "missing or ambiguous P2.log match");
  return hits[0];
}
const table = JSON.parse(read("P2.json")).testResults.filter(r => r.name.endsWith("/shop.takeoff-table.test.ts"));
assert.equal(table.length, 1);
const nights = table[0].assertionResults.filter(a => /^seed \d+'s night to its end,/.test(a.title));
assert.equal(nights.length, 10);
const rows = [];
let total = 0, late = 0, unserved = 0;
for (const a of nights) {
  const seed = Number(a.title.split(" ")[1].split("'")[0]);
  const prefix = "MEASURED removal night ";
  const summary = lineOf(l => l.startsWith(prefix) && JSON.parse(l.slice(prefix.length)).seed === seed);
  const n = JSON.parse(log[summary].slice(prefix.length));
  assert.equal(n.byGuard, 0);
  assert.equal(n.late, a.failureMessages.length);
  total += n.orders;
  unserved += n.unserved;
  late += n.late;
  const own = lineOf(l => l.startsWith("MEASURED the longest total stand, seed " + seed + "'s night,") &&
    l.includes("tests/shop.takeoff-table.test.ts"));
  const other = lineOf(l => l.startsWith("MEASURED seed " + seed + ", " + n.ticks + " ticks: " +
    n.orders + " orders; left unserved " + n.unserved + " (with buy.short "));
  for (const message of a.failureMessages) {
    const first = message.split("\n")[0];
    const i = lineOf(l => l === first);
    assert.ok(log[i-1].includes("shop.takeoff-table.test.ts") && log[i-1].includes(a.title));
    const [,item,id,start,b,f,result,end,len] = first.match(
      /^AssertionError: (\w+) \((order_\d+)\): from (\d+), (\d+) behind others, (\d+) first, (served|gone unserved) at (\d+): expected (\d+) to be less than or equal to 5400$/);
    assert.equal(+b + +f, +end - +start);
    assert.ok(+len === +end - +start && +len > 5400);
    if (result === "served") continue;
    assert.ok(+end < n.ticks);
    const direct = log[own].includes("with no serve " + len + " ticks ") &&
      log[own].includes(item + " (" + id + "), pressed on tick " + start + ", left for want of dollars on tick " + end + ";");
    const phase = log[other].match(new RegExp("\\b" + item + " from " + start + " left " + end + " (\\w+) event\\b"))[1];
    const previous = "(order_" + (Number(id.slice(6))-1) + "):";
    const predecessor = a.failureMessages.find(m => m.includes(previous) && m.includes("served at " + (+start + +b) + ":"));
    const priorLine = predecessor ? lineOf(l => l === predecessor.split("\n")[0]) + 1 : null;
    rows.push({ seed, id, item, start, behind: +b, front: +f, end, lastTick: n.ticks,
      direct, standInPhase: phase, assertion: i+1, stand: own+1, night: summary+1, standIn: other+1, priorLine });
  }
}
assert.deepEqual([total,unserved,late,rows.length], [123,18,21,7]);
assert.deepEqual(rows.filter(r => !r.direct).map(r => [r.seed,r.id]), [[1,"order_33"]]);
console.table(rows);
console.log({total, unserved, late, lateUnserved: rows.length,
  alreadyLateBeforeFront: rows.filter(r => r.behind > 5400).length});
