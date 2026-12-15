// One visitor pass in a desktop browser with mouse hands (kit/08-BUILD-ORDER.md, Phase 2 and Phase 8;
// kit/09-QA-GAUNTLET.md, rows 1 to 3): a fresh browser with no account opens the page, a still of the first
// view is kept, "Sit down" is pressed with a real click, and one whole hand is played with the mouse hands
// alone: real pointer moves, presses and releases over the picture and the keys of src/hands/mouse-keys.json.
// Then the help is opened on the watch (W, H) and the table is left (L held): a visit from sitting down to leaving.
// The keys that name a move outright (A, B, D, S, Y, 1 to 5 of src/main.ts) are never pressed.
//
//   node tools/visitor.mjs                    builds this tree and serves it from this machine
//   node tools/visitor.mjs --address <url>    opens that address as it is (the live address, a preview)
//   --seed <n>     asks the page for that night (?seed=n); left out, the page draws its own, as for a visitor
//   --hand <n>     the hand is over when hand n is (default 1; 0 plays no hand, a trial of the help and the leaving alone: never a pass)
//   --every <n>    a picture every n ticks for the clip (default 120; 0 keeps no pictures and makes no clip)
//   --out <dir>    where the record goes (default out/work/visitor)
//
// The game's ticks are stepped by the tool (vrPoker.step); every wait is a count of ticks and a state read,
// never wall seconds. Seconds are printed as measures. This machine draws in software: no measure here says
// anything of a headset, and a pass over a build served from this machine is not a pass over the live address.
//
// Exit code 0: the hand was played whole by mouse hands, the money held, the help opened, the night ended at
// the leaving, the page threw nothing.
// 1: it was not. 2: bad options. 3: the page did not say it was ready.
import { mkdirSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { launch, browserVersion } from "./lib/browser.mjs";
import { frozenSite, serveDirs, dropSite } from "./lib/frozen.mjs";
import { main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { root, config as readConfig, commit, dirty, mountainTime } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { planOf, pixelOf, moneyHeld, STACK_SPOTS, KNOCK_SPOT, SHOW_SPOT } from "./lib/visitor-plan.mjs";

const USAGE = "node tools/visitor.mjs [--address <url>] [--seed <n>] [--hand <n>] [--every <ticks>] [--out <dir>]";
const config = readConfig();
const MOVE_KEYS = ["a", "b", "d", "s", "y", "1", "2", "3", "4", "5"];

await main(import.meta.url, "visitor", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["address", "seed", "hand", "every", "out"] });
  const hand = o.hand === undefined ? 1 : whole(o.hand, "hand", 0, 60);
  const every = o.every === undefined ? 120 : whole(o.every, "every", 0, 600);
  const outDir = resolve(o.out ?? join(root, "out", "work", "visitor"));
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(join(outDir, "pictures"), { recursive: true });

  const hz = config.clock.tickHz;
  const ticksOf = (seconds) => Math.max(1, Math.round(seconds * hz));
  const commitTicks = ticksOf(config.game.commitSeconds);
  const layout = await fromSrc("scenes", "table", "layout.ts");
  const lineRadius = layout.LINE.radius;
  const feltY = config.seat.tableHeightM;

  let served = null;
  let address = o.address;
  let builtFrom = null;
  if (!address) {
    const site = await frozenSite(root);
    served = await serveDirs([site.dir, ...(existsSync(site.publicDir) ? [site.publicDir] : [])]);
    address = served.address;
    builtFrom = `this tree at ${commit()}${dirty() ? " with changes not committed" : ""}, built in ${site.seconds.toFixed(1)} s and served from this machine`;
  }
  const url = new URL(address);
  if (o.seed !== undefined) url.searchParams.set("seed", String(whole(o.seed, "seed")));

  const t0 = process.hrtime.bigint();
  const sinceStart = () => Number(process.hrtime.bigint() - t0) / 1e9;
  const opened = await launch({ width: 1280, height: 720, frameLimit: true });
  const { page, consoleLines } = opened;
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const keysPressed = [];
  const steps = [];
  const record = { what: "visitor", when: mountainTime(), commit: `${commit()}${dirty() ? "+changes" : ""}`, browser: browserVersion().version, asked: url.href, builtFrom, hand, lineRadius, commitSeconds: config.game.commitSeconds };
  let code = 1;
  try {
    const response = await page.goto(url.href, { waitUntil: "load", timeout: 120000 });
    record.httpStatus = response ? response.status() : 0;
    record.firstViewSeconds = null;
    try {
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
      await page.evaluate(() => window.vrPoker.ready);
    } catch (e) {
      await page.screenshot({ path: join(outDir, "first.png") }).catch(() => {});
      console.log(`visitor: the page at ${url.href} did not say it was ready (HTTP ${record.httpStatus}): ${oneLine(e)}`);
      console.log(`  still: ${shown(join(outDir, "first.png"))}`);
      writeFileSync(join(outDir, "visitor.json"), JSON.stringify({ ...record, ready: false, console: consoleLines.slice(-20) }, null, 1) + "\n");
      return 3;
    }
    record.firstViewSeconds = Number(sinceStart().toFixed(1));
    const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
    await frame();
    await page.screenshot({ path: join(outDir, "first.png") });
    record.sitButton = await page.evaluate(() => {
      const b = document.getElementById("sit");
      if (!b) return null;
      const r = b.getBoundingClientRect();
      return { words: (b.textContent || "").trim(), shown: r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== "hidden", disabled: b.disabled === true };
    });
    if (!record.sitButton || !record.sitButton.shown) throw new Error('the page shows no "Sit down" button (#sit)');
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated());
    record.seatedSeconds = Number(sinceStart().toFixed(1));

    // ---- the page's state. This machine draws in software and the page draws between two trips to it, so
    // every trip steps the game, reads what is needed and comes back: as few trips as the pass allows. ----
    const READ = `(target) => {
      const v = window.vrPoker;
      const w = v.state();
      const g = w.game;
      const list = w.things.list;
      let point = null;
      if (target !== null && target !== undefined) {
        // The player's cards are one thing to the hands ("fan.You"); in the page's state they are five cards: the middle one is pointed at.
        const mine = list.filter((x) => x.kind === "card" && x.data && x.data.seat === "You" && x.data.spot !== "deck" && x.data.spot !== "discards").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
        const p = target === "fan.You" ? (mine[Math.floor(mine.length / 2)] || {}).p : typeof target === "string" ? (list.find((x) => x.id === target) || {}).p : target;
        const s = p ? v.mouseAt(p) : null;
        const b = document.getElementById("view").getBoundingClientRect();
        point = s ? { s, box: { left: b.left, top: b.top, width: b.width, height: b.height } } : null;
      }
      return {
        tick: w.tick,
        seed: w.seed,
        pending: g.pending ? { actor: g.pending.actor, what: g.pending.what } : null,
        view: g.view,
        over: g.over,
        holds: [w.hands.left.holds, w.hands.right.holds],
        things: list.map((t) => ({ id: t.id, p: t.p })),
        drawn: v.drawn ? v.drawn() : null,
        point,
      };
    }`;
    /** Steps the game n ticks and reads the state, with the point of the picture where `target` is. One trip. */
    const stepLook = (n = 0, target = null) => page.evaluate(`((n, target) => { if (n > 0) window.vrPoker.step(n); return (${READ})(target); })(${n}, ${JSON.stringify(target)})`);
    const look = () => stepLook(0);
    let shots = 0;
    let lastShot = -Infinity;
    const shutter = async (tick, must = false) => {
      if (!every || (!must && tick - lastShot < every)) return;
      lastShot = tick;
      await frame();
      await page.screenshot({ path: join(outDir, "pictures", `p${String(shots++).padStart(5, "0")}.png`) });
    };
    const step = async (n, target = null) => {
      const s = await stepLook(n, target);
      await shutter(s.tick);
      return s;
    };
    /**
     * Steps until the game asks the player, the hand asked for is over or the night is: at most `most` ticks
     * in one trip. While the men play, one picture is kept for each such trip.
     */
    const stepUntilAsked = async (most) => {
      const s = await page.evaluate(`((most, hand) => {
        const v = window.vrPoker;
        let n = 0;
        for (; n < most; n += 10) {
          const g = v.state().game;
          if (g.view && (g.view.nightOver || g.view.handNumber > hand)) break;
          if (g.pending && g.pending.actor === "You") break;
          v.step(10);
        }
        return n;
      })(${most}, ${hand})`);
      return s;
    };
    let at = [640, 500];
    /** Glides the pointer to a thing or to a point of the room: one real move every 6 ticks. */
    const to = async (target, seconds = 0.5) => {
      const n = Math.max(2, Math.round(ticksOf(seconds) / 6));
      const from = at;
      let got = (await stepLook(0, target)).point;
      for (let i = 1; i <= n; i++) {
        if (!got) throw new Error(`${typeof target === "string" ? target : JSON.stringify(target)} is not in the picture`);
        const px = pixelOf(got.s, got.box);
        const u = i / n;
        const e = u * u * (3 - 2 * u);
        at = [from[0] + (px[0] - from[0]) * e, from[1] + (px[1] - from[1]) * e];
        await page.mouse.move(at[0], at[1]);
        // aimed again every move: a thing in a hand moves
        got = (await step(6, target)).point;
      }
    };
    const grab = async (id) => {
      await to(id, 0.4);
      await step(ticksOf(0.25));
      await page.mouse.down();
      let s = await step(20);
      for (let i = 0; i < 12 && !s.holds.includes(id); i++) s = await step(20);
      if (!s.holds.includes(id)) throw new Error(`a press on ${id} did not take it (the hands hold ${JSON.stringify(s.holds)})`);
      await step(ticksOf(0.5));
    };
    const putAt = async (spot) => {
      const held = (await look()).holds.findIndex((h) => h !== null);
      await to([spot[0], feltY, spot[1]], 0.7);
      await step(ticksOf(0.5));
      await page.mouse.up();
      let s = await step(20);
      for (let i = 0; i < 12 && s.holds[held] !== null; i++) s = await step(20);
      if (s.holds[held] !== null) throw new Error("the hand did not let go");
    };
    const key = async (codeName) => {
      keysPressed.push(codeName);
      await page.keyboard.down(codeName);
      await step(3);
      await page.keyboard.up(codeName);
      await step(1);
    };
    const note = (s, what) => {
      steps.push({ tick: s.tick, stage: s.view ? s.view.stage : null, ...what });
      console.log(`  tick ${String(s.tick).padStart(6)}  ${s.view ? s.view.stage : "-"}: ${what.did}`);
    };

    // ---- the hand ----
    const before = await look();
    record.seed = before.seed;
    record.standInsDrawn = before.drawn;
    writeFileSync(join(outDir, "state.before.json"), JSON.stringify(await page.evaluate(() => window.vrPoker.state())) + "\n");
    await shutter(before.tick, true);
    await page.screenshot({ path: join(outDir, "seated.png") });
    console.log(`visitor: ${url.href}${builtFrom ? ` (${builtFrom})` : ""}`);
    console.log(`  first view after ${record.firstViewSeconds} s, seated after ${record.seatedSeconds} s (measures of this machine); seed ${before.seed}`);
    let spot = 0;
    let waited = 0;
    let done = null;
    let totalBefore = null;
    let shownDown = null;
    const WAIT_MOST = 60 * 60 * hz; // an hour of the game's clock for one hand: a ceiling, in ticks
    for (;;) {
      const s = await look();
      await shutter(s.tick, waited > 0);
      if (totalBefore === null && s.view) totalBefore = s.view.totalDollars;
      // The showdown's result is in the view from the pot's end until the next hand starts: kept when seen.
      if (s.view && s.view.showdown && s.view.handNumber === hand) shownDown = s.view.showdown;
      const plan = planOf({ pending: s.pending, view: s.view, things: s.things, anteStacks: config.game.anteStacks, lineRadius, hand });
      if (plan.do === "done") {
        done = s;
        note(s, { did: `the hand is over: ${plan.why}` });
        break;
      }
      if (plan.do === "stop") throw new Error(plan.why);
      if (plan.do === "wait") {
        if (waited > WAIT_MOST) throw new Error(`the game waited ${waited} ticks on ${plan.why}`);
        waited += await stepUntilAsked(s.view && (s.view.stage === "showdown" || s.view.stage === "pot") ? 120 : 600);
        continue;
      }
      waited = 0;
      const movesBefore = s.view.lastMove ? s.view.lastMove.tick : -1;
      if (plan.do === "push") {
        for (const id of plan.ids) {
          await grab(id);
          await putAt(STACK_SPOTS[spot++ % STACK_SPOTS.length]);
        }
        await to([0.25, feltY, 0.45], 0.4);
        await step(commitTicks + ticksOf(0.6));
        note(await look(), { did: `${plan.why}: ${plan.stacks} stack${plan.stacks === 1 ? "" : "s"} carried past the line (${plan.ids.join(", ")})`, plan: plan.why });
      } else if (plan.do === "knock") {
        await to([KNOCK_SPOT[0], feltY, KNOCK_SPOT[1]], 0.4);
        await key("Space");
        await step(ticksOf(1));
        note(await look(), { did: "check: Space knocks on the felt", plan: plan.why });
      } else if (plan.do === "keep") {
        await grab("fan.You");
        await key("Space");
        await step(ticksOf(1));
        await putAt([0, 0.45]);
        note(await look(), { did: "keep all five: Space knocks with the free hand while the other holds the cards", plan: plan.why });
      } else if (plan.do === "show") {
        await grab("fan.You");
        // F turns what the hand holds one step: face down, facing you, facing the men, face up.
        for (let i = 0; i < 3; i++) {
          await key("KeyF");
          await step(ticksOf(0.6));
        }
        await putAt(SHOW_SPOT);
        await to([0.25, feltY, 0.45], 0.4);
        await step(commitTicks + ticksOf(0.6));
        note(await look(), { did: "show: the cards turned face up with F and laid on the felt", plan: plan.why });
      }
      // The move must have been taken: the game no longer asks the player for the same thing.
      const after = await look();
      const same = after.pending && after.pending.actor === "You" && after.pending.what === s.pending.what && (after.view.lastMove ? after.view.lastMove.tick : -1) === movesBefore && after.view.handNumber === s.view.handNumber;
      if (same) throw new Error(`the game still asks the player for "${s.pending.what}" after the mouse hands' ${plan.why}: the move was not taken`);
    }
    await page.screenshot({ path: join(outDir, "end.png") });
    writeFileSync(join(outDir, "state.after.json"), JSON.stringify(await page.evaluate(() => window.vrPoker.state())) + "\n");

    // ---- the help on the watch, and leaving the table (kit/08, Phase 7: "a first night from sitting down to
    // going bust or leaving, the help on the watch"): W brings the watch up, H presses it, L held leaves. ----
    const ui = () => page.evaluate(() => { const w = window.vrPoker.state(); const v = w.game.view; return { tick: w.tick, helpOpen: Boolean(w.ui && w.ui.helpOpen), nightOver: Boolean(v && v.nightOver), reason: v ? v.nightEndReason : null, over: Boolean(w.game.over), seated: window.vrPoker.seated(), sitShown: (() => { const b = document.getElementById("sit"); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== "hidden"; })() }; });
    await to([0.25, feltY, 0.45], 0.4);
    await key("KeyW");
    await step(ticksOf(1));
    await key("KeyH");
    await step(ticksOf(1.5));
    const helped = await ui();
    await shutter(helped.tick, true);
    await page.screenshot({ path: join(outDir, "help.png") });
    console.log(`  tick ${String(helped.tick).padStart(6)}  the help on the watch: W, then H: ${helped.helpOpen ? "the help is open" : "the help did NOT open"}`);
    keysPressed.push("KeyL");
    await page.keyboard.down("KeyL");
    await step(ticksOf(2.2));
    await page.keyboard.up("KeyL");
    await step(ticksOf(1.5));
    let left = await ui();
    for (let i = 0; i < 20 && !left.nightOver; i++) {
      await step(60);
      left = await ui();
    }
    await shutter(left.tick, true);
    await page.screenshot({ path: join(outDir, "left.png") });
    record.help = { opened: helped.helpOpen, tick: helped.tick };
    record.left = { nightOver: left.nightOver, reason: left.reason, tick: left.tick, sitDownShownAgain: left.sitShown };
    console.log(`  tick ${String(left.tick).padStart(6)}  leaving: L held for 2.2 s with the help open: ${left.nightOver ? `the night is over (${left.reason})` : "the night did NOT end"}; the page ${left.sitShown ? 'shows "Sit down" again' : 'does not show "Sit down"'}`);
    const totalAfter = done.view.totalDollars;
    const moved = MOVE_KEYS.filter((k) => keysPressed.map((c) => c.toLowerCase()).includes(k) || keysPressed.includes(`Key${k.toUpperCase()}`) || keysPressed.includes(`Digit${k}`));
    record.ticks = { from: before.tick, to: done.tick };
    record.money = { before: totalBefore, after: totalAfter, held: moneyHeld(totalBefore, totalAfter) };
    record.showdown = shownDown;
    record.keysPressed = keysPressed;
    record.moveKeysPressed = moved;
    record.pageErrors = errors;
    record.standInsDrawnAtEnd = done.drawn;
    const played = steps.filter((x) => x.plan).map((x) => x.plan);
    record.played = played;
    const whole = played.includes("ante") && played.includes("keep all five") && (played.includes("show") || (shownDown && shownDown.endedBy === "everyone_folded"));
    const good = Boolean(whole) && record.money.held && errors.length === 0 && moved.length === 0 && record.help.opened && record.left.nightOver;
    console.log(`  the hand: ${played.join(", ")}; ticks ${before.tick} to ${done.tick}; ended by ${shownDown ? shownDown.endedBy : "UNKNOWN (the result was not in the view at a read)"}${shownDown ? `, won by ${shownDown.winners.join(" and ")}` : ""}`);
    console.log(`  money: ${totalBefore} dollars before, ${totalAfter} after: ${record.money.held ? "the same sum" : "NOT the same sum"}`);
    console.log(`  keys pressed: ${[...new Set(keysPressed)].join(", ") || "none"}; keys that name a move outright (A, B, D, S, Y, 1 to 5): ${moved.length ? moved.join(", ") : "none"}`);
    console.log(`  page errors: ${errors.length}${errors.length ? `: ${errors[0]}` : ""}`);
    console.log(`  the page says of what it draws: ${JSON.stringify(done.drawn)}`);
    if (every && shots > 1) {
      const clip = join(outDir, "hand.mp4");
      const made = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(hz / every), "-i", join(outDir, "pictures", "p%05d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", clip], { encoding: "utf8" });
      record.clip = made.status === 0 ? { file: shown(clip), pictures: shots, everyTicks: every, picturesASecond: hz / every } : { failed: oneLine(made.stderr || made.error) };
      console.log(made.status === 0 ? `  clip: ${shown(clip)}, ${shots} pictures, one every ${every} ticks (${hz / every} a second: a record of the pass, not a film)` : `  clip: not made (${record.clip.failed})`);
    }
    record.passed = good;
    record.whole = Boolean(whole);
    console.log(`  stills: ${shown(join(outDir, "first.png"))}, ${shown(join(outDir, "seated.png"))}, ${shown(join(outDir, "end.png"))}, ${shown(join(outDir, "help.png"))}, ${shown(join(outDir, "left.png"))}; state: ${shown(join(outDir, "state.before.json"))}, ${shown(join(outDir, "state.after.json"))}`);
    console.log(`visitor: ${good ? "PASS" : "FAIL"}, a visit from sitting down to leaving, with one whole hand by mouse hands and the help on the watch, ${good ? "was played" : "was not played clean"} at ${o.address ? url.href : "a build served from this machine (not the live address)"}.`);
    code = good ? 0 : 1;
  } catch (e) {
    record.failed = oneLine(e);
    record.pageErrors = errors;
    record.keysPressed = keysPressed;
    await page.screenshot({ path: join(outDir, "failed.png") }).catch(() => {});
    console.log(`visitor: FAIL, ${oneLine(e)}`);
    console.log(`  still at the failure: ${shown(join(outDir, "failed.png"))}`);
    code = 1;
  } finally {
    record.steps = steps;
    record.console = consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(0, 20);
    writeFileSync(join(outDir, "visitor.json"), JSON.stringify(record, null, 1) + "\n");
    await opened.close().catch(() => {});
    if (served) await served.close().catch(() => {});
    await dropSite(root).catch(() => {});
  }
  return code;
});
