// B5539 (4)(d) drawer: renders Sal cigar comparison cells (base 86528775 vs trial 9d1505de7)
// across rest, smile, laugh peak, and widest spoken frame, close and from seat, film and rough,
// and prints B5539 (4)(a) no-bar readings (angle at rest/laugh, lower-lip gap at smile & widest speech).
import fs from "node:fs";
import path from "node:path";
import { serveDirs } from "../../tools/lib/frozen.mjs";
import { launch } from "../../tools/lib/browser.mjs";

const W = 640;
const H = 640;
const SEAT_EYE = [0, 1.25, 0.898];
const COLS = [360, 365, 370, 375, 380, 385];

const baseDist = process.argv[2];
const trialDist = process.argv[3];
const outDir = process.argv[4];
const publicDir = path.resolve("public");

if (!baseDist || !trialDist || !outDir) {
  console.error("Usage: node render_b5539_sal_cigar_sheet.mjs <baseDist> <trialDist> <outDir>");
  process.exit(1);
}
fs.mkdirSync(outDir, { recursive: true });

async function renderOne(label, distDir, tier) {
  const served = await serveDirs([distDir, publicDir]);
  const { browser, page } = await launch({ width: W, height: H });
  const metrics = {};
  try {
    await page.setViewportSize({ width: W, height: H });
    await page.goto(
      `${served.address}?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&width=${W}&height=${H}`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

    const out = await page.evaluate(
      async ({ seatEye, w, h, cols }) => {
        const v = window.vrPoker;
        await v.ready;
        v.setFormat(w, h);
        v.setCaptions(false);

        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;

        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const cross = (a, b) => [
          a[1] * b[2] - a[2] * b[1],
          a[2] * b[0] - a[0] * b[2],
          a[0] * b[1] - a[1] * b[0],
        ];
        const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const norm = (a) => {
          const l = Math.hypot(a[0], a[1], a[2]);
          return [a[0] / l, a[1] / l, a[2] / l];
        };

        const getHeadRig = () => {
          const mount = root.getObjectByName("sal_head_mount");
          root.updateMatrixWorld(true);
          const ballL = mount.getObjectByName("eyeball_L");
          const ballR = mount.getObjectByName("eyeball_R");
          const eL = ballL.matrixWorld.elements;
          const eR = ballR.matrixWorld.elements;
          const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
          const cigar = mount.getObjectByName("cigar");
          return { mount, mid, cigar };
        };

        const captureAndMeasure = async (frameIdx, eye, tgt, fov, measureGap) => {
          v.setCamera(eye, tgt, fov);
          await v.frame(frameIdx);
          root.updateMatrixWorld(true);
          const raw = await v.png();
          const dataUrl = typeof raw === "string" ? raw : raw.dataUrl;

          // Measure projected cigar shaft angle (deg, +upward toward viewer-right) and optional lip gap
          const { cigar } = getHeadRig();
          const fwd = norm(sub(tgt, eye));
          const right = norm(cross(fwd, [0, 1, 0]));
          const up = cross(right, fwd);
          const f = 1 / Math.tan((fov * Math.PI) / 360);
          const aspect = w / h;
          const project = (p) => {
            const d = sub(p, eye);
            const cx = dot(d, right);
            const cy = dot(d, up);
            const cz = dot(d, fwd);
            return [(0.5 + ((cx * f) / aspect / cz) * 0.5) * w, (0.5 - ((cy * f) / cz) * 0.5) * h];
          };
          const projPts = [];
          let minX = Infinity, maxX = -Infinity;
          let pIn = [0, 0], pOut = [0, 0];
          cigar.traverse((o) => {
            if (!o.isMesh || !o.geometry?.attributes?.position) return;
            const m = o.matrixWorld.elements;
            const pos = o.geometry.attributes.position;
            for (let i = 0; i < pos.count; i++) {
              const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
              const wx = m[0] * lx + m[4] * ly + m[8] * lz + m[12];
              const wy = m[1] * lx + m[5] * ly + m[9] * lz + m[13];
              const wz = m[2] * lx + m[6] * ly + m[10] * lz + m[14];
              const [sx, sy] = project([wx, wy, wz]);
              projPts.push([sx, sy]);
              if (sx < minX) { minX = sx; pIn = [sx, sy]; }
              if (sx > maxX) { maxX = sx; pOut = [sx, sy]; }
            }
          });
          // Screen-space upward angle: +Y is down in image coords so dy = -(pOut[1] - pIn[1])
          const angleDeg = (Math.atan2(-(pOut[1] - pIn[1]), pOut[0] - pIn[0]) * 180) / Math.PI;

          let gap = null;
          if (measureGap) {
            const img = new Image();
            img.src = dataUrl;
            await new Promise((res, rej) => { img.onload = () => res(); img.onerror = rej; });
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const data = ctx.getImageData(0, 0, w, h).data;
            const lum = (x, y) => {
              const i = (y * w + x) * 4;
              return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            };
            const gaps = [];
            for (const x of cols) {
              let cBot = -1;
              for (const [sx, sy] of projPts) {
                if (Math.abs(sx - x) <= 3.0 && sy > cBot) cBot = sy;
              }
              if (cBot < 0) { gaps.push(0); continue; }
              const yStart = Math.round(cBot) + 1;
              let lipTop = yStart;
              for (let y = yStart; y < Math.min(h - 1, yStart + 40); y++) {
                if (lum(x, y) >= 55) { lipTop = y; break; }
              }
              gaps.push(Math.max(0, lipTop - yStart));
            }
            const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
            gap = { gaps, mean: Number(mean.toFixed(2)), max: Math.max(...gaps) };
          }
          return { dataUrl, angleDeg: Number(angleDeg.toFixed(2)), gap };
        };

        const results = {};
        const takeLaugh = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
        await v.loadTake(takeLaugh.text);

        // 1. REST (frame 0 of F1.03)
        await v.frame(0);
        {
          const { mid } = getHeadRig();
          const closeTgt = [mid[0] + 0.015, mid[1] - 0.035, mid[2]];
          const seatTgt = [mid[0] + 0.01, mid[1] - 0.025, mid[2]];
          results.rest_close = await captureAndMeasure(0, seatEye, closeTgt, 13.3, false);
          results.rest_seat = await captureAndMeasure(0, seatEye, seatTgt, 24.0, false);
        }

        // 2. LAUGH PEAK (F1.03 frame 124)
        await v.frame(124);
        {
          const { mid } = getHeadRig();
          const closeTgt = [mid[0], mid[1] - 0.04, mid[2]];
          const seatTgt = [mid[0] + 0.01, mid[1] - 0.025, mid[2]];
          results.laugh_close = await captureAndMeasure(124, seatEye, closeTgt, 13.3, true);
          results.laugh_seat = await captureAndMeasure(124, seatEye, seatTgt, 24.0, false);
        }

        // 3. SMILE (F1.03 frame 10, matching tests/faces.sal-smile-teeth-band.test.ts)
        await v.frame(10);
        {
          const { mid } = getHeadRig();
          const closeTgt = [mid[0] + 0.015, mid[1] - 0.035, mid[2]];
          const seatTgt = [mid[0] + 0.01, mid[1] - 0.025, mid[2]];
          results.smile_close = await captureAndMeasure(10, seatEye, closeTgt, 13.3, true);
          results.smile_seat = await captureAndMeasure(10, seatEye, seatTgt, 24.0, false);
        }

        return results;
      },
      { seatEye: SEAT_EYE, w: W, h: H, cols: COLS },
    );

    // 4. SPOKEN FRAME (A1.06 "cards" widest jawOpen=0.302 at 30fps frame 59 on night.first seed 1988)
    console.log(`[${label} ${tier}] F1.03 done, loading A1.06...`);
    await page.goto(
      `${served.address}?mode=capture&preset=night.first&line=A1.06&seed=1988&tier=${tier}&width=${W}&height=${H}`,
      { waitUntil: "domcontentloaded" },
    );
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });
    const spokenOut = await page.evaluate(
      async ({ seatEye, w, h, cols }) => {
        const v = window.vrPoker;
        await v.ready;
        v.setFormat(w, h);
        v.setCaptions(false);
        const takeSpoken = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "A1.06" });
        await v.loadTake(takeSpoken.text);

        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;

        const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
        const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
        const dot = (a, b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
        const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0]/l, a[1]/l, a[2]/l]; };

        const captureAndMeasure = async (frameIdx, eye, tgt, fov, measureGap) => {
          v.setCamera(eye, tgt, fov);
          await v.frame(frameIdx);
          root.updateMatrixWorld(true);
          const raw = await v.png();
          const dataUrl = typeof raw === "string" ? raw : raw.dataUrl;
          const mount = root.getObjectByName("sal_head_mount");
          const cigar = mount.getObjectByName("cigar");
          const fwd = norm(sub(tgt, eye));
          const right = norm(cross(fwd, [0, 1, 0]));
          const up = cross(right, fwd);
          const f = 1 / Math.tan((fov * Math.PI) / 360);
          const aspect = w / h;
          const project = (p) => {
            const d = sub(p, eye);
            const cx = dot(d, right), cy = dot(d, up), cz = dot(d, fwd);
            return [(0.5 + ((cx * f) / aspect / cz) * 0.5) * w, (0.5 - ((cy * f) / cz) * 0.5) * h];
          };
          const projPts = [];
          let minX = Infinity, maxX = -Infinity;
          let pIn = [0, 0], pOut = [0, 0];
          cigar.traverse((o) => {
            if (!o.isMesh || !o.geometry?.attributes?.position) return;
            const m = o.matrixWorld.elements;
            const pos = o.geometry.attributes.position;
            for (let i = 0; i < pos.count; i++) {
              const lx = pos.getX(i), ly = pos.getY(i), lz = pos.getZ(i);
              const wx = m[0]*lx + m[4]*ly + m[8]*lz + m[12];
              const wy = m[1]*lx + m[5]*ly + m[9]*lz + m[13];
              const wz = m[2]*lx + m[6]*ly + m[10]*lz + m[14];
              const [sx, sy] = project([wx, wy, wz]);
              projPts.push([sx, sy]);
              if (sx < minX) { minX = sx; pIn = [sx, sy]; }
              if (sx > maxX) { maxX = sx; pOut = [sx, sy]; }
            }
          });
          const angleDeg = (Math.atan2(-(pOut[1] - pIn[1]), pOut[0] - pIn[0]) * 180) / Math.PI;
          let gap = null;
          if (measureGap) {
            const img = new Image();
            img.src = dataUrl;
            await new Promise((res, rej) => { img.onload = () => res(); img.onerror = rej; });
            const canvas = document.createElement("canvas");
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0);
            const data = ctx.getImageData(0, 0, w, h).data;
            const lum = (x, y) => { const i = (y * w + x) * 4; return 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]; };
            const gaps = [];
            for (const x of cols) {
              let cBot = -1;
              for (const [sx, sy] of projPts) { if (Math.abs(sx - x) <= 3.0 && sy > cBot) cBot = sy; }
              if (cBot < 0) { gaps.push(0); continue; }
              const yStart = Math.round(cBot) + 1;
              let lipTop = yStart;
              for (let y = yStart; y < Math.min(h - 1, yStart + 40); y++) { if (lum(x, y) >= 55) { lipTop = y; break; } }
              gaps.push(Math.max(0, lipTop - yStart));
            }
            const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length;
            gap = { gaps, mean: Number(mean.toFixed(2)), max: Math.max(...gaps) };
          }
          return { dataUrl, angleDeg: Number(angleDeg.toFixed(2)), gap };
        };

        const bestFrame = 59;
        await v.frame(bestFrame);
        const mount = root.getObjectByName("sal_head_mount");
        root.updateMatrixWorld(true);
        const ballL = mount.getObjectByName("eyeball_L");
        const ballR = mount.getObjectByName("eyeball_R");
        const eL = ballL.matrixWorld.elements, eR = ballR.matrixWorld.elements;
        const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
        const closeTgt = [mid[0] + 0.015, mid[1] - 0.035, mid[2]];
        const seatTgt = [mid[0] + 0.01, mid[1] - 0.025, mid[2]];
        return {
          spoken_close: await captureAndMeasure(bestFrame, seatEye, closeTgt, 13.3, true),
          spoken_seat: await captureAndMeasure(bestFrame, seatEye, seatTgt, 24.0, false),
          spoken_meta: { line: "A1.06", frame: bestFrame },
        };
      },
      { seatEye: SEAT_EYE, w: W, h: H, cols: COLS },
    );
    Object.assign(out, spokenOut);

    for (const key of [
      "rest_close",
      "rest_seat",
      "smile_close",
      "smile_seat",
      "laugh_close",
      "laugh_seat",
      "spoken_close",
      "spoken_seat",
    ]) {
      const b64 = out[key].dataUrl.replace(/^data:image\/png;base64,/, "");
      fs.writeFileSync(path.join(outDir, `${label}_${tier}_${key}.png`), Buffer.from(b64, "base64"));
      metrics[key] = { angleDeg: out[key].angleDeg, gap: out[key].gap };
    }
    metrics.spoken_meta = out.spoken_meta;
    console.log(`rendered ${label} ${tier}:`, JSON.stringify(metrics));
    return metrics;
  } finally {
    await browser.close();
    await served.close();
  }
}

const summary = {};
for (const [label, dir] of [
  ["base", baseDist],
  ["trial", trialDist],
]) {
  summary[label] = {};
  for (const tier of ["film", "rough"]) {
    summary[label][tier] = await renderOne(label, dir, tier);
  }
}
fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(summary, null, 2));
