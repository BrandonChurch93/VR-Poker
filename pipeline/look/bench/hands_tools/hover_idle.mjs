#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/hover_idle.mjs --out <file.png> [--tier rough] [--hover 1|0] [--preset hand.before-draw]
// The page's own code in live play (mouse hands), nothing held and no key pressed: one still from the eyes once both
// wrists stand still, the pointer never moved. --hover 1 or 0 asks the page for the idle hover on or off by its
// address (?handsHover=1 or 0, src/hands/sources/mouse.ts, HOVER.onArm); left out, the page is as it is by itself
// (on since B1256, 3). Nothing of the page is changed,
// hidden or moved. Writes the PNG and its record (both wrists' places in the room, metres).
// --down <degrees>: one still more from the seat's eye place (0, 1.2, 0.9), field of view 70, looking that many
// degrees below level toward the table (vrPoker.setCamera, set back after): it holds both sleeves at rest. It is
// written beside the first as <out less .png>_down<degrees>.png with its own record.
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";
const a = args();
const out = resolve(a.flag("out", "out/work/hover/hover.png"));
const tier = a.flag("tier", "rough");
const hoverAsked = a.flag("hover", "");
const hover = hoverAsked === "" ? "as the page is" : hoverAsked === "1" ? "1" : "0";
const preset = a.flag("preset", "hand.before-draw");
const down = Number(a.flag("down", "0"));
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(dirname(out), { recursive: true });
const { page, close } = await openPage({ width: 1360, height: 765, tier, query: { mode: "live", preset, ...(hoverAsked === "" ? {} : { handsHover: hover }) } });
let code = 0;
try {
  const idle = await page.evaluate(async () => {
    const v = window.vrPoker;
    await v.ready;
    v.sit();
    let ticks = 0, last = null;
    for (; ticks < 600; ticks++) {
      const w = v.step(1);
      const now = [...w.hands.left.wrist.p, ...w.hands.right.wrist.p];
      const still = last && now.every((n, i) => Math.abs(n - last[i]) < 1e-6);
      last = now;
      if (ticks > 60 && still) break;
    }
    const w = v.state();
    return { ticks, tick: w.tick, leftWrist: w.hands.left.wrist.p, rightWrist: w.hands.right.wrist.p, leftHolds: w.hands.left.holds, rightHolds: w.hands.right.holds, watchUp: w.ui.watchUp };
  });
  const eyes = await page.evaluate(() => window.vrPoker.still("eyes"));
  writeFileSync(out, pngOf(eyes));
  writeFileSync(out + ".record.json", JSON.stringify({ ...made, what: "live play, nothing held, no key pressed, the pointer never moved: one still from the eyes once the wrists stand still", tier, preset, format: "1360x765", handsHover: hover, idle }, null, 1));
  if (down > 0) {
    const r = (down * Math.PI) / 180;
    const png = await page.evaluate((c) => { window.vrPoker.setCamera(c.place, c.aim, 70); const p = window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return p; }, { place: [0, 1.2, 0.9], aim: [0, 1.2 - Math.sin(r), 0.9 - Math.cos(r)] });
    const downOut = out.replace(/\.png$/, "") + `_down${down}.png`;
    writeFileSync(downOut, pngOf(png));
    writeFileSync(downOut + ".record.json", JSON.stringify({ ...made, what: `live play, nothing held, no key pressed, the pointer never moved: one still from the seat's eye place (0, 1.2, 0.9), field of view 70, looking ${down} degrees below level toward the table, once the wrists stand still`, tier, preset, format: "1360x765", handsHover: hover, idle }, null, 1) + "\n");
  }
  console.log(`still after ${idle.ticks} ticks, tier ${tier}, hover ${hover}, right wrist ${idle.rightWrist.map((n) => n.toFixed(3)).join(" ")}, ${out}`);
} catch (e) { console.error(String(e).slice(0, 400)); code = 1; } finally { await close(); }
process.exit(code);
