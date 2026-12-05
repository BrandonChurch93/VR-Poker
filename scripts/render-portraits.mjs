#!/usr/bin/env node
// Renders round caption face pictures from each built head in the room's clay and light,
// three-quarter front, at rest, with the man's own clothes at the collar (kit/11-TALK.md, section 6).
// Run from a checkout that has the built heads (e.g. main or whole-game):
//   node scripts/render-portraits.mjs [outDir]
// Writes portrait-sal.png (and any other built head listed in TARGETS) to public/assets/ui/.
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "vite";
import { chromium } from "playwright";

const outDir = resolve(process.argv[2] || "public/assets/ui");
mkdirSync(outDir, { recursive: true });

// Sal's built head is on main; Vince and Donnie remain stand-ins until their heads join.
// Sal sits at (0, seat, -0.82) facing +z; 3/4-front camera slightly to his right & eye-level,
// framed tight on face + collar so his eyes measure >= 5 px across at 9 px/deg (E2).
const TARGETS = [
  {
    name: "Sal",
    file: "portrait-sal.png",
    yawDeg: 24,
    pitchDeg: 2,
    distM: 1.0,
    aimY: 1.215,
    fovDeg: 26,
  },
];

const server = await createServer({
  root: process.cwd(),
  server: { port: 0, host: "127.0.0.1" },
  logLevel: "error",
});
await server.listen();
const addr = server.httpServer.address();
const baseUrl = `http://127.0.0.1:${addr.port}`;

const browser = await chromium.launch({
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
  ],
});

try {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  page.on("pageerror", (e) => console.error("pageerror:", e));
  await page.goto(`${baseUrl}/?mode=capture&preset=hand.ante&tier=film&width=512&height=512`, {
    waitUntil: "domcontentloaded",
  });
  await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 60000 });
  await page.evaluate(async () => {
    await window.vrPoker.ready;
    window.vrPoker.setFormat(512, 512);
    window.vrPoker.setCaptions(false);
    window.vrPoker.step(1);
  });

  for (const spec of TARGETS) {
    const dataUrl = await page.evaluate(async (s) => {
      const st = window.vrPoker.state();
      const seat = st.men?.seats?.Sal ?? { x: 0, z: -0.82 };
      const cx = seat.x ?? 0;
      const cz = seat.z ?? -0.82;
      const cy = s.aimY;
      const yaw = (s.yawDeg * Math.PI) / 180;
      const pitch = (s.pitchDeg * Math.PI) / 180;
      const place = [
        cx + Math.sin(yaw) * Math.cos(pitch) * s.distM,
        cy + Math.sin(pitch) * s.distM,
        cz + Math.cos(yaw) * Math.cos(pitch) * s.distM,
      ];
      window.vrPoker.setCamera(place, [cx, cy, cz], s.fovDeg);
      const fullPng = window.vrPoker.still("eyes");
      const img = new Image();
      await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = fullPng; });
      const out = document.createElement("canvas");
      out.width = 256;
      out.height = 256;
      const g = out.getContext("2d");
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = "high";
      g.drawImage(img, 0, 0, 256, 256);
      return out.toDataURL("image/png");
    }, spec);
    const b64 = dataUrl.replace(/^data:image\/png;base64,/, "");
    const outPath = resolve(outDir, spec.file);
    writeFileSync(outPath, Buffer.from(b64, "base64"));
    console.log(`Rendered ${spec.name} portrait -> ${outPath}`);
  }
} finally {
  await browser.close();
  await server.close();
}
