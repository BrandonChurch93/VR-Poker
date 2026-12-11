#!/usr/bin/env node
// B6327 drawer: renders Sal's laugh (night.first, F1.03, frame 124, tick 248, seed 1987)
// on two page-driven dist builds (sal_laughLowerRow = 0.5 and 0.75 from src/faces/ alone,
// NO hook overriding morphTargetInfluences), across rough and film, close (13.313 deg) and seat (70 deg),
// plain + painted (_PART 2 flat green 0x00ff00, depthTest on, polygonOffset -1, -1).
// Writes print.json matching pipeline/mouth/trials/b6320/count_sheet_b6320.py.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { serveDirs } from "../../tools/lib/frozen.mjs";
import { launch } from "../../tools/lib/browser.mjs";

const distW05 = process.argv[2];
const distW075 = process.argv[3];
const outDir = process.argv[4];
if (!distW05 || !distW075 || !outDir) {
  console.error("Usage: node render_b6327_sal_lower_row.mjs <distW05> <distW075> <outDir>");
  process.exit(2);
}
fs.mkdirSync(outDir, { recursive: true });

const publicDir = path.resolve("public");
const SIZE = 1080;
const EYE = [0, 1.25, 0.898];
const P0 = [0.00103, -0.09362, 0.01467];
const CLOSE_FOV = (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / 6) * 180) / Math.PI;
const VIEWS = [
  { key: "close", fov: CLOSE_FOV },
  { key: "seat", fov: 70 },
];
const sha256 = (b) => createHash("sha256").update(b).digest("hex");

async function renderBuild(tier, weight, wTag, distDir) {
  const served = await serveDirs([distDir, publicDir]);
  const { browser, page } = await launch({ width: SIZE, height: SIZE });
  const t0 = Date.now();
  const heads = [];
  const pending = [];
  try {
    await page.setViewportSize({ width: SIZE, height: SIZE });
    page.on("response", (r) => {
      const p = new URL(r.url()).pathname;
      if (!/sal-head\.[a-z]+\.glb/.test(p)) return;
      pending.push(
        r.body()
          .then((b) => heads.push({ path: p, status: r.status(), bytes: b.length, sha256: sha256(b) }))
          .catch((e) => heads.push({ path: p, status: r.status(), error: String(e).slice(0, 120) })),
      );
    });
    await page.goto(
      `${served.address}?mode=capture&preset=night.first&line=F1.03&seed=1987&tier=${tier}&width=${SIZE}&height=${SIZE}`,
      { waitUntil: "domcontentloaded", timeout: 120000 },
    );
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 120000 });

    const res = await page.evaluate(
      async ({ EYE, P0, VIEWS, SIZE }) => {
        const v = window.vrPoker;
        await v.ready;
        v.setFormat(SIZE, SIZE);
        v.setCaptions(false);
        const tk = await v.makeTake({ preset: "night.first", line: "F1.03" });
        await v.loadTake(tk.text);

        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName("sal_head_mount");
        let head = null;
        mount.traverse((o) => {
          if (o.isMesh && o.morphTargetDictionary && Object.keys(o.morphTargetDictionary).length > 20) head = o;
        });
        if (!head) return { error: "no head mesh under sal_head_mount" };
        const at = head.morphTargetDictionary.sal_laughLowerRow;
        if (at === undefined) return { error: "head lacks sal_laughLowerRow" };

        const readWeights = () => {
          const w = {};
          for (const [k, i] of Object.entries(head.morphTargetDictionary)) {
            const val = head.morphTargetInfluences[i];
            if (Math.abs(val) > 1e-6) w[k] = Number(val.toFixed(4));
          }
          return w;
        };

        // Check rest frame 0 first (B3)
        await v.frame(0);
        const restLowerRow = Number((head.morphTargetInfluences[at] ?? 0).toFixed(4));

        // Now move to frame 124 (tick 248)
        await v.frame(124);
        const st = v.state();
        const sal = st.men?.Sal;
        const atFrame = {
          tick: st.tick,
          action: sal?.action,
          variant: sal?.variant,
          lineId: sal?.lineId ?? null,
        };

        // Build _PART 2 flat green overlay (NO hook overriding morphTargetInfluences!)
        const g = head.geometry;
        const partKey = Object.keys(g.attributes).find((k) => /^_?part$/i.test(k));
        if (!partKey) return { error: "no part attribute on head geometry" };
        const pa = g.attributes[partKey];
        const idx = g.index;
        const cnt = idx ? idx.count : g.attributes.position.count;
        const tri = [];
        for (let t = 0; t + 2 < cnt; t += 3) {
          const a = idx ? idx.getX(t) : t;
          const b = idx ? idx.getX(t + 1) : t + 1;
          const c = idx ? idx.getX(t + 2) : t + 2;
          if (Math.round(pa.getX(a)) === 2 && Math.round(pa.getX(b)) === 2 && Math.round(pa.getX(c)) === 2) {
            tri.push(a, b, c);
          }
        }
        let Basic = null;
        root.traverse((o) => {
          const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
          for (const m of ms) if (m && m.isMeshBasicMaterial && !Basic) Basic = m.constructor;
        });
        const hm = Array.isArray(head.material) ? head.material[0] : head.material;
        const mat = Basic ? new Basic({ color: 0x00ff00 }) : hm.clone();
        if (Basic) {
          mat.toneMapped = false;
          mat.fog = false;
        } else {
          if (mat.color) mat.color.setRGB(0, 0, 0);
          if (mat.emissive) mat.emissive.setRGB(0, 1, 0);
          mat.emissiveIntensity = 1;
          mat.map = null;
        }
        mat.side = hm.side;
        mat.polygonOffset = true;
        mat.polygonOffsetFactor = -1;
        mat.polygonOffsetUnits = -1;

        const geo = new g.constructor();
        for (const [k, a] of Object.entries(g.attributes)) geo.setAttribute(k, a);
        geo.morphAttributes = g.morphAttributes;
        geo.morphTargetsRelative = g.morphTargetsRelative;
        geo.setIndex(tri);
        const over = new head.constructor(geo, mat);
        over.name = "b6327_lower_row_flat";
        over.morphTargetInfluences = head.morphTargetInfluences;
        over.morphTargetDictionary = head.morphTargetDictionary;
        over.renderOrder = head.renderOrder + 1;
        over.frustumCulled = false;
        if (head.isSkinnedMesh) over.bind(head.skeleton, head.bindMatrix);
        over.visible = false;
        head.add(over);

        head.updateWorldMatrix(true, false);
        const V3 = head.position.constructor;
        const aimV = head.localToWorld(new V3(P0[0], P0[1], P0[2]));
        const aim = [Number(aimV.x.toFixed(4)), Number(aimV.y.toFixed(4)), Number(aimV.z.toFixed(4))];

        const shots = [];
        for (const V of VIEWS) {
          v.setCamera(EYE, aim, V.fov);
          over.visible = false;
          const plainUrl = v.still("eyes");
          const wPlain = readWeights();
          over.visible = true;
          const paintUrl = v.still("eyes");
          over.visible = false;
          const wPaint = readWeights();
          shots.push({
            view: V.key,
            plainUrl: typeof plainUrl === "string" ? plainUrl : plainUrl.dataUrl,
            paintUrl: typeof paintUrl === "string" ? paintUrl : paintUrl.dataUrl,
            weightsPlain: wPlain,
            weightsSameAfterPaint: JSON.stringify(wPlain) === JSON.stringify(wPaint),
          });
        }
        return { takeSha: tk.sha256, restLowerRow, atFrame, aim, triCount: tri.length / 3, shots };
      },
      { EYE, P0, VIEWS, SIZE },
    );
    await Promise.all(pending);
    if (res.error) throw new Error(res.error);

    const cells = [];
    for (const s of res.shots) {
      const plainBuf = Buffer.from(s.plainUrl.replace(/^data:image\/png;base64,/, ""), "base64");
      const paintBuf = Buffer.from(s.paintUrl.replace(/^data:image\/png;base64,/, ""), "base64");
      const plainPath = path.join(outDir, `${tier}_${wTag}_${s.view}.png`);
      const paintPath = path.join(outDir, `${tier}_${wTag}_${s.view}.paint.png`);
      fs.writeFileSync(plainPath, plainBuf);
      fs.writeFileSync(paintPath, paintBuf);
      cells.push({
        weight,
        view: s.view,
        plain: plainPath,
        plainSha256: sha256(plainBuf),
        paint: paintPath,
        paintSha256: sha256(paintBuf),
        weightsPlain: s.weightsPlain,
        weightsSameAfterPaint: s.weightsSameAfterPaint,
      });
    }
    const sec = ((Date.now() - t0) / 1000).toFixed(1);
    console.log(
      `[B6327] ${tier} w=${weight}: ${sec}s restLowerRow=${res.restLowerRow} laughLowerRow=${cells[0].weightsPlain.sal_laughLowerRow} aim=${JSON.stringify(res.aim)} head=${heads.map((h) => h.sha256?.slice(0, 8)).join(",")}`,
    );
    return { cells, restLowerRow: res.restLowerRow, atFrame: res.atFrame, aim: res.aim, takeSha: res.takeSha, heads, seconds: Number(sec) };
  } finally {
    await browser.close();
    await served.close();
  }
}

const print = {
  asked: { preset: "night.first", line: "F1.03", frame: 124, seed: 1987, size: SIZE, eye: EYE, weights: [0.5, 0.75] },
  pages: {
    rough_tip: { label: "rough (page-driven sal_laughLowerRow)", tier: "rough", cells: [], meta: {} },
    film_tip: { label: "film (page-driven sal_laughLowerRow)", tier: "film", cells: [], meta: {} },
  },
};

for (const [tier, pageKey] of [["rough", "rough_tip"], ["film", "film_tip"]]) {
  for (const [w, tag, dir] of [[0.5, "w05", distW05], [0.75, "w075", distW075]]) {
    const r = await renderBuild(tier, w, tag, dir);
    print.pages[pageKey].cells.push(...r.cells);
    print.pages[pageKey].meta[tag] = { restLowerRow: r.restLowerRow, atFrame: r.atFrame, aim: r.aim, takeSha: r.takeSha, heads: r.heads, seconds: r.seconds };
  }
}

const printPath = path.join(outDir, "print.json");
fs.writeFileSync(printPath, JSON.stringify(print, null, 2) + "\n");
console.log(`wrote ${printPath}`);
