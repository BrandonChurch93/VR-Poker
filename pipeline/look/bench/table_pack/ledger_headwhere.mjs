// B1067 (2): for each man, the frame of a take where his head stands nearest the table's middle, and the frame of
// his laugh's peak if the take has one. Every STEPth frame is drawn small from the seat; for each man the place of
// his head mount (<man>_head_mount, in the room), his action in the world (vrPoker.state().men), and the sum of the
// laugh's shapes on his head (jawOpen, mouthSmileLeft/Right, cheekSquintLeft/Right) are read. The table's middle is
// the middle of the box of the felt (the shape named tablefelt). Then every frame within STEP of each find is read.
// A reading: nothing is cut or changed.
//   node <this> [--tier rough] [--preset hand.whole] [--step 10] --out file.json
import { resolve } from "node:path";
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const preset = a.flag("preset", "hand.whole");
const step = Number(a.flag("step", "10"));
const out = a.flag("out", "");
const { page, close } = await openPage({ width: 160, height: 90, tier, seed: cfg.seed, query: { preset } });
try {
  const got = await page.evaluate(async ({ seed, PRESET, STEP }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset: PRESET, seed });
    await v.loadTake(t.text);
    const frames = v.info().take.frames;
    v.still("room.v1", 0);
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const game = scene.getObjectByName("the game");
    let felt = null;
    game.traverse((o) => { if (!felt && o.isMesh && /tablefelt/.test(o.name)) felt = o; });
    felt.geometry.computeBoundingBox();
    const bb = felt.geometry.boundingBox.clone().applyMatrix4(felt.matrixWorld);
    const mid = [(bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, (bb.min.z + bb.max.z) / 2];
    const MEN = ["sal", "vince", "donnie"];
    const LAUGH = ["jawOpen", "mouthSmileLeft", "mouthSmileRight", "cheekSquintLeft", "cheekSquintRight"];
    const read = (f) => {
      v.still("room.v1", f);
      const world = v.state();
      const row = { f };
      for (const m of MEN) {
        const mount = game.getObjectByName(`${m}_head_mount`);
        const p = mount.getWorldPosition(mount.position.clone());
        let head = null;
        mount.traverse((o) => { if (!head && o.isMesh && o.name === "head" && o.morphTargetDictionary) head = o; });
        if (!head) mount.traverse((o) => { if (!head && o.isMesh && o.morphTargetDictionary && "jawOpen" in o.morphTargetDictionary) head = o; });
        let sum = 0;
        if (head) for (const n of LAUGH) { const i = head.morphTargetDictionary[n]; if (i !== undefined) sum += head.morphTargetInfluences[i] || 0; }
        const men = world && world.men ? world.men : {};
        const key = Object.keys(men).find((k) => k.toLowerCase() === m);
        const man = key ? men[key] : null;
        row[m] = { d: Math.hypot(p.x - mid[0], p.z - mid[2]), y: p.y, laugh: sum, action: man ? man.action : null, line: man ? man.line ?? null : null };
      }
      return row;
    };
    const rows = [];
    for (let f = 0; f < frames; f += STEP) rows.push(read(f));
    const finds = {};
    const near = (f0, pick) => {
      let best = null;
      for (let f = Math.max(0, f0 - STEP + 1); f <= Math.min(frames - 1, f0 + STEP - 1); f++) { const r = read(f); if (!best || pick(r, best)) best = r; }
      return best;
    };
    for (const m of MEN) {
      const nearest = rows.reduce((b, r) => (r[m].d < b[m].d ? r : b), rows[0]);
      const n = near(nearest.f, (r, b) => r[m].d < b[m].d);
      const laughs = rows.filter((r) => r[m].action === "laugh");
      let peak = null;
      if (laughs.length) { const top = laughs.reduce((b, r) => (r[m].laugh > b[m].laugh ? r : b), laughs[0]); peak = near(top.f, (r, b) => r[m].laugh > b[m].laugh); }
      finds[m] = { nearestFrame: n.f, nearestM: n[m].d, restM: rows[0][m].d, laughFramesAtStep: laughs.length, laughPeakFrame: peak ? peak.f : null, laughPeakSum: peak ? peak[m].laugh : null, laughPeakAction: peak ? peak[m].action : null, actions: [...new Set(rows.map((r) => r[m].action))] };
    }
    return { frames, mid, finds, rows };
  }, { seed: cfg.seed, PRESET: preset, STEP: step });
  console.log(JSON.stringify({ tier, preset, step, frames: got.frames, tableMiddle: got.mid, finds: got.finds }, null, 1));
  if (out) writeFileSync(resolve(out), JSON.stringify({ tier, preset, step, ...got }) + "\n");
} finally { await close(); }
