// One visitor pass in a desktop browser with mouse hands (kit/08-BUILD-ORDER.md, Phase 2 and Phase 8;
// kit/09-QA-GAUNTLET.md, rows 1 to 3): a fresh browser with no account opens the page, a still of the first
// view is kept, "Sit down" is pressed with a real click, and one whole hand is played with the mouse hands
// alone: real pointer moves, presses and releases over the picture and the keys of src/hands/mouse-keys.json.
// Then the help is opened on the watch (W, H) and the table is left (L held): a visit from sitting down to leaving.
// The keys that name a move outright (A, B, D, S, Y, 1 to 5 of src/main.ts) are never pressed.
//
//   node tools/visitor.mjs                    serves this tree's dist as `npm run build` leaves it, from this machine
//   node tools/visitor.mjs --address <url>    opens that address as it is (the live address, a preview)
//   --seed <n>     asks the page for that night (?seed=n); left out, the page draws its own, as for a visitor
//   --hand <n>     the hand is over when hand n is (default 1; 0 plays no hand, a trial of the help and the leaving alone: never a pass)
//   --every <n>    a picture for the clip where the pass stops to look, no two nearer than n ticks (default
//                  120; 0 skips the clip but still saves the named stills)
//   --out <dir>    where the record goes (default out/work/visitor)
//   --moves <list> the other moves of kit/02, How the player makes a move, each tried once at the first chance,
//                  by the same real pointer and keys: two-at-ante, early, short, raise, swap, fold
//                  (tools/lib/visitor-plan.mjs). With it the game is stepped a tick at a time and every row of
//                  its happenings is kept: each move is printed with what the game heard of it and the lines
//                  that began after it. That run is a record of those moves, never the pass of the whole hand.
//   --again        after the leaving, "Sit down" is pressed again in the same page, and then the page is loaded
//                  anew in the same browser and sat at once more: what the page kept, the night's number and the
//                  first line said are read each time. A fault there makes the exit code 1. The writes of the
//                  page's memory are counted from the load to the night's end (once is asked).
//   --storage-refused  the browser refuses the page its storage (every read and write of localStorage throws,
//                  as a browser with storage blocked does), from before the page's first script and after each
//                  load. With --again: nothing is kept, the same page sits at night 2, a page loaded anew at 1.
//
// The game's ticks are stepped by the tool (vrPoker.step); every wait is a count of ticks and a state read,
// never wall seconds. Seconds are printed as measures. This machine draws in software: no measure here says
// anything of a headset, and a pass over a build served from this machine is not a pass over the live address.
//
// Exit code 0: the hand was played whole by mouse hands, the money held, the help opened, the night ended at
// the leaving, the page threw nothing.
// 1: it was not. 2: bad options. 3: the page did not say it was ready.
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { launch, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { root, config as readConfig, commit, dirty, mountainTime } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { readFileSync } from "node:fs";
import { planOf, takenOf, cuesOf, cueLines, pixelOf, insideBox, moneyHeld, againFaults, MOVES, STACK_SPOTS, KNOCK_SPOT, SHOW_SPOT } from "./lib/visitor-plan.mjs";

const USAGE = "node tools/visitor.mjs [--address <url>] [--seed <n>] [--hand <n>] [--every <ticks>] [--moves <move,move>] [--again] [--storage-refused] [--out <dir>]";
const config = readConfig();
const MOVE_KEYS = ["a", "b", "d", "s", "y", "1", "2", "3", "4", "5"];

await main(import.meta.url, "visitor", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["address", "seed", "hand", "every", "out", "moves"], switches: ["again", "storage-refused"] });
  const storageRefused = Boolean(o["storage-refused"]);
  const movesAsked = o.moves ? String(o.moves).split(",").map((m) => m.trim()).filter(Boolean) : [];
  for (const m of movesAsked) if (!MOVES.includes(m)) throw new Error(`--moves knows ${MOVES.join(", ")}; not "${m}"`);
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

  const tried = [];
  const allLines = [];
  const askings = [];
  let served = null;
  let address = o.address;
  let builtFrom = null;
  if (!address) {
    const site = builtSite();
    served = await serveDirs([site.dir]);
    address = served.address;
    builtFrom = builtWords(site, `${commit()}${dirty() ? " with changes not committed" : ""}`);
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
    // Before the page's own first script, at every load: the writes of localStorage are counted by key (the
    // write itself is not changed), and with --storage-refused every read and write throws as a blocked store does.
    await page.addInitScript((refused) => {
      const writes = (window.__visitorWrites = {});
      const P = Storage.prototype;
      const set = P.setItem;
      const deny = () => { throw new DOMException("The operation is insecure.", "SecurityError"); };
      P.setItem = function (k, v) {
        writes[k] = (writes[k] ?? 0) + 1;
        if (refused) deny();
        return set.call(this, k, v);
      };
      if (refused) P.getItem = P.removeItem = deny;
    }, storageRefused);
    record.storageRefused = storageRefused;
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
    // The live loop may skip a browser frame while the previous GPU fence is
    // unsignalled. Drain it before asking for the stepped tick, then drain the
    // new draw before the compositor copies it. Only the visitor pays this cost.
    const frame = () => page.evaluate(async () => {
      const gl = document.getElementById("view").getContext("webgl2");
      const pixel = new Uint8Array(4);
      const drain = () => {
        if (!gl || gl.isContextLost()) throw new Error("no live drawing context at the visitor's shutter");
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      };
      drain();
      await new Promise(requestAnimationFrame);
      drain();
      await new Promise(requestAnimationFrame);
    });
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
    // With --moves the game is stepped a tick at a time, and each tick's rows are kept: what the game heard
    // (state().game.happenings), the lines that began, and what the hands' reader made of the hands.
    if (movesAsked.length)
      await page.evaluate(() => {
        const fresh = () => ({ game: [], lines: [], moves: [] });
        window.__heard = fresh();
        window.__takeHeard = () => { const h = window.__heard; window.__heard = fresh(); return h; };
        const plain = (row) => JSON.parse(JSON.stringify(row));
        window.__step = (n) => {
          const v = window.vrPoker;
          const c = window.__heard;
          for (let i = 0; i < n; i++) {
            v.step(1);
            const w = v.state();
            for (const h of w.game.happenings) if (h.kind !== "line_said" && h.kind !== "reader_cards") c.game.push({ tick: w.tick, ...plain(h) });
            for (const l of w.talk.started) c.lines.push({ tick: w.tick, lineId: l.lineId, speaker: l.speaker, moment: l.momentId ?? null });
            for (const m of w.hands.moves) c.moves.push({ tick: w.tick, ...plain(m) });
          }
        };
      });

    // ---- the page's state. This machine draws in software and the page draws between two trips to it, so
    // every trip steps the game, reads what is needed and comes back: as few trips as the pass allows. ----
    const READ = `(target) => {
      const v = window.vrPoker;
      const w = v.state();
      const g = w.game;
      const list = w.things.list;
      let point = null;
      // The player's cards are one thing to the hands ("fan.You"); in the page's state they are five cards: the middle one is pointed at.
      const mine = list.filter((x) => x.kind === "card" && x.data && x.data.seat === "You" && x.data.spot !== "deck" && x.data.spot !== "discards").sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
      if (target !== null && target !== undefined) {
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
        things: list.map((t) => ({ id: t.id, p: t.p, owner: t.owner })),
        cards: mine.map((x) => x.id),
        drawn: v.drawn ? v.drawn() : null,
        say: (document.getElementById("say") || {}).textContent || "",
        point,
      };
    }`;
    /** Steps the game n ticks and reads the state, with the point of the picture where `target` is. One trip. */
    const stepLook = (n = 0, target = null) => page.evaluate(`((n, target) => { if (n > 0) (window.__step ? window.__step(n) : window.vrPoker.step(n)); return (${READ})(target); })(${n}, ${JSON.stringify(target)})`);
    const look = () => stepLook(0);
    let shots = 0;
    let lastShot = -Infinity;
    const shutter = async (tick, must = false, still = null) => {
      const clip = every > 0 && (must || tick - lastShot >= every);
      if (!clip && !still) return;
      await frame();
      const png = await page.screenshot();
      if (still) writeFileSync(join(outDir, still), png);
      if (clip) {
        lastShot = tick;
        writeFileSync(join(outDir, "pictures", `p${String(shots++).padStart(5, "0")}.png`), png);
      }
      return png;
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
    const stepUntilAsked = async (most, manToo = false) => {
      const s = await page.evaluate(`((most, hand, manToo) => {
        const v = window.vrPoker;
        let n = 0;
        for (; n < most; n += 10) {
          const g = v.state().game;
          if (manToo && n > 0 && g.pending && g.pending.what === "turn" && g.view && g.view.round) break;
          if (g.view && (g.view.nightOver || g.view.handNumber > hand)) break;
          if (g.pending && g.pending.actor === "You") break;
          if (window.__step) window.__step(10);
          else v.step(10);
        }
        return n;
      })(${most}, ${hand}, ${manToo})`);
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
        // a visitor's pointer works on the picture only (src/main.ts listens on the canvas): a point under or beside it is no input
        if (!insideBox(px, got.box)) throw new Error(`${typeof target === "string" ? target : JSON.stringify(target)} is at ${px.map((v) => Math.round(v)).join(", ")} of the page, outside the picture's box (${[got.box.left, got.box.top, got.box.width, got.box.height].map((v) => Math.round(v)).join(", ")}): a visitor cannot point there`);
        const u = i / n;
        const e = u * u * (3 - 2 * u);
        at = [from[0] + (px[0] - from[0]) * e, from[1] + (px[1] - from[1]) * e];
        await page.mouse.move(at[0], at[1]);
        // aimed again every move: a thing in a hand moves
        got = (await step(6, target)).point;
      }
    };
    /** The button down, as a visitor's: only where the picture itself lies under the pointer. What lay under it is kept. */
    const downs = [];
    record.downs = downs;
    const down = async () => {
      const u = await page.evaluate(([x, y]) => {
        const c = document.querySelector("#view");
        const b = c.getBoundingClientRect();
        const el = document.elementFromPoint(x, y);
        return { clientXY: [Math.round(x), Math.round(y)], box: [b.left, b.top, b.width, b.height].map(Math.round), window: [innerWidth, innerHeight], under: el ? `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}` : null, onThePicture: el === c, tick: window.vrPoker.state().tick };
      }, at);
      downs.push(u);
      if (!u.onThePicture) throw new Error(`the pointer at ${u.clientXY.join(", ")} is not on the picture (under it: ${u.under}; the picture's box ${u.box.join(", ")} in a window ${u.window.join(" x ")}): a press there is no input of a visitor's`);
      await page.mouse.down();
      return u;
    };
    const grab = async (id) => {
      await to(id, 0.4);
      await step(ticksOf(0.25));
      await down();
      let s = await step(20);
      for (let i = 0; i < 12 && !s.holds.includes(id); i++) s = await step(20);
      if (!s.holds.includes(id)) throw new Error(`a press on ${id} did not take it (the hands hold ${JSON.stringify(s.holds)})`);
      await step(ticksOf(0.5));
    };
    /** A press on one card of the fan the other hand holds: the hand the mouse is on then holds a card. */
    const grabCard = async (id) => {
      await to(id, 0.4);
      await step(ticksOf(0.25));
      await down();
      const took = (x) => x.holds.some((h) => h !== null && h !== "fan.You");
      let s = await step(20);
      for (let i = 0; i < 12 && !took(s); i++) s = await step(20);
      if (!took(s)) throw new Error(`a press on the card ${id} did not take it (the hands hold ${JSON.stringify(s.holds)})`);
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
    await shutter(before.tick, true, "seated.png");
    console.log(`visitor: ${url.href}${builtFrom ? ` (${builtFrom})` : ""}`);
    console.log(`  first view after ${record.firstViewSeconds} s, seated after ${record.seatedSeconds} s (measures of this machine); seed ${before.seed}`);
    let spot = 0;
    let waited = 0;
    let done = null;
    let totalBefore = null;
    let shownDown = null;
    const WAIT_MOST = 60 * 60 * hz; // an hour of the game's clock for one hand: a ceiling, in ticks
    // ---- the other moves (--moves): what is still to try, what was tried, and the lines of the whole visit ----
    let movesLeft = [...movesAsked];
    let lying = 0;
    let shortTick = -1;
    // what the game gave the visitor each time it asked him: the lines begun since the last asking, the page's own line
    let fanInOtherHand = false;
    /** The fan left in the other hand after a draw goes back down beside the new cards: Tab to its hand, a press (a
     *  hand that kept hold follows the mouse again), and the button let go over the row (as the hands' own
     *  tests/hands.mouse-table.test.ts lays it). */
    const layFanDown = async (s) => {
      const lying = s.things.filter((t) => s.cards.includes(t.id) && t.p[1] < feltY + 0.02 && Math.hypot(t.p[0], t.p[2]) > lineRadius);
      const inFan = s.things.filter((t) => s.cards.includes(t.id) && t.p[1] >= feltY + 0.05);
      // beside the new cards, and no nearer the visitor than 0.40 m from the middle: nearer than that the felt is under the picture's lower edge
      const spot = lying.length ? [lying.reduce((a, t) => a + t.p[0], 0) / lying.length + 0.08, Math.min(0.4, lying.reduce((a, t) => a + t.p[2], 0) / lying.length + 0.03)] : [0.1, 0.4];
      const wrists = () => page.evaluate(() => { const w = window.vrPoker.state(); const r = (v) => v.map((x) => Math.round(x * 1000) / 1000); return { tick: w.tick, holds: [w.hands.left.holds, w.hands.right.holds], left: r((w.hands.left.wrist ?? w.hands.left).p), right: r((w.hands.right.wrist ?? w.hands.right).p) }; });
      // every pointer down and up as the page gets it (capture phase, before the page's own listeners), and each key after them
      await page.evaluate(() => {
        if (window.__ptr) return;
        window.__ptr = [];
        const name = (e) => (e && e.tagName ? `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}` : String(e));
        for (const t of ["pointerdown", "pointerup", "pointercancel"]) window.addEventListener(t, (e) => window.__ptr.push({ type: t, target: name(e.target), button: e.button, buttons: e.buttons, clientXY: [Math.round(e.clientX), Math.round(e.clientY)], tick: window.vrPoker.state().tick }), true);
        window.addEventListener("keydown", (e) => window.__ptr.push({ type: "keydown", code: e.code, target: name(e.target), takenByThePage: e.defaultPrevented, tick: window.vrPoker.state().tick }));
      });
      const side = s.holds.indexOf("fan.You");
      const key3 = side === 0 ? "left" : "right";
      const trail = [{ at: "asked", ...(await wrists()) }];
      await key("Tab");
      // as a visitor would: the pointer over the fan he sees, then the button
      if (inFan.length) await to(inFan[Math.floor(inFan.length / 2)].id, 0.6);
      await step(ticksOf(0.25));
      const pressedAt = await down();
      await step(20);
      trail.push({ at: "button down + 20 ticks", ...(await wrists()) });
      await to([spot[0], feltY, spot[1]], 0.7);
      await step(ticksOf(0.5));
      trail.push({ at: "pointer over the place", ...(await wrists()) });
      await page.mouse.up();
      let laid = false;
      for (let i = 0; i < 13 && !laid; i++) {
        const x = await step(20);
        laid = x.holds[side] === null;
        if (laid || i === 0 || i === 12) trail.push({ at: `button up + ${(i + 1) * 20} ticks`, ...(await wrists()) });
      }
      const movedM = Math.round(Math.hypot(...trail[2][key3].map((v, i) => v - trail[0][key3][i])) * 1000) / 1000;
      const events = await page.evaluate(() => window.__ptr.splice(0));
      record.fanLaying = { spot, hand: key3, laid, wristMovedAfterDownM: movedM, pressedAt, upAt: at.map((v) => Math.round(v)), events, trail };
      fanInOtherHand = false;
      await step(ticksOf(0.6));
      note(await look(), { did: `the fan ${laid ? `laid down again (${trail[trail.length - 1].tick - trail[2].tick} ticks after the button's up)` : "NOT let go (260 ticks after the button's up)"}: Tab, the pointer over the fan, the button down at ${pressedAt.clientXY.join(", ")} on ${pressedAt.under} (the picture's box ${pressedAt.box.join(", ")}), carried to (${spot.map((x) => x.toFixed(2)).join(", ")}) at ${at.map((v) => Math.round(v)).join(", ")}, the button up. The page got ${events.filter((e) => e.type !== "keydown").map((e) => `${e.type} on ${e.target}`).join(", ") || "no pointer event"}; the ${key3} wrist moved ${movedM.toFixed(3)} m after the down` });
      if (!laid) throw new Error("the fan was not let go");
    };
    const takeHeard = async () => {
      if (!movesAsked.length) return { game: [], lines: [], moves: [] };
      const h = await page.evaluate(() => window.__takeHeard());
      allLines.push(...h.lines);
      return h;
    };
    for (;;) {
      const s = await look();
      if (lying && s.view && s.view.lastMove && s.view.lastMove.seat === "You" && s.view.lastMove.tick > shortTick) lying = 0;
      await shutter(s.tick, waited > 0);
      if (totalBefore === null && s.view) totalBefore = s.view.totalDollars;
      // The showdown's result is in the view from the pot's end until the next hand starts: kept when seen.
      if (s.view && s.view.showdown && s.view.handNumber === hand) shownDown = s.view.showdown;
      const plan = planOf({ pending: s.pending, view: s.view, things: s.things, anteStacks: config.game.anteStacks, lineRadius, hand, moves: movesLeft, lying });
      if (plan.do === "done") {
        done = s;
        note(s, { did: `the hand is over: ${plan.why}` });
        break;
      }
      if (plan.do === "stop") throw new Error(plan.why);
      if (plan.do === "wait") {
        if (waited > WAIT_MOST) throw new Error(`the game waited ${waited} ticks on ${plan.why}`);
        waited += await stepUntilAsked(s.view && (s.view.stage === "showdown" || s.view.stage === "pot") ? 120 : 600, movesLeft.includes("early"));
        continue;
      }
      waited = 0;
      const movesBefore = s.view.lastMove ? s.view.lastMove.tick : -1;
      if (fanInOtherHand && s.holds.includes("fan.You")) await layFanDown(s);
      if (movesAsked.length) askings.push({ tick: s.tick, hand: s.view.handNumber, stage: s.view.stage, actor: s.pending ? s.pending.actor : null, what: s.pending ? s.pending.what : null, toCallStacks: s.view.toCallStacks, does: plan.uses ?? plan.why, say: s.say, lines: (await takeHeard()).lines });
      if (plan.uses) {
        // One of the other moves. A move that stops halfway is kept as tried and not taken; the plain hand goes on.
        const row = { move: plan.uses, fromTick: s.tick, stage: s.view.stage, hand: s.view.handNumber, asked: s.pending ? `${s.pending.actor}: ${s.pending.what}` : null, toCallStacks: s.view.toCallStacks };
        try {
          if (plan.do === "push") {
            for (const id of plan.ids) {
              await grab(id);
              await putAt(STACK_SPOTS[spot++ % STACK_SPOTS.length]);
            }
            await to([0.25, feltY, 0.38], 0.4);
            await step(commitTicks + ticksOf(0.6));
            row.did = `${plan.stacks} stack${plan.stacks === 1 ? "" : "s"} carried past the line (${plan.ids.join(", ")})`;
          } else if (plan.do === "early") {
            await to([KNOCK_SPOT[0], feltY, KNOCK_SPOT[1]], 0.4);
            await key("Space");
            await step(ticksOf(1));
            row.did = "Space knocks on the felt while a man is asked";
          } else if (plan.do === "swap") {
            const ids = plan.slots.map((n) => s.cards[n]);
            await grab("fan.You");
            await key("KeyF");
            await step(ticksOf(0.8));
            await key("Tab");
            await page.mouse.up();
            await step(2);
            const spots = [[-0.05, 0.08], [0.04, 0.08]];
            for (let i = 0; i < ids.length; i++) {
              await grabCard(ids[i]);
              await putAt(spots[i % spots.length]);
            }
            await to([-0.25, feltY, 0.38], 0.4);
            await step(commitTicks + ticksOf(0.6));
            // the fan stays in the other hand while Sal deals; it is laid down when the game next asks (layFanDown)
            fanInOtherHand = true;
            row.did = `a press takes the row of five, F turns the faces to the visitor, Tab gives the mouse to the other hand, the button let go; a press on each of the cards in places ${plan.slots.map((n) => n + 1).join(" and ")} (${ids.join(", ")}) and the button let go past the line`;
          } else if (plan.do === "fold") {
            await grab("fan.You");
            await putAt([0, 0.06]);
            await to([0.25, feltY, 0.38], 0.4);
            await step(commitTicks + ticksOf(0.6));
            row.did = "the row of five carried past the line and laid there face down";
          }
        } catch (e) {
          row.stopped = oneLine(e);
          await page.mouse.up().catch(() => {});
          await step(ticksOf(1));
        }
        // the men's answer has a few seconds to begin (ticks; the game never moves for the player meanwhile)
        const settled = await step(ticksOf(4));
        const heard = await takeHeard();
        const judged = takenOf(plan.uses, heard.game, { anteStacks: config.game.anteStacks });
        Object.assign(row, { toTick: settled.tick, taken: judged.taken && !row.stopped, said: judged.said, game: heard.game, handsMoves: heard.moves, lines: heard.lines, askedAfter: settled.pending ? `${settled.pending.actor}: ${settled.pending.what}` : null, lastMoveAfter: settled.view ? settled.view.lastMove : null });
        tried.push(row);
        movesLeft = movesLeft.filter((m) => m !== plan.uses);
        if (plan.uses === "short" && !row.stopped) {
          lying = plan.stacks;
          shortTick = settled.tick;
        }
        note(settled, { did: `${plan.uses}: ${row.stopped ? `stopped: ${row.stopped}` : row.did}. The game: ${judged.said}. ${row.taken ? "As kit/02 says." : "NOT as kit/02 says."} Lines: ${heard.lines.map((l) => `${l.lineId}${l.moment ? ` (${l.moment})` : ""}`).join(", ") || "none"}`, plan: plan.why });
        continue;
      }
      if (plan.do === "push") {
        for (const id of plan.ids) {
          await grab(id);
          await putAt(STACK_SPOTS[spot++ % STACK_SPOTS.length]);
        }
        await to([0.25, feltY, 0.38], 0.4);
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
        await putAt([0, 0.4]);
        note(await look(), { did: "keep all five: Space knocks with the free hand while the other holds the cards", plan: plan.why });
      } else if (plan.do === "show") {
        await grab("fan.You");
        // F turns what the hand holds one step: face down, facing you, facing the men, face up.
        for (let i = 0; i < 3; i++) {
          await key("KeyF");
          await step(ticksOf(0.6));
        }
        await putAt(SHOW_SPOT);
        await to([0.25, feltY, 0.38], 0.4);
        await step(commitTicks + ticksOf(0.6));
        note(await look(), { did: "show: the cards turned face up with F and laid on the felt", plan: plan.why });
      }
      // The move must have been taken: the game no longer asks the player for the same thing.
      const after = await look();
      const same = after.pending && after.pending.actor === "You" && after.pending.what === s.pending.what && (after.view.lastMove ? after.view.lastMove.tick : -1) === movesBefore && after.view.handNumber === s.view.handNumber;
      if (same) throw new Error(`the game still asks the player for "${s.pending.what}" after the mouse hands' ${plan.why}: the move was not taken`);
    }
    const endStill = await shutter(done.tick, false, "end.png");
    writeFileSync(join(outDir, "state.after.json"), JSON.stringify(await page.evaluate(() => window.vrPoker.state())) + "\n");

    // ---- the help on the watch, and leaving the table (kit/08, Phase 7: "a first night from sitting down to
    // going bust or leaving, the help on the watch"): W brings the watch up, H presses it, L held leaves. ----
    const ui = () => page.evaluate(() => { const w = window.vrPoker.state(); const v = w.game.view; return { tick: w.tick, helpOpen: Boolean(w.ui && w.ui.helpOpen), nightOver: Boolean(v && v.nightOver), reason: v ? v.nightEndReason : null, over: Boolean(w.game.over), seated: window.vrPoker.seated(), sitShown: (() => { const b = document.getElementById("sit"); if (!b) return false; const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== "hidden"; })() }; });
    await to([0.25, feltY, 0.38], 0.4);
    await key("KeyW");
    await step(ticksOf(1));
    await key("KeyH");
    await step(ticksOf(1.5));
    const helped = await ui();
    const helpStill = await shutter(helped.tick, true, "help.png");
    const changed = !helpStill.equals(endStill);
    if (!changed) console.log("  FAULT the watch picture is identical to the end of the hand");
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
    // The farewell (donnie_head_second's restart, 5174536ab): a page that stays seated while the men say good
    // night stands up only when the game itself says over. So the visitor waits, by ticks and never by a wall
    // time, until the page is no longer seated or the game is over; a page that stood up at the leaving waits 0.
    const leftAtTick = left.tick;
    for (let i = 0; i < 120 && left.nightOver && left.seated && !left.over; i++) {
      await step(30);
      left = await ui();
    }
    const farewellTicks = left.tick - leftAtTick;
    await frame();
    left = await ui();
    await shutter(left.tick, true, "left.png");
    record.help = { opened: helped.helpOpen, tick: helped.tick, pictureChanged: changed };
    record.left = { nightOver: left.nightOver, reason: left.reason, tick: left.tick, sitDownShownAgain: left.sitShown, farewellTicks, gameOver: left.over, seated: left.seated };
    console.log(`  tick ${String(left.tick).padStart(6)}  after the leaving: ${farewellTicks} ticks of farewell stepped; game.over ${left.over}, the page seated: ${left.seated}`);
    console.log(`  tick ${String(left.tick).padStart(6)}  leaving: L held for 2.2 s with the help open: ${left.nightOver ? `the night is over (${left.reason})` : "the night did NOT end"}; the page ${left.sitShown ? 'shows "Sit down" again' : 'does not show "Sit down"'}`);
    // The --moves recorder is installed on the first page only. Keep its final lines, including
    // the farewell, before --again starts a different night and reloads that page.
    if (movesAsked.length) await takeHeard();
    // ---- --again (the lead's B8314): the visitor who left presses "Sit down" again in the same page, and then
    // loads the page anew in the same browser and sits once more. What was kept, the night's number and the first
    // line said are read each time; againFaults (tools/lib/visitor-plan.mjs) says what is wrong with them. ----
    if (o.again) {
      const { STORAGE_KEY } = await fromSrc("core", "storage.ts");
      const keptText = () => page.evaluate((k) => { try { return localStorage.getItem(k); } catch { return null; } }, STORAGE_KEY);
      const sitAndHear = async (name) => {
        const read = { sitShown: (await ui()).sitShown, seated: false, night: null, firstLine: null, ticks: 0, nightOver: null };
        if (read.sitShown) {
          await page.click("#sit");
          read.seated = await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 180000 }).then(() => true, () => false);
        }
        if (read.seated) {
          for (let done2 = 0; done2 < 1500 && !read.firstLine; ) {
            const got = await page.evaluate((most) => {
              const v = window.vrPoker;
              let line = null;
              let n = 0;
              for (; n < most && !line; n++) {
                v.step(1);
                const l = v.state().talk.started.find((x) => x.what === "line");
                if (l) line = { lineId: l.lineId, moment: l.momentId, speaker: l.speaker };
              }
              const w = v.state();
              return { line, n, tick: w.tick, night: (w.talk?.memory?.nightsPlayed ?? 0) + 1, nightOver: Boolean(w.game.view && w.game.view.nightOver) };
            }, 120);
            done2 += got.n;
            Object.assign(read, { ticks: done2, night: got.night, nightOver: got.nightOver, firstLine: got.line ? { ...got.line, tick: got.tick } : null });
          }
          await page.evaluate(() => window.vrPoker.step(0));
          await frame();
        }
        await page.screenshot({ path: join(outDir, `${name}.png`) });
        return read;
      };
      const kept = await keptText();
      const writes = await page.evaluate((k) => (window.__visitorWrites ?? {})[k] ?? 0, STORAGE_KEY);
      const sat = await sitAndHear("again");
      await page.reload({ waitUntil: "load", timeout: 120000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
      await page.evaluate(() => window.vrPoker.ready);
      await frame();
      const keptAtReload = await keptText();
      const reloaded = await sitAndHear("reloaded");
      const faults = againFaults({ kept, sat, keptAtReload, reloaded, writes, refused: storageRefused });
      record.again = { kept, writes, storageRefused, sat, keptAtReload, reloaded, faults };
      const say = (r) => `${r.sitShown ? "" : 'no "Sit down" to press; '}${r.seated ? `seated, night ${r.night}, first line ${r.firstLine ? `${r.firstLine.lineId} (${r.firstLine.moment}, ${r.firstLine.speaker}) after ${r.ticks} ticks` : `none in ${r.ticks} ticks`}` : "NOT seated"}`;
      console.log(`  again: the page kept ${kept ?? "nothing"} when the night ended; its memory was written ${writes} time${writes === 1 ? "" : "s"} from the load to then${storageRefused ? " (each write refused: --storage-refused)" : ""}`);
      console.log(`  again: "Sit down" pressed in the same page: ${say(sat)}`);
      console.log(`  again: the page loaded anew in the same browser (kept there: ${keptAtReload ?? "nothing"}), "Sit down" pressed: ${say(reloaded)}`);
      for (const f of faults) console.log(`      FAULT ${f}`);
      console.log(`  again: ${faults.length ? `${faults.length} fault${faults.length === 1 ? "" : "s"}` : "no fault"}; stills ${shown(join(outDir, "again.png"))}, ${shown(join(outDir, "reloaded.png"))}`);
    }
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
    if (movesAsked.length) {
      record.movesWithNoChance = movesLeft;
      const words = new Map(JSON.parse(readFileSync(join(root, "script", "lines.json"), "utf8")).map((r) => [r.id, r]));
      record.cues = cuesOf(askings, (id) => words.get(id) ?? null);
      console.log("  what the game gave the visitor the first time it asked for each thing (the lines begun since the asking before; the page's own line):");
      for (const line of cueLines(record.cues)) console.log(`    ${line}`);
    }
    const whole = played.includes("ante") && played.includes("keep all five") && (played.includes("show") || (shownDown && shownDown.endedBy === "everyone_folded"));
    const good = Boolean(whole) && record.money.held && errors.length === 0 && moved.length === 0 && record.help.opened && changed && record.left.nightOver;
    console.log(`  the hand: ${played.join(", ")}; ticks ${before.tick} to ${done.tick}; ended by ${shownDown ? shownDown.endedBy : "UNKNOWN (the result was not in the view at a read)"}${shownDown ? `, won by ${shownDown.winners.join(" and ")}` : ""}`);
    console.log(`  money: ${totalBefore} dollars before, ${totalAfter} after: ${record.money.held ? "the same sum" : "NOT the same sum"}`);
    console.log(`  keys pressed: ${[...new Set(keysPressed)].join(", ") || "none"}; keys that name a move outright (A, B, D, S, Y, 1 to 5): ${moved.length ? moved.join(", ") : "none"}`);
    console.log(`  page errors: ${errors.length}${errors.length ? `: ${errors[0]}` : ""}`);
    console.log(`  the page says of what it draws: ${JSON.stringify(done.drawn)}`);
    if (every && shots > 1) {
      const clip = join(outDir, "hand.mp4");
      const made = spawnSync("ffmpeg", ["-y", "-loglevel", "error", "-framerate", String(hz / every), "-i", join(outDir, "pictures", "p%05d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", clip], { encoding: "utf8" });
      record.clip = made.status === 0 ? { file: shown(clip), pictures: shots, everyTicks: every, picturesASecond: hz / every } : { failed: oneLine(made.stderr || made.error) };
      console.log(made.status === 0 ? `  clip: ${shown(clip)}, ${shots} pictures, no two nearer than ${every} ticks, shown ${hz / every} a second (a record of the pass, not a film)` : `  clip: not made (${record.clip.failed})`);
    }
    record.passed = movesAsked.length ? false : good;
    record.whole = Boolean(whole);
    console.log(`  stills: ${shown(join(outDir, "first.png"))}, ${shown(join(outDir, "seated.png"))}, ${shown(join(outDir, "end.png"))}, ${shown(join(outDir, "help.png"))}, ${shown(join(outDir, "left.png"))}; state: ${shown(join(outDir, "state.before.json"))}, ${shown(join(outDir, "state.after.json"))}`);
    if (movesAsked.length) {
      // A run of the other moves is a record of them, never the pass of the whole hand.
      const taken = tried.filter((t) => t.taken).length;
      const clean = taken === movesAsked.length && record.money.held && errors.length === 0 && moved.length === 0;
      record.movesTaken = taken;
      console.log(`  lines that began in the visit: ${allLines.length} (${[...new Set(allLines.map((l) => l.moment).filter(Boolean))].length} moments)`);
      console.log(`visitor: MOVES, ${taken} of ${movesAsked.length} taken by the game as kit/02 says${tried.length - taken ? `; not so: ${tried.filter((t) => !t.taken).map((t) => t.move).join(", ")}` : ""}${movesLeft.length ? `; NOT MEASURED, no chance came: ${movesLeft.join(", ")}` : ""}. By real pointer and keys at ${o.address ? url.href : "a build served from this machine (not the live address)"}. Not the pass of the whole hand.`);
      code = clean ? 0 : 1;
    } else {
      console.log(`visitor: ${good ? "PASS" : "FAIL"}, a visit from sitting down to leaving, with one whole hand by mouse hands and the help on the watch, ${good ? "was played" : "was not played clean"} at ${o.address ? url.href : "a build served from this machine (not the live address)"}.`);
      code = good ? 0 : 1;
    }
    if (record.again && record.again.faults.length) code = 1;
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
    if (movesAsked.length) Object.assign(record, { movesAsked, moves: tried, lines: allLines, askings });
    record.console = consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(0, 20);
    writeFileSync(join(outDir, "visitor.json"), JSON.stringify(record, null, 1) + "\n");
    await opened.close().catch(() => {});
    if (served) await served.close().catch(() => {});
  }
  return code;
});
