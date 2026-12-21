// From the root: node tests/B15516/visit.mjs /absolute/external/new-output-dir
// Uses an existing clean standalone AK dist, no new build and no dev server.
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
log("stepped emulator only", { stamp, harness, freeBytes: disk.bavail * disk.bsize, site: siteHash("dist") });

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
  const read = async label => {
    const state = await invoke("snapshot");
    log(label, state);
    assert.equal(state.mode, "live");
    assert(!state.auto);
    if (state.ledger) {
      const l = state.ledger;
      assert.equal(l.seed, 5);
      assert.equal(l.all.reduce((n, c) => n + c, l.pot), 800);
      assert.equal(state.events.filter(e => e.kind === "move_refused" || e.kind === "money_spent").length, 0);
    }
    return state;
  };
  const image = async (name, stereo = false) => {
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
  await sit("desktop");
  await invoke("advance", 1);
  const handover = await read("desktop handover");
  same(handover);
  assert(handover.seated && !handover.xr && !handover.presenting);
  assert.equal(handover.requests.length, 1);
  await invoke("advance", 240);
  await invoke("pump");
  const idle = await read("four seconds with no input");
  same(idle);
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
  await invoke("advance", 6000, "draw");
  await invoke("pump");
  const draw = await read("next draw on desktop");
  deck(draw);
  assert(draw.seated && !draw.xr);
  assert.deepEqual(draw.ledger.cards, before.cards);
  assert.equal(draw.ledger.cash, 180);
  assert.equal(playerMoves(draw).length, 1);
  assert.deepEqual(draw.inputs.map(e => [e.type, e.trusted, e.key || e.target]), [
    ["click", true, "sit"], ["click", true, "sit"], ["keydown", true, "a"], ["keyup", true, "a"],
  ]);
  assert.deepEqual(pages, [url]);
  assert.equal(context.pages().length, 1);
  await image("03-desktop-draw");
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
