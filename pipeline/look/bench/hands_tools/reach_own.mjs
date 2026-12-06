#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/reach_own.mjs --out <folder> --name <name> --thing <id> [--tier rough] [--carry <id of a far thing>] [--switch 1] [--bound 1] [--preset hand.before-draw]
// The page's own code in live play (mouse hands), for the player's reach (rulings B1286, 4 and B1295): the pointer is
// put on one of the player's own things, the button is pressed and held until a hand has it; with --carry the
// pointer then goes to where a far thing stands and the button is held 120 ticks more. One still from the eyes,
// nothing of the page changed, hidden or moved:
//   <folder>/<name>.png  at the tick a wrist is farthest from its own shoulder at rest (with --carry: the farthest
//                        tick of the carry, the thing in a hand, from when the pointer went to the far place)
// The farthest tick is found on a first page (stepped tick by tick, both wrists read at each); the still is drawn
// on a second page given the same events at the same ticks, and the wrists there are checked against the first.
// --switch 1: the mouse is first put on the other hand (the key the page has for it).
// --bound 1: the page is opened with ?handsBound=1 (the bound of 0.71 m, off in the page unless asked).
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/reach_own"));
const name = a.flag("name", "still");
const tier = a.flag("tier", "rough");
const thing = a.flag("thing", "keys");
const carryTo = a.flag("carry", "");
const switched = a.flag("switch", "0") === "1";
const preset = a.flag("preset", "hand.before-draw");
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });
const bound = a.flag("bound", "0") === "1";
const query = { mode: "live", preset, ...(bound ? { handsBound: "1" } : {}) };
const SHOULDERS = { left: [-0.2, 1.04, 0.9], right: [0.2, 1.04, 0.9] };

/** In the page: sit, aim, press; read every tick (stop < 0) or stop `stop` ticks after the press. */
const play = async (page, stop) =>
  page.evaluate(async ({ thing, carryTo, switched, stop, SHOULDERS }) => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    const far = (w, side) => Math.hypot(...w.hands[side].wrist.p.map((n, i) => n - SHOULDERS[side][i]));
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
    settle(600);
    if (switched) {
      v.mouse({ type: "key", code: "Tab", down: true });
      v.step(3);
      v.mouse({ type: "key", code: "Tab", down: false });
      settle(600);
    }
    const find = (id) => v.state().things.list.find((t) => t.id === id || t.kind === id);
    const at = find(thing);
    if (!at) return { error: `no thing ${thing}` };
    const lay = [...at.p];
    const xy = v.mouseAt(at.p);
    v.mouse({ type: "move", x: xy[0], y: xy[1] });
    settle(600);
    const glass0 = [...find("glass.You").p];
    v.mouse({ type: "down" });
    const read = [];
    let w = v.state();
    let heldAt = -1, carried = false;
    const n = stop >= 0 ? stop : 460;
    for (let i = 1; i <= n; i++) {
      w = v.step(1);
      const by = w.hands.left.holds === at.id ? "left" : w.hands.right.holds === at.id ? "right" : null;
      if (by && heldAt < 0) heldAt = i;
      if (carryTo && heldAt > 0 && !carried && i >= heldAt + 40) {
        const to = find(carryTo);
        const s = v.mouseAt(to.p);
        v.mouse({ type: "move", x: s[0], y: s[1] });
        carried = true;
      }
      if (stop < 0) read.push({ after: i, carried, left: far(w, "left"), right: far(w, "right"), by, wrists: [...w.hands.left.wrist.p, ...w.hands.right.wrist.p] });
      if (stop < 0 && heldAt > 0 && i >= heldAt + (carryTo ? 160 : 40)) break;
    }
    const t = w.things.list.find((x) => x.id === at.id);
    const g = find("glass.You");
    return { thingId: at.id, lay, read, heldAt, now: { tick: w.tick, wrists: [...w.hands.left.wrist.p, ...w.hands.right.wrist.p], leftM: far(w, "left"), rightM: far(w, "right"), leftHolds: w.hands.left.holds, rightHolds: w.hands.right.holds, thingAt: t?.p ?? null, glassMovedMm: at.id === g.id ? null : Math.hypot(...g.p.map((x, i) => x - glass0[i])) * 1000 } };
  }, { thing, carryTo, switched, stop, SHOULDERS });

let code = 0;
try {
  const one = await openPage({ width: 1360, height: 765, tier: "rough", query });
  let first;
  try { first = await play(one.page, -1); } finally { await one.close(); }
  if (first.error) throw new Error(first.error);
  const m = (r) => Math.max(r.left, r.right);
  // with --carry the still is of the carry: the farthest tick from when the pointer went to the far thing's place
  // (a stack or the keys wait inside the bound for their stroke, nearer than the reach that took them)
  const ofCarry = carryTo ? first.read.filter((r) => r.carried && r.by) : first.read;
  if (ofCarry.length === 0) throw new Error("the thing was not in a hand after the pointer went to the far place");
  let best = ofCarry[0];
  for (const r of ofCarry) if (m(r) > m(best) + 1e-9) best = r;
  const two = await openPage({ width: 1360, height: 765, tier, query });
  try {
    const shown = await play(two.page, best.after);
    const same = shown.now.wrists.every((x, i) => Math.abs(x - best.wrists[i]) < 1e-9);
    const eyes = await two.page.evaluate(() => window.vrPoker.still("eyes"));
    writeFileSync(`${out}/${name}.png`, pngOf(eyes));
    const reading = { thing: first.thingId, lay: first.lay, firstTickHolding: first.heldAt, takenBy: first.read.find((r) => r.by)?.by ?? null, farthest: { ticksAfterThePress: best.after, leftM: best.left, rightM: best.right, heldBy: best.by }, mostOverAllTicks: { leftM: Math.max(...first.read.map((r) => r.left)), rightM: Math.max(...first.read.map((r) => r.right)) }, ticksRead: first.read.length };
    writeFileSync(`${out}/${name}.png.record.json`, JSON.stringify({ ...made, what: "live play: the pointer on one of the player's own things, the button pressed and held" + (carryTo ? ", then the pointer to a far thing's place with the button held" : "") + "; one still from the eyes at the tick a wrist is farthest from its shoulder at rest", tier, preset, format: "1360x765", query, thing, carryTo: carryTo || null, mouseFirstPutOnTheOtherHand: switched, shouldersAtRestM: SHOULDERS, reading, onTheStillsPage: shown.now, sameWristsAsTheReading: same }, null, 1));
    console.log(`${name} tier ${tier}: ${first.thingId} taken by ${reading.takenBy} at ${first.heldAt}; farthest left ${reading.mostOverAllTicks.leftM.toFixed(4)} right ${reading.mostOverAllTicks.rightM.toFixed(4)} m; still at ${best.after} ticks, holds ${shown.now.leftHolds ?? shown.now.rightHolds}, same wrists ${same}, glass moved ${shown.now.glassMovedMm}`);
    if (!same) code = 2;
  } finally { await two.close(); }
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; }
process.exit(code);
