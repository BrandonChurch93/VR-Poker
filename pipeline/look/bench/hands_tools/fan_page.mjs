#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/fan_page.mjs --out <folder> --name <name> [--tier rough] [--switch 1] [--turns 1] [--bound 1] [--preset hand.before-draw] [--seed 1987] [--tick 2400]
// THE PAGE'S OWN FAN (ruling B1320, 5). The page's own code in live play (mouse hands): the pointer is put on the
// player's fan, the button is pressed until a hand has it, the page's key for a turn is pressed --turns times (once:
// its faces to him), and the hands are left to come to rest. One still from the eyes, nothing of the page changed,
// hidden or moved: <folder>/<name>.png, and beside it a record of the commit, the hand, the fan and the wrists.
// --switch 1: the mouse is first put on the other hand (the key the page has for it).
// --seed N: the night's seed is named (without it the page draws its own, and two runs hold other cards).
// --tick N: when the hands have come to rest the night is stepped on to tick N, so that two runs of one seed show the
// men and the cards at the same moment (the lead's B3318, 1). A run that is already past N fails and says so.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/fan_page"));
const name = a.flag("name", "fan_page");
const tier = a.flag("tier", "rough");
const switched = a.flag("switch", "0") === "1";
const turns = Number(a.flag("turns", "1"));
const preset = a.flag("preset", "hand.before-draw");
const bound = a.flag("bound", "0") === "1";
const seed = a.flag("seed", "") === "" ? undefined : Number(a.flag("seed", ""));
const toTick = a.flag("tick", "") === "" ? null : Number(a.flag("tick", ""));
const keys = JSON.parse(readFileSync(resolve(root, "src/hands/mouse-keys.json"), "utf8")).keys;
const codeOf = (what) => keys.find((k) => k.do === what).codes[0];
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });
const query = { mode: "live", preset, ...(bound ? { handsBound: "1" } : {}) };

let code = 0;
const one = await openPage({ width: 1360, height: 765, tier, query, ...(seed === undefined ? {} : { seed }) });
try {
  const got = await one.page.evaluate(async ({ switched, turns, turnKey, switchKey, toTick }) => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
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
    const tap = (code) => { v.mouse({ type: "key", code, down: true }); v.step(3); v.mouse({ type: "key", code, down: false }); };
    settle(600);
    if (switched) { tap(switchKey); settle(600); }
    const list = v.state().things.list;
    // the player's five cards (the fan is not a thing of the table's list: it is his cards as they lie); the middle one's place
    const his = list.filter((t) => t.kind === "card" && t.data && t.data.seat === "You" && t.where === "table" && t.heldBy === null).sort((p, q) => p.p[0] - q.p[0]);
    if (his.length < 5) return { error: "the player's five cards do not lie on the table", cards: list.filter((t) => t.kind === "card").slice(0, 3) };
    const fan = { id: "fan.You", p: his[2].p };
    const xy = v.mouseAt(fan.p);
    v.mouse({ type: "move", x: xy[0], y: xy[1] });
    settle(600);
    v.mouse({ type: "down" });
    let w = v.state(), heldAt = -1;
    for (let i = 1; i <= 300 && heldAt < 0; i++) { w = v.step(1); if (w.hands.left.holds === fan.id || w.hands.right.holds === fan.id) heldAt = i; }
    if (heldAt < 0) return { error: "the fan was not taken in 300 ticks" };
    for (let i = 0; i < turns; i++) { tap(turnKey); v.step(20); }
    const stood = settle(900);
    w = v.state();
    const restTick = w.tick;
    if (toTick !== null) {
      if (w.tick > toTick) return { error: `the hands came to rest at tick ${w.tick}, past --tick ${toTick}` };
      while (w.tick < toTick) w = v.step(Math.min(60, toTick - w.tick));
      w = v.state();
    }
    const by = w.hands.left.holds === fan.id ? "left" : w.hands.right.holds === fan.id ? "right" : null;
    return { fan: fan.id, lay: [...fan.p], heldAt, stood, by, tick: w.tick, restTick, seed: w.seed, wrists: { left: w.hands.left.wrist, right: w.hands.right.wrist }, cards: w.things.list.filter((t) => t.kind === "card" && /You|card\./.test(t.id)).length };
  }, { switched, turns, turnKey: codeOf("turn"), switchKey: codeOf("switch"), toTick });
  if (got.error) throw new Error(JSON.stringify(got));
  const eyes = await one.page.evaluate(() => window.vrPoker.still("eyes"));
  writeFileSync(`${out}/${name}.png`, pngOf(eyes));
  writeFileSync(`${out}/${name}.png.record.json`, JSON.stringify({ ...made, what: `live play: the pointer on the player's fan, the button pressed and held, the page's key for a turn pressed ${turns} time(s); the still from the eyes when both wrists stand${toTick === null ? "" : `, the night then stepped on to tick ${toTick}`}`, tier, query, seedNamed: seed ?? null, toTick, switched, turns, reading: got }, null, 2) + "\n");
  console.log(`${name} tier ${tier}: ${got.fan} taken by ${got.by} at ${got.heldAt}; stood after ${got.stood} ticks at tick ${got.restTick}; still at tick ${got.tick}, seed ${got.seed}`);
} catch (e) { console.error(String(e).slice(0, 600)); code = 1; } finally { await one.close(); }
process.exit(code);
