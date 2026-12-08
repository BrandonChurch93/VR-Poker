import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const ROOT = "/tmp/brandon_sal/worktree_d892";
const OUT = "/dev/shm/brandon_sal/b3572";
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

const W = 640, H = 480;
const D210 = {
  mouthSmileLeft: 0.78, mouthSmileRight: 0.78,
  cheekSquintLeft: 1.00, cheekSquintRight: 1.00,
  eyeSquintLeft: 0.39, eyeSquintRight: 0.39,
  eyeBlinkLeft: 0.20, eyeBlinkRight: 0.20,
};
const D210_F9 = {
  jawOpen: 0.3963,
  mouthSmileLeft: 0.6275, mouthSmileRight: 0.5647,
  mouthUpperUpLeft: 0.2314, mouthUpperUpRight: 0.1647,
  mouthLowerDownLeft: 0.0314, mouthLowerDownRight: 0.0314,
  mouthShrugLower: 0.05, sal_cigarClench: 1,
  cheekSquintLeft: 0.7882, cheekSquintRight: 0.7882,
  browInnerUp: 0.9, browOuterUpLeft: 0.65, browOuterUpRight: 0.65,
  eyeSquintLeft: 0.425, eyeSquintRight: 0.35,
};

const JOBS = [
  { name: "b3572_film_v3", tier: "film", glb: "/dev/shm/brandon_sal/b3572/b3572_film_v3.glb", shots: [
    { id: "v3_film_d210",  weights: D210,    dy: -0.015, fov: 13.3 },
    { id: "v3_film_seat",  weights: D210,    dy: -0.015, fov: 26.3 },
    { id: "v3_film_rest",  weights: {},      dy: -0.015, fov: 13.3 },
    { id: "v3_film_laugh", weights: D210_F9, dy: -0.015, fov: 13.3 },
  ]},
  { name: "b3572_rough_v3", tier: "rough", glb: "/dev/shm/brandon_sal/b3572/b3572_rough_v3.glb", shots: [
    { id: "v3_rough_d210",  weights: D210,    dy: -0.015, fov: 13.3 },
    { id: "v3_rough_seat",  weights: D210,    dy: -0.015, fov: 26.3 },
    { id: "v3_rough_rest",  weights: {},      dy: -0.015, fov: 13.3 },
    { id: "v3_rough_laugh", weights: D210_F9, dy: -0.015, fov: 13.3 },
  ]},
];

const port = 4804;
const srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
  cwd: ROOT, stdio: "ignore", detached: true,
});
const stopSrv = () => { try { if (srv.pid) process.kill(-srv.pid); } catch {} };

const browser = await chromium.launch({
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
});

try {
  for (let i = 0; i < 60; i++) {
    try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise((r) => setTimeout(r, 300)); }
  }
  for (const job of JOBS) {
    const ctx = await browser.newContext({ viewport: { width: W, height: H } });
    const page = await ctx.newPage();
    try {
      await page.route("**/src/world/lights.ts*", async (route) => {
        const resp = await route.fetch();
        const body = (await resp.text()).replaceAll(
          "while (rootObj.parent) rootObj = rootObj.parent;",
          "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
        );
        return route.fulfill({ response: resp, body });
      });
      if (job.glb) {
        const buf = fs.readFileSync(job.glb);
        await page.route(`**/assets/men/sal-head.${job.tier}.glb*`, (route) =>
          route.fulfill({ status: 200, contentType: "model/gltf-binary", body: buf }),
        );
      }

      await page.goto(`http://127.0.0.1:${port}/?mode=capture&tier=${job.tier}&preset=look-b&dart=0`, {
        waitUntil: "domcontentloaded", timeout: 120_000,
      });
      await page.waitForFunction(() => Boolean(window.vrPoker?.ready), undefined, { timeout: 120_000 });
      await page.evaluate(() => window.vrPoker.ready);
      await page.evaluate(([w, h]) => {
        window.vrPoker.setFormat(64, 36);
        window.vrPoker.still("room.v1", 0);
        window.vrPoker.setFormat(w, h);
      }, [W, H]);

      const pngs = await page.evaluate(({ shots, w, h }) => {
        const T = window.__THREE_REF;
        const root = window.__WORLD_ROOT;
        const vp = window.vrPoker;
        const mount = root.getObjectByName("sal_head_mount");
        root.updateMatrixWorld(true);
        const bL = mount.getObjectByName("eyeball_L");
        const bR = mount.getObjectByName("eyeball_R");
        const pL = new T.Box3().setFromObject(bL).getCenter(new T.Vector3());
        const pR = new T.Box3().setFromObject(bR).getCenter(new T.Vector3());
        const mid = pL.clone().add(pR).multiplyScalar(0.5);
        const headMeshes = [];
        mount.traverse((o) => {
          if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) headMeshes.push(o);
        });
        const eye = [0, 1.25, 0.898];
        const out = {};
        for (const s of shots) {
          for (const m of headMeshes) {
            const arr = new Array(Object.keys(m.morphTargetDictionary).length).fill(0);
            for (const [k, val] of Object.entries(s.weights)) {
              const idx = m.morphTargetDictionary[k];
              if (idx !== undefined) arr[idx] = val;
            }
            m.morphTargetInfluences = new Proxy(arr, { set: () => true });
          }
          vp.setCamera(eye, [mid.x, mid.y + s.dy, mid.z], s.fov ?? 13.3);
          vp.still("room.v1", 0);
          const canvas = document.querySelector("canvas");
          const c2 = document.createElement("canvas");
          c2.width = w; c2.height = h;
          c2.getContext("2d").drawImage(canvas, 0, 0, w, h);
          out[s.id] = c2.toDataURL("image/png").split(",")[1];
        }
        return out;
      }, { shots: job.shots, w: W, h: H });

      for (const [id, b64] of Object.entries(pngs)) {
        const fp = `${OUT}/${id}.png`;
        fs.writeFileSync(fp, Buffer.from(b64, "base64"));
        console.log("wrote", fp);
      }
    } finally {
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  stopSrv();
}
