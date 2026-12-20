// Offline cross-check; never steps a game. Run from root with B14798's
// historical coverage.tsv on stdin. The raw Vitest log includes ANSI.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
const index = readFileSync(0, "utf8");
const raw = readFileSync(new URL("a094-vitest.log", import.meta.url), "utf8");
const sha = s => createHash("sha256").update(s).digest("hex");
assert.equal(sha(index), "9a017dd4e57d4d822ce97d08a5943d3e63a523694c2427ffa8b59a583e3191e3");
assert.equal(sha(raw), "331cff84e48fd5a85ff8e952d9644578710a47c815daa215b6f81dcf1e7e9f15");
const sheet = index.trimEnd().split("\n").slice(1).map(l => l.split("\t"));
const records = raw.split("\n").filter(l => l.includes("B14867 {")).map(l => JSON.parse(l.split("B14867 ")[1]));
const gaps = new Set(sheet.filter(c => c[12] === "?").map(c => c.slice(0, 2).join("/")));
const found = new Set(), extra = new Set(), output = [];
assert.equal(records.length, 18);
assert.equal(new Set(records.map(n => n.row)).size, 18);
for (const n of records) {
  const event = kind => n.route.find(e => e.kind === kind);
  const offer = event("keys_offered").tick, stake = event("keys_staked").tick;
  const item = n.row === "fire" ? "hairspray" : n.row;
  const served = n.orders.find(o => o.item === item).tick;
  assert(served < n.finalBuy && n.finalBuy < offer);
  assert.equal(n.payment.reduce((a, b) => a + b.dollars, 0), 200);
  assert.equal(n.payment.at(-1).tick, offer);
  assert.deepEqual(n.balances, [3, 19, 19, 19, 0]);
  assert.equal(event("night_ended").reason, "lost_keys_hand");
  assert.deepEqual(event("pot_ended").winners, ["Sal"]);
  assert.deepEqual(event("hand_ended").dollarsAfter, { You: 0, Sal: 300, Vince: 150, Donnie: 150 });
  assert.deepEqual(n.played.map(p => p[0]), ["y", "d", "s"]);
  for (const h of n.hits) {
    const target = h.man ?? "ROOM";
    assert(offer < h.tick && h.tick < stake);
    assert.equal(h.receipts.length, 1);
    assert.equal(h.receipts[0].tick, h.tick + 1);
    const old = sheet.find(c => c[0] === item && c[1] === target && c[2] === h.event);
    const pair = [item, target].join("/");
    if (!old) {
      assert.equal(n.row, "fire");
      extra.add(pair);
    } else if (old[12] === "?") found.add(pair);
    else assert.equal(old[12], "K");
    output.push([item, target, h.event, old?.[12] ?? "extra", served, offer, h.tick,
      h.receipts[0].tick, h.answer ?? "-", h.moment ?? "-", h.words.map(w => w[0]).join(",") ||
      (h.moment ? "RED" : "-"), stake, event("pot_pushed").tick, event("night_ended").tick]);
  }
}
assert.deepEqual(found, gaps);
assert.equal(gaps.size, 43);
assert.equal(extra.size, 3);
assert.equal(output.length, 49);
assert.deepEqual(output.filter(c => c[10] === "RED").map(c => c[2]), ["use.boombox.play"]);
console.log("item\ttarget\tevent\tB14798\tserved\toffer_event\tuse\treceipt\tdirection_receipt\tmoment\tlines_started\tstaked\tpushed\tnight_ended");
for (const r of output) console.log(r.join("\t"));
