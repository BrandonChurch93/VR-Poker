// The seat's stills of the bought camera: before a snap, with the paper on its way, and after H.
// night.later, the config's seed, the camera bought on tick 30 and shot on tick 600; the page's own "eyes" still,
// 1360x765. Usage: node /tmp/fg/slotstill.mjs <label> [rough,film]. No src line is changed by this tool.
import { writeFileSync, appendFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { openPage } from "/home/user/workspace/VR-Poker/tools/lib/page.mjs";
import { config } from "/home/user/workspace/VR-Poker/tools/lib/paths.mjs";
const cfg = config();
const LABEL = process.argv[2];
const SIZE = { width: 1360, height: 765 };
const PER = cfg.clock.tickHz / cfg.clock.captureFps;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
const T = 600, TICKS = [500, 630, 700];
const script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: T, presses: [SNAP] }];
const OUT = "/dev/shm/gp/slot";
const head = execSync("git -C /home/user/workspace/VR-Poker rev-parse HEAD").toString().trim();
const dirty = execSync("git -C /home/user/workspace/VR-Poker status --short").toString().trim().split("\n").filter(Boolean).length;
const log = (s) => { console.log(s); appendFileSync(`${OUT}/slotstill.txt`, s + "\n"); };
for (const tier of (process.argv[3] ?? "rough,film").split(",")) {
  const t0 = Date.now();
  const { page, close } = await openPage({ ...SIZE, tier, seed: cfg.seed, query: { preset: "night.later" } });
  try {
    const r = await page.evaluate(async ({ script, ticks, frames, seed }) => {
      const v = window.vrPoker;
      const made = await v.makeTake({ preset: "night.later", seed, script, ticks });
      await v.loadTake(made.text);
      const out = [];
      for (const frame of frames) {
        const a = await v.still("eyes", frame);
        const w = v.state();
        const cam = (w?.things?.list ?? []).find((x) => x && x.kind === "camera");
        const prints = (w?.things?.list ?? []).filter((x) => x && x.kind === "print" && x.where !== "away").length;
        out.push({ a, tick: w?.tick ?? null, cam: cam ? { p: Array.from(cam.p), where: cam.where } : null, rows: (w?.shop?.prints ?? []).map((p) => p.tick), prints });
      }
      return out;
    }, { script, ticks: 760, frames: TICKS.map((t) => t / PER), seed: cfg.seed });
    for (let i = 0; i < TICKS.length; i++) {
      const file = `${OUT}/${LABEL}.${tier}.t${TICKS[i]}.png`;
      writeFileSync(file, Buffer.from(r[i].a.split(",")[1], "base64"));
      log(`MEASURED [${LABEL}, ${tier}] HEAD ${head}, ${dirty} lines of git status; night.later seed ${cfg.seed} tick ${r[i].tick}; the camera ${r[i].cam ? `${r[i].cam.where} at ${r[i].cam.p.map((c) => c.toFixed(3)).join(" ")}` : "none"}; print rows at ${r[i].rows.join(",") || "none"}; ${r[i].prints} print things in the room; ${file}`);
    }
    log(`[${tier}] ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } finally { await close(); }
}
log(`DONE ${LABEL}`);
