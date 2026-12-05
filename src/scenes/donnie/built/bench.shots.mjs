#!/usr/bin/env node
// Captures clean-commit in-scene seat proofs for Donnie (V1 & V2 real room + 6 in-seat actions)
// into pipeline/look/bench/donnie_scene_pass1/ (or --to <dir>), plus metrics.json and meta.json.
import fs from "node:fs";
import path from "node:path";
import { execSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { launch } from "../../../../tools/lib/browser.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  if (process.argv[i].startsWith("--")) {
    args[process.argv[i].slice(2)] =
      process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[++i] : true;
  }
}

const outDir = path.resolve(ROOT, args.to || "pipeline/look/bench/donnie_scene_pass1");
const rawDir = path.join(outDir, "raw");
const port = Number(args.port || 5198);
const tier = args.tier === "rough" ? "rough" : "film";

fs.mkdirSync(rawDir, { recursive: true });

const gitRev = execSync("git rev-parse --short HEAD", { cwd: ROOT, encoding: "utf8" }).trim();
const dirty = execSync("git status --porcelain -- src/ public/assets/men/", { cwd: ROOT, encoding: "utf8" }).trim();
if (dirty && !args.allowDirty) {
  console.error("bench.shots: dirty source tree (refusing to stamp +changes proof):\n" + dirty);
  process.exit(1);
}

const vite = spawn("npx", ["vite", "--port", String(port), "--strictPort"], {
  cwd: ROOT,
  stdio: ["ignore", "pipe", "pipe"],
  detached: true,
});
const stop = () => {
  try {
    process.kill(-vite.pid);
  } catch {
    /* already exited */
  }
};
process.on("exit", stop);

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const url = `http://localhost:${port}/src/scenes/donnie/built/bench.html?tier=${tier}&still=1`;
let up = false;
for (let i = 0; i < 120 && !up; i++) {
  try {
    up = (await fetch(url)).ok;
  } catch {
    /* starting */
  }
  if (!up) await wait(250);
}
if (!up) {
  console.error("bench.shots: dev server did not come up");
  process.exit(1);
}

const { browser, page } = await launch({ width: 1280, height: 720, frameLimit: true });
const errors = [];
page.on("response", (r) => {
  if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
});
page.on("console", (m) => {
  if (m.type() === "error") errors.push(`console error: ${m.text()}`);
});
page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
page.on("requestfailed", (r) => errors.push(`failed ${r.url()}`));

const ROOM_SHOTS = [
  { id: "v1_home", label: "V1 Player Eye - Home", view: "V1", action: "donnie.action.idle-at-the-table.1", at: 0 },
  { id: "v2_home", label: "V2 Right Seat - Home", view: "V2", action: "donnie.action.idle-at-the-table.1", at: 0 },
  { id: "v2_cards_up", label: "V2 Right Seat - Cards Up", view: "V2", action: "donnie.action.look-at-his-cards.1", at: 0.5 },
  { id: "v2_glass_sip", label: "V2 Right Seat - Glass Sip", view: "V2", action: "donnie.action.sip.1", at: 0.5 },
];

const ACTION_SHOTS = [
  { id: "act_home", label: "Home (Cards + Table Glass)", action: "donnie.action.idle-at-the-table.1", at: 0 },
  { id: "act_cards_up", label: "Cards Up (look-at-his-cards.1)", action: "donnie.action.look-at-his-cards.1", at: 0.5 },
  { id: "act_bet_push", label: "Bet Push (push-a-bet.1)", action: "donnie.action.push-a-bet.1", at: 0.5 },
  { id: "act_glass_sip", label: "Glass Sip (sip.1 mid)", action: "donnie.action.sip.1", at: 0.5 },
  { id: "act_knock_hit", label: "Knock Hit (check.1)", action: "donnie.action.check.1", at: 0.5 },
  { id: "act_laugh_back", label: "Laugh Back (laugh.1)", action: "donnie.action.laugh.1", at: 0.5 },
];

const metrics = {
  tier,
  git_rev: gitRev,
  ready: null,
  room_shots: {},
  action_shots: {},
  errors: [],
};

try {
  await page.goto(url);
  await page.waitForFunction(() => window.bench && (window.bench.ready || window.bench.error), null, { timeout: 120000 });
  const initErr = await page.evaluate(() => window.bench.error || null);
  if (initErr) throw new Error(`bench init error: ${initErr}`);
  metrics.ready = await page.evaluate(() => window.bench.ready);

  // 1. V1 & V2 real room views at 1280x720
  await page.setViewportSize({ width: 1280, height: 720 });
  for (const s of ROOM_SHOTS) {
    const res = await page.evaluate(({ view, action, at }) => {
      window.bench.view(view);
      const posed = window.bench.pose(action, at);
      return { posed, picture: posed.ok ? window.bench.picture() : "" };
    }, s);
    if (!res.posed.ok) throw new Error(`Failed room shot ${s.id}: ${res.posed.error}`);
    fs.writeFileSync(path.join(rawDir, `${s.id}.png`), Buffer.from(res.picture.split(",")[1], "base64"));
    metrics.room_shots[s.id] = res.posed;
  }

  // 2. 6 closer in-seat action shots at 720x720
  await page.setViewportSize({ width: 720, height: 720 });
  for (const s of ACTION_SHOTS) {
    const res = await page.evaluate(({ action, at }) => {
      window.bench.view("donnie_close");
      const posed = window.bench.pose(action, at);
      return { posed, picture: posed.ok ? window.bench.picture() : "" };
    }, s);
    if (!res.posed.ok) throw new Error(`Failed action shot ${s.id}: ${res.posed.error}`);
    fs.writeFileSync(path.join(rawDir, `${s.id}.png`), Buffer.from(res.picture.split(",")[1], "base64"));
    metrics.action_shots[s.id] = res.posed;
  }

  metrics.errors = errors;
  fs.writeFileSync(path.join(outDir, "metrics.json"), JSON.stringify(metrics, null, 2) + "\n");
  fs.writeFileSync(
    path.join(outDir, "meta.json"),
    JSON.stringify(
      {
        unit: "donnie_scene_pass1",
        tier,
        git_rev: gitRev,
        dirty: false,
        generated_at: new Date().toISOString(),
        errors_count: errors.length,
        sheets: ["sheet_v1_v2_in_room.png", "sheet_in_seat_actions.png"],
      },
      null,
      2,
    ) + "\n",
  );

  // Compose contact sheets with Pillow
  const pyCompose = `
from PIL import Image, ImageDraw
import os

raw = ${JSON.stringify(rawDir)}
out = ${JSON.stringify(outDir)}
rev = ${JSON.stringify(gitRev)}

def make_sheet(items, cols, cell_w, cell_h, title, out_name):
    rows = (len(items) + cols - 1) // cols
    pad = 14
    hdr = 44
    lbl = 28
    W = pad + cols * (cell_w + pad)
    H = hdr + pad + rows * (cell_h + lbl + pad)
    sheet = Image.new("RGB", (W, H), (18, 17, 16))
    draw = ImageDraw.Draw(sheet)
    draw.text((pad, 14), f"{title}  |  film tier  |  commit {rev}", fill=(235, 224, 200))
    for i, (fid, label) in enumerate(items):
        r, c = divmod(i, cols)
        x = pad + c * (cell_w + pad)
        y = hdr + pad + r * (cell_h + lbl + pad)
        im = Image.open(os.path.join(raw, fid + ".png")).convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        sheet.paste(im, (x, y))
        draw.rectangle([x, y + cell_h, x + cell_w, y + cell_h + lbl], fill=(28, 26, 24))
        draw.text((x + 8, y + cell_h + 7), label, fill=(225, 218, 205))
    sheet.save(os.path.join(out, out_name))

make_sheet(
    ${JSON.stringify(ROOM_SHOTS.map((s) => [s.id, s.label]))},
    2, 640, 360,
    "DONNIE IN-SCENE SEAT PROOFS (V1 & V2 REAL ROOM)",
    "sheet_v1_v2_in_room.png",
)
make_sheet(
    ${JSON.stringify(ACTION_SHOTS.map((s) => [s.id, s.label]))},
    3, 420, 420,
    "DONNIE IN-SEAT ACTIONS + PROPS (CARDS & WHISKEY GLASS)",
    "sheet_in_seat_actions.png",
)
`;
  execSync("python3 -", { input: pyCompose, cwd: ROOT, stdio: ["pipe", "inherit", "inherit"] });
  // Remove raw/ intermediates so only clean sheets + metrics.json + meta.json remain
  fs.rmSync(rawDir, { recursive: true, force: true });

  console.log(`donnie_scene_pass1 complete: ${outDir} (errors=${errors.length})`);
  if (errors.length > 0) {
    console.error("Errors during capture:\n" + errors.join("\n"));
    process.exit(1);
  }
} finally {
  await browser.close();
  stop();
}
