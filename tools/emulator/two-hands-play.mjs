// Drive tools/emulator/two-hands.html through two consecutive hands on the real game and real table
// using ONLY emulated controllers (--input controller) or emulated tracked hands (--input hand).
// No fake API and no device button shortcuts. Verifies Hand 1 -> Hand 2 transition and tick-by-tick
// stakes conservation before and after each hand.
// Usage: node tools/emulator/two-hands-play.mjs [--input controller|hand] [--seeds 2,4] [--max-ticks 60000] [--out <file>]
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";
import { createServer } from "vite";

const args = process.argv.slice(2);
const arg = (name, def) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const mode = arg("--input", "controller");
if (mode !== "controller" && mode !== "hand") {
  console.error(`--input must be controller or hand, got ${mode}`);
  process.exit(1);
}
const seeds = arg("--seeds", "2,4").split(",").map((s) => Number(s.trim())).filter(Number.isFinite);
const maxTicks = Number(arg("--max-ticks", "60000"));
const outPath = arg("--out", "");
const root = process.cwd();

const server = await createServer({ root, logLevel: "error", server: { port: 0, strictPort: false } });
await server.listen();
const addr = server.httpServer.address();
const url = `http://127.0.0.1:${addr.port}/tools/emulator/two-hands.html`;

const browser = await chromium.launch({
  headless: true,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
});

const results = [];
let failed = false;

try {
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error") errors.push(`console.error: ${m.text()}`); });

  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => window.emuTwoHands.ready);

  for (const seed of seeds) {
    const t0 = Date.now();
    await page.evaluate(({ s, m }) => window.emuTwoHands.start(s, m, 2), { s: seed, m: mode });
    let r = null;
    const chunk = 6000;
    for (let ran = 0; ran < maxTicks; ran += chunk) {
      r = await page.evaluate((n) => window.emuTwoHands.run(n), Math.min(chunk, maxTicks - ran));
      if (r.handsEnded >= 2) break;
    }
    const elapsedMs = Date.now() - t0;
    const h1 = r.hands.find((h) => h.handNumber === 1) ?? null;
    const h2 = r.hands.find((h) => h.handNumber === 2) ?? null;
    const ok =
      errors.length === 0 &&
      r.reachedHand2 &&
      r.hand2YouAntePaid &&
      r.hand2Dealt &&
      r.hand2Ended &&
      r.handsEnded >= 2 &&
      r.stakesMismatchTicks === 0 &&
      r.lostTicks === 0;
    if (!ok) failed = true;
    const summary = {
      mode,
      seed,
      ok,
      elapsedMs,
      tick: r.tick,
      xrFrames: r.xrFrames,
      handsEnded: r.handsEnded,
      reachedHand2: r.reachedHand2,
      hand2YouAntePaid: r.hand2YouAntePaid,
      hand2Dealt: r.hand2Dealt,
      hand2Ended: r.hand2Ended,
      initialTotalStacks: r.initialTotalStacks,
      stakesMismatchTicks: r.stakesMismatchTicks,
      firstStakesMismatch: r.firstStakesMismatch,
      topUpEvents: r.topUpEvents,
      lostTicks: r.lostTicks,
      kinds: r.kinds,
      maxWristErrorMm: Number((r.maxWristErrorM * 1000).toFixed(2)),
      maxUnderFeltMm: Number((r.maxUnderFeltM * 1000).toFixed(2)),
      hand1: h1,
      hand2: h2,
    };
    results.push(summary);
    const fmtSeats = (snap) =>
      snap ? `You=${snap.seats.You.stacks} Sal=${snap.seats.Sal.stacks} Vince=${snap.seats.Vince.stacks} Donnie=${snap.seats.Donnie.stacks} pot=${snap.potStacks} net=${snap.netAccountedStacks}` : "none";
    console.log(
      `[${ok ? "PASS" : "FAIL"}] mode=${mode} seed=${seed} hands=${r.handsEnded} ticks=${r.tick} xrFrames=${r.xrFrames} mismatch=${r.stakesMismatchTicks} lost=${r.lostTicks} (${elapsedMs}ms)\n` +
        `  H1 before: ${fmtSeats(h1?.beforeSnapshot)} | winners=${h1?.winners?.join("+")} pot=${h1?.potPaidStacks} | after: ${fmtSeats(h1?.afterSnapshot)}\n` +
        `  H2 before: ${fmtSeats(h2?.beforeSnapshot)} | youAnte=${h2?.youAnteAtTick} dealt=${h2?.dealtAtTick} winners=${h2?.winners?.join("+")} pot=${h2?.potPaidStacks} | after: ${fmtSeats(h2?.afterSnapshot)}`,
    );
  }

  const info = await page.evaluate(() => window.emuTwoHands.info());
  const payload = {
    note: "Two-hand WebXR emulator run (controllers or tracked hands) on real game and real table; no fake API or device button shortcuts. Emulator is not a headset.",
    profile: info.profile,
    mode,
    seeds,
    errors,
    results,
  };
  if (outPath) {
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n");
    console.log(`Wrote ${outPath}`);
  }
  if (errors.length > 0) {
    console.error("Browser errors:", errors);
    failed = true;
  }
} finally {
  await browser.close();
  await server.close();
}

if (failed) process.exit(1);
