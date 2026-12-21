// From the root: node tests/B15516/visit.mjs /absolute/external/new-output-dir
// Uses an existing clean standalone AK dist, no new build and no dev server.
// Add --through-raise to answer a second, independently verified decision.
// Without the flag, the first visit's draw assumption is left unchanged.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, realpathSync, statfsSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { rolldown } from "rolldown";
import { launch } from "../../tools/lib/browser.mjs";
import { distMark, readDistStamp, treeMark } from "../../tools/lib/diststamp.mjs";
import { serveDirs, siteHash } from "../../tools/lib/frozen.mjs";

const AK = "ba3be675201f7ba9cd3cd32427ebede5fd1aac0c";
const throughRaise = process.argv[3] === "--through-raise";
assert.equal(process.argv.length, throughRaise ? 4 : 3);
const root = realpathSync("."), dst = resolve(process.argv[2]);
const disk = statfsSync(root);
assert(disk.bavail * disk.bsize >= 5 * 1024 ** 3);
assert(!realpathSync(dirname(dst)).startsWith(root + sep) && realpathSync(dirname(dst)) !== root);
mkdirSync(dst);
const stamp = readDistStamp("dist.stamp.json"), harness = treeMark(root);
assert.equal(harness.changes, "");
assert.equal(stamp.commit, AK);
assert.equal(stamp.changes, "");
assert.equal(stamp.embedded, false);
assert.equal(stamp.index, distMark("dist"));
// No product differences between the tested AK player and this test branch.
execFileSync("git", ["diff", "--exit-code", "--quiet", AK, "HEAD", "--", ".", ":(exclude)tests/B15516", ":(exclude)deliver/looks/B15516"]);
const started = Date.now();
const log = (label, value) => console.log(JSON.stringify({ label, elapsedMs: Date.now() - started, value }));
const siteDigest = siteHash("dist");
if (throughRaise) assert.equal(siteDigest.sha256, "cf301e43cb1e5d1e555a803ad2ae8e2467dfd91d6ec19ebae6f404c11c7510db");
log("stepped emulator only", { stamp, harness, freeBytes: disk.bavail * disk.bsize, site: siteDigest, throughRaise });

// Compile the isolated test init script in memory. Never modify or intercept
// the player's code, responses, assets, clocks internal to the game or world.
const bundle = await rolldown({ input: "tests/B15516/device.mjs", platform: "browser" });
const { output } = await bundle.generate({ format: "iife" });
await bundle.close();
assert.equal(output.length, 1);
const site = await serveDirs(["dist"]);
let opened;
try {
  opened = await launch({ width: 896, height: 504, frameLimit: true });
  const { page, browser, context } = opened;
  const pages = [], faults = [];
  page.on("framenavigated", f => { if (f === page.mainFrame()) pages.push(f.url()); });
  page.on("pageerror", e => { faults.push(String(e)); log("page error", e.stack); });
  page.on("console", m => { if (m.type() === "error") { faults.push(m.text()); log("console error", m.text()); } });
  page.on("response", r => { if (r.status() >= 400) log("HTTP", [r.status(), r.url()]); });
  await page.addInitScript({ content: output[0].code });
  const url = site.address + "?mode=live&seed=5&tier=rough&w=896&h=504";
  log("start", { url, chromium: browser.version() });
  await page.goto(url, { waitUntil: "load", timeout: 90000 });
  await page.waitForFunction(() => window.visit15516 && window.vrPoker, null, { polling: 100, timeout: 90000 });
  await page.evaluate(async () => { await window.vrPoker.ready; });
  const invoke = (name, ...args) => page.evaluate(([method, a]) => window.visit15516[method](...a), [name, args]);
  if (throughRaise) await invoke("recordSeats");
  let deckMap, heldCards;
  const read = async label => {
    const state = await invoke("snapshot");
    log(label, state);
    assert.equal(state.mode, "live");
    assert(!state.auto);
    if (throughRaise) {
      assert.deepEqual([state.deck, state.identities, state.faces], [52, 52, 52]);
      deckMap ??= state.deckMap;
      assert.deepEqual(state.deckMap, deckMap);
      if (state.ledger?.cards.length === 5) {
        heldCards ??= state.localHand;
        assert.equal(heldCards.length, 5);
        assert.deepEqual(state.localHand, heldCards);
        assert.deepEqual(heldCards.map(c => c.split(":")[1]).sort(), state.ledger.cards.map(c => c.rank + c.suit).sort());
      }
    }
    if (state.ledger) {
      const l = state.ledger;
      assert.equal(l.seed, 5);
      assert.equal(l.all.reduce((n, c) => n + c, l.pot), 800);
      assert.equal(state.events.filter(e => e.kind === "move_refused" || e.kind === "money_spent").length, 0);
    }
    return state;
  };
  const image = async (name, stereo = false) => {
    if (throughRaise && !stereo) await page.evaluate(() => {
      // Drain any pending flat frame, then ask for another ordinary frame at
      // this same tick. A live GPU fence can skip a draw after a handoff.
      window.vrPoker.png();
      window.visit15516.pump();
    });
    const bytes = stereo ? Buffer.from((await invoke("stereo")).split(",")[1], "base64") :
      await page.screenshot({ type: "png", timeout: 30000 });
    assert(bytes.length > 8000);
    writeFileSync(join(dst, name + ".png"), bytes);
    log(name, { bytes: bytes.length, sha256: createHash("sha256").update(bytes).digest("hex") });
  };
  const ready = async pageState => {
    await page.waitForFunction(expected => {
      window.visit15516.pump();
      const api = window.vrPoker, xr = api.headset.state();
      if (expected === "first") return document.body.dataset.page === "first" &&
        !document.querySelector("#sit").disabled && document.body.dataset.picture === "game";
      if (document.body.dataset.page !== "seated" || !api.seated()) return false;
      if (expected === "immersive" && !xr.seat) return false;
      api.step(0);
      return true;
    }, pageState, { polling: 60, timeout: 90000 });
  };
  const sit = async expected => {
    // No synthetic DOM activation. Locate the real hit box while RAF is
    // controlled, and let Chromium deliver the trusted click.
    const p = await page.evaluate(() => {
      const b = document.querySelector("#sit"), r = b.getBoundingClientRect();
      if (b.disabled || !r.width || !r.height) throw Error("Sit not available");
      return [r.x + r.width / 2, r.y + r.height / 2];
    });
    await page.mouse.click(...p);
    await ready(expected);
  };
  const deck = s => {
    assert.deepEqual([s.deck, s.identities, s.faces], [52, 52, 52]);
    assert.equal(s.ledger.cards.length, 5);
  };
  const playerMoves = s => s.events.filter(e => e.kind === "move");
  await ready("first");
  const lobby = await read("desktop lobby");
  assert(!lobby.xr && !lobby.seated);
  log("player", await page.evaluate(() => window.vrPoker.info().hashes));
  await sit("immersive");
  log("floor calibration", await invoke("calibrate"));
  await invoke("advance", 3600, "ante");
  await invoke("advance", 40);
  const ante = await read("ante prompt");
  assert(ante.xr && ante.presenting && ante.seated);
  assert.deepEqual(ante.sources, { left: "controller", right: "controller" });
  assert.deepEqual(ante.requests.map(r => [r.mode, r.active]), [["immersive-vr", true]]);
  assert.equal(ante.ledger.cash, 200);
  await invoke("reach", "left");
  await read("left holds ante across line");
  await invoke("releaseAnte");
  await invoke("advance", 6000, "turn");
  const debt = await read("paid ante, fresh betting decision");
  deck(debt);
  const before = debt.ledger;
  assert.deepEqual(before.pending, { actor: "You", what: "turn" });
  assert.deepEqual([before.owed, before.price, before.past, before.roundPaid, before.handPaid, before.cash], [1, 10, 0, 0, 1, 190]);
  assert.deepEqual(debt.events.filter(e => e.kind === "ante_paid").map(e => e.dollars), [10]);
  assert.equal(debt.events.filter(e => e.kind === "turn_started" && e.toCallStacks > 0).length, 1);
  assert.equal(playerMoves(debt).length, 0);
  await invoke("guard", true);
  await invoke("reach", "right");
  const same = s => {
    deck(s);
    assert.deepEqual(s.ledger, before);
    assert.equal(playerMoves(s).length, 0);
  };
  const held = await read("right holds uncommitted call");
  same(held);
  if (throughRaise) assert(held.controllerButtons.some(c => c.side === "right" && c.squeeze > 0.8 && c.trigger > 0.9));
  assert.deepEqual(held.tracked, [true, true]);
  assert.deepEqual(held.sources, ante.sources);
  assert(held.xr && held.presenting && held.stack.across && held.stack.held === "right");
  await image("01-before-loss-stereo", true);
  assert.equal(await invoke("leave"), false);
  await ready("first");
  const stopped = await read("device ended, Sit available");
  same(stopped);
  assert(!stopped.seated && !stopped.xr && !stopped.presenting);
  assert.equal(stopped.tick, held.tick);
  await invoke("pump");
  assert.equal((await invoke("snapshot")).tick, stopped.tick);
  // Session end resets the test clock to live. Arm it again before the click
  // so even the very first desktop handover tick is in the guarded trace.
  if (throughRaise) await page.evaluate(() => { window.vrPoker.step(0); });
  await sit("desktop");
  await invoke("advance", 1);
  const handover = await read("desktop handover");
  if (throughRaise) assert.equal(handover.tick, stopped.tick + 1);
  same(handover);
  assert(handover.seated && !handover.xr && !handover.presenting);
  assert.equal(handover.requests.length, 1);
  await invoke("advance", 240);
  await invoke("pump");
  const idle = await read("four seconds with no input");
  same(idle);
  if (throughRaise) {
    assert.equal(idle.tick, handover.tick + 240);
    assert.deepEqual(idle.inputs, handover.inputs);
    assert.equal(idle.stack.asleep, true);
  }
  assert.deepEqual(idle.holds, [null, null]);
  assert.equal(idle.stack.id, held.stack.id);
  assert.deepEqual([idle.stack.held, idle.stack.spot, idle.stack.owner, idle.stack.across], [null, "pile", "You", false]);
  await image("02-desktop-unpaid");
  await invoke("guard", false);
  await page.keyboard.press("a");
  await invoke("advance", 1);
  const paid = await read("first tick after A");
  deck(paid);
  assert.deepEqual(paid.ledger.cards, before.cards);
  assert.deepEqual([paid.ledger.cash, paid.ledger.pot, paid.ledger.handPaid], [before.cash - 10, before.pot + 10, 2]);
  assert.deepEqual(playerMoves(paid).map(e => [e.move, e.stacks, e.dollars]), [["call", 1, 10]]);
  const deadline = paid.tick + 6000;
  const firstInputs = [
    ["click", true, "sit"], ["click", true, "sit"], ["keydown", true, "a"], ["keyup", true, "a"],
  ];
  const inputsOf = s => s.inputs.map(e => [e.type, e.trusted, e.key || e.target]);
  let second;
  if (throughRaise) {
    const firstCall = playerMoves(paid)[0];
    assert.equal(paid.tick, idle.tick + 1);
    assert.equal(firstCall.tick, idle.tick);
    assert.deepEqual(inputsOf(paid), firstInputs);
    assert.deepEqual(paid.ledger.pending, { actor: "Vince", what: "turn" });
    assert.deepEqual([before.step, paid.ledger.step, paid.ledger.roundPaid], [11, 12, 1]);
    await invoke("advance", deadline - paid.tick, "turn");
    const next = await read("new decision after Sal raises");
    const n = next.ledger;
    assert.deepEqual(n.pending, { actor: "You", what: "turn" });
    assert.deepEqual([n.night, n.hand, n.round, n.cards], [before.night, before.hand, before.round, before.cards]);
    assert.deepEqual([n.step, n.owed, n.price, n.cash, n.pot, n.past, n.handPaid, n.roundPaid],
      [15, 1, 10, 180, 90, 0, 2, 1]);
    assert.deepEqual(n.all, [170, 180, 190, 170]);
    assert(n.turnStarted > firstCall.tick && n.turnStarted === next.tick - 1);
    assert.deepEqual(next.seats.filter(e => e.kind === "move").map(e => [e.seat, e.move, e.dollars]), [
      ["Donnie", "bet", 10], ["You", "call", 10], ["Vince", "fold", 0], ["Sal", "raise", 20], ["Donnie", "call", 10],
    ]);
    assert.equal(next.seats.find(e => e.move === "raise").raisedWhose, "Donnie");
    assert.deepEqual(next.seats.filter(e => e.kind === "turn_started" && e.seat === "You")
      .map(e => [e.tick, e.toCallStacks, e.raisesLeft, e.playersFirstTurnFacingABet]),
      [[before.turnStarted, 1, 2, true], [n.turnStarted, 1, 1, false]]);
    assert.deepEqual(next.inputs, paid.inputs);
    assert.deepEqual(playerMoves(next), [firstCall]);
    assert(next.tick + 241 < deadline);
    await invoke("guard", true);
    await invoke("advance", 240);
    await invoke("pump");
    const waiting = await read("new price still unpaid after four more seconds");
    assert(waiting.seated && !waiting.xr && waiting.tick === next.tick + 240);
    assert.deepEqual(waiting.ledger, n);
    assert.deepEqual(waiting.inputs, paid.inputs);
    assert.deepEqual(playerMoves(waiting), [firstCall]);
    await image("03-new-price-unpaid");
    await invoke("guard", false);
    await page.keyboard.press("a");
    await invoke("advance", 1);
    second = await read("first tick after separate A for Sal's raise");
    const after = second.ledger;
    assert.deepEqual(after.cards, before.cards);
    assert.deepEqual([after.cash, after.pot, after.handPaid, after.roundPaid, after.past], [170, 100, 3, 2, 0]);
    assert.deepEqual(after.pending, { actor: "Sal", what: "open_draw" });
    assert.deepEqual(second.seats.filter(e => e.kind === "betting_round_ended").map(e => [e.tick, e.round, e.potDollars]),
      [[waiting.tick, "before_draw", 100]]);
    assert.deepEqual(playerMoves(second).map(e => [e.tick, e.move, e.stacks, e.dollars]),
      [[idle.tick, "call", 1, 10], [waiting.tick, "call", 1, 10]]);
    assert.deepEqual(inputsOf(second), [...firstInputs, ["keydown", true, "a"], ["keyup", true, "a"]]);
    assert.deepEqual(second.inputs.slice(2).map(e => e.tick), [idle.tick, idle.tick, waiting.tick, waiting.tick]);
    assert.equal(second.tick, waiting.tick + 1);
  }
  await invoke("advance", deadline - (second ?? paid).tick, "draw");
  await invoke("pump");
  const draw = await read("next draw on desktop");
  deck(draw);
  assert(draw.seated && !draw.xr);
  assert.deepEqual(draw.ledger.cards, before.cards);
  assert(draw.tick <= deadline);
  assert.deepEqual(draw.ledger.pending, { actor: "You", what: "draw" });
  if (throughRaise) {
    assert.deepEqual([draw.ledger.cash, draw.ledger.pot, draw.ledger.handPaid], [170, 100, 3]);
    assert.deepEqual(playerMoves(draw), playerMoves(second));
    assert.deepEqual(draw.inputs, second.inputs);
    assert.deepEqual(draw.requests, ante.requests);
    assert.equal(draw.seats.filter(e => e.kind === "draw_turn_started" && e.seat === "You").length, 1);
  } else {
    assert.equal(draw.ledger.cash, 180);
    assert.equal(playerMoves(draw).length, 1);
    assert.deepEqual(inputsOf(draw), firstInputs);
  }
  assert.deepEqual(pages, [url]);
  assert.equal(context.pages().length, 1);
  await image(throughRaise ? "04-desktop-draw" : "03-desktop-draw");
  assert.deepEqual(faults, []);
  log("PASS", { pages, missing: site.missing, faults, decisions: [debt.tick, held.tick, idle.tick, paid.tick, draw.tick] });
} catch (error) {
  log("FAIL", error.stack);
  if (opened) log("last state", await opened.page.evaluate(() => window.visit15516?.snapshot()).catch(e => e.message));
  throw error;
} finally {
  await opened?.close();
  await site.close();
}
