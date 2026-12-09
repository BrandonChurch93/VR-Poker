#!/usr/bin/env node
// node pipeline/look/bench/hands_tools/head_press.mjs --out <folder> [--tier rough] [--man Sal] [--preset night.later] [--seed 1987] [--hold 40] [--places crown,temple,nape]
// (--places takes pat:<fwd>:<side>:<turn>:<heel> too, degrees: a pat as pipeline/look/bench/hands_tools/press_read.ts
//  lays it, the lead's B3758 (3); its stills are named pat_<fwd>_<side>_<turn>_<heel>_seat.png and so on.)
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
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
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
// --part <0 to 1> (1 unless said): the wrist is led only that share of the way from where it stood to the place, and
// held there in the air with the turn it had (the lead's B4254 (1): a still with the upper-arm piece's stretch between 1 and 1.4).
const part = Number(a.flag("part", "1"));
// --down <degrees>: one still more of each place from the seat's eye place (0, 1.2, 0.9), field of view 70, looking
// that many degrees below level toward the table (vrPoker.setCamera, set back after), as hover_idle.mjs takes it: it
// holds both sleeves whole. Written as <place>_down<degrees>.png with its own record.
const down = Number(a.flag("down", "0"));
const places = a.flag("places", "crown,temple,nape").split(",").map((p) => (p === "brow" ? "forehead" : p));
const faceUpDeg = Number(a.flag("face-up", "10"));
// --floor off: a trial's flag of the page (?handsElbowFloorOff=1, src/hands/reach.ts): the elbow's floor under the eyes set aside
const floorOff = a.flag("floor", "on") === "off";
// --lean <m> (the lead's B3782 (2)): a leaning player. The player's head is led by the script from its place over the
// seat along the line toward the crown of the man's drawn head until the crown stands <m> from the right shoulder
// (which goes with the head: src/hands/sleeve.ts shoulderOf). --eyes crown turns the head to look at the crown; left
// out, the head keeps the turn the page gives it. --reach on asks the page's reach flag (?handsReach=1), on which the
// drawn shoulder goes with the head; off (as it ships) the shoulder stays over the seat.
const leanM = a.flag("lean", "") === "" ? null : Number(a.flag("lean", ""));
const eyesTo = a.flag("eyes", "page");
const reachOn = a.flag("reach", "off") === "on";
// --views seat: the still from the seat alone (the two close stills left out). Left out: all three.
const seatOnly = a.flag("views", "all") === "seat";
// --lights one: a print. After the still from the seat, the same tick drawn once for each light of the page's scene
// with the others not drawn, and once with none (<name>_seat_light_<n>_<light>.png); the lights are put back.
// --arm off: after the still from the seat, one still more of each place with the player's right arm out of the
// way of his head (the lead's B3882 (3): "the same still drawn with no player arm"). The page has no way to leave a
// hand out of its drawing and a wrist goes no faster than the hands let it, so the right wrist is led by scripted
// inputs, step by step, to a place low by the table's edge on the player's right (0.3, 0.8, 0.62), for at most 80
// steps or until it stands within 5 mm of it; the still is named <place>_seat_noarm.png and its record says where
// the wrist went, how many steps it took and how far his head's solid moved and turned over them. The left hand
// stays where it was.
const armOff = a.flag("arm", "on") === "off";
// --time <n>: a print. After the still from the seat, the same still is drawn n times more and each one's time on
// this machine's drawer is read in the page (performance.now around window.vrPoker.still, the picture's packing
// included), with the page's own count of draws and triangles after the last (<name>_seat_time.json).
const timeN = Math.max(0, Math.round(Number(a.flag("time", "0")) || 0));
const lightsOne = a.flag("lights", "all") === "one";
// --lights cast: a print. After the still from the seat, the same tick drawn with only world.light.lamp seen, four
// times: every shape casting as the page has it, no shape casting, only the player's own shapes casting (a mesh
// whose name begins left_ or right_), and every shape but those (<name>_seat_lamp_cast_<which>.png); all put back.
const lightsCast = a.flag("lights", "all") === "cast";
if ((lightsOne || lightsCast) && !seatOnly) { console.error("--lights one and --lights cast go with --views seat"); process.exit(2); }
if (armOff && !seatOnly) { console.error("--arm off goes with --views seat: the close stills are drawn before the arm is led away"); process.exit(2); }
const seatOf = JSON.parse(readFileSync(resolve(root, "config/showcase.json"), "utf8")).seat;
const shoulder = [0.2, seatOf.tableHeightM + 0.3, seatOf.tableDiameterM / 2 + 0.3];
const dirty = execFileSync("git", ["status", "--porcelain"], { cwd: root, encoding: "utf8" }).trim();
const made = { ...record({}), ...(reachOn ? { pageFlagReach: "handsReach=1 (the unit's reach flag: the drawn shoulder goes with the player's head)" } : {}), ...(floorOff ? { pageFlag: "handsElbowFloorOff=1 (a trial: the elbow's floor under the eyes set aside)" } : {}), commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: root, encoding: "utf8" }).trim() + (dirty ? "+changes" : "") };
mkdirSync(out, { recursive: true });

/** In the page: the night from its start, the wrist led to the place and held; returns the numbers and the close camera. */
const press = async (page, place, again) =>
  page.evaluate(async ({ place, again, man, seed, preset, hold, faceUpDeg, leanM, eyesTo, shoulder, part }) => {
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
    // a pat (the lead's B3758 (3)): pat:<fwd>:<side>:<turn>:<heel>, degrees, as pipeline/look/bench/hands_tools/press_read.ts
    // lays it: fwd from the crown toward the seat's side and side toward the room's +x (the pressing hand's own side),
    // each the angle whose tangent is laid along the solid's own axes; the palm's point on the skin there and the palm
    // flat on it; turn turns the fingers about the skin's way out (0: away from the seat), heel lifts the hand's heel
    const pat = place.startsWith("pat:") ? place.split(":").slice(1).map(Number) : null;
    const sideAxis = rest.find((i) => i !== fore);
    const sideSign = Math.sign(axes[sideAxis][0]) || 1;
    const rad = Math.PI / 180;
    const own = pat
      ? unit([0, 1, 2].map((i) => (i === crown ? crownSign : i === fore ? foreSign * Math.tan(pat[0] * rad) : sideSign * Math.tan(pat[1] * rad))))
      : face
      ? [0, 1, 2].map((i) => (i === axis ? sign * Math.cos(faceUp) : i === crown ? crownSign * Math.sin(faceUp) : 0))
      : [0, 1, 2].map((i) => (i === axis ? sign : brow && i === fore ? foreSign : 0)).map((x) => (brow ? x * Math.SQRT1_2 : x));
    // the skin's point on that line, and the skin's own way out there, in the room
    const skinOf = (hd, inM = 0) => { const at = rot(hd.q, own.map((x, i) => x * hd.halfM[i])); const far = Math.hypot(...at); return [0, 1, 2].map((i) => hd.p[i] + at[i] * (1 - inM / far)); };
    const lineOf = (hd) => unit(rot(hd.q, own.map((x, i) => x / hd.halfM[i])));
    const start = [...w.hands.right.wrist.p];
    const startTurn = [...w.hands.right.wrist.q];
    // the wrist's turn: as the hand came, or for the forehead and the face the back of the hand out along the skin's way out and the fingers up the skin
    const quatOf = (x, y, z) => {
      const t = x[0] + y[1] + z[2];
      let qq;
      if (t > 0) { const r = Math.sqrt(t + 1) * 2; qq = [(y[2] - z[1]) / r, (z[0] - x[2]) / r, (x[1] - y[0]) / r, r / 4]; }
      else if (x[0] > y[1] && x[0] > z[2]) { const r = Math.sqrt(1 + x[0] - y[1] - z[2]) * 2; qq = [r / 4, (y[0] + x[1]) / r, (z[0] + x[2]) / r, (y[2] - z[1]) / r]; }
      else if (y[1] > z[2]) { const r = Math.sqrt(1 + y[1] - x[0] - z[2]) * 2; qq = [(y[0] + x[1]) / r, r / 4, (z[1] + y[2]) / r, (z[0] - x[2]) / r]; }
      else { const r = Math.sqrt(1 + z[2] - x[0] - y[1]) * 2; qq = [(z[0] + x[2]) / r, (z[1] + y[2]) / r, r / 4, (x[1] - y[0]) / r]; }
      return qq;
    };
    const turnOf = (hd) => {
      const out = lineOf(hd), k = dot(up, out), f = unit([up[0] - out[0] * k, up[1] - out[1] * k, up[2] - out[2] * k]);
      const z = [-f[0], -f[1], -f[2]], y = out, x = [y[1] * z[2] - y[2] * z[1], y[2] * z[0] - y[0] * z[2], y[0] * z[1] - y[1] * z[0]];
      return quatOf(x, y, z);
    };
    const crossOf = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]];
    const qMul = (p, q) => [p[3] * q[0] + p[0] * q[3] + p[1] * q[2] - p[2] * q[1], p[3] * q[1] - p[0] * q[2] + p[1] * q[3] + p[2] * q[0], p[3] * q[2] + p[0] * q[1] - p[1] * q[0] + p[2] * q[3], p[3] * q[3] - p[0] * q[0] - p[1] * q[1] - p[2] * q[2]];
    const PALM = [0.003, -0.028, -0.056]; // src/hands/skeleton.ts palmPointLocal("right")
    /** A pat's wrist: the palm's point on the skin, the palm flat on it, turned and its heel lifted as asked. */
    const patOf = (hd) => {
      const N = lineOf(hd), P = skinOf(hd);
      const fw = rot(hd.q, [0, 1, 2].map((i) => (i === fore ? foreSign : 0)));
      const k = dot(fw, N), t0 = unit([fw[0] - N[0] * k, fw[1] - N[1] * k, fw[2] - N[2] * k]), t1 = crossOf(N, t0);
      const c = Math.cos(pat[2] * rad), sn = Math.sin(pat[2] * rad);
      const g = unit([-t0[0] * c + t1[0] * sn, -t0[1] * c + t1[1] * sn, -t0[2] * c + t1[2] * sn]);
      const z = [-g[0], -g[1], -g[2]], x = crossOf(N, z);
      let qq = quatOf(x, N, z);
      if (pat[3]) { const hf = (pat[3] * rad) / 2, sh = Math.sin(hf); qq = qMul([x[0] * sh, x[1] * sh, x[2] * sh, Math.cos(hf)], qq); }
      const pp = rot(qq, PALM);
      return { p: [P[0] - pp[0], P[1] - pp[1], P[2] - pp[2]], q: qq };
    };
    // a leaning player: where his head is led, once, from the man's head as it is drawn before the press
    let headTo = null, leaned = null;
    if (leanM !== null || eyesTo === "crown") {
      const top = [0, 1, 2].map((i) => (i === crown ? crownSign * h.halfM[i] : 0));
      const tr = rot(h.q, top), crownAt = [h.p[0] + tr[0], h.p[1] + tr[1], h.p[2] + tr[2]];
      const eye0 = [...w.hands.head.p];
      let by = [0, 0, 0];
      if (leanM !== null) {
        const u = unit([crownAt[0] - eye0[0], crownAt[1] - eye0[1], crownAt[2] - eye0[2]]);
        const ws = [crownAt[0] - shoulder[0], crownAt[1] - shoulder[1], crownAt[2] - shoulder[2]];
        const wu = dot(ws, u), disc = wu * wu - dot(ws, ws) + leanM * leanM;
        const t = disc >= 0 ? wu - Math.sqrt(disc) : wu;
        by = [u[0] * t, u[1] * t, u[2] * t];
      }
      const eye = [eye0[0] + by[0], eye0[1] + by[1], eye0[2] + by[2]];
      let hq = [...w.hands.head.q];
      if (eyesTo === "crown") {
        const z = unit([eye[0] - crownAt[0], eye[1] - crownAt[1], eye[2] - crownAt[2]]), x = unit(crossOf(up, z)), y = crossOf(z, x);
        hq = quatOf(x, y, z);
      }
      headTo = { p: eye, q: hq };
      leaned = { askedCrownFromShoulderM: leanM, eyes: eyesTo, seatsEyes: eye0, headLedBy: by, headLedByM: Math.hypot(...by), headAsked: headTo, crownBeforeThePress: crownAt, shoulderOverTheSeat: shoulder };
    }
    let q = brow || face ? turnOf(h) : w.hands.right.wrist.q;
    let to = start;
    for (let n = 0; n < LEAD + hold; n++) {
      h = head();
      const line = lineOf(h);
      to = skinOf(h, PRESS_M);
      if (pat) { const at = patOf(h); to = at.p; q = at.q; }
      if (part < 1) { to = [start[0] + (to[0] - start[0]) * part, start[1] + (to[1] - start[1]) * part, start[2] + (to[2] - start[2]) * part]; q = startTurn; }
      const u = Math.min(1, (n + 1) / LEAD);
      // as the test leads it: from where the wrist stands toward the place, a share u of the way
      const from = v.state().hands.right.wrist.p;
      v.hands([{ tick: 0, ...(headTo ? { head: headTo } : {}), right: { wrist: { p: [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u, from[2] + (to[2] - from[2]) * u], q } } }]);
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
    if (leaned) {
      const top = rot(h.q, [0, 1, 2].map((i) => (i === crown ? crownSign * h.halfM[i] : 0)));
      const hp = w.hands.head.p, sh = [shoulder[0] + hp[0] - leaned.seatsEyes[0], shoulder[1] + hp[1] - leaned.seatsEyes[1], shoulder[2] + hp[2] - leaned.seatsEyes[2]];
      leaned.headAtThePress = { p: hp, q: w.hands.head.q };
      leaned.crownFromShoulderAtThePressM = Math.hypot(h.p[0] + top[0] - sh[0], h.p[1] + top[1] - sh[1], h.p[2] + top[2] - sh[2]);
      leaned.wristFromShoulderAtThePressM = Math.hypot(wrist[0] - sh[0], wrist[1] - sh[1], wrist[2] - sh[2]);
    }
    return {
      place, tick: w.tick, ticksLed: LEAD, ticksHeld: hold, pressedInsideM: PRESS_M, partOfTheWay: part, wristStoodAt: start,
      headDrawn: { p: h.p, q: h.q, halfM: h.halfM },
      askedWrist: to, askedWristTurn: q, rightWrist: wrist, rightWristTurn: w.hands.right.wrist.q, pat: pat ? { fwdDeg: pat[0], sideDeg: pat[1], turnDeg: pat[2], heelDeg: pat[3] } : undefined, wristFromAskedM: Math.hypot(wrist[0] - to[0], wrist[1] - to[1], wrist[2] - to[2]),
      heldBackBy: more?.blockedBy ?? null,
      ...(leaned ? { leaned } : {}),
      skinOnTheLine: skin,
      closeCamera: { place: [skin[0] + across[0] * CLOSE_M, skin[1] + across[1] * CLOSE_M, skin[2] + across[2] * CLOSE_M], aim: skin, fieldOfViewDegrees: 40 },
      roundCamera: { place: [skin[0] + round[0] * CLOSE_M, skin[1] + round[1] * CLOSE_M, skin[2] + round[2] * CLOSE_M], aim: skin, fieldOfViewDegrees: 40 },
    };
  }, { place, again, man, seed, preset, hold, faceUpDeg, leanM, eyesTo, shoulder, part });

let code = 0;
const { page, close } = await openPage({ width: 1360, height: 765, tier, query: { mode: "live", preset, seed: String(seed), ...(reachOn ? { handsReach: "1" } : {}), ...(floorOff ? { handsElbowFloorOff: "1" } : {}) } });
try {
  const fresh = await press(page, "crown", false);
  if (fresh.error) throw new Error(fresh.error);
  let n = 0;
  for (const place of places) {
    const got = await press(page, place, true);
    const name = place.replace(/:/g, "_");
    if (got.error) throw new Error(got.error);
    const sameAsFresh = place === "crown" ? got.rightWrist.every((x, i) => Math.abs(x - fresh.rightWrist[i]) < 1e-9) && got.tick === fresh.tick : undefined;
    const what = place.startsWith("pat:") ? `the right wrist led by scripted inputs to a pat on world.men.${man}.headDrawn's ellipsoid (${place}: fwd, side, turn, heel in degrees; the palm's point on the skin, the palm flat on it)` : `the right wrist led by scripted inputs to 30 mm inside the skin of world.men.${man}.headDrawn's ellipsoid at the ${place}${place === "forehead" ? " (half way round the skin from the crown toward the seat; the wrist turned so the palm lies on the skin and the fingers point up it)" : place === "face" ? ` (on the front of his head, ${faceUpDeg} degrees round the skin from the front toward the crown; the wrist turned so the palm lies on the skin and the fingers point up it)` : ""} and held there`;
    const seatPng = await page.evaluate(() => window.vrPoker.still("eyes"));
    writeFileSync(`${out}/${name}_seat.png`, pngOf(seatPng));
    if (down > 0) {
      const r = (down * Math.PI) / 180;
      const downPng = await page.evaluate((c) => { window.vrPoker.setCamera(c.place, c.aim, 70); const p = window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return p; }, { place: [0, 1.2, 0.9], aim: [0, 1.2 - Math.sin(r), 0.9 - Math.cos(r)] });
      writeFileSync(`${out}/${name}_down${down}.png`, pngOf(downPng));
      writeFileSync(`${out}/${name}_down${down}.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from the seat's eye place (0, 1.2, 0.9), field of view 70, looking ${down} degrees below level toward the table`, tier, preset, seed, man, format: "1360x765", pressed: got }, null, 1));
    }
    writeFileSync(`${out}/${name}_seat.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from the eyes in the seat`, tier, preset, seed, man, format: "1360x765", sameAsOnTheFreshPage: sameAsFresh, pressed: got }, null, 1));
    if (timeN > 0) {
      const timed = await page.evaluate((n) => {
        const ms = [];
        for (let i = 0; i < n; i++) { const t = performance.now(); window.vrPoker.still("eyes"); ms.push(performance.now() - t); }
        const c = window.vrPoker.stats?.();
        return { ms, cost: c ? { calls: c.calls, triangles: c.triangles, samples: c.samples } : null };
      }, timeN);
      const sorted = [...timed.ms].sort((x, y) => x - y);
      const middle = sorted[sorted.length >> 1];
      writeFileSync(`${out}/${name}_seat_time.json`, JSON.stringify({ ...made, what: `${what}; the still from the eyes in the seat drawn ${timeN} times more, each timed in the page`, tier, preset, seed, man, format: "1360x765", ms: timed.ms.map((x) => Math.round(x * 10) / 10), middleMs: Math.round(middle * 10) / 10, cost: timed.cost }, null, 1));
      console.log(`${tier} ${man} ${place}: the seat's still drawn ${timeN} times more: ${timed.ms.map((x) => x.toFixed(0)).join(", ")} ms (middle ${middle.toFixed(0)}); ${timed.cost ? `${timed.cost.calls} draws, ${timed.cost.triangles} triangles, ${timed.cost.samples} samples by the page's own count` : "the page hands out no count of draws"}`);
    }
    if (lightsCast) {
      // a print (the lead's B3944 (1)): which shapes cast the lamp's shade on the sleeve; nothing of the page's code
      // is changed, and every light and every shape's casting is put back
      const lamp = await page.evaluate(() => {
        const L = window.vrPokerWorld?.lights;
        if (!L || !L.group) return null;
        let top = L.group;
        while (top.parent) top = top.parent;
        const lights = [];
        const shapes = [];
        top.traverse((o) => { if (o.isLight) lights.push(o); else if (o.isMesh || o.isSkinnedMesh) shapes.push(o); });
        const lampAt = lights.findIndex((o) => o.name === "world.light.lamp");
        if (lampAt < 0) return null;
        window.__handsCast = { lights, shapes, lit: lights.map((o) => o.visible), cast: shapes.map((o) => o.castShadow), lampAt };
        const own = shapes.filter((o) => /^(left|right)_/.test(o.name));
        return { lamp: { name: lights[lampAt].name, intensity: lights[lampAt].intensity, at: lights[lampAt].getWorldPosition(lights[lampAt].position.clone()).toArray(), castShadow: !!lights[lampAt].castShadow }, shapes: shapes.length, casting: shapes.filter((o) => o.castShadow).length, players: own.map((o) => `${o.name}${o.castShadow ? "" : " (casts none as the page has it)"}${o.visible ? "" : " (not seen)"}`) };
      });
      if (!lamp) console.log(`${tier} ${man} ${place}: --lights cast: the page hands out no world.light.lamp`);
      else {
        const said = [];
        for (const which of ["as_it_is", "none", "players", "others"]) {
          await page.evaluate((which) => {
            const c = window.__handsCast;
            c.lights.forEach((o, k) => { o.visible = k === c.lampAt && c.lit[k]; });
            c.shapes.forEach((o, k) => {
              const own = /^(left|right)_/.test(o.name);
              o.castShadow = which === "as_it_is" ? c.cast[k] : which === "none" ? false : which === "players" ? own && c.cast[k] : !own && c.cast[k];
            });
          }, which);
          const png = await page.evaluate(() => window.vrPoker.still("eyes"));
          const after = await page.evaluate(() => { const c = window.__handsCast; return { casting: c.shapes.filter((o) => o.castShadow).length, playersCasting: c.shapes.filter((o) => o.castShadow && /^(left|right)_/.test(o.name)).length, lit: c.lights.filter((o) => o.visible).map((o) => o.name) }; });
          writeFileSync(`${out}/${name}_seat_lamp_cast_${which}.png`, pngOf(png));
          writeFileSync(`${out}/${name}_seat_lamp_cast_${which}.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from the eyes in the seat with only world.light.lamp seen and ${which === "as_it_is" ? "every shape casting as the page has it" : which === "none" ? "no shape casting" : which === "players" ? "only the player's own shapes (a mesh named left_ or right_) casting" : "every shape but the player's own casting"}: set for this one drawing and put back after (a print; nothing of the page's code changed)`, tier, preset, seed, man, format: "1360x765", pressed: got, lamp, afterTheStill: after }, null, 1));
          said.push(`${which}: ${after.casting} shapes casting after the still (${after.playersCasting} the player's), lit ${after.lit.join(" ")}`);
          n += 1;
        }
        await page.evaluate(() => { const c = window.__handsCast; c.lights.forEach((o, k) => { o.visible = c.lit[k]; }); c.shapes.forEach((o, k) => { o.castShadow = c.cast[k]; }); delete window.__handsCast; });
        console.log(`${tier} ${man} ${place}: the lamp's shade by who casts: ${lamp.shapes} shapes, ${lamp.casting} casting as the page has it; the player's: ${lamp.players.join(", ")}; ${said.join("; ")}`);
      }
    }
    if (lightsOne) {
      // a print (the lead's B3944 (1)): the same tick drawn once for each light of the page's scene with every other
      // light not drawn, and once with none; nothing of the page's code is changed and every light is put back
      const lights = await page.evaluate(() => {
        const L = window.vrPokerWorld?.lights;
        if (!L || !L.group) return null;
        let top = L.group;
        while (top.parent) top = top.parent;
        const all = [];
        top.traverse((o) => { if (o.isLight) all.push(o); });
        window.__handsLights = all;
        return { lights: all.map((o) => ({ name: o.name || "(no name)", type: o.type, intensity: o.intensity, visible: o.visible, colour: o.color ? o.color.getHexString() : null, ground: o.groundColor ? o.groundColor.getHexString() : null, at: o.getWorldPosition(o.position.clone()).toArray(), castShadow: !!o.castShadow })), environment: !!top.environment, environmentIntensity: top.environmentIntensity ?? null, background: top.background ? (top.background.isColor ? top.background.getHexString() : "a picture") : null };
      });
      if (!lights) console.log(`${tier} ${man} ${place}: --lights one: the page hands out no lights (window.vrPokerWorld.lights)`);
      else {
        for (let i = -1; i < lights.lights.length; i++) {
          await page.evaluate((i) => { window.__handsLights.forEach((o, k) => { if (o.userData.handsWas === undefined) o.userData.handsWas = o.visible; o.visible = k === i && o.userData.handsWas; }); }, i);
          const png = await page.evaluate(() => window.vrPoker.still("eyes"));
          const kept = await page.evaluate(() => window.__handsLights.map((o) => o.visible));
          const label = i < 0 ? "none" : `${String(i).padStart(2, "0")}_${lights.lights[i].name.replace(/[^A-Za-z0-9]+/g, "-")}`;
          writeFileSync(`${out}/${name}_seat_light_${label}.png`, pngOf(png));
          writeFileSync(`${out}/${name}_seat_light_${label}.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from the eyes in the seat with ${i < 0 ? "no light of the scene drawn" : `only the light ${lights.lights[i].name} (${lights.lights[i].type}) drawn`}: the others set not to be seen for this one drawing and put back after (a print; nothing of the page's code changed)`, tier, preset, seed, man, format: "1360x765", pressed: got, light: i < 0 ? null : lights.lights[i], drawnAfterTheStill: kept, scene: lights }, null, 1));
          n += 1;
        }
        await page.evaluate(() => { window.__handsLights.forEach((o) => { o.visible = o.userData.handsWas; delete o.userData.handsWas; }); delete window.__handsLights; });
        console.log(`${tier} ${man} ${place}: lights one at a time: ${lights.lights.map((l, i) => `${i} ${l.name} ${l.type} ${Number(l.intensity).toFixed(3)}${l.visible ? "" : " (not seen as the page has it)"}`).join("; ")}; environment ${lights.environment ? `yes (${lights.environmentIntensity})` : "none"}`);
      }
    }
    if (armOff) {
      const gone = await page.evaluate(({ man }) => {
        const v = window.vrPoker;
        const AWAY = [0.3, 0.8, 0.62];
        const live = v.state().men[man].headDrawn;
        const was = { p: [...live.p], q: [...live.q] }; // a copy: the page hands out its own live object (until Dec 8 12:14 PM MT this read 0.00 mm at every place)
        const q = v.state().hands.right.wrist.q;
        let w = null, steps = 0, off = Infinity;
        while (steps < 80 && off > 0.005) {
          v.hands([{ tick: 0, right: { wrist: { p: AWAY, q } } }]);
          w = v.step(1);
          steps += 1;
          const at = w.hands.right.wrist.p;
          off = Math.hypot(at[0] - AWAY[0], at[1] - AWAY[1], at[2] - AWAY[2]);
        }
        const now = v.state().men[man].headDrawn;
        const turn = 2 * Math.acos(Math.min(1, Math.abs(was.q[0] * now.q[0] + was.q[1] * now.q[1] + was.q[2] * now.q[2] + was.q[3] * now.q[3])));
        return { tick: w.tick, steps, asked: AWAY, rightWrist: w.hands.right.wrist.p, wristFromAskedM: off, headMovedM: Math.hypot(now.p[0] - was.p[0], now.p[1] - was.p[1], now.p[2] - was.p[2]), headTurnedDeg: (turn * 180) / Math.PI, headDrawn: { p: now.p, q: now.q, halfM: now.halfM } };
      }, { man });
      const noArmPng = await page.evaluate(() => window.vrPoker.still("eyes"));
      writeFileSync(`${out}/${name}_seat_noarm.png`, pngOf(noArmPng));
      writeFileSync(`${out}/${name}_seat_noarm.png.record.json`, JSON.stringify({ ...made, what: `${what}; then the right wrist led by scripted inputs to (0.3, 0.8, 0.62), low by the table's edge on the player's right, the night ${gone.steps} steps on, and one still from the eyes in the seat: the same view with the player's right arm out of the way of his head`, tier, preset, seed, man, format: "1360x765", pressed: got, ledAway: gone }, null, 1));
      n += 1;
      console.log(`${tier} ${man} ${place}: with the arm led away: tick ${gone.tick} (${gone.steps} steps on), the right wrist at (${gone.rightWrist.map((x) => x.toFixed(3)).join(", ")}), ${(gone.wristFromAskedM * 1000).toFixed(1)} mm from where it was asked, his head's solid moved ${(gone.headMovedM * 1000).toFixed(2)} mm and turned ${gone.headTurnedDeg.toFixed(3)} degrees over them`);
    }
    if (!seatOnly) {
      const closePng = await page.evaluate((c) => { window.vrPoker.setCamera(c.place, c.aim, c.fieldOfViewDegrees); const png = window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return png; }, got.closeCamera);
      writeFileSync(`${out}/${name}_close.png`, pngOf(closePng));
      writeFileSync(`${out}/${name}_close.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from a camera 0.45 m from the skin on the place's line, looking across the line`, tier, preset, seed, man, format: "1360x765", sameAsOnTheFreshPage: sameAsFresh, pressed: got }, null, 1));
      const roundPng = await page.evaluate((c) => { window.vrPoker.setCamera(c.place, c.aim, c.fieldOfViewDegrees); const png = window.vrPoker.still("eyes"); window.vrPoker.setCamera(null); return png; }, got.roundCamera);
      writeFileSync(`${out}/${name}_round.png`, pngOf(roundPng));
      writeFileSync(`${out}/${name}_round.png.record.json`, JSON.stringify({ ...made, what: `${what}; one still from a camera 0.45 m from the skin on the place's line, a quarter turn round the line from the close still's`, tier, preset, seed, man, format: "1360x765", sameAsOnTheFreshPage: sameAsFresh, pressed: got }, null, 1));
    }
    n += 1;
    console.log(`${tier} ${man} ${place}: tick ${got.tick}, wrist ${(got.wristFromAskedM * 1000).toFixed(1)} mm from where it was asked, held back by ${JSON.stringify(got.heldBackBy)}${place === "crown" ? `, same as on the fresh page ${sameAsFresh}` : ""}`);
    n += 2;
  }
  console.log(`${n} stills, ${out}`);
} catch (e) { console.error(String(e).slice(0, 600)); code = 1; } finally { await close(); }
process.exit(code);
