import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { serveDirs } from "../../tools/lib/serve.mjs";

const [DIST_DIR, OUT_DIR] = process.argv.slice(2);
if (!DIST_DIR || !OUT_DIR) {
  console.error("Usage: node pipeline/faces/render_b6425_sal_eye_colour.mjs <distDir> <outDir>");
  process.exit(1);
}
mkdirSync(OUT_DIR, { recursive: true });
const publicDir = resolve("public");
const seatEye = [0, 1.25, 0.898];
const W = 320, H = 240, FOV = 13.3;

const server = await serveDirs([resolve(DIST_DIR), publicDir]);
const browser = await chromium.launch({
  headless: true,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--disable-gpu-sandbox",
  ],
});

const meta = {};
try {
  for (const tier of ["rough", "film"]) {
    const t0 = Date.now();
    const page = await browser.newPage({ viewport: { width: W, height: H } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    const url = `${server.url}/?tier=${tier}&capture=1&head=sal`;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForFunction(() => Boolean(window.vrPoker?.ready), null, { timeout: 90000 });

    const out = await page.evaluate(async ({ seatEye, W, H, FOV }) => {
      const v = window.vrPoker;
      await v.ready;
      v.setFormat(W, H);
      v.setCaptions(false);
      const tk = await v.makeTake({ preset: "night.first", seed: 1988, captions: false, line: "F1.03" });
      await v.loadTake(tk.text);

      const snap = async (frameNum) => {
        await v.frame(frameNum);
        let root = window.vrPokerWorld?.lights?.group;
        while (root && root.parent) root = root.parent;
        const mount = root.getObjectByName("sal_head_mount");
        root.updateMatrixWorld(true);
        const ballL = mount.getObjectByName("eyeball_L");
        const ballR = mount.getObjectByName("eyeball_R");
        const eL = ballL.matrixWorld.elements;
        const eR = ballR.matrixWorld.elements;
        const mid = [(eL[12] + eR[12]) * 0.5, (eL[13] + eR[13]) * 0.5, (eL[14] + eR[14]) * 0.5];
        v.setCamera(seatEye, [mid[0], mid[1] - 0.04, mid[2]], FOV);
        await v.frame(frameNum);
        return { png: v.png(), mid };
      };

      const rest = await snap(0);
      const laugh = await snap(124);
      return { rest, laugh };
    }, { seatEye, W, H, FOV });

    for (const [k, obj] of [["rest", out.rest], ["laugh", out.laugh]]) {
      const buf = Buffer.from(obj.png.replace(/^data:image\/png;base64,/, ""), "base64");
      const p = resolve(OUT_DIR, `${tier}_${k}.png`);
      writeFileSync(p, buf);
    }
    meta[tier] = { sec: +((Date.now() - t0) / 1000).toFixed(1), errors };
    console.log(`[B6425] ${tier}: ${meta[tier].sec}s errors=${errors.length}`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
writeFileSync(resolve(OUT_DIR, "meta.json"), JSON.stringify(meta, null, 2));
