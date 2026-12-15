#!/usr/bin/env node
// npm run determinism -- [--full] [--tier rough] [--format 640x360] [--preset p] [--seed n]
// The repeatability proof (kit/05-ARCHITECTURE.md, Determinism and Tests):
//   1. a take made twice, on two fresh loads of the page, is the same text;
//   2. the same inputs give the same state at tick N whether the ticks ran one at a time or in one group;
//   3. frame B drawn after frame A equals frame B drawn alone on a fresh load;
//   4. a frame drawn alone equals the same frame drawn at the end of a run of frames;
//   5. a frame drawn twice in a row is the same picture.
// Pictures are compared byte for byte as PNG. --full repeats 3 to 5 at the preview tier (several samples
// a frame, so a leak from one frame's samples into the next would show).
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { args, formatOf, openPage, pngOf, now, seconds, record } from "./lib/page.mjs";
import { root, config, workDir } from "./lib/paths.mjs";
import { loadKeptTake, makeTakeInPage, sameTakes } from "./lib/takepieces.mjs";

const a = args();
const cfg = config();
const preset = a.flag("preset", "phase0.throw");
const seed = Number(a.flag("seed", cfg.seed));
const format = formatOf(a.flag("format", "640x360"), cfg);
const tiers = a.has("full") ? ["rough", "preview"] : [a.flag("tier", "rough")];
const frameA = Number(a.flag("a", "20"));
const frameB = Number(a.flag("b", "33"));
const stepsN = Number(a.flag("ticks", "97"));
const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const lines = [];
const checks = [];
const say = (ok, name, detail) => {
  checks.push({ name, pass: ok, detail });
  const line = `${ok ? "PASS" : "FAIL"}  ${name}: ${detail}`;
  lines.push(line);
  console.log(line);
};
const started = now();
const open = (tier) => openPage({ width: format.width, height: format.height, tier, seed, query: { preset } });
// The take stays in the page that made it and is read here in pieces (tools/lib/takepieces.mjs): the take of one
// whole hand is over 100 MB of text, and handed across in one piece it closed the page.
const makeTake = (page) => makeTakeInPage(page, { preset, seed });
const drawn = async (page, index) => sha(pngOf(await page.evaluate(async (i) => { await window.vrPoker.frame(i); return window.vrPoker.png(); }, index)));

let code = 0;
const pages = [];
try {
  for (const tier of tiers) {
    // Load one.
    const one = await open(tier);
    pages.push(one);
    if (tier === tiers[0]) {
      // 2. Ticks one at a time and in one group. Done before a take is loaded: step() lets go of the take.
      const [single, grouped] = await one.page.evaluate(({ seed, preset, n }) => {
        window.vrPoker.reset(seed, preset);
        for (let i = 0; i < n; i++) window.vrPoker.step(1);
        const x = JSON.stringify(window.vrPoker.state());
        window.vrPoker.reset(seed, preset);
        window.vrPoker.step(n);
        return [x, JSON.stringify(window.vrPoker.state())];
      }, { seed, preset, n: stepsN });
      say(single === grouped, "ticks one at a time and in one group", `${stepsN} ticks, state ${sha(single).slice(0, 12)} and ${sha(grouped).slice(0, 12)} (${single.length.toLocaleString("en-US")} characters)`);
    }
    const takeOne = await makeTake(one.page);
    await loadKeptTake(one.page);
    const aThenB = [await drawn(one.page, frameA), await drawn(one.page, frameB)];
    const run = [];
    for (let i = frameB - 3; i <= frameB; i++) run.push(await drawn(one.page, i));
    const twice = await drawn(one.page, frameB);
    await one.close();

    // Load two, fresh.
    const two = await open(tier);
    pages.push(two);
    const takeTwo = await makeTake(two.page);
    if (tier === tiers[0]) say(sameTakes(takeOne, takeTwo), "a take made twice on two fresh loads", `${takeOne.ticks} ticks, ${takeOne.bytes.toLocaleString("en-US")} characters, sha256 ${takeOne.sha256} and ${takeTwo.sha256}`);
    await loadKeptTake(two.page);
    const alone = await drawn(two.page, frameB);
    await two.close();

    const where = `tier ${tier}, ${format.width}x${format.height}`;
    say(aThenB[1] === alone, `frame ${frameB} after frame ${frameA} equals frame ${frameB} on a fresh load`, `${where}, PNG ${aThenB[1].slice(0, 12)} and ${alone.slice(0, 12)}`);
    say(run[run.length - 1] === alone, `frame ${frameB} at the end of a run equals the frame drawn alone`, `${where}, run ${frameB - 3} to ${frameB}, PNG ${run[run.length - 1].slice(0, 12)} and ${alone.slice(0, 12)}`);
    say(twice === alone, `frame ${frameB} drawn twice in a row`, `${where}, PNG ${twice.slice(0, 12)} and ${alone.slice(0, 12)}`);
    say(aThenB[0] !== aThenB[1], `frames ${frameA} and ${frameB} are different pictures`, `${where}, so the comparison is not of two blank frames`);
  }
} catch (e) {
  code = 1;
  console.error(`Determinism failed to run: ${e.message}`);
} finally {
  for (const p of pages) await p.close();
}
if (checks.some((c) => !c.pass)) code = 1;
const out = join(workDir("determinism"), "determinism.json");
writeFileSync(out, JSON.stringify(record({ what: "determinism", preset, seed, format, tiers, frameA, frameB, ticks: stepsN, seconds: seconds(started), pass: code === 0, checks }), null, 2) + "\n");
console.log(`${code === 0 ? "Determinism: every check passed" : "Determinism: FAILED"} in ${seconds(started).toFixed(0)} s. Record: ${relative(root, out)}`);
process.exit(code);
