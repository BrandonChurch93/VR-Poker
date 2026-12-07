#!/usr/bin/env node
// B1338 (2), B1345 (2): A BUY MADE ABOUT 60 STEPS BEFORE THE NIGHT'S END, ON THE DESKTOP PAGE. Nothing in src/ is changed.
// For B1345 (2) the shop's card (world.shop.card.dollars, the dollars the shop shows) is read beside the game's own
// count (world.game.view.seats.You.dollars) on every frame and at the page's last tick.
//
//   TREE=<a clean tree> node nightend.mjs --out <folder> --name <name> [--w 1280 --h 720] [--limit 1] [--buy-at 200] [--gap 60] [--item lighter] [--seed 1]
//
// The built site of TREE (its frozen copy, tools/lib/frozen.mjs) is opened in live play (?mode=live), on the rough
// tier, in the pinned headless browser. The page's own button "Sit down" (#sit) is clicked, so the page itself is
// "seated" and its own loop (src/ui/page/page.ts) stands the player up when world.ui.screen is "over". The clock is
// the page's own: it follows real time (src/capture/api.ts, engine.follow), never v.step().
// A reader of this tool's own (one requestAnimationFrame loop, reading only) writes down on every frame the world's
// tick, world.ui.screen, vrPoker.seated(), the player's dollars and the serve. It gives two presses by name, as the
// page's keys do (vrPoker.press): "shop.buy:<item>" on the first frame at or past --buy-at, and the move "leave" on
// the first frame at or past the buy's tick + --gap.
// THEN THE SAME NIGHT AGAIN on a second page with the stepped clock (v.step(1)), the two presses given at the same
// ticks: the first tick on which world.ui.screen is "over" is the night's end E, to the tick. The page's last tick F
// is read after it has stood still for --still seconds. Steps past the end = F - E.
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
const T = process.env.TREE;
if (!T) throw new Error("nightend: TREE is not given");
const { args, record } = await import(`${T}/tools/lib/page.mjs`);
const { frozenSite, serveDirs } = await import(`${T}/tools/lib/frozen.mjs`);
const { launch } = await import(`${T}/tools/lib/browser.mjs`);

const a = args();
const out = resolve(a.flag("out", "/tmp/b1345/out"));
const name = a.flag("name", "nightend");
const width = Number(a.flag("w", "1280"));
const height = Number(a.flag("h", "720"));
const limit = a.flag("limit", "1") === "1";
const buyAt = Number(a.flag("buy-at", "200"));
const gap = Number(a.flag("gap", "60"));
const item = a.flag("item", "lighter");
const seed = Number(a.flag("seed", "1"));
const stillSeconds = Number(a.flag("still", "6"));
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: T, encoding: "utf8" }).trim();
if (dirty) { console.error("nightend: the tree has changes; a measure is read on a clean commit."); process.exit(2); }
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: T, encoding: "utf8" }).trim() };
mkdirSync(out, { recursive: true });

const site = await frozenSite(T);
const served = await serveDirs([site.dir, site.publicDir]);
const address = `${served.address}?${new URLSearchParams({ mode: "live", tier: "rough", seed: String(seed) })}`;
const open = async (frameLimit) => {
  const l = await launch({ width, height, frameLimit });
  l.page.setDefaultTimeout(240000);
  await l.page.goto(address, { waitUntil: "load" });
  await l.page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
  await l.page.evaluate(() => window.vrPoker.ready);
  return l;
};
const short = (w) => ({
  tick: w.tick, screen: w.ui.screen, gameOver: w.game.over, nightOver: w.game.view?.nightOver ?? null, pending: w.game.pending?.what ?? null,
  dollars: w.game.view?.seats?.You?.dollars ?? null, stacks: w.game.view?.seats?.You?.stacks ?? null,
  cardDollars: w.shop.card?.dollars ?? null,
  serve: w.shop.serve, orders: w.shop.orders, bought: w.shop.bought, held: w.shop.held ?? null,
});
let code = 0;
const result = { tool: "nightend.mjs (B1338, 2; B1345, 2)", made, address: address.replace(served.address, "<site>/"), window: [width, height], frameLimit: limit, seed, item, buyAt, gap };
// ---- the page, its own clock
const live = await open(limit);
try {
  await live.page.waitForSelector("#sit", { state: "visible", timeout: 60000 });
  await live.page.evaluate(({ buyAt, gap, item }) => {
    const v = window.vrPoker;
    const r = (window.__read = { frames: [], buyPressedAt: null, leavePressedAt: null, stoodAt: null, satAt: null });
    const loop = (stamp) => {
      const w = v.state();
      const seated = v.seated();
      const you = w.game.view && w.game.view.seats ? w.game.view.seats.You : null;
      r.frames.push([Math.round(stamp * 10) / 10, w.tick, w.ui.screen, seated ? 1 : 0, you ? you.dollars : null, w.shop.serve ? w.shop.serve.phase : "none", w.shop.bought.length, w.shop.card ? w.shop.card.dollars : null]);
      if (seated && r.satAt === null) r.satAt = { stamp, tick: w.tick };
      if (seated && r.buyPressedAt === null && w.tick >= buyAt) { v.press("shop.buy:" + item); r.buyPressedAt = w.tick; }
      else if (seated && r.buyPressedAt !== null && r.leavePressedAt === null && w.tick >= r.buyPressedAt + gap) { v.press('move:{"do":"leave"}'); r.leavePressedAt = w.tick; }
      if (!seated && r.satAt !== null && r.stoodAt === null) r.stoodAt = { stamp, tick: w.tick };
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }, { buyAt, gap, item });
  const c0 = Date.now();
  await live.page.click("#sit");
  result.clickSeconds = (Date.now() - c0) / 1000;
  await live.page.waitForFunction(() => window.__read.stoodAt !== null, null, { timeout: 240000, polling: 100 });
  await new Promise((done) => setTimeout(done, stillSeconds * 1000));
  const got = await live.page.evaluate((shortText) => {
    const short = new Function("w", "return (" + shortText + ")(w)");
    const v = window.vrPoker;
    const sit = document.querySelector("#sit");
    return { read: window.__read, world: short(v.state()), seated: v.seated(), sitButton: sit ? sit.textContent : null, sitShown: sit ? !!(sit.offsetWidth || sit.offsetHeight) : null, pageText: (sit && sit.parentElement ? sit.parentElement.innerText : "").slice(0, 400), info: v.info().game };
  }, short.toString());
  result.live = got;
} catch (e) {
  code = 1;
  result.liveError = String(e && e.message ? e.message : e);
  result.console = live.consoleLines.slice(-12);
} finally {
  result.pageErrors = live.consoleLines.filter((l) => /^(pageerror|error)/.test(l)).slice(0, 12);
  await live.browser.close().catch(() => {});
}
// ---- the same night, stepped, to name the end to the tick
if (!code) {
  const again = await open(false);
  try {
    const r = result.live.read;
    result.stepped = await again.page.evaluate(({ shortText, buyTick, leaveTick, last, item }) => {
      const short = new Function("w", "return (" + shortText + ")(w)");
      const v = window.vrPoker;
      v.sit();
      let w = v.state();
      let end = null; let atLast = null; let spent = null; let left = null; const phases = [];
      let phase = "";
      const upTo = last + 400;
      for (; w.tick < upTo; ) {
        if (w.tick === buyTick) v.press("shop.buy:" + item);
        if (w.tick === leaveTick) v.press('move:{"do":"leave"}');
        w = v.step(1);
        for (const h of w.game.happenings) { if (h.kind === "money_spent") spent = { ...h, worldTick: w.tick }; if (h.kind === "player_left") left = { ...h, worldTick: w.tick }; }
        const p = w.shop.serve ? w.shop.serve.phase : w.shop.orders.length ? "waiting" : w.shop.bought.length ? "delivered" : "none";
        if (p !== phase) { phases.push({ tick: w.tick, phase: p }); phase = p; }
        if (end === null && w.ui.screen === "over") end = w.tick;
        if (w.tick === last) atLast = short(w);
      }
      return { end, spent, left, phases, atLast, atEndOfLook: short(w) };
    }, { shortText: short.toString(), buyTick: r.buyPressedAt, leaveTick: r.leavePressedAt, last: result.live.world.tick, item });
  } catch (e) {
    code = 1;
    result.steppedError = String(e && e.message ? e.message : e);
  } finally {
    await again.browser.close().catch(() => {});
  }
}
await served.close().catch(() => {});
if (!code) {
  const fr = result.live.read.frames;
  const E = result.stepped.end;
  const F = result.live.world.tick;
  const seatedFrames = fr.filter((f) => f[3] === 1);
  const firstOver = fr.find((f) => f[2] === "over");
  const lastBefore = [...fr].reverse().find((f) => f[2] !== "over" && f[1] <= (firstOver ? firstOver[1] : Infinity));
  const span = seatedFrames.length > 1 ? (seatedFrames[seatedFrames.length - 1][0] - seatedFrames[0][0]) / 1000 : 0;
  const after = fr.filter((f) => f[0] > result.live.read.stoodAt.stamp);
  result.row = {
    buyPressedAtTick: result.live.read.buyPressedAt, leavePressedAtTick: result.live.read.leavePressedAt,
    moneyTaken: result.stepped.spent, playerLeft: result.stepped.left,
    nightEndTick_E: E, stepsFromBuyPressToEnd: E - result.live.read.buyPressedAt,
    pageLastTick_F: F, stepsPastTheEnd: F - E,
    frameBound: { lastFrameNotOver: lastBefore ? lastBefore[1] : null, firstFrameOver: firstOver ? firstOver[1] : null },
    stoodAtFrameTick: result.live.read.stoodAt.tick,
    ticksMovedInTheStillSeconds: after.length ? after[after.length - 1][1] - after[0][1] : null, framesReadAfterStanding: after.length, stillSeconds,
    seatedFrames: seatedFrames.length, seatedSeconds: Math.round(span * 100) / 100, framesPerSecondSeated: span ? Math.round((seatedFrames.length - 1) / span * 10) / 10 : null,
    ticksPerSecondSeated: span ? Math.round((seatedFrames[seatedFrames.length - 1][1] - seatedFrames[0][1]) / span * 10) / 10 : null,
    cardDollarsAtTheEnd: result.live.world.cardDollars, gamesOwnDollarsAtTheEnd: result.live.world.dollars,
    cardDollarsByFrame: fr.reduce((list, f) => (list.length && list[list.length - 1].dollars === f[7] ? list : [...list, { tick: f[1], dollars: f[7] }]), []),
    dollarsAtTheEnd: result.live.world.dollars, stacksAtTheEnd: result.live.world.stacks, bought: result.live.world.bought, serve: result.live.world.serve, orders: result.live.world.orders,
    screen: result.live.world.screen, seated: result.live.seated, sitButton: result.live.sitButton, pageText: result.live.pageText,
    steppedWorldAtF: result.stepped.atLast, sameAsSteppedAtF: JSON.stringify(result.stepped.atLast) === JSON.stringify(result.live.world),
    steppedPhases: result.stepped.phases, ifSteppedOn400: result.stepped.atEndOfLook,
  };
  // the frames, kept whole but apart, so the record is short
  writeFileSync(join(out, `${name}.frames.json`), JSON.stringify({ columns: ["stamp ms", "tick", "ui.screen", "seated", "dollars", "serve", "bought", "card dollars"], frames: fr }) + "\n");
  delete result.live.read.frames;
}
writeFileSync(join(out, `${name}.record.json`), JSON.stringify(result, null, 1) + "\n");
console.log(JSON.stringify(result.row ?? result, null, 1));
process.exit(code);
