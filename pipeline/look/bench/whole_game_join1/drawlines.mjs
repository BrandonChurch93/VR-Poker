#!/usr/bin/env node
// The draws of one frame from the seat, line by line (the lead's ruling B366, item 3, Dec 4, 2026): which mesh or
// group costs how many draws and triangles, which source file makes it, and whether the lamp's shadow pass draws
// it again. Any unit can run it on its own tree; it reads only the page (tools/lib/page.mjs) and names of shapes.
//   node pipeline/look/bench/whole_game_join1/drawlines.mjs [--tier rough|film] [--preset hand.before-draw --frame 33] [--top 20] [--width 1280 --height 720]
// Run from the repository's root. Nothing is cut or changed by it.
// Method: the page's own capture draws the take's frame from the seat (view room.v1). Every shape that is seen is
// put on a line (LINE below: a man's body, his held cards, his glass and his head apart; each group of the table;
// each model of the room; each mesh of a clay hand). A line is drawn ALONE by its shapes' layers
// (layers.mask = 0 on every other shape, as src/capture/gamescene.ts does, never by hiding), twice: as it stands,
// and with castShadow off on its shapes. The renderer's own count is read from vrPoker.stats() for one sample:
// "draws" is the first drawing, "inShadowPass" is the first minus the second (what the lamp's shadow pass adds).
// A see-through shape that bends light (transmission) makes the renderer draw every solid shape of the frame once
// more; that cost shows in the whole frame and is given apart ("the bending pass"), not on a line.
// Writes out/work/whole_game_join1/drawlines_<tier>[_<preset>_<frame>].json and its .record.json (the full
// commit, "+changes" if the tree is not clean), and prints the largest lines by draws.
// The shares (the lead's ruling B373 and its corrections, Dec 4, 2026): on the rough tier every owner is printed
// against its share of the frame, read from config/showcase.json (budgets.rough.shares; draws and triangles of
// both passes, as the renderer counts them), and the command EXITS 1 when an owner, or the whole frame, is over.
// The limits inside a man's share (head, body, held cards, glass) are printed with "over" or "within" beside
// them; they do not change the exit code by themselves. It is a bench command: no part of `npm test`.
// The words' line (the lead's ruling B402, item 2): a frame with no caption up and the help shut measures nothing
// of the page's words. `--help-open` presses the watch's help at the take's first tick (the script row
// { tick: 1, presses: ["watch.help"] }, the page's own way), and the captions up and the help's state at the
// frame drawn are written with the numbers. The words' line is counted so:
//   node pipeline/look/bench/whole_game_join1/drawlines.mjs --tier rough --preset night.first --frame 300 --help-open
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage, writeRecord } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const width = Number(a.flag("width", "1280"));
const height = Number(a.flag("height", "720"));
const preset = a.flag("preset", "hand.before-draw");
const frame = Number(a.flag("frame", "33"));
const top = Math.max(1, Math.round(Number(a.flag("top", "20"))));
const helpOpen = process.argv.includes("--help-open");
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const outDir = join(root, "out", "work", "whole_game_join1");
mkdirSync(outDir, { recursive: true });
const { page, close } = await openPage({ width, height, tier, seed: cfg.seed, query: { preset } });
try {
  const out = await page.evaluate(async ({ seed, PRESET, FRAME, VIEW, HELP }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed, ...(HELP ? { script: [{ tick: 1, presses: ["watch.help"] }] } : {}) });
    await v.loadTake(t.text);
    v.still(VIEW, FRAME);
    const uiNow = v.state().ui;
    const ui = { captionsUp: uiNow.captions.length, captions: uiNow.captions.map((c) => ({ speaker: c.speaker, placed: !!c.place })), helpOpen: !!uiNow.helpOpen };
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    // The line a shape is counted on: [owner, line's name, the source file that makes it].
    const LINE = (path, m) => {
      const [topName, second, third] = path;
      const whole = path.join("/");
      const man = /^(sal|vince|donnie)\.built$/.exec(topName)?.[1];
      if (man) {
        const Man = man[0].toUpperCase() + man.slice(1);
        const props = man === "vince" ? "src/scenes/vince/puppet/props.ts" : man === "donnie" ? "src/scenes/donnie/built/props.ts" : "src/scenes/sal/built/man.ts";
        if (/standin_head/.test(whole)) return [Man, `${Man}: stand-in head (${m.name})`, `src/scenes/${man}/built/man.ts`, "head"];
        if (/head_mount/.test(whole)) return [Man, `${Man}: head, eyes and cigar (under ${man}_head_mount)`, `src/scenes/${man}/built/man.ts`, "head"];
        if (/card/i.test(whole)) return [Man, `${Man}: held cards (${path.find((p) => /card/i.test(p))})`, props, "heldCards"];
        if (/glass/i.test(whole)) return [Man, `${Man}: glass (${path.find((p) => /glass/i.test(p))})`, props, "glass"];
        if (m.isSkinnedMesh) return [Man, `${Man}: body (${second}/${third}, skinned)`, `src/scenes/${man}/built/man.ts`, "body"];
        return [Man, `${Man}: other held thing (${path[path.length - 2] ?? m.name})`, props, "other"];
      }
      if (topName === "table") return ["table", `table: ${second}${second === "Scene" ? `/${third}` : ""}`, "src/scenes/table/draw.ts"];
      // The table's own shadow caster (the lead's B1382, 1: "the caster draws the shadows of the table's own things, so it is the table's draw").
      if (topName === "table.caster") return ["table", "table: table.caster (the shadows of the table's things at rest, one shape)", "src/scenes/table/farcast.ts"];
      if (topName === "room.smoke-in-the-room") return ["smoke", `smoke: ${third ?? second}`, "src/world/smoke.ts"];
      if (topName.startsWith("room.")) return ["room", `room: ${topName}${second && second !== topName ? `/${third ?? second}` : ""}`, "src/scenes/room/build.ts"];
      if (topName.startsWith("hands.built.")) return ["hands", `hands: ${third ?? second}`, "src/hands/built.ts"];
      if (topName.startsWith("hands.")) return ["hands", `hands: ${topName} (stand-in)`, "src/hands/draw.ts"];
      if (topName.startsWith("shop.")) return ["shop", `shop: ${topName}/${second ?? ""}`, "src/shop/draw3d.ts"];
      if (topName.startsWith("ui.")) return ["the page's words", `words: ${topName}/${second ?? ""}`, "src/ui/words3d.ts"];
      return ["other", `other: ${topName}/${second ?? ""}`, "UNKNOWN"];
    };
    const shapes = [];
    const walk = (o, path, seen) => {
      const here = seen && o.visible;
      const p = [...path, o.name || `(${o.type})`];
      if (here && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) {
        const g = o.geometry;
        const tris = g ? Math.round(((g.index ? g.index.count : (g.attributes.position?.count ?? 0)) / 3) * (o.isInstancedMesh ? o.count : 1)) : 0;
        const mats = [o.material].flat();
        const [owner, line, file, part] = LINE(p, o);
        shapes.push({ o, mask: o.layers.mask, owner, line, file, part: part ?? null, tris, materials: mats.length, bends: mats.some((x) => x && x.transmission > 0), casts: !!o.castShadow, seeThrough: mats.some((x) => x && x.transparent) });
      }
      for (const c of o.children) walk(c, p, here);
    };
    for (const c of game.children) walk(c, [], game.visible);
    // The renderer's own count of one drawing (vrPoker.stats().calls and .triangles, as renderer.info gives them),
    // never stats().perSample: that takes off a fixed 2 draws and 4 triangles for the frame's own, and the rough
    // frame has 1 draw and 2 triangles of its own, so every line drawn alone read 1 draw and 2 triangles low
    // (the lead's B903, Dec 5, 2026, counted by the table's packer on 4a1e7ed3).
    const raw = (keep) => {
      for (const s of shapes) s.o.layers.mask = keep(s) ? s.mask : 0;
      v.still(VIEW, FRAME);
      const st = v.stats();
      if (st.samples !== 1) throw new Error(`drawlines: a still was drawn with ${st.samples} samples; it counts one`);
      return { triangles: st.triangles, draws: st.calls };
    };
    raw(() => true);
    // The frame's own: what the renderer counts with no shape of the game seen. A line is its count less this.
    const own = raw(() => false);
    const count = (keep) => { const r = raw(keep); return { triangles: r.triangles - own.triangles, draws: r.draws - own.draws }; };
    const rawWhole = raw(() => true);
    const whole = { triangles: rawWhole.triangles - own.triangles, draws: rawWhole.draws - own.draws };
    const names = [...new Set(shapes.map((s) => s.line))];
    const lines = names.map((name) => {
      const mine = shapes.filter((s) => s.line === name);
      const alone = count((s) => s.line === name);
      for (const s of mine) s.o.castShadow = false;
      const noShadow = count((s) => s.line === name);
      for (const s of mine) s.o.castShadow = s.casts;
      return {
        owner: mine[0].owner, line: name, file: mine[0].file, part: mine[0].part, shapes: mine.length, materials: mine.reduce((n, s) => n + s.materials, 0),
        draws: alone.draws, triangles: alone.triangles, inMainPass: noShadow.draws, inShadowPass: alone.draws - noShadow.draws,
        trianglesInItsShapes: mine.reduce((n, s) => n + s.tris, 0), castsShadow: mine.some((s) => s.casts), seeThrough: mine.some((s) => s.seeThrough), bendsLight: mine.some((s) => s.bends),
      };
    });
    const rawNoBend = raw((s) => !s.bends);
    const noBend = { triangles: rawNoBend.triangles - own.triangles, draws: rawNoBend.draws - own.draws };
    for (const s of shapes) s.o.layers.mask = s.mask;
    v.still(VIEW, FRAME);
    return { whole, lines, sumOfLines: { draws: lines.reduce((n, l) => n + l.draws, 0), triangles: lines.reduce((n, l) => n + l.triangles, 0) }, withoutShapesThatBendLight: noBend, theFramesOwn: own, renderersCount: { whole: rawWhole, withoutShapesThatBendLight: rawNoBend }, shapes: shapes.length, ui, info: { samples: v.info().samples, renderer: v.info().renderer } };
  }, { seed: cfg.seed, PRESET: preset, FRAME: frame, VIEW: "room.v1", HELP: helpOpen });
  out.lines.sort((x, y) => y.draws - x.draws || y.triangles - x.triangles);
  const owners = {};
  for (const l of out.lines) { const o = (owners[l.owner] ??= { draws: 0, triangles: 0, inShadowPass: 0 }); o.draws += l.draws; o.triangles += l.triangles; o.inShadowPass += l.inShadowPass; }
  out.owners = Object.entries(owners).map(([owner, n]) => ({ owner, ...n })).sort((x, y) => y.draws - x.draws);
  // The sum held to the renderer's own count (B903): the lines that bend no light, each drawn alone, and the
  // frame's own must add up to the renderer's count of the frame drawn without the shapes that bend light.
  const plain = out.lines.filter((l) => !l.bendsLight).reduce((n, l) => ({ draws: n.draws + l.draws, triangles: n.triangles + l.triangles }), { ...out.theFramesOwn });
  out.sumHeld = { linesThatBendNoLightAndTheFramesOwn: plain, renderersCountWithoutShapesThatBendLight: out.renderersCount.withoutShapesThatBendLight, holds: plain.draws === out.renderersCount.withoutShapesThatBendLight.draws && plain.triangles === out.renderersCount.withoutShapesThatBendLight.triangles };
  out.theBendingPass = { draws: out.whole.draws - out.sumOfLines.draws, triangles: out.whole.triangles - out.sumOfLines.triangles };
  // A count at another size than 1280x720 is written under its own name (the browser test counts at 640x360: the
  // draws and triangles of a frame do not move with its size, the seconds do), so it never overwrites the bench's file.
  const file = join(outDir, `drawlines_${tier}${preset === "hand.before-draw" && frame === 33 ? "" : `_${preset}_${frame}`}${helpOpen ? "_help" : ""}${width === 1280 && height === 720 ? "" : `_${width}x${height}`}.json`);
  writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
  writeRecord(file, { commit: fullCommit(), what: "whole-game join: the draws of one frame from the seat, line by line", tier, format: { width, height }, seed: cfg.seed, view: "room.v1", preset, frame, helpPressedAtTick1: helpOpen, ui: out.ui, samples: out.info.samples, renderer: out.info.renderer });
  const pad = (s, n) => String(s).padEnd(n);
  console.log(`at the frame drawn: ${out.ui.captionsUp} caption(s) up (${out.ui.captions.filter((c) => c.placed).length} placed), the help ${out.ui.helpOpen ? "open" : "shut"}.`);
  console.log(`${tier} ${width}x${height}, ${preset} frame ${frame}, one sample: the whole frame ${out.whole.draws} draws, ${out.whole.triangles} triangles; ${out.lines.length} lines of ${out.shapes} shapes sum to ${out.sumOfLines.draws} draws, ${out.sumOfLines.triangles} triangles; the rest (${out.theBendingPass.draws} draws, ${out.theBendingPass.triangles} triangles) is the whole frame's own (the pass for shapes that bend light: without them the frame is ${out.withoutShapesThatBendLight.draws} draws).`);
  console.log(`the renderer's own count of that frame: ${out.renderersCount.whole.draws} draws, ${out.renderersCount.whole.triangles} triangles, of which ${out.theFramesOwn.draws} draw(s) and ${out.theFramesOwn.triangles} triangles are the frame's own with no shape of the game seen. The sum is held to it: the lines that bend no light and the frame's own make ${plain.draws} draws, ${plain.triangles} triangles; the renderer counts ${out.renderersCount.withoutShapesThatBendLight.draws} and ${out.renderersCount.withoutShapesThatBendLight.triangles} without the shapes that bend light: ${out.sumHeld.holds ? "HOLDS" : "DOES NOT HOLD"}.`);
  if (!out.sumHeld.holds) process.exitCode = 1;
  console.log(`${pad("draws", 7)}${pad("main", 6)}${pad("shadow", 8)}${pad("tri", 9)}${pad("shapes", 8)}${pad("line", 62)}file`);
  for (const l of out.lines.slice(0, top)) console.log(`${pad(l.draws, 7)}${pad(l.inMainPass, 6)}${pad(l.inShadowPass, 8)}${pad(l.triangles, 9)}${pad(l.shapes, 8)}${pad(l.line, 62)}${l.file}`);
  console.log("by owner:");
  for (const o of out.owners) console.log(`${pad(o.draws, 7)}${pad("", 6)}${pad(o.inShadowPass, 8)}${pad(o.triangles, 9)}${pad("", 8)}${o.owner}`);
  // Each owner against its share (rough tier only: the shares are budgets.rough.shares).
  const shares = cfg.budgets?.[tier]?.shares;
  if (shares) {
    const sum = (pick) => out.lines.filter(pick).reduce((n, l) => ({ draws: n.draws + l.draws, main: n.main + l.inMainPass, shadow: n.shadow + l.inShadowPass, triangles: n.triangles + l.triangles }), { draws: 0, main: 0, shadow: 0, triangles: 0 });
    const rows = [];
    // One row: what was counted against what the share allows. A share with no number for triangles limits draws only.
    const row = (name, got, share, inner = false) => {
      const over = [];
      const many = (n, one) => `${n} ${one}${n === 1 ? "" : "s"}`;
      if (share.draws !== undefined && got.draws > share.draws) over.push(many(got.draws - share.draws, "draw"));
      if (share.mainDraws !== undefined && got.main > share.mainDraws) over.push(`${many(got.main - share.mainDraws, "draw")} in the main pass`);
      if (share.shadowDraws !== undefined && got.shadow > share.shadowDraws) over.push(`${many(got.shadow - share.shadowDraws, "draw")} in the shadow pass`);
      if (share.triangles !== undefined && got.triangles > share.triangles) over.push(many(got.triangles - share.triangles, "triangle"));
      rows.push({ name, inner, draws: got.draws, inMainPass: got.main, inShadowPass: got.shadow, triangles: got.triangles, share, over });
    };
    const men = ["Sal", "Vince", "Donnie"];
    row("room", sum((l) => l.owner === "room"), shares.room);
    row("table", sum((l) => l.owner === "table"), shares.table);
    for (const man of men) {
      const m = shares.eachMan;
      row(man, sum((l) => l.owner === man), { draws: m.draws, triangles: m.triangles });
      row(`${man}: head group`, sum((l) => l.owner === man && l.part === "head"), m.head, true);
      row(`${man}: body`, sum((l) => l.owner === man && l.part === "body"), m.body, true);
      row(`${man}: held cards`, sum((l) => l.owner === man && l.part === "heldCards"), m.heldCards, true);
      row(`${man}: glass`, sum((l) => l.owner === man && l.part === "glass"), m.glass, true);
      row(`${man}: held cards and glass together`, sum((l) => l.owner === man && (l.part === "heldCards" || l.part === "glass")), m.heldCardsAndGlass, true);
      row(`${man}: anything else (from his spare)`, sum((l) => l.owner === man && l.part === "other"), m.spare, true);
    }
    row("hands", sum((l) => l.owner === "hands"), shares.hands);
    row("shop", sum((l) => l.owner === "shop"), shares.shop);
    row("smoke", sum((l) => l.owner === "smoke"), shares.smoke);
    row("words in the world", sum((l) => l.owner === "the page's words"), shares.words);
    row("no owner's line (from the spare)", sum((l) => l.owner === "other"), shares.spare);
    row("the whole frame", { draws: out.whole.draws, main: NaN, shadow: NaN, triangles: out.whole.triangles }, { draws: cfg.budgets[tier].drawCalls, triangles: cfg.budgets[tier].triangles });
    // The ruling's shadow rule: the men's glasses and the house card cast no shadow.
    const castNone = out.lines.filter((l) => (l.part === "glass" || /house-card/.test(l.line)) && l.inShadowPass > 0).map((l) => ({ line: l.line, inShadowPass: l.inShadowPass }));
    out.shares = { from: `config/showcase.json, budgets.${tier}.shares`, rows, shouldCastNoShadow: castNone, over: rows.filter((r) => !r.inner && r.over.length > 0).map((r) => r.name) };
    writeFileSync(file, JSON.stringify(out, null, 1) + "\n");
    const of = (got, share) => (share === undefined ? pad(got, 14) : pad(`${got} of ${share}`, 14));
    console.log(`against the shares (config/showcase.json, budgets.${tier}.shares):`);
    console.log(`${pad("", 2)}${pad("who", 44)}${pad("draws", 14)}${pad("triangles", 20)}`);
    for (const r of rows) {
      const draws = r.share.draws !== undefined ? of(r.draws, r.share.draws) : r.share.mainDraws !== undefined ? pad(`${r.inMainPass}+${r.inShadowPass} of ${r.share.mainDraws}+${r.share.shadowDraws}`, 14) : pad(r.draws, 14);
      const tris = r.share.triangles !== undefined ? pad(`${r.triangles} of ${r.share.triangles}`, 20) : pad(r.triangles, 20);
      console.log(`${pad(r.inner ? "" : r.over.length ? "!" : " ", 2)}${pad((r.inner ? "  " : "") + r.name, 44)}${draws}${tris}${r.over.length ? `OVER by ${r.over.join(" and ")}` : "within"}`);
    }
    for (const c of castNone) console.log(`  drawn in the shadow pass against the ruling (${c.inShadowPass} draws): ${c.line}`);
    if (out.shares.over.length > 0) {
      console.log(`OVER its share: ${out.shares.over.join(", ")}.`);
      process.exitCode = 1;
    } else console.log("Every owner is within its share.");
  } else console.log(`no shares for the ${tier} tier in config/showcase.json (budgets.${tier}.shares): nothing to compare.`);
} finally {
  await close();
}
