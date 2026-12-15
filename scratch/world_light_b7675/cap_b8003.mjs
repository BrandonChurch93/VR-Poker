import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const ROOT = process.env.CLEAN_ROOT || "/dev/shm/b8000_clean";
const OUT = process.env.OUT_DIR || "/dev/shm/b8023_out";
const TAG = process.argv[2] || "kept";
const LIGHTS_PFX = process.argv[3] || null;
mkdirSync(OUT, { recursive: true });

// Pre-start 15-sum guard against 07307998 film-lab-record.json
const rec = JSON.parse(readFileSync(resolve(ROOT, "pipeline/look/film-lab-record.json"), "utf8"));
console.log("GUARD TREE", TAG, ROOT);
for (const [rel, want] of Object.entries(rec.sha256)) {
  const got = createHash("sha256").update(readFileSync(resolve(ROOT, rel))).digest("hex");
  const ok = rel === "src/world/lights.ts" && LIGHTS_PFX ? got.startsWith(LIGHTS_PFX) : got === want;
  console.log(`${ok ? "OK" : "DIFF"} ${rel} ${got.slice(0, 10)}`);
  if (!ok) process.exit(1);
}

const { launch, closeBrowser } = await import(resolve(ROOT, "tools/lib/browser.mjs"));
const port = 4810 + Math.floor(Math.random() * 150);
const srv = spawn(
  join(ROOT, "node_modules/.bin/vite"),
  ["--host", "127.0.0.1", "--port", String(port), "--strictPort", "--bypass-lock"],
  { cwd: ROOT, stdio: "ignore" },
);

let ready = false;
for (let i = 0; i < 60; i++) {
  try {
    const r = await fetch(`http://127.0.0.1:${port}/`);
    if (r.ok) { ready = true; break; }
  } catch {}
  await new Promise((r) => setTimeout(r, 250));
}
if (!ready) { srv.kill("SIGKILL"); throw new Error(`Vite failed on ${port}`); }

const { browser } = await launch({ width: 1280, height: 720 });
try {
  for (const tier of ["rough", "film"]) {
    const page = await browser.newPage();
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto(`http://127.0.0.1:${port}/?mode=capture&preset=hand.ante&seed=42&tier=${tier}&w=1280&h=720`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    const dataUrl = await page.evaluate(async () => {
      await window.vrPoker.ready;
      window.vrPoker.step(2);
      return window.vrPoker.still("eyes");
    });
    const outPath = join(OUT, `hand_ante_s42_step2_${TAG}_${tier}.png`);
    writeFileSync(outPath, Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ""), "base64"));
    console.log("WROTE", outPath);
    await page.close();
  }
} finally {
  await closeBrowser(browser);
  srv.kill("SIGTERM");
}
