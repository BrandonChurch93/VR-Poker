#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/head_press.mjs --out <folder> [--tier rough] [--man Sal] [--preset night.later] [--seed 1987] [--hold 40] [--places crown,temple,nape]
// (--places takes two more, not in the list unless named, each with the palm laid on the skin and the fingers up it:
//  forehead: on the seat's side of his crown, half way round the skin from the crown toward the seat. It was named
//    "brow" until the lead's B3356 (e); the old name is still read and means this place, and its stills are named
//    forehead_*.
//  face: on the front of his head (the side away from the nape), --face-up degrees round the skin from the front
//    toward the crown (10 unless said): his eyebrows and the bridge of his nose, the lead's B3356 (e).)
// The page's own code: the right wrist is led by scripted inputs (the page's own vrPoker.hands) to a place 30 mm
// inside the skin of the ellipsoid world.men.<man>.headDrawn, at the crown, at the temple on the seat's side and at
// the nape, as tests/hands.head-drawn.test.ts leads it (20 ticks to get there, the place following headDrawn as
// the tick before wrote it), and held there. After --hold more ticks, two stills of each place: one from the
// player's eyes in the seat and one from a camera 0.45 m from the place, looking across the place's line, so
// the hand and the head are seen side on, and one more a quarter turn round that line. The page's captions are
// turned off by the page's own switch (vrPoker.setCaptions): no word stands in a picture. Nothing else of the page
// is changed, hidden or moved but the camera of the close stills (vrPoker.setCamera).
//   <folder>/<place>_seat.png, <folder>/<place>_close.png, <folder>/<place>_round.png, and a record beside each.
// The crown is done twice, on the fresh page and again after the page's own reset: the record says whether the
// wrist stood at the same place both times (a reset that does not start the night the same way shows there).
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { args, openPage, pngOf, record } from "../../../../tools/lib/page.mjs";
import { root } from "../../../../tools/lib/paths.mjs";

const a = args();
const out = resolve(a.flag("out", "out/work/head_press"));
const tier = a.flag("tier", "rough");
const man = a.flag("man", "Sal");
const preset = a.flag("preset", "night.later");
const seed = Number(a.flag("seed", "1987"));
const hold = Number(a.flag("hold", "40"));
const places = a.flag("places", "crown,temple,nape").split(",").map((p) => (p === "brow" ? "forehead" : p));
const faceUpDeg = Number(a.flag("face-up", "10"));
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });

/** In the page: the night from its start, the wrist led to the place and held; returns the numbers and the close camera. */
const press = async (page, place, again) =>
  page.evaluate(async ({ place, again, man, seed, preset, hold, faceUpDeg }) => {
    const LEAD = 20, PRESS_M = 0.03, SEAT = [0, 1.3, 0.9], CLOSE_M = 0.45;
    const v = window.vrPoker;
    await v.ready;
    if (again) v.reset(seed, preset);
    v.setCamera(null);
    v.setCaptions(false);
    const rot = (q, p) => {
      const [x, y, z, w] = q, [a, b, c] = p;
      const ix = w * a + y * c - z * b, iy = w * b + z * a - x * c, iz = w * c + x * b - y * a, iw = -x * a - y * b - z * c;
      return [ix * w + iw * -x + iy * -z - iz * -y, iy * w + iw * -y + iz * -x - ix * -z, iz * w + iw * -z + ix * -y - iy * -x];
    };
    const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const unit = (p) => { const n = Math.hypot(...p) || 1; return [p[0] / n, p[1] / n, p[2] / n]; };
    const head = () => v.state().men[man]?.headDrawn;
    let w = v.step(1);
    let h = head();
    if (!h || !h.q || !h.halfM) return { error: `world.men.${man}.headDrawn carries no p, q and halfM on this tree` };
    // the place's line in the ellipsoid's own axes, picked once as the test picks it
    const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => rot(h.q, e));
    const most = (d, of) => of.reduce((b, i) => (Math.abs(dot(axes[i], d)) > Math.abs(dot(axes[b], d)) ? i : b), of[0]);
    const up = [0, 1, 0], outward = unit([h.p[0], 0, h.p[2]]), seat = [SEAT[0] - h.p[0], SEAT[1] - h.p[1], SEAT[2] - h.p[2]];
    const crown = most(up, [0, 1, 2]);
    const rest = [0, 1, 2].filter((i) => i !== crown);
    const nape = most(outward, rest);
    const temple = rest.find((i) => i !== nape);
    const axis = place === "crown" || place === "forehead" ? crown : place === "nape" || place === "face" ? nape : temple;
    const sign = Math.sign(dot(axes[axis], place === "crown" || place === "forehead" ? up : place === "nape" ? outward : place === "face" ? [-outward[0], 0, -outward[2]] : seat)) || 1;
    // the forehead: on the seat's side of his crown, half way round the skin from the crown toward the seat (the lead's
    // B3258, 2b), the palm laid on the skin there and the fingers up it, so the back of the hand faces the seat
    const brow = place === "forehead";
    // the face: on the front of his head, faceUpDeg round the skin from the front toward the crown (the lead's B3356, e)
    const face = place === "face";
    const crownSign = Math.sign(dot(axes[crown], up)) || 1;
    const faceUp = (faceUpDeg * Math.PI) / 180;
    const fore = most(seat, rest);
    const foreSign = Math.sign(dot(axes[fore], seat)) || 1;
    const own = face
      ? [0, 1, 2].map((i) => (i === axis ? sign * Math.cos(faceUp) : i === crown ? crownSign * Math.sin(faceUp) : 0))
      : [0, 1, 2].map((i) => (i === axis ? sign : brow && i === fore ? foreSign : 0)).map((x) => (brow ? x * Math.SQRT1_2 : x));
    // the skin's point on that line, and the skin's own way out there, in the room
    const skinOf = (hd, inM = 0) => { const at = rot(hd.q, own.map((x, i) => x * hd.halfM[i])); const far = Math.hypot(...at); return [0, 1, 2].map((i) => hd.p[i] + at[i] * (1 - inM / far)); };
    const lineOf = (hd) => unit(rot(hd.q, own.map((x, i) => x / hd.halfM[i])));
    const start = [...w.hands.right.wrist.p];
    // the wrist's turn: as the hand came, or for the forehead and the face the back of the hand out along the skin's way out and the fingers up the skin
    const turnOf = (hd) => {
      const out = lineOf(hd), k = dot(up, out), f = unit([up[0] - out[0] * k, up[1] - out[1] * k, up[2] - out[2] * k]);
      const z = [-f[0], -f[1], -f[2]], y = out, x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]];
      const t = x[0] + y[1] + z[2];
      let qq;
      if (t > 0) { const r = Math.sqrt(t + 1) * 2; qq = [(y[2] - z[1]) / r, (z[0] - x[2]) / r, (x[1] - y[0]) / r, r / 4]; }
      else if (x[0] > y[1] && x[0] > z[2]) { const r = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; qq = [r / 4, (y[0] + x[1]) / r, (z[0] + x[2]) / r, (y[2] - z[1]) / r]; }
      else if (y[1] > z[2]) { const r = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; qq = [(y[0] + x[1]) / r, r / 4, (z[1] + y[2]) / r, (z[0] - x[2]) / r]; }
      else { const r = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; qq = [(z[0] + x[2]) / r, (z[1] + y[2]) / r, r / 4, (x[1] - y[0]) / r]; }
      return qq;
    };
    const q = brow || face ? turnOf(h) : w.hands.right.wrist.q;
    let to = start;
    for (let n = 0; n < LEAD + hold; n++) {
      h = head();
      const line = lineOf(h);
      to = skinOf(h, PRESS_M);
      const u = Math.min(1, (n + 1) / LEAD);
      // as the test leads it: from where the wrist stands toward the place, a share u of the way
      const from = v.state().hands.right.wrist.p;
      v.hands([{ tick: 0, right: { wrist: { p: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], q } } }]);
      w = v.step(1);
    }
    h = head();
    const line = lineOf(h);
    const skin = skinOf(h);
    // the close camera: across the place's line, on the seat's side where that is across; else to the side, a little up
    const toSeat = unit([SEAT[0] - skin[0], SEAT[1] - skin[1], SEAT[2] - skin[2]]);
    const along = dot(toSeat, line);
    let across = [toSeat[0] - line[0] * along, toSeat[1] - line[1] * along, toSeat[2] - line[2] * along];
    if (Math.hypot(...across) < 0.5) {
      const side = [line[1] * up[2] - line[2] * up[1], line[2] * up[0] - line[0] * up[2], line[0] * up[1] - line[1] * up[0]];
      across = [side[0], side[1] + 0.35, side[2]];
    }
    across = unit(across);
    // the second close camera: a quarter turn round the place's line from the first, on the upper side; never straight down
    let round = [line[1] * across[2] - line[2] * across[1], line[2] * across[0] - line[0] * across[2], line[0] * across[1] - line[1] * across[0]];
    if (round[1] < 0) round = [-round[0], -round[1], -round[2]];
    if (Math.abs(round[1]) > 0.9) round = [round[0] + across[0] * 0.5, round[1], round[2] + across[2] * 0.5];
    round = unit(round);
    const wrist = w.hands.right.wrist.p;
    const more = w.hands.more?.right;
    return {
      place, tick: w.tick, ticksLed: LEAD, ticksHeld: hold, pressedInsideM: PRESS_M,
      headDrawn: { p: h.p, q: h.q, halfM: h.halfM },
      askedWrist: to, rightWrist: wrist, wristFromAskedM: Math.hypot(wrist[0] - to[0], wrist[1] - to[1], wrist[2] - to[2]),
      heldBackBy: more?.blockedBy ?? null,
      skinOnTheLine: skin,
      closeCamera: { place: [skin[0] + across[0] * CLOSE_M, skin[1] + across[1] * CLOSE_M, skin[2] + across[2] * CLOSE_M], aim: skin, fieldOfViewDegrees: 40 },
      roundCamera: { place: [skin[0] + round[0] * CLOSE_M, skin[1] + round[1] * CLOSE_M, skin[2] + round[2] * CLOSE_M], aim: skin, fieldOfViewDegrees: 40 },
    };
  }, { place, again, man, seed, preset, hold, faceUpDeg });

let code = 0;
const { page, close } = await openPage({ width: 1360, height: 765, tier, query: { mode: "live", preset, seed: String(seed) } });
try {
  const fresh = await press(page, "crown", false);
  if (fresh.error) throw new Error(fresh.error);
  let n = 0;
  for (const place of places) {
    const got = await press(page, place, true);
    if (got.error) throw new Error(got.error);
    const sameAsFresh = place === "crown" ? got.rightWrist.every((x, i) => Math.abs(x - fresh.rightWrist[i]) < 1e-9) && got.tick === fresh.tick : undefined;
    const what = `the right wrist led by scripted inputs to 30 mm inside the skin of world.men.${man}.headDrawn's ellipsoid at the ${place}${place === "forehead" ? " (half way round the skin from the crown toward the seat; the wrist turned so the palm lies on the skin and the fingers point up it)" : place === "face" ? ` (on the front of his head, ${faceUpDeg} degrees round the skin from the front toward the crown; the wrist turned so the palm lies on the skin and the fingers point up it)` : ""} and held there`;
    const seatPng = await page.evaluate(() => window.vrPoker.still("eyes"));
    writeFileSync(`${out}/${place}_seat.png`, pngOf(seatPng));
    writeFileSync(`${out}/${place}_seat.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from the eyes in the seat`, tier, preset, seed, man, format: "1360x765", sameAsOnTheFreshPage: sameAsFresh, pressed: got }, null, 1));
    const closePng = await page.evaluate((c) => { window.vrPoker.setCamera(c.place, c.aim, c.fieldOfViewDegrees); const png = window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return png; }, got.closeCamera);
    writeFileSync(`${out}/${place}_close.png`, pngOf(closePng));
    writeFileSync(`${out}/${place}_close.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from a camera 0.45 m from the skin on the place's line, looking across the line`, tier, preset, seed, man, format: "1360x765", sameAsOnTheFreshPage: sameAsFresh, pressed: got }, null, 1));
    const roundPng = await page.evaluate((c) => { window.vrPoker.setCamera(c.place, c.aim, c.fieldOfViewDegrees); const png = window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return png; }, got.roundCamera);
    writeFileSync(`${out}/${place}_round.png`, pngOf(roundPng));
    writeFileSync(`${out}/${place}_round.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from a camera 0.45 m from the skin on the place's line, a quarter turn round the line from the close still's`, tier, preset, seed, man, format: "1360x765", sameAsOnTheFreshPage: sameAsFresh, pressed: got }, null, 1));
    n += 1;
    console.log(`${tier} ${man} ${place}: tick ${got.tick}, wrist ${(got.wristFromAskedM * 1000).toFixed(1)} mm from where it was asked, held back by ${JSON.stringify(got.heldBackBy)}${place === "crown" ? `, same as on the fresh page ${sameAsFresh}` : ""}`);
    n += 2;
  }
  console.log(`${n} stills, ${out}`);
} catch (e) { console.error(String(e).slice(0, 600)); code = 1; } finally { await close(); }
process.exit(code);
