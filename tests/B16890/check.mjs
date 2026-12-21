// Run from the repository root: node --test tests/B16890/check.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { execFileSync } from "node:child_process";
import { audit, checkReceipt, edge, fits, reconcile } from "../../tools/gaps-b16890/preflight.mjs";
import { parseCsv } from "../../pipeline/sound/lib/ledger.mjs";

const report = audit();
const { clock, cases } = report.proposals;
const get = (rev, name) => execFileSync("git", ["--no-lazy-fetch", "cat-file", "blob", rev + ":" + name], { encoding: "utf8" });
const config = JSON.parse(get(report.scope.game, "config/showcase.json"));
const csv = get(report.scope.receipts, "audio/LEDGER.csv");

test("snapshot: originals, retained files, missing deliveries and approvals are distinct", () => {
  const { credits, originals, gaps } = report;
  assert.deepEqual([credits.rows, credits.chargedOriginals, credits.total, credits.generalRoom, credits.b4173Room],
    [855, 79, 25486, 914, 513]);
  assert.equal(report.manifestGapsAtGame, 23);
  assert.equal(report.approvalsAtGame, 0);
  assert.equal(originals.length, 13);
  assert.equal(new Set(originals.map(a => a.sourceSha256)).size, 13);
  assert.deepEqual(originals.filter(a => !a.cutSha256).map(a => a.id), ["F1.41"]);
  assert.deepEqual(gaps.map(a => [a.id, a.calls, a.charged]), [
    ["F1.13", 0, 0], ["F1.15", 2, 16], ["F1.17", 4, 42], ["F1.21", 0, 0], ["F1.28", 0, 0],
    ["F1.30", 0, 0], ["F1.39", 0, 0], ["F1.40", 0, 0], ["F1.44", 0, 0], ["tape.load", 2, 66]
  ]);
  assert(gaps.every(a => !a.eligible && a.next));
  assert.deepEqual(report.eligibleCalls, []);
});

test("stale development ledger, drift, open policy and altered receipts fail closed", () => {
  assert.throws(() => reconcile(get(report.scope.game, "audio/LEDGER.csv"), config));
  assert.throws(() => reconcile(csv.replace(",25486,", ",25487,"), config));
  assert.throws(() => reconcile(csv, { elevenlabs: { ...config.elevenlabs, paidCallsOpen: true } }));
  const a = JSON.parse(get(report.scope.game, "pipeline/sound/rest/first.json")).rows.find(a => a.id === "F1.43");
  const m = JSON.parse(get(report.scope.receipts, "audio/voice/source/F1.43.take1.json"));
  const r = parseCsv(csv)[842], voice = config.elevenlabs.voices[a.man].id;
  for (const change of [{ history: { ...m.history, charged: 0 } }, { model_sent: "other" },
    { inputs: [{ text: a.again, voice_id: voice }] }, { headers: { ...m.headers, "request-id": "mismatch" } }]) {
    assert.throws(() => checkReceipt(r, a, { ...m, ...change }, voice));
  }
});

test("no plan activation or cuts to variant counts; price every planner unit", () => {
  assert.equal(report.proposals.active, false);
  assert.equal(report.proposals.authorizedCalls, 0);
  assert.deepEqual(cases.map(a => [a.id, a.seconds, a.takes, a.keep, a.cost]),
    [["vince.toothpick_click", 2, 2, 3, 18], ["vince.sip_swallow", 3, 2, 1, 68]]);
  assert.equal(report.proposals.hypotheticalFirstPass, 86);
  assert.deepEqual(cases.map(a => a.hypotheticalOnly.map(u => u.seconds)), [[.5, .5, .5], [3, 3]]);
  assert(cases.every(a => !a.eligible && !a.protectedComposite && a.plannerClassification === "one sound"));
  assert.match(cases[0].plannerWords, /two or three small dry ticks/);
  for (const c of cases) {
    const [lo, hi] = c.proposedLogGainRange;
    assert(0 < lo && lo < hi && hi < 1 && c.trimDb === 0);
    assert(Math.abs(20 * Math.log10(hi / lo) - 3) < 0.001);
  }
  assert.deepEqual(report.proposals.limits, { silentUnderDb: -45, quietUnderDb: -30, voiceAboveRestDb: 10, truePeakMaxDb: -1 });
});

test("historical pilots are evidence, not unlocked orders or a new pool", () => {
  const byId = Object.fromEntries(report.gaps.map(g => [g.id, g.status]));
  assert.equal(byId["F1.17"], "excluded");
  assert.equal(byId["F1.15"], "exhausted");
  assert.equal(byId["F1.40"], "prerequisite-failed");
  assert.equal(byId["F1.44"], "already-sounded");
  assert.equal(byId["tape.load"], "exhausted");
  assert.match(report.historicalEvidence.f117.B4117, /14\/73 and 9\/76/);
  assert.deepEqual(report.originals.find(a => a.id === "F1.41").bursts, { lengths: [.61, .56], gaps: [.50] });
});

const base = { man: "Vince", since: 100, quiet: true, continuous: true, first: true, interrupted: false, mouth: [0, 1, 2] };
const idle = { ...base, tick: 133, action: "idle", act: "F1.28", actSince: 133, home: true, pickMoving: true, tellOrRecent: false };
const drink = { ...base, tick: 192, action: "sip", drawn: "vince.action.sip.1", step: 23, previousStep: 22, glassCarried: true };
test("one edge only: interruption, speech, seek, missing place and duplicates veto both", () => {
  for (const [id, f] of [["F1.28", idle], ["F1.30", drink]]) {
    assert(edge(id, f, clock));
    for (const change of [{ man: "Sal" }, { quiet: false }, { interrupted: true }, { continuous: false },
      { mouth: [0, NaN, 2] }, { mouth: new Array(3) }, { first: false }]) assert(!edge(id, { ...f, ...change }, clock));
  }
});
test("idle +33 only, no tell, full cluster inside the 71-tick window", () => {
  for (const change of [{ tick: 132 }, { actSince: 132 }, { home: false }, { pickMoving: false }, { tellOrRecent: true }])
    assert(!edge("F1.28", { ...idle, ...change }, clock));
  const marks = [0, 8, 16, 24].map(at => ({ what: "wood tick", at, until: at + 2 }));
  for (const n of [1, 2, 3, 4]) assert.equal(fits("F1.28", idle, marks.slice(0, n), clock), n === 2 || n === 3);
  assert(!fits("F1.28", idle, [marks[0], { ...marks[1], until: 72 }], clock));
});
test("three drawn variants including delayed entry: sip at top, swallow at face threshold, clear by return", () => {
  assert.equal(Object.keys(clock.sips).length, 3);
  const marks = [{ what: "sip", at: 0, until: 20 }, { what: "swallow", at: 20, until: 52 }];
  for (const drawn of Object.keys(clock.sips)) {
    assert(fits("F1.30", { ...drink, drawn, tick: 204 }, marks, clock));
    for (const change of [{ previousStep: 23 }, { step: 28 }, { glassCarried: false }, { tick: 191 }])
      assert(!edge("F1.30", { ...drink, drawn, ...change }, clock));
    for (const bad of [marks.slice(0, 1), [marks[0], { ...marks[1], at: 21 }],
      [marks[0], { ...marks[1], until: 65 }], [marks[0], { ...marks[1], what: "glass.down_felt" }]])
      assert(!fits("F1.30", { ...drink, drawn }, bad, clock));
  }
});
