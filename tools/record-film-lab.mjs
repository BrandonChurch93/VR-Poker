#!/usr/bin/env node
// B2230: Records 1280x720 film-tier Lab (tests/world.sal.bodymask.test.ts) and
// hand-skin/cuff (tests/world.hand.skin.seat.test.ts) readings alongside sha256
// hashes of every film asset and light-setting file they depend on.
// Run outside `npm test`:
//   node tools/record-film-lab.mjs
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { launch } from "./lib/browser.mjs";

const ROOT = process.cwd();
const OUT_PATH = resolve(ROOT, "pipeline/look/film-lab-record.json");
const SKIN_TOOL = resolve(ROOT, "pipeline/look/bench/hands_tools/skin_measure.py");

const TRACKED_INPUTS = [
  "public/assets/men/sal-body.film.glb",
  "public/assets/men/sal-head.film.glb",
  "public/models/hands/left-hand.film.glb",
  "public/models/hands/right-hand.film.glb",
  "public/models/room/room.film.glb",
  "public/models/table/table.film.glb",
  "config/look.json",
  "src/world/lights.ts",
  "src/world/look.ts",
  "src/world/materials.ts",
  "src/hands/built.ts",
  "src/hands/sleeve.ts",
  "src/scenes/sal/built/man.ts",
  "src/scenes/sal/puppet/system.ts",
  // B2583 (2): a change of the film focus (src/capture/focus.ts) asks for a new record.
  "src/capture/focus.ts",
];

const SAL_BOXES = {
  tie: [632, 362, 650, 384],
  shirt: [620, 356, 629, 368],
  vest: [604, 360, 622, 390],
  handL: [556, 362, 590, 380],
  handR: [716, 376, 740, 394],
};

const SEAT_BOXES = {
  left_hand: "0.335,0.80,0.44,0.95",
  right_hand: "0.565,0.80,0.665,0.95",
  cuffs: "0.28,0.90,0.72,1.0",
};

const sha256File = (relPath) =>
  createHash("sha256").update(readFileSync(resolve(ROOT, relPath))).digest("hex");

const runSkinMeasure = (specs) => {
  const stdout = execFileSync("python3", [SKIN_TOOL, ...specs], { encoding: "utf8" });
  const out = {};
  for (const line of stdout.trim().split(/\r?\n/)) {
    if (!line.trim()) continue;
    const sp = line.indexOf(" ");
    out[line.slice(0, sp)] = JSON.parse(line.slice(sp + 1));
  }
  return out;
};

const sha256 = {};
for (const relPath of TRACKED_INPUTS) {
  sha256[relPath] = sha256File(relPath);
}

const workDir = mkdtempSync(join(tmpdir(), "b2230-film-record-"));
const port = 4810 + Math.floor(Math.random() * 150);
const srv = spawn(
  join(ROOT, "node_modules/.bin/vite"),
  ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
  { cwd: ROOT, stdio: "ignore", detached: true },
);
let ready = false;
for (let i = 0; i < 150; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/`);
    if (r.ok) {
      ready = true;
      break;
    }
  } catch {
    // waiting for Vite dev server
  }
  await new Promise((r) => setTimeout(r, 250));
}
if (!ready) throw new Error(`Vite server did not start on port ${port}`);
const served = {
  address: `http://127.0.0.1:${port}/`,
  close: async () => {
    if (srv.pid) {
      try {
        process.kill(-srv.pid);
      } catch {
        // already exited
      }
    }
  },
};
const { browser, page } = await launch({ width: 1280, height: 720 });
await page.route("**/src/world/lights.ts*", async (route) => {
  const resp = await route.fetch();
  let body = await resp.text();
  body = body.replaceAll(
    "while (rootObj.parent) rootObj = rootObj.parent;",
    "while (rootObj.parent) rootObj = rootObj.parent; window.__WORLD_ROOT = rootObj; window.__THREE_REF = THREE;",
  );
  await route.fulfill({ response: resp, body });
});

try {
  const sampleSalLab = async (tier) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`${served.address}?mode=capture&preset=hand.ante&seed=42&tier=${tier}&w=1280&h=720`, {
      waitUntil: "domcontentloaded",
    });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    return page.evaluate(async (boxes) => {
      const api = window.vrPoker;
      await api.ready;
      api.step(2);
      const dataUrl = api.still("eyes");
      const img = new Image();
      await new Promise((res, rej) => {
        img.onload = () => res();
        img.onerror = () => rej(new Error("img load failed"));
        img.src = dataUrl;
      });
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const srgbToLabPx = (r255, g255, b255) => {
        const lin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        const r = lin(r255 / 255);
        const g = lin(g255 / 255);
        const b = lin(b255 / 255);
        const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
        const y = r * 0.2126729 + g * 0.7151522 + b * 0.072175;
        const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;
        const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116);
        const fx = f(x);
        const fy = f(y);
        const fz = f(z);
        return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)];
      };
      const out = {};
      for (const [k, [x0, y0, x1, y1]] of Object.entries(boxes)) {
        const d = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
        let l = 0;
        let a = 0;
        let b = 0;
        const n = d.length / 4;
        for (let i = 0; i < d.length; i += 4) {
          const [pl, pa, pb] = srgbToLabPx(d[i], d[i + 1], d[i + 2]);
          l += pl;
          a += pa;
          b += pb;
        }
        out[k] = [l / n, a / n, b / n];
      }
      return out;
    }, SAL_BOXES);
  };

  // 1) tests/world.sal.bodymask.test.ts film Lab + rough hands reference (hand.ante, seed 42, step(2), eyes)
  const salFilmLab = await sampleSalLab("film");
  console.log("RECORDED salBodymask.filmLab:", JSON.stringify(salFilmLab));
  const salRoughLab = await sampleSalLab("rough");
  const salRoughHands = { handL: salRoughLab.handL, handR: salRoughLab.handR };
  console.log("RECORDED salBodymask.roughHands:", JSON.stringify(salRoughHands));

  // 2) tests/world.hand.skin.seat.test.ts film (hand.before-draw, seed 1987, step(30), eyes)
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=film&w=1280&h=720`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
  const { handDataUrl, cuffMaskDataUrl } = await page.evaluate(async () => {
    const win = window;
    const api = win.vrPoker;
    await api.ready;
    api.step(30);
    const frameUrl = api.still("eyes");
    // B3999 (1): GPU sleeve/cuff mark pass (left_denim_cuff / right_denim_cuff on film, _part == 1 on rough)
    const root = win.__WORLD_ROOT;
    const T = win.__THREE_REF;
    const saved = [];
    const whiteMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    const blackMat = new T.MeshBasicMaterial({ color: 0x000000, toneMapped: false });
    const vcolMat = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
    root.traverse((o) => {
      if (!o.isMesh) return;
      let p = o;
      let isPlayerHand = false;
      while (p) {
        if (p.name === "hands.built.left" || p.name === "hands.built.right") {
          isPlayerHand = true;
          break;
        }
        p = p.parent;
      }
      if (!isPlayerHand) {
        saved.push({ o, mat: o.material });
        o.material = blackMat;
        return;
      }
      const partAttr = o.geometry?.getAttribute?.("_part");
      if (o.name === "left_denim_cuff" || o.name === "right_denim_cuff") {
        saved.push({ o, mat: o.material });
        o.material = whiteMat;
      } else if (partAttr) {
        const origColor = o.geometry.getAttribute("color");
        const arr = new Float32Array(partAttr.count * 3);
        for (let i = 0; i < partAttr.count; i++) {
          const v = Math.round(partAttr.getX(i)) === 1 ? 1 : 0;
          arr[i * 3] = v;
          arr[i * 3 + 1] = v;
          arr[i * 3 + 2] = v;
        }
        o.geometry.setAttribute("color", new T.BufferAttribute(arr, 3));
        saved.push({ o, mat: o.material, origColor, restoreColor: true });
        o.material = vcolMat;
      } else {
        saved.push({ o, mat: o.material });
        o.material = blackMat;
      }
    });
    const maskUrl = api.still("eyes");
    for (const s of saved) {
      s.o.material = s.mat;
      if (s.restoreColor) {
        if (s.origColor) s.o.geometry.setAttribute("color", s.origColor);
        else s.o.geometry.deleteAttribute("color");
      }
    }
    whiteMat.dispose();
    blackMat.dispose();
    vcolMat.dispose();
    return { handDataUrl: frameUrl, cuffMaskDataUrl: maskUrl };
  });
  const handPng = join(workDir, "seat_film.png");
  const cuffMaskPng = join(workDir, "seat_film_cuff_mask.png");
  writeFileSync(handPng, Buffer.from(handDataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
  writeFileSync(cuffMaskPng, Buffer.from(cuffMaskDataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
  const handFilm = runSkinMeasure([
    `${handPng}|left_hand|${SEAT_BOXES.left_hand}|skin`,
    `${handPng}|right_hand|${SEAT_BOXES.right_hand}|skin`,
    `${handPng}|cuffs|${SEAT_BOXES.cuffs}|cuff|${cuffMaskPng}`,
  ]);
  console.log("RECORDED handSkinSeat.film:", JSON.stringify(handFilm));

  const record = {
    script: "node tools/record-film-lab.mjs",
    resolution: [1280, 720],
    sha256,
    salBodymask: {
      preset: "hand.ante",
      seed: 42,
      step: 2,
      camera: "eyes",
      filmLab: salFilmLab,
      roughHands: salRoughHands,
    },
    handSkinSeat: {
      preset: "hand.before-draw",
      seed: 1987,
      step: 30,
      camera: "eyes",
      film: handFilm,
    },
  };
  writeFileSync(OUT_PATH, `${JSON.stringify(record, null, 2)}\n`);
  console.log(`WROTE ${OUT_PATH}`);
} finally {
  await page.goto("about:blank").catch(() => {});
  await browser.close().catch(() => {});
  await served.close().catch(() => {});
  rmSync(workDir, { recursive: true, force: true });
}
