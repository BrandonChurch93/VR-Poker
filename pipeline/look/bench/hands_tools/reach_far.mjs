#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/reach_far.mjs --out <folder> [--tier rough] [--thing glass.Sal] [--at ticks] [--hover 1|0] [--preset hand.before-draw] [--shoulder "0.2,1.04,0.9"]
// The page's own code in live play (mouse hands): the pointer is put on a thing on the far felt and the button is
// pressed and held. Two stills from the eyes, nothing of the page changed, hidden or moved:
//   <folder>/a.png  the pointer on the thing, the button not yet pressed, the wrists standing still
//   <folder>/b.png  the button held, at the tick the pressing hand's wrist is farthest from its shoulder
// The farthest tick is found on a first page (stepped tick by tick, the wrist's distance read at each); the stills
// are drawn on a second page given the same events at the same ticks, and the wrist there is checked against the first.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/reach_far"));
const tier = a.flag("tier", "rough");
const thing = a.flag("thing", "glass.Sal");
const hoverAsked = a.flag("hover", "");
const preset = a.flag("preset", "hand.before-draw");
const at = Number(a.flag("at", "0"));
const shoulder = a.flag("shoulder", "0.2,1.04,0.9").split(",").map(Number);
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });
const query = { mode: "live", preset, ...(hoverAsked === "" ? {} : { handsHover: hoverAsked === "1" ? "1" : "0" }) };

/** In the page: sit, wait for still wrists, aim at the thing, wait again; then (press >= 0) press and step `press` ticks, or (press < 0) press and read 400 ticks. */
const play = async (page, press) =>
  page.evaluate(async ({ thing, shoulder, press }) => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    const far = (w) => Math.hypot(...w.hands.right.wrist.p.map((n, i) => n - shoulder[i]));
    const settle = (most) => {
      let ticks = 0, last = null;
      for (; ticks < most; ticks++) {
        const w = v.step(1);
        const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
        const still = last && now.every((n, i) => Math.abs(n - last[i]) < 1e-6);
        last = now;
        if (ticks > 60 && still) break;
      }
      return ticks;
    };
    const t0 = settle(600);
    const at = v.state().things.list.find((t) => t.id === thing);
    if (!at) return { error: `no thing ${thing}` };
    const xy = v.mouseAt(at.p);
    v.mouse({ type: "move", x: xy[0], y: xy[1] });
    const t1 = settle(600);
    const w1 = v.state();
    const aimed = { tick: w1.tick, settledAfter: [t0, t1], pointer: xy, thingAt: at.p, rightWrist: w1.hands.right.wrist.p, leftWrist: w1.hands.left.wrist.p, rightFromShoulderM: far(w1), rightHolds: w1.hands.right.holds };
    if (press === null) return { aimed };
    const down = v.mouse({ type: "down" });
    const read = [];
    const n = press >= 0 ? press : 400;
    let w = w1;
    for (let i = 1; i <= n; i++) {
      w = v.step(1);
      if (press < 0) read.push({ after: i, m: far(w), holds: w.hands.right.holds, wrist: w.hands.right.wrist.p });
    }
    const t = w.things.list.find((x) => x.id === thing);
    return { aimed, down, read, now: { tick: w.tick, ticksAfterTheDown: n, rightWrist: w.hands.right.wrist.p, rightFromShoulderM: far(w), rightHolds: w.hands.right.holds, leftWrist: w.hands.left.wrist.p, thingAt: t?.p ?? null, thingHeldBy: t?.heldBy ?? null } };
  }, { thing, shoulder, press });

let code = 0;
try {
  // first page: the reading
  const one = await openPage({ width: 1360, height: 765, tier: "rough", query });
  let first;
  try { first = await play(one.page, -1); } finally { await one.close(); }
  if (first.error) throw new Error(first.error);
  let best = first.read[0];
  for (const r of first.read) if (r.m > best.m + 1e-9) best = r;
  // --at n: still b at n ticks after the press instead (a hand that stays on its arm has no farthest tick to speak of)
  if (at > 0) best = first.read[Math.min(at, first.read.length) - 1];
  const took = first.read.find((r) => r.holds !== null);
  const reading = { down: first.down, farthest: best, firstTickHolding: took ? took.after : null, atTheEndOf400: first.read[first.read.length - 1], everyTenth: first.read.filter((r) => r.after % 10 === 0 && r.after <= Math.max(best.after + 40, 120)).map((r) => [r.after, +r.m.toFixed(4), r.holds]) };
  // second page: still a (aimed, not pressed)
  const two = await openPage({ width: 1360, height: 765, tier, query });
  try {
    const aimed = await play(two.page, null);
    const eyesA = await two.page.evaluate(() => window.vrPoker.still("eyes"));
    writeFileSync(`${out}/a.png`, pngOf(eyesA));
    writeFileSync(`${out}/a.png.record.json`, JSON.stringify({ ...made, what: "live play: the pointer on a thing on the far felt, the button not pressed, the wrists standing still; one still from the eyes", tier, preset, format: "1360x765", query, thing, shoulderM: shoulder, ...aimed }, null, 1));
  } finally { await two.close(); }
  // third page: still b (pressed and held, at the farthest tick)
  const three = await openPage({ width: 1360, height: 765, tier, query });
  try {
    const pressed = await play(three.page, best.after);
    const same = pressed.now.rightWrist.every((n, i) => Math.abs(n - best.wrist[i]) < 1e-9);
    const eyesB = await three.page.evaluate(() => window.vrPoker.still("eyes"));
    writeFileSync(`${out}/b.png`, pngOf(eyesB));
    writeFileSync(`${out}/b.png.record.json`, JSON.stringify({ ...made, what: "live play: the pointer on a thing on the far felt, the button pressed and held; one still from the eyes at the tick the pressing hand's wrist is farthest from its shoulder", tier, preset, format: "1360x765", query, thing, shoulderM: shoulder, aimed: pressed.aimed, now: pressed.now, theWristIsTheFirstPagesAtThatTick: same, reading }, null, 1));
    console.log(`tier ${tier}, ${thing}: aimed ${pressed.aimed.rightFromShoulderM.toFixed(4)} m, farthest ${best.m.toFixed(4)} m at ${best.after} ticks after the press (holds ${best.holds}), same wrist on the still's page ${same}, ${out}`);
    if (!same) code = 2;
  } finally { await three.close(); }
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; }
process.exit(code);
