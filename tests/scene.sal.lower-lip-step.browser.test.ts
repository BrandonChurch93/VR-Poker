// B3181 (3) & follow-up: Sal lower-lip upper edge at laugh peak (F1.03 f124, D2.10 f9), both tiers.
// Bar taken from tz4's measurements of the copy in m136 (400x240 cell, mouth span x74..x207 = 134 px):
//   - steepest fall in 8 columns: 6 px (scaled to cell mouth span: 6 * span / 134)
//   - RMS off best 2nd-degree curve: 0.9 px (scaled to cell mouth span: 0.9 * span / 134)
// Also reports max 1-column step and climb-back from lowest point to cigar.
import { describe, expect, it } from "vitest";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const require = createRequire(path.join(ROOT, "package.json"));
const { chromium } = require("playwright");

type TierName = "film" | "rough";

interface LipEdgeRead {
  tier: TierName;
  line: string;
  frame: number;
  span: number;
  drop8: number;
  barDrop8: number;
  rms: number;
  barRms: number;
  step1: number;
  steps3: number;
  climb: number;
}

const COPY_SPAN = 134;
const COPY_DROP8 = 6.0;
const COPY_RMS = 0.9;

const SHOTS: ReadonlyArray<{ line: string; frame: number; x0: number; x1: number }> = [
  { line: "F1.03", frame: 124, x0: 60, x1: 237 },
  { line: "D2.10", frame: 9, x0: 66, x1: 246 },
];

function fitQuadraticRms(xs: number[], ys: number[]): number {
  const n = xs.length;
  if (n < 3) return 0;
  // Center x for numerical stability
  const xm = xs.reduce((a, b) => a + b, 0) / n;
  let s0 = n, s1 = 0, s2 = 0, s3 = 0, s4 = 0;
  let t0 = 0, t1 = 0, t2 = 0;
  for (let i = 0; i < n; i++) {
    const u = xs[i] - xm;
    const u2 = u * u;
    s1 += u;
    s2 += u2;
    s3 += u2 * u;
    s4 += u2 * u2;
    t0 += ys[i];
    t1 += ys[i] * u;
    t2 += ys[i] * u2;
  }
  // Solve 3x3 normal equations via Gaussian elimination
  const A = [
    [s0, s1, s2, t0],
    [s1, s2, s3, t1],
    [s2, s3, s4, t2],
  ];
  for (let col = 0; col < 3; col++) {
    let piv = col;
    for (let r = col + 1; r < 3; r++) {
      if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    }
    [A[col], A[piv]] = [A[piv], A[col]];
    const d = A[col][col];
    for (let c = col; c < 4; c++) A[col][c] /= d;
    for (let r = 0; r < 3; r++) {
      if (r === col) continue;
      const f = A[r][col];
      for (let c = col; c < 4; c++) A[r][c] -= f * A[col][c];
    }
  }
  const c0 = A[0][3], c1 = A[1][3], c2 = A[2][3];
  let sse = 0;
  for (let i = 0; i < n; i++) {
    const u = xs[i] - xm;
    const pred = c0 + c1 * u + c2 * u * u;
    const err = ys[i] - pred;
    sse += err * err;
  }
  return Math.sqrt(sse / n);
}

async function measureLowerLipStep(): Promise<LipEdgeRead[]> {
  const port = 4500 + Math.floor(Math.random() * 400);
  const srv = spawn("npx", ["vite", "--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"], {
    cwd: ROOT,
    stdio: "ignore",
    detached: true,
  });
  const stopSrv = () => {
    try {
      if (srv.pid) process.kill(-srv.pid, "SIGTERM");
    } catch {
      // ignore
    }
  };

  const browser = await chromium.launch({
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  const W = 640;
  const H = 480;
  const SEAT_EYE = [0, 1.25, 0.898];
  const FOV = 13.3;
  // Same 400x240 crop box as m136: x 150..549, y 210..449
  const CROP_X0 = 150;
  const CROP_Y0 = 210;
  const CROP_W = 400;
  const CROP_H = 240;

  try {
    for (let i = 0; i < 60; i++) {
      try {
        await fetch(`http://127.0.0.1:${port}/`);
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 300));
      }
    }

    const out: LipEdgeRead[] = [];

    for (const tier of ["film", "rough"] as const) {
      const ctx = await browser.newContext({ viewport: { width: W, height: H } });
      const page = await ctx.newPage();
      try {
        await page.goto(
          `http://127.0.0.1:${port}/?mode=capture&preset=night.first&line=F1.03&seed=1988&tier=${tier}&width=${W}&height=${H}&dart=0`,
          { waitUntil: "domcontentloaded", timeout: 120_000 },
        );
        await page.waitForFunction(() => Boolean((window as unknown as { vrPoker?: { ready?: unknown } }).vrPoker?.ready), undefined, {
          timeout: 120_000,
        });
        for (const shot of SHOTS) {
          const edge = await page.evaluate(
            async ({
              line,
              frame,
              seatEye,
              fov,
              w,
              h,
              cx0,
              cy0,
              cw,
              ch,
              x0,
              x1,
            }: {
              line: string;
              frame: number;
              seatEye: number[];
              fov: number;
              w: number;
              h: number;
              cx0: number;
              cy0: number;
              cw: number;
              ch: number;
              x0: number;
              x1: number;
            }) => {
              const v = (window as unknown as {
                vrPoker: {
                  ready: Promise<unknown>;
                  setFormat: (a: number, b: number) => void;
                  setCaptions: (b: boolean) => void;
                  makeTake: (o: unknown) => Promise<{ text: string }>;
                  loadTake: (t: string) => Promise<void>;
                  frame: (f: number) => Promise<void>;
                  setCamera: (e: number[], t: number[], fov: number) => void;
                  png: () => string;
                };
              }).vrPoker;
              await v.ready;
              v.setFormat(w, h);
              v.setCaptions(false);
              const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line });
              await v.loadTake(tk.text);
              await v.frame(frame);
              let root = (window as unknown as { vrPokerWorld?: { lights?: { group?: { parent?: unknown } } } }).vrPokerWorld?.lights?.group as
                | {
                    parent?: unknown;
                    updateMatrixWorld: (b: boolean) => void;
                    getObjectByName: (n: string) => {
                      getObjectByName: (n: string) => { matrixWorld: { elements: number[] } };
                      traverse: (fn: (o: { name?: string; visible: boolean }) => void) => void;
                    };
                  }
                | undefined;
              while (root && root.parent) root = root.parent as typeof root;
              const mount = root!.getObjectByName("sal_head_mount");
              root!.updateMatrixWorld(true);
              const eL = mount.getObjectByName("eyeball_L").matrixWorld.elements;
              const eR = mount.getObjectByName("eyeball_R").matrixWorld.elements;
              const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
              v.setCamera(seatEye, [mid[0], mid[1] - 0.065, mid[2]], fov);
              await v.frame(frame);
              const dataUrl = v.png();

              // Build cigar part mask by hiding the cigar mesh and re-rendering the same frame
              const cigars: Array<{ visible: boolean }> = [];
              mount.traverse((o) => {
                if (o.name === "cigar") cigars.push(o);
              });
              for (const c of cigars) c.visible = false;
              await v.frame(frame);
              const dataUrlNoCigar = v.png();
              for (const c of cigars) c.visible = true;

              const loadImg = (src: string) =>
                new Promise<HTMLImageElement>((res, rej) => {
                  const im = new Image();
                  im.onload = () => res(im);
                  im.onerror = (e) => rej(e);
                  im.src = src;
                });
              const [img, imgNoCigar] = await Promise.all([loadImg(dataUrl), loadImg(dataUrlNoCigar)]);
              const canvas = document.createElement("canvas");
              canvas.width = cw;
              canvas.height = ch;
              const g = canvas.getContext("2d")!;
              g.drawImage(img, cx0, cy0, cw, ch, 0, 0, cw, ch);
              const data = g.getImageData(0, 0, cw, ch).data;
              g.clearRect(0, 0, cw, ch);
              g.drawImage(imgNoCigar, cx0, cy0, cw, ch, 0, 0, cw, ch);
              const dataNoCigar = g.getImageData(0, 0, cw, ch).data;

              // tz4 m136 method:
              // Opening = (Lum < 60 and not cigar brown) OR tooth px (G/R > 0.78 and Lum > 100).
              // Lower-lip upper edge in column x = lowest opening px in y [55..174] + 1.
              // Leave out columns in which the cigar's px (by part mask) lie on the edge.
              const xs: number[] = [];
              const ys: number[] = [];
              for (let x = x0; x <= x1; x++) {
                let lowest = -1;
                for (let y = 55; y < 175; y++) {
                  const idx = (y * cw + x) * 4;
                  const R = data[idx];
                  const G = data[idx + 1];
                  const B = data[idx + 2];
                  const lum = 0.299 * R + 0.587 * G + 0.114 * B;
                  const isCigarBrown = R > 42 && R - B > 22 && G > 25;
                  const isDark = lum < 60 && !isCigarBrown;
                  const isTooth = G / Math.max(R, 1) > 0.78 && lum > 100;
                  if (isDark || isTooth) lowest = y;
                }
                if (lowest >= 0) {
                  let cigarOnEdge = false;
                  const ey0 = Math.max(0, lowest - 2);
                  const ey1 = Math.min(ch - 1, lowest + 3);
                  for (let y = ey0; y <= ey1; y++) {
                    const idx = (y * cw + x) * 4;
                    const diff =
                      Math.abs(data[idx] - dataNoCigar[idx]) +
                      Math.abs(data[idx + 1] - dataNoCigar[idx + 1]) +
                      Math.abs(data[idx + 2] - dataNoCigar[idx + 2]);
                    if (diff > 18) {
                      cigarOnEdge = true;
                      break;
                    }
                  }
                  if (!cigarOnEdge) {
                    xs.push(x);
                    ys.push(lowest + 1);
                  }
                }
              }
              return { xs, ys };
            },
            {
              line: shot.line,
              frame: shot.frame,
              seatEye: SEAT_EYE,
              fov: FOV,
              w: W,
              h: H,
              cx0: CROP_X0,
              cy0: CROP_Y0,
              cw: CROP_W,
              ch: CROP_H,
              x0: shot.x0,
              x1: shot.x1,
            },
          );

          const { xs, ys } = edge;
          const span = xs.length > 1 ? xs[xs.length - 1] - xs[0] : 0;
          let drop8 = 0;
          for (let i = 0; i + 8 < ys.length; i++) {
            if (xs[i + 8] - xs[i] === 8) {
              const d = ys[i + 8] - ys[i];
              if (d > drop8) drop8 = d;
            }
          }
          let step1 = 0;
          let steps3 = 0;
          for (let i = 0; i + 1 < ys.length; i++) {
            if (xs[i + 1] - xs[i] === 1) {
              const d = Math.abs(ys[i + 1] - ys[i]);
              if (d > step1) step1 = d;
              if (d >= 3) steps3++;
            }
          }
          const rms = fitQuadraticRms(xs, ys);
          const maxY = ys.length > 0 ? Math.max(...ys) : 0;
          const climb = ys.length > 0 ? maxY - ys[ys.length - 1] : 0;
          const scale = span / COPY_SPAN;
          const barDrop8 = Math.round(COPY_DROP8 * scale * 10) / 10;
          const barRms = Math.round(COPY_RMS * scale * 100) / 100;

          out.push({
            tier,
            line: shot.line,
            frame: shot.frame,
            span,
            drop8,
            barDrop8,
            rms: Math.round(rms * 100) / 100,
            barRms,
            step1,
            steps3,
            climb,
          });
        }
      } finally {
        await ctx.close();
      }
    }
    return out;
  } finally {
    await browser.close();
    stopSrv();
  }
}

describe("B3181 (3): Sal lower-lip upper edge step & curve at laugh peak (both tiers, dart=0)", () => {
  it("steepest 8-column fall and RMS off best 2nd-degree curve stay within scaled copy bars (6 px / 0.9 px at 134 px span)", async () => {
    const reads = await measureLowerLipStep();
    for (const r of reads) {
      console.log(
        `MEASURED B3181 (3) ${r.line} f${r.frame} ${r.tier}: span=${r.span}px drop8=${r.drop8}px (bar <= ${r.barDrop8}px) rms=${r.rms}px (bar <= ${r.barRms}px) step1=${r.step1}px steps>=3px=${r.steps3} climb=${r.climb}px`,
      );
    }
    for (const r of reads) {
      expect(r.span, `${r.line} f${r.frame} ${r.tier} mouth span`).toBeGreaterThanOrEqual(120);
      expect(r.drop8, `${r.line} f${r.frame} ${r.tier} steepest 8-col fall`).toBeLessThanOrEqual(r.barDrop8);
      expect(r.rms, `${r.line} f${r.frame} ${r.tier} RMS off 2nd-degree curve`).toBeLessThanOrEqual(r.barRms);
      expect(r.steps3, `${r.line} f${r.frame} ${r.tier} steps >= 3 px`).toBe(0);
    }
  }, 180_000);
});
