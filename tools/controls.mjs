// EVIDENCE FROM REAL CONTROLS (the lead's B8057): what the table, the game and the talk hear when a player does
// a thing with the mouse hands alone. A fresh browser opens a build of this tree, presses "Sit down" with a real
// click, and then does each act of the list below with real pointer moves, presses, releases and the keys of
// src/hands/mouse-keys.json over the picture. No scripted hand, no `vrPoker.press`, no `vrPoker.hands`, no
// talk fixture: only what a visitor's mouse and keyboard can do.
//
//   node tools/controls.mjs [--seed 1987] [--only glass,bottle] [--out out/work/controls]
//
// For each act it writes what was MEASURED on this run: whether the hand took the thing, how far the thing
// rose, and every row the page's own state held on any tick of the act and of the wait after it:
//   things.happened   what the table's things say happened (grabbed, landed, spill, knock ...)
//   game.happenings   what the game heard (thing_done with its name, drink_poured_for, cards_seen ...)
//   talk.started      the lines that began, with their moment
//   hands.moves, hands.presses   what the hands' own reader made of it
// An act after which the game heard nothing is printed "the game heard nothing": that is a measure of this
// run, not a proof that no path exists. Nothing here is PASS or FAIL: it is a record. The game's ticks are
// stepped by the tool; every wait is a count of ticks. This machine draws in software; no headset is measured.
// Exit code 0: every act was tried and the page threw nothing. 1: the page threw, or the run stopped. 2: bad options.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { root, config as readConfig, commit, dirty, mountainTime } from "./lib/paths.mjs";
import { pixelOf } from "./lib/visitor-plan.mjs";
import { ACTS, NOT_THE_PLAYERS, linesOf } from "./lib/controls-plan.mjs";

const USAGE = "node tools/controls.mjs [--seed <n>] [--only <act,act>] [--out <dir>]";
const config = readConfig();

await main(import.meta.url, "controls", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["seed", "only", "out"] });
  const seed = o.seed === undefined ? 1987 : whole(o.seed, "seed");
  const only = o.only ? String(o.only).split(",").map((s) => s.trim()).filter(Boolean) : null;
  const acts = ACTS.filter((a) => !only || only.includes(a.name));
  if (!acts.length) throw new Error(`no act of that name; the acts are ${ACTS.map((a) => a.name).join(", ")}`);
  const outDir = resolve(o.out ?? join(root, "out", "work", "controls"));
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  const hz = config.clock.tickHz;
  const ticksOf = (seconds) => Math.max(1, Math.round(seconds * hz));
  const feltY = config.seat.tableHeightM;

  const site = builtSite();
  const served = await serveDirs([site.dir]);
  const url = new URL(served.address);
  url.searchParams.set("seed", String(seed));
  const opened = await launch({ width: 1280, height: 720, frameLimit: true });
  const { page, consoleLines } = opened;
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const record = { what: "controls", when: mountainTime(), commit: `${commit()}${dirty() ? "+changes" : ""}`, browser: browserVersion().version, builtFrom: builtWords(site, commit()), seed, acts: [] };
  let code = 1;
  try {
    await page.goto(url.href, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
    await page.evaluate(() => window.vrPoker.ready);
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated());

    // One trip: steps n ticks one at a time, keeps every row of each tick, and reads the state with the point
    // of the picture where `target` (a thing's id, or a point of the room) is.
    const STEP = `(n, target) => {
      const v = window.vrPoker;
      const c = (window.__heard ??= { things: [], game: [], lines: [], moves: [], presses: [] });
      const plain = (row) => JSON.parse(JSON.stringify(row, (k, x) => (typeof x === "number" && !Number.isInteger(x) ? Math.round(x * 1000) / 1000 : x)));
      for (let i = 0; i < n; i++) {
        v.step(1);
        const w = v.state();
        for (const r of w.things.happened) c.things.push({ tick: w.tick, what: r.what, id: r.id, on: r.on });
        for (const h of w.game.happenings) c.game.push({ tick: w.tick, ...plain(h) });
        for (const l of w.talk.started) c.lines.push({ tick: w.tick, lineId: l.lineId, speaker: l.speaker, momentId: l.momentId ?? null });
        for (const m of w.hands.moves) c.moves.push({ tick: w.tick, ...plain(m) });
        for (const p of w.hands.presses) c.presses.push({ tick: w.tick, press: p });
      }
      const w = v.state();
      const list = w.things.list;
      const p = typeof target === "string" ? (list.find((x) => x.id === target) || {}).p : target;
      const s = p ? v.mouseAt(p) : null;
      const b = document.getElementById("view").getBoundingClientRect();
      return {
        tick: w.tick,
        pending: w.game.pending ? { actor: w.game.pending.actor, what: w.game.pending.what } : null,
        stage: w.game.view ? w.game.view.stage : null,
        holds: [w.hands.left.holds, w.hands.right.holds],
        things: list.filter((t) => t.kind !== "card").map((t) => ({ id: t.id, kind: t.kind, p: t.p.map((x) => Math.round(x * 1000) / 1000) })),
        ui: { helpOpen: w.ui.helpOpen, handName: w.ui.handName, watchUp: w.ui.watchUp },
        head: w.hands.head.q.map((x) => Math.round(x * 1000) / 1000),
        headAt: w.hands.head.p.map((x) => Math.round(x * 1000) / 1000),
        room: { lampOn: w.room.lamp ? w.room.lamp.on : null },
        shop: { lighterLit: w.shop.lighterLit, cardOpen: w.shop.cardOpen },
        point: s ? { s, box: { left: b.left, top: b.top, width: b.width, height: b.height } } : null,
      };
    }`;
    const step = (n = 0, target = null) => page.evaluate(`(${STEP})(${n}, ${JSON.stringify(target)})`);
    const heard = () => page.evaluate(() => { const c = window.__heard; window.__heard = undefined; return c ?? { things: [], game: [], lines: [], moves: [], presses: [] }; });
    const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));

    let at = [640, 500];
    const hand = {
      feltY,
      ticksOf,
      step,
      look: () => step(0),
      thing: async (id) => (await step(0)).things.find((t) => t.id === id) ?? null,
      /** Glides the pointer to a thing or a point of the room: one real move every 6 ticks. */
      async to(target, seconds = 0.5) {
        const n = Math.max(2, Math.round(ticksOf(seconds) / 6));
        const from = at;
        let got = (await step(0, target)).point;
        for (let i = 1; i <= n; i++) {
          if (!got) throw new Error(`${typeof target === "string" ? target : JSON.stringify(target)} is not in the picture`);
          const px = pixelOf(got.s, got.box);
          const u = i / n;
          const e = u * u * (3 - 2 * u);
          at = [from[0] + (px[0] - from[0]) * e, from[1] + (px[1] - from[1]) * e];
          await page.mouse.move(at[0], at[1]);
          got = (await step(6, target)).point;
        }
      },
      /** A real press on a thing. True when a hand then holds it. */
      async grab(id) {
        await hand.to(id, 0.4);
        await step(ticksOf(0.25));
        await page.mouse.down();
        let s = await step(20);
        for (let i = 0; i < 12 && !s.holds.includes(id); i++) s = await step(20);
        await step(ticksOf(0.4));
        return { took: s.holds.includes(id), holds: s.holds };
      },
      /** Lets the button go slowly over a point of the felt. */
      async putAt(x, z) {
        await hand.to([x, feltY, z], 0.7);
        await step(ticksOf(0.5));
        await page.mouse.up();
        await step(ticksOf(0.8));
      },
      /** A picture of the page as it is now, while a thing is held. */
      async shot(name) {
        await frame();
        await page.screenshot({ path: join(outDir, `${name}.png`) });
      },
      async letGo() {
        await page.mouse.up();
        await step(ticksOf(0.8));
      },
      /** A key of the mouse hands held down for `ticks` ticks. */
      async key(codeName, ticks = 3) {
        await page.keyboard.down(codeName);
        await step(ticks);
        await page.keyboard.up(codeName);
        await step(2);
      },
      /** A key of the mouse hands pressed and kept down, and let go: real key events, the ticks stepped between. */
      async keyDown(codeName, ticks = 3) {
        await page.keyboard.down(codeName);
        return step(ticks);
      },
      async keyUp(codeName, ticks = 2) {
        await page.keyboard.up(codeName);
        return step(ticks);
      },
      /** Real wheel notches: up is away from the user (negative deltaY). */
      async wheel(notches) {
        for (let i = 0; i < Math.abs(notches); i++) {
          await page.mouse.wheel(0, notches > 0 ? -100 : 100);
          await step(4);
        }
      },
      /** A fast move across the picture with the button let go while it moves. */
      async throwTo(target) {
        const got = (await step(0, target)).point;
        if (!got) throw new Error("the throw's aim is not in the picture");
        const px = pixelOf(got.s, got.box);
        const from = at;
        for (let i = 1; i <= 4; i++) {
          at = [from[0] + ((px[0] - from[0]) * i) / 4, from[1] + ((px[1] - from[1]) * i) / 4];
          await page.mouse.move(at[0], at[1]);
          await step(2);
          if (i === 3) await page.mouse.up();
        }
        await step(ticksOf(1.5));
      },
      /** A real drag on a point of the picture given in pixels. */
      async drag(from, to, holdTicks) {
        await page.mouse.move(from[0], from[1]);
        await step(6);
        await page.mouse.down();
        for (let i = 1; i <= 10; i++) {
          await page.mouse.move(from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10);
          await step(4);
        }
        const during = await step(holdTicks);
        await page.mouse.up();
        at = to;
        await step(6);
        return during;
      },
    };

    // To the first moment the game waits on the player: the ante. The acts are done while it waits.
    let s = await step(0);
    for (let n = 0; n < 6000 && !(s.pending && s.pending.actor === "You"); n += 60) s = await step(60);
    const before = await heard();
    record.waitingAt = { tick: s.tick, stage: s.stage, pending: s.pending, linesBefore: before.lines.length };
    record.things = s.things.map((t) => t.id);
    console.log(`controls: a build of ${record.commit}, seed ${seed}; the game waits on the player at tick ${s.tick} (${s.stage}). ${acts.length} acts by real pointer and keys.`);

    for (const act of acts) {
      const row = { name: act.name, control: act.control, wanted: act.wanted, fromTick: (await step(0)).tick };
      try {
        Object.assign(row, await act.run(hand));
      } catch (e) {
        row.stopped = oneLine(e);
        await page.mouse.up().catch(() => {});
      }
      const after = await step(ticksOf(4));
      row.toTick = after.tick;
      row.holdsAfter = after.holds;
      row.heard = await heard();
      await frame();
      await page.screenshot({ path: join(outDir, `${act.name}.png`) });
      record.acts.push(row);
      for (const line of linesOf(row)) console.log(line);
    }
    record.pageErrors = errors;
    code = errors.length ? 1 : 0;
    console.log(`controls: ${record.acts.length} acts tried; ${record.acts.filter((r) => r.heard.game.some((h) => !NOT_THE_PLAYERS.includes(h.kind))).length} after which the game heard something of the player; ${errors.length} page errors. Record: ${shown(join(outDir, "controls.json"))}`);
  } catch (e) {
    record.stopped = oneLine(e);
    console.log(`controls: stopped: ${oneLine(e)}`);
    for (const l of consoleLines.slice(-8)) console.log("  page " + l);
  } finally {
    writeFileSync(join(outDir, "controls.json"), JSON.stringify(record, null, 1) + "\n");
    writeFileSync(join(outDir, "controls.txt"), record.acts.flatMap((r) => linesOf(r)).join("\n") + "\n");
    await opened.browser.close().catch(() => {});
    await served.close().catch(() => {});
  }
  return code;
});
