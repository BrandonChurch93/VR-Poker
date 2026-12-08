#!/usr/bin/env node
// dlaugh.mjs (donnie_head_builder; a measuring tool kept OUTSIDE the repo's branch, beside dnorm.mjs):
// one row of script/lines.json said through the talk at the start of a take (the take's `line`), Donnie's head
// driven by the game's own player (src/scenes/donnie/built/man.ts calls src/faces/face.ts faceAt each drawn tick and
// writes the head's shapes). Nothing is set on the head here. The shapes the player wrote are read back at every
// second tick of the row; the tick where the mouth is most open (jawOpen, then the smile) is drawn from the seat and
// from in front of his face.
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { args, openPage, pngOf } from "../../../tools/lib/page.mjs";
import { config } from "../../../tools/lib/paths.mjs";
const a = args(); const cfg = config();
const tier = a.flag("tier", "rough"); const out = a.flag("out", "/tmp/w/pm/laugh"); const W = Number(a.flag("px", "960")), H = W;
const line = a.flag("line", "D2.78"); const want = a.flag("tick") ? Number(a.flag("tick")) : null; const step = Number(a.flag("step", "2"));
const tag = a.flag("tag", "laugh");
mkdirSync(out, { recursive: true });
const three = (t) => t.split(",").map(Number);
const place = three(a.flag("place", "0,1.25,0.898")); const fov = Number(a.flag("fov", "17"));
const perf = JSON.parse(readFileSync(`public/faces/${line}.json`, "utf8"));
const { page, close } = await openPage({ width: W, height: H, tier, seed: cfg.seed, query: { preset: "hand.before-draw", lamp: a.flag("lamp", "1") } });
try {
  const take = await page.evaluate(async ({ seed, line }) => { const t = await window.vrPoker.makeTake({ preset: "hand.before-draw", seed, line }); await window.vrPoker.loadTake(t.text); return { ticks: t.ticks, sha256: t.sha256 }; }, { seed: cfg.seed, line });
  await page.evaluate(() => window.vrPoker.still("room.v1", 0));
  const rows = await page.evaluate(({ ticks }) => { const d = window.__dbg; const o = []; for (let t = 0; t < ticks; t++) { const w = d.worldAt(t); const m = w && w.men && w.men.Donnie; if (m) o.push([t, m.lineId, m.lineSince, m.action, m.actionSince, m.actionUntil, w.tick]); } return o; }, { ticks: take.ticks });
  const said = rows.filter((r) => r[1] === line);
  if (!said.length) throw new Error(`Donnie never has ${line} in this take of ${take.ticks} ticks: ${JSON.stringify(rows.filter((r, i) => i % 30 === 0).slice(0, 12))}`);
  const first = said[0][0], last = said[said.length - 1][0];
  console.log(JSON.stringify({ line, takeTicks: take.ticks, saidFromTick: first, toTick: last, lineSince: said[0][2], worldTickAtFirst: said[0][6], actions: [...new Set(said.map((r) => `${r[3]}@${r[4]}..${r[5]}`))] }));
  const read = () => page.evaluate(() => { const d = window.__dbg; const o = {}; d.g.scene.traverse((q) => { if (q.isMesh && q.name === "head" && q.parent && /donnie/i.test(q.parent.name + (q.parent.parent ? q.parent.parent.name : "")) && q.morphTargetDictionary) for (const [k, i] of Object.entries(q.morphTargetDictionary)) if (Math.abs(q.morphTargetInfluences[i]) > 1e-4) o[k] = +q.morphTargetInfluences[i].toFixed(3); }); return o; });
  await page.evaluate(({ place, fov }) => { window.vrPoker.setCamera(place, [0.827, 1.26, 0], fov); }, { place, fov });
  const played = [];
  if (want === null) for (let t = first; t <= last; t += step) { await page.evaluate((t) => { window.vrPoker.still("eyes", t); }, t); const s = await read(); played.push({ tick: t, jawOpen: s.jawOpen ?? 0, smile: ((s.mouthSmileLeft ?? 0) + (s.mouthSmileRight ?? 0)) / 2, lowerDown: ((s.mouthLowerDownLeft ?? 0) + (s.mouthLowerDownRight ?? 0)) / 2, cheekSquint: ((s.cheekSquintLeft ?? 0) + (s.cheekSquintRight ?? 0)) / 2, blink: ((s.eyeBlinkLeft ?? 0) + (s.eyeBlinkRight ?? 0)) / 2 }); }
  const score = (p) => p.jawOpen + 0.5 * p.smile - (a.has("eyesopen") ? p.blink : 0);
  const peak = want ?? played.reduce((b, p) => (score(p) > score(b) ? p : b), played[0]).tick;
  // at the peak: where his head and his eyes stand, then the two pictures
  const geom = async () => page.evaluate(() => {
    const d = window.__dbg, T = d.THREE; let head = null;
    d.g.scene.traverse((o) => { if (!head && /donnie/i.test(o.name) && /head/i.test(o.name) && !/mount|standin/i.test(o.name)) { let has = false; o.traverse((q) => { if (q.isMesh && q.morphTargetDictionary && "jawOpen" in q.morphTargetDictionary) has = true; }); if (has) head = o; } });
    d.g.scene.updateMatrixWorld(true);
    const q = head.getWorldQuaternion(new T.Quaternion()); const f = new T.Vector3(0, 0, 1).applyQuaternion(q), u = new T.Vector3(0, 1, 0).applyQuaternion(q);
    const eyes = []; head.traverse((o) => { if (o.isMesh && /eyeball/i.test(o.name)) { o.geometry.computeBoundingBox(); eyes.push(o.geometry.boundingBox.getCenter(new T.Vector3()).applyMatrix4(o.matrixWorld).toArray()); } });
    const c = new T.Box3().setFromObject(head).getCenter(new T.Vector3());
    return { head: head.name, forward: f.toArray(), up: u.toArray(), eyes, centre: c.toArray() };
  });
  await page.evaluate((t) => { window.vrPoker.still("eyes", t); }, peak);
  const g = await geom(); const shapes = await read();
  const seatAim = a.flag("aim") ? three(a.flag("aim")) : g.centre.map((x) => +x.toFixed(4));
  const seat = await page.evaluate(({ place, aim, fov, t }) => { window.vrPoker.setCamera(place, aim, fov); return window.vrPoker.still("eyes", t); }, { place, aim: seatAim, fov, t: peak });
  writeFileSync(`${out}/${tier}.${tag}.seat3x.game.png`, pngOf(seat));
  const mid = g.eyes.length >= 2 ? [0, 1, 2].map((k) => (g.eyes[0][k] + g.eyes[1][k]) / 2) : g.centre;
  const dist = Number(a.flag("frontm", "1.2")); const tallMm = 520 * (W / 1040) * (1040 / W);                     // the frame's 520 mm over the picture's whole height
  const fAim = [0, 1, 2].map((k) => mid[k] - 0.04 * g.up[k]); const fPlace = [0, 1, 2].map((k) => fAim[k] + dist * g.forward[k]);
  const fFov = (2 * Math.atan(tallMm / 2000 / dist) * 180) / Math.PI;
  const front = await page.evaluate(({ place, aim, fov, t }) => { window.vrPoker.setCamera(place, aim, fov); return window.vrPoker.still("eyes", t); }, { place: fPlace, aim: fAim, fov: fFov, t: peak });
  writeFileSync(`${out}/${tier}.${tag}.front.game.png`, pngOf(front));
  const accents = perf.accents ?? [];
  const rec = { tier, tool: "dlaugh.mjs (outside the branch)", line, lineText: a.flag("text", ""), man: perf.man, lineFrames: perf.frames, lineHz: perf.hz, lineAccents: accents, takePreset: "hand.before-draw", takeSeed: cfg.seed, takeSha256: take.sha256,
    saidFromTick: first, toTick: last, lineSince: said[0][2], actionsOfDonnieWhileItIsSaid: [...new Set(said.map((r) => `${r[3]} from ${r[4]} to ${r[5]}`))],
    peakTick: peak, peakFrameOfTheLine: peak - first, peakChosenBy: want === null ? `of every ${step}nd tick of the row, the one where jawOpen + half the mean smile, as the player wrote them on the head, is greatest${a.has("eyesopen") ? ", less the blink" : ""}` : "named", playedAtEachTickRead: played,
    shapesThePlayerWroteAtThePeak: shapes, headObject: g.head, headForward: g.forward, headUp: g.up, eyesM: g.eyes,
    seat: { placeM: place, aimM: seatAim, fovDeg: fov, px: [W, H] }, front: { placeM: fPlace, aimM: fAim, fovDeg: fFov, px: [W, H], metresFromTheAim: dist, mmOverThePicturesHeight: tallMm, aimIs: "the middle of his two eyeballs, 40 mm down his head's own up axis" },
    preset: "hand.before-draw", lamp: a.flag("lamp", "1") };
  writeFileSync(`${out}/${tier}.${tag}.json`, JSON.stringify(rec, null, 1));
  console.log(JSON.stringify({ tier, line, peakTick: peak, frame: peak - first, shapes }));
} finally { await close(); }
