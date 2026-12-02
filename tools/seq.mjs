#!/usr/bin/env node
// npm run seq -- [--take FILE.take.json | --preset p [--seed n]] [--from i] [--to i] [--every n] [--count n]
//                [--view eyes] [--tier preview] [--format preview|WIDTHxHEIGHT] [--diagnostic name]
//                [--name NAME] [--sheet] [--cols n]
// Run it as: node tools/seq.mjs --preset phase0.throw --every 6 --sheet
// Runs of frames from a take: each frame drawn alone in capture, in order, as PNG files
// (kit/05-ARCHITECTURE.md, The helper commands; Previews and clips). Motion is judged from these when no
// reviewer can watch video (kit/shared/quality-bar.md, rule 32). Frames go to out/work/seq/<name>/ with one
// record, seq.json; --sheet also draws them in a row on one labelled sheet through tools/sheet.mjs.
// Free disk is checked against work.freeDiskGb before a frame is written.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
import { UsageError, main, parse, whole, sha256, sha256Of, shown, safeName, needDisk, recordOf, writeJson, config, at } from "./lib/cli.mjs";

export const USAGE = "Usage: node tools/seq.mjs [--take FILE | --preset p [--seed n]] [--from i] [--to i] [--every n] [--count n] [--view v] [--tier t] [--format f] [--diagnostic d] [--name NAME] [--sheet] [--cols n]";

/** Which frames a run holds. Pure. `to` is the last frame, included; `count` spreads that many evenly. */
export const seqFrames = ({ frames, from = 0, to = null, every = null, count = null }) => {
  if (!Number.isInteger(frames) || frames < 1) throw new Error("The take has no frames.");
  const last = to === null ? frames - 1 : to;
  if (from > last) throw new UsageError(`--from ${from} is after --to ${last}.`);
  if (last > frames - 1) throw new UsageError(`--to ${last} is past the last frame of the take, ${frames - 1}.`);
  if (every !== null && count !== null) throw new UsageError("Give --every or --count, not both.");
  if (count !== null) {
    if (count === 1) return [from];
    const list = [];
    for (let k = 0; k < count; k++) list.push(Math.round(from + (k * (last - from)) / (count - 1)));
    return [...new Set(list)];
  }
  const step = every ?? 1;
  const list = [];
  for (let i = from; i <= last; i += step) list.push(i);
  return list;
};

export const frameFile = (i) => `f${String(i).padStart(5, "0")}.png`;

const run = async (argv) => {
  const o = parse(argv, { valued: ["take", "preset", "seed", "from", "to", "every", "count", "view", "tier", "format", "diagnostic", "name", "cols"], switches: ["sheet"] });
  if (o._.length) throw new UsageError(`Unknown word ${o._[0]}.`);
  if (o.take && (o.preset || o.seed)) throw new UsageError("Give --take, or --preset with --seed, not both.");
  const cfg = config();
  const tier = o.tier ?? "preview";
  if (!cfg.tiers[tier]) throw new UsageError(`No tier is named ${tier}. The tiers are ${Object.keys(cfg.tiers).join(", ")}.`);
  const from = o.from ? whole(o.from, "from") : 0;
  const to = o.to ? whole(o.to, "to") : null;
  const every = o.every ? whole(o.every, "every", 1) : null;
  const count = o.count ? whole(o.count, "count", 1) : null;
  const cols = o.cols ? whole(o.cols, "cols", 1, 24) : null;
  if (every !== null && count !== null) throw new UsageError("Give --every or --count, not both.");
  const seed = o.seed ? whole(o.seed, "seed") : cfg.seed;
  const preset = o.preset ?? "phase0.throw";
  const view = o.view ?? "eyes";
  const diagnostic = o.diagnostic ?? "none";
  if (o.take && !existsSync(o.take)) throw new Error(`Take not found: ${o.take}`);
  const { formatOf, openPage, pngOf, now, seconds } = await import("./lib/page.mjs");
  let format;
  try {
    format = formatOf(o.format ?? "preview", cfg);
  } catch (e) {
    throw new UsageError(e.message);
  }
  const freeGb = needDisk(cfg);
  const takeText = o.take ? readFileSync(resolve(o.take), "utf8") : null;
  const started = now();
  const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed, query: { preset } });
  try {
    const info = await page.evaluate(() => window.vrPoker.info());
    const made = await page.evaluate(async ({ takeText, preset, seed }) => {
      const text = takeText ?? (await window.vrPoker.makeTake({ preset, seed })).text;
      const loaded = await window.vrPoker.loadTake(text);
      return { text, frames: loaded.frames };
    }, { takeText, preset, seed });
    const take = JSON.parse(made.text);
    const takeSha256 = sha256(made.text);
    const list = seqFrames({ frames: made.frames, from, to, every, count });
    const name = safeName(o.name ?? `${o.take ? basename(o.take).replace(/\.take\.json$/, "") : `${take.preset}.s${take.seed}`}.${view}.${tier}.${format.width}x${format.height}${diagnostic === "none" ? "" : "." + diagnostic}.f${list[0]}-${list[list.length - 1]}.n${list.length}`);
    const dir = join(at("out", "work", "seq"), name);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    if (diagnostic !== "none") await page.evaluate((d) => window.vrPoker.setDiagnostic(d), diagnostic);
    const files = [];
    for (const i of list) {
      const dataUrl = await page.evaluate(({ view, i }) => window.vrPoker.still(view, i), { view, i });
      const file = join(dir, frameFile(i));
      const bytes = pngOf(dataUrl);
      writeFileSync(file, bytes);
      files.push({ frame: i, second: i / take.clock.captureFps, file: frameFile(i), bytes: bytes.length, sha256: sha256(bytes) });
    }
    let sheet = null;
    if (o.sheet) {
      sheet = join(dir, "sheet.png");
      const labels = files.map((f) => `frame ${f.frame}, ${f.second.toFixed(2)} s`);
      const r = spawnSync(process.execPath, [at("tools", "sheet.mjs"), "--out", sheet, "--title", `${take.preset}, seed ${take.seed}, ${view}, ${tier}: frames ${list[0]} to ${list[list.length - 1]} of ${made.frames}, in order`, "--labels", labels.join("|"), ...(cols ? ["--cols", String(cols)] : []), ...files.map((f) => join(dir, f.file))], { encoding: "utf8" });
      if (r.status !== 0) throw new Error(`the sheet could not be drawn: ${(r.stderr || r.stdout || "").trim().split("\n")[0]}`);
    }
    const stats = await page.evaluate(() => window.vrPoker.stats()).catch(() => null);
    writeJson(join(dir, "seq.json"), await recordOf(import.meta.url, {
      what: "seq", name, take: { preset: take.preset, seed: take.seed, sha256: takeSha256, file: o.take ? resolve(o.take) : null, frames: made.frames, captureFps: take.clock.captureFps },
      view, tier, samples: info.samples, format, diagnostic, from: list[0], to: list[list.length - 1], every, count: list.length,
      drawnAlone: true, seconds: seconds(started), freeDiskGb: freeGb, renderer: info.renderer, standIns: info.standIns, stats, frames: files, sheet: sheet ? { file: "sheet.png", sha256: sha256Of(sheet) } : null,
    }, { browser: true }));
    console.log(`Seq: ${shown(dir)}, ${list.length} frames (${list[0]} to ${list[list.length - 1]} of ${made.frames}) of take ${take.preset} seed ${take.seed} (${takeSha256.slice(0, 12)}), view ${view}, tier ${tier}, ${format.width}x${format.height}, in ${seconds(started).toFixed(1)} s with the page load.`);
    if (sheet) console.log(`Sheet: ${shown(sheet)}`);
    return 0;
  } catch (e) {
    for (const l of consoleLines.slice(-8)) console.error("  page " + l);
    throw e;
  } finally {
    await close();
  }
};

await main(import.meta.url, "Seq", USAGE, run);
