#!/usr/bin/env node
// The light at the three men's head places, read on a plain grey ball (the bench's ball in the card's grey).
// For each man the ball is hung where his head's stand-in is, and two small stills are made of it: from the
// player's eyes (the side towards the player) and from a point 0.6 m up the line to the bulb (the side towards the
// lamp). Each is made with all lights, with the lamp's group off, with the lamp and the neon off (the fill
// alone), and with the lamp's bounce stand-in black (`noBounce`: the lamp's cone, the neon and the fill), so each
// light's part is a difference of two reads. Nothing of the men or of the room is changed.
//   node src/world/bench/heads.mjs --tier film --out out/work/world/heads.film.json
//   --eye x,y,z    the player's eyes (default: the room's V1, 0,1.2,0.9)
//   --bulb x,y,z   the bulb at rest (default 0,1.61,0: the lamp's rim 1.53 and the bulb 0.08 above it)
//   --px N         the still's side in pixels (default 384)
//   --states all,lampOff,fillAlone,noBounce   which of the four to make (default: all four)
//   --balls grey,clay   the ball's material: the card's plain grey, the look's own clay (default: grey)
//   --trial JSON        a light tried on the page (trial.mjs); nothing of it is in the config or in src/
// What a read is: the mean of the ball's disc out to 0.9 of its drawn radius, in linear light of the finished
// picture (after the tone curve), as Y and as L*; `top` and `low` are the disc's upper and lower halves.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { args, openPage, pngOf, now, seconds, writeRecord } from "../../../tools/lib/page.mjs";
import { root, config } from "../../../tools/lib/paths.mjs";
import { applyTrial } from "./trial.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "film");
const preset = a.flag("preset", "hand.before-draw");
const seed = Number(a.flag("seed", cfg.seed));
const out = resolve(a.flag("out", `out/work/world/heads.${tier}.json`));
const px = Number(a.flag("px", "384"));
const three = (text) => text.split(",").map(Number);
const eye = three(a.flag("eye", "0,1.2,0.9"));
const bulb = three(a.flag("bulb", "0,1.61,0"));
const MEN = ["sal", "vince", "donnie"];
const BALLS = a.flag("balls", "grey").split(",");
const trial = a.flag("trial") ? JSON.parse(a.flag("trial")) : null;
const STATES = [
  { name: "all", query: {} },
  { name: "lampOff", query: { lamp: "0" } },
  { name: "fillAlone", query: { lamp: "0", neon: "0" } },
  // All lights, with the stand-in for the lamp's bounce made black on this page: what the lamp's own cone gives.
  { name: "noBounce", query: {}, black: "world.light.lamp-bounce" },
].filter((s) => !a.flag("states") || a.flag("states").split(",").includes(s.name));
// The ball fills this share of the still's height, from either camera.
const FILL = 0.45;

mkdirSync(dirname(out), { recursive: true });
const started = now();
const result = { tier, preset, seed, eye, bulb, px, trial, places: null, ball: null, reads: {} };
let code = 0;
for (const state of STATES) {
  const { page, close, consoleLines } = await openPage({ width: px, height: px, tier, seed, query: { preset, bench: "ball", ...state.query } });
  try {
    await page.evaluate(async ({ preset, seed }) => {
      const t = await window.vrPoker.makeTake({ preset, seed });
      await window.vrPoker.loadTake(t.text);
    }, { preset, seed });
    // One drawing first: the room hides what is not the room or the bench, and every matrix is set.
    await page.evaluate(() => window.vrPoker.still("room.v1", 33));
    const found = await page.evaluate(({ men, black }) => {
      const bench = window.vrPokerWorld.bench.group;
      let top = bench;
      while (top.parent) top = top.parent;
      top.updateMatrixWorld(true);
      if (black)
        top.traverse((o) => {
          if (o.name !== black) return;
          o.color.setRGB(0, 0, 0);
          if (o.groundColor) o.groundColor.setRGB(0, 0, 0);
        });
      const places = {};
      for (const man of men) {
        let best = null;
        top.traverse((o) => {
          if (!o.isMesh || o.userData.standIn !== `${man}.head`) return;
          o.geometry.computeBoundingBox();
          const bb = o.geometry.boundingBox;
          const e = o.matrixWorld.elements;
          const c = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
          const at = [0, 1, 2].map((i) => e[i] * c[0] + e[4 + i] * c[1] + e[8 + i] * c[2] + e[12 + i]);
          const scale = Math.hypot(e[0], e[1], e[2]);
          const across = (bb.max.x - bb.min.x) * scale;
          if (!best || across > best.across) best = { at, across };
        });
        places[man] = best;
      }
      // The ball in the card's plain grey; the card itself is put away so that it stands in no camera's way.
      let ball = null;
      let card = null;
      bench.traverse((o) => {
        if (o.name === "world.bench.ball") ball = o;
        if (o.isMesh && o.material && o.material.name === "world.bench.card") card = o;
      });
      window.vrPokerWorld.benchBall = { ball, grey: card.material, clay: ball.material };
      card.visible = false;
      ball.geometry.computeBoundingSphere();
      return { places, radius: ball.geometry.boundingSphere.radius, grey: card.material.color ? card.material.color.getHexString() : null };
    }, { men: MEN, black: state.black ?? null });
    if (trial) result.tried = await applyTrial(page, trial);
    result.places = Object.fromEntries(MEN.map((m) => [m, found.places[m] ? found.places[m].at.map((v) => Number(v.toFixed(3))) : null]));
    result.ball = { radiusM: found.radius, materialColour: found.grey };
    for (const man of MEN) {
      const at = found.places[man]?.at;
      if (!at) throw new Error(`No head's stand-in found for ${man}.`);
      const toBulb = [bulb[0] - at[0], bulb[1] - at[1], bulb[2] - at[2]];
      const far = Math.hypot(...toBulb);
      const cameras = {
        player: eye,
        lamp: [0, 1, 2].map((i) => at[i] + (toBulb[i] / far) * 0.6),
      };
      for (const [side, place] of Object.entries(cameras).flatMap(([side, place]) => BALLS.map((wears) => [`${side}${wears === "grey" ? "" : "." + wears}`, place, wears]))) {
        const wears = side.includes(".") ? side.split(".")[1] : "grey";
        const d = Math.hypot(place[0] - at[0], place[1] - at[1], place[2] - at[2]);
        const fov = (2 * Math.atan(found.radius / d / FILL) * 180) / Math.PI;
        const dataUrl = await page.evaluate(async ({ at, place, fov, wears }) => {
          const b = window.vrPokerWorld.benchBall;
          b.ball.material = b[wears];
          window.vrPokerWorld.bench.group.position.set(at[0], at[1], at[2]);
          window.vrPoker.setCamera(place, at, fov);
          return window.vrPoker.still("room.v1", 33);
        }, { at, place, fov, wears });
        const read = await page.evaluate(async ({ dataUrl, fill }) => {
          const img = new Image();
          img.src = dataUrl;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const g = c.getContext("2d");
          g.drawImage(img, 0, 0);
          const { data, width, height } = g.getImageData(0, 0, c.width, c.height);
          const lin = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
          const r = 0.9 * fill * (height / 2);
          const sums = { all: [0, 0, 0, 0], top: [0, 0, 0, 0], low: [0, 0, 0, 0] };
          for (let y = 0; y < height; y++)
            for (let x = 0; x < width; x++) {
              const dx = x + 0.5 - width / 2;
              const dy = y + 0.5 - height / 2;
              if (dx * dx + dy * dy > r * r) continue;
              const i = (y * width + x) * 4;
              const p = [lin(data[i]), lin(data[i + 1]), lin(data[i + 2])];
              for (const key of ["all", dy < 0 ? "top" : "low"]) {
                const s = sums[key];
                s[0] += p[0];
                s[1] += p[1];
                s[2] += p[2];
                s[3] += 1;
              }
            }
          const of = (s) => {
            const Y = (0.2126729 * s[0] + 0.7151522 * s[1] + 0.072175 * s[2]) / s[3];
            const f = Y > 216 / 24389 ? Math.cbrt(Y) : ((24389 / 27) * Y + 16) / 116;
            return { Y: Number(Y.toFixed(4)), L: Number((116 * f - 16).toFixed(1)), rgb: [s[0] / s[3], s[1] / s[3], s[2] / s[3]].map((v) => Number(v.toFixed(4))) };
          };
          return { all: of(sums.all), top: of(sums.top), low: of(sums.low), pixels: sums.all[3] };
        }, { dataUrl, fill: FILL });
        const file = out.replace(/\.json$/, `.${state.name}.${man}.${side}.png`);
        writeFileSync(file, pngOf(dataUrl));
        (result.reads[man] ??= {})[`${side}.${state.name}`] = read;
        console.log(`${tier} ${state.name} ${man} ${side}: Y ${read.all.Y} L* ${read.all.L} (top ${read.top.L}, low ${read.low.L}) ${relative(root, file)}`);
      }
    }
  } catch (e) {
    code = 1;
    console.error(`Heads failed: ${e.message}`);
    for (const l of consoleLines.slice(-12)) console.error("  page " + l);
  } finally {
    await close();
  }
  if (code) break;
}
result.seconds = Number(seconds(started).toFixed(1));
writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
writeRecord(out, { what: "world bench heads", tier, preset, seed, px });
console.log(`Heads: ${relative(root, out)} in ${result.seconds} s`);
process.exit(code);
