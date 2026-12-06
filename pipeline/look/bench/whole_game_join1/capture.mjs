#!/usr/bin/env node
// The pictures of the whole-game join (kit/notes/whole_game_join.md, Stage 4).
//   node pipeline/look/bench/whole_game_join1/capture.mjs --tier film|rough [--only name,name]
// Film is drawn at 2720x1530 and rough at 1280x720. Every picture is drawn by the page's own capture
// (window.vrPoker), from a built copy of this tree, and is written to out/work/whole_game_join1/ (not
// tracked) with a .record.json that names the FULL commit, with "+changes" after it if the tree was not
// clean when the picture was drawn. The pictures are copied into this folder afterwards, unchanged.
//
//   v1, v2, v3   the three views from the seat (room.v1, room.v2, room.v3), take hand.before-draw, frame 33
//   top          the table from above (table.top), same take and frame
//   hands        the player's hands: the same take and frame, the free camera of capture close over them
//   smoke_alone  the same take, frame and view as v1 with every shape but the room's smoke left out of the
//                drawing by its layer (layers.mask = 0, as `npm run draws` does): the smoke over black, the
//                lamp and every light as they are in v1
//   caption      a frame with a caption up: take night.first, frame 300, room.v1
//   menu         the buy menu open, the live way: the night hand.before-draw is started, the press
//                "shop.card.pick" is scripted on tick 3 and the night is stepped 240 ticks; room.v1
//   menu_close   the same tick, the free camera close over the house card
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const format = tier === "film" ? { width: 2720, height: 1530, name: "2720x1530" } : { width: 1280, height: 720, name: "1280x720" };
const only = a.flag("only") ? a.flag("only").split(",") : null;
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");

const SEED = cfg.seed;
const HAND = "hand.before-draw";
const FRAME = 33;
const HANDS_CAM = { place: [0, 1.12, 0.92], aim: [0, 0.76, 0.4], fov: 42 };
const MENU_CAM = { place: [0.055, 1.22, 0.74], aim: [0.055, 0.74, 0.29], fov: 30 };
const CAPTION = { preset: "night.first", frame: 300 };
const MENU = { preset: HAND, press: "shop.card.pick", pressTick: 3, ticks: 240 };

const want = (name) => !only || only.includes(name);
const opened = now();
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: HAND } });
let code = 0;
try {
  const loadSeconds = seconds(opened);
  const info = await page.evaluate(() => window.vrPoker.info());
  const save = async (name, extra, draw) => {
    const started = now();
    const dataUrl = await draw();
    const drawSeconds = seconds(started);
    const stats = await page.evaluate(() => window.vrPoker.stats());
    const drawn = await page.evaluate(() => window.vrPoker.drawn());
    const out = join(outDir, `${name}_${tier}.png`);
    writeFileSync(out, pngOf(dataUrl));
    writeRecord(out, { commit: fullCommit(), what: `whole-game join: ${name}`, tier, samples: info.samples, format, seed: SEED, ...extra, loadSeconds, drawSeconds, stats, drawn, men: info.men ?? null, standIns: info.standIns ?? null, renderer: info.renderer });
    console.log(`${relative(root, out)}  ${drawSeconds.toFixed(1)} s  ${stats.triangles} triangles in ${stats.calls} draws  built ${JSON.stringify(drawn?.built)}  stand-ins ${drawn?.standIns}`);
  };
  const loadTake = (preset) => page.evaluate(async ({ preset, seed }) => {
    const t = await window.vrPoker.makeTake({ preset, seed });
    await window.vrPoker.loadTake(t.text);
    return t.sha256;
  }, { preset, seed: SEED });

  if (["v1", "v2", "v3", "top", "hands", "smoke_alone"].some(want)) {
    const takeSha256 = await loadTake(HAND);
    for (const [name, view] of [["v1", "room.v1"], ["v2", "room.v2"], ["v3", "room.v3"], ["top", "table.top"]]) {
      if (!want(name)) continue;
      await save(name, { view, preset: HAND, frame: FRAME, takeSha256 }, () => page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame: FRAME }));
    }
    if (want("hands")) {
      await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), HANDS_CAM);
      await save("hands", { view: "free camera", camera: HANDS_CAM, preset: HAND, frame: FRAME, takeSha256 }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
      await page.evaluate(() => window.vrPoker.setCamera(null));
    }
    if (want("smoke_alone")) {
      // Every drawn shape outside the group room.smoke-in-the-room is left out by its layer, then put back.
      // The frame is drawn once first: some table things are only made into shapes by the first drawing.
      const left = await page.evaluate(({ frame }) => {
        window.vrPoker.still("room.v1", frame);
        let scene = window.vrPokerWorld.lights.group;
        while (scene.parent) scene = scene.parent;
        const smoke = scene.getObjectByName("room.smoke-in-the-room");
        const inSmoke = (o) => { for (let x = o; x; x = x.parent) if (x === smoke) return true; return false; };
        const out = [];
        const kept = [];
        scene.traverse((o) => {
          if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
          if (inSmoke(o)) { kept.push(o.name || o.type); return; }
          out.push([o, o.layers.mask]);
          o.layers.mask = 0;
        });
        window.__wgjLeftOut = out;
        return { leftOut: out.length, kept };
      }, { frame: FRAME });
      await save("smoke_alone", { view: "room.v1", preset: HAND, frame: FRAME, takeSha256, shapesLeftOut: left.leftOut, shapesKept: left.kept }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame: FRAME }));
      await page.evaluate(() => { for (const [o, mask] of window.__wgjLeftOut) o.layers.mask = mask; delete window.__wgjLeftOut; });
    }
  }
  if (want("caption")) {
    const takeSha256 = await loadTake(CAPTION.preset);
    const captions = await page.evaluate(async ({ frame }) => {
      await window.vrPoker.frame(frame);
      return window.vrPoker.state().ui.captions.map((c) => ({ lineId: c.lineId, speaker: c.speaker, text: c.text, placed: !!c.place }));
    }, CAPTION);
    await save("caption", { view: "room.v1", preset: CAPTION.preset, frame: CAPTION.frame, takeSha256, captions }, () => page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), CAPTION));
  }
  if (want("menu") || want("menu_close")) {
    const live = await page.evaluate(async ({ preset, press, pressTick, ticks }) => {
      window.vrPoker.reset(undefined, preset);
      await window.vrPoker.ready;
      window.vrPoker.hands([{ tick: pressTick, presses: [press] }]);
      window.vrPoker.step(ticks);
      const s = window.vrPoker.state();
      const card = s.things.list.find((t) => t.kind === "house_card");
      return { tick: s.tick, cardOpen: s.shop.cardOpen, card: card ? { p: card.p, heldBy: card.heldBy, where: card.where } : null, captions: s.ui.captions.map((c) => ({ speaker: c.speaker, text: c.text, placed: !!c.place })) };
    }, MENU);
    if (want("menu")) await save("menu", { view: "room.v1", live: { ...MENU, ...live } }, () => page.evaluate(() => window.vrPoker.still("room.v1")));
    if (want("menu_close")) {
      await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), MENU_CAM);
      await save("menu_close", { view: "free camera", camera: MENU_CAM, live: { ...MENU, ...live } }, () => page.evaluate(() => window.vrPoker.still("room.v1")));
      await page.evaluate(() => window.vrPoker.setCamera(null));
    }
  }
  for (const l of consoleLines.filter((l) => /^(warning|error|pageerror)/.test(l)).slice(-12)) console.log("  page " + l);
} catch (e) {
  code = 1;
  console.error(`Capture failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
