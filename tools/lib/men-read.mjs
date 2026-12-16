#!/usr/bin/env node
// node tools/lib/men-read.mjs [--block vince-body,donnie-head] [--preset night.first] [--seed 1987] [--tier rough]
// WHAT THE PAGE SAYS OF THE MEN AND THE STAND-INS, READ IN A BROWSER (B8065). Opens a built copy of the page in
// capture and prints `info().men` and `info().standInStatus` in one line. With --block, every request whose
// address holds one of the given words is refused before the page loads (a built file that does not come), and
// the run passes only if the page then says of that man "stand-in" with a reason, and of no other man.
// Exit 0: with no --block, all three men are named; with --block, exactly the blocked men are said to have
// fallen back. Exit 1 otherwise. Nothing here is a judgment of a picture.
import { existsSync } from "node:fs";
import { args } from "./page.mjs";
import { config } from "./paths.mjs";
import { frozenSite, serveDirs } from "./frozen.mjs";
import { launch } from "./browser.mjs";
import { drawnWords } from "./words.mjs";

export const MEN = ["Sal", "Vince", "Donnie"];
/** The men a list of blocked words names ("vince-body" names Vince). */
export const menBlocked = (words) => MEN.filter((m) => words.some((w) => w.toLowerCase().includes(m.toLowerCase())));
/** The faults of what the page said, against what was blocked. [] is a pass. */
export const faultsOf = (men, status, blocked) => {
  const faults = [];
  for (const m of MEN) {
    const said = men?.[m];
    if (!said) faults.push(`the page does not name ${m} in info().men`);
    else if (blocked.includes(m) && said.drawn !== "stand-in") faults.push(`${m}'s file was refused and the page says "${said.drawn}"`);
    else if (blocked.includes(m) && !said.why) faults.push(`${m} fell back and the page gives no reason`);
    else if (!blocked.includes(m) && said.drawn !== "built") faults.push(`${m}'s files were served and the page says "${said.drawn}"${said.why ? ` (${said.why})` : ""}`);
  }
  const fell = (status?.fellBack ?? []).map((f) => f.man).sort();
  const want = blocked.map((m) => m.toLowerCase()).sort();
  if (!status) faults.push("the page gives no info().standInStatus");
  else if (JSON.stringify(fell) !== JSON.stringify(want)) faults.push(`standInStatus.fellBack is [${fell.join(", ")}], the refused men are [${want.join(", ")}]`);
  return faults;
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const a = args();
  const words = String(a.flag("block", "")).split(",").map((w) => w.trim()).filter(Boolean);
  const tier = a.flag("tier", "rough");
  const preset = a.flag("preset", "night.first");
  const seed = Number(a.flag("seed", config().seed));
  const site = await frozenSite();
  const served = await serveDirs([site.dir, site.publicDir].filter((d) => existsSync(d)));
  const { browser, page, consoleLines } = await launch({ width: 640, height: 360 });
  let code = 1;
  try {
    let refused = 0;
    if (words.length) await page.route((url) => words.some((w) => url.pathname.includes(w)), (route) => (refused++, route.abort()));
    const q = new URLSearchParams({ mode: "capture", tier, w: "640", h: "360", preset, seed: String(seed) });
    await page.goto(`${served.address}?${q}`, { waitUntil: "load" });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 600000 });
    const said = await page.evaluate(async () => {
      await window.vrPoker.ready;
      await window.vrPoker.still("room.v1", 0);
      const i = window.vrPoker.info();
      return { men: i.men ?? null, status: i.standInStatus ?? null, units: i.standInUnits ?? null, drawn: window.vrPoker.drawn() };
    });
    const blocked = menBlocked(words);
    console.log(`Preset ${preset}, seed ${seed}, tier ${tier}. Refused: ${words.length ? `${words.join(", ")} (${refused} requests)` : "nothing"}.`);
    console.log(drawnWords(said.men, said.status));
    console.log(`drawn(): ${JSON.stringify(said.drawn)}. standInUnits: ${JSON.stringify(said.units)}.`);
    const faults = faultsOf(said.men, said.status, blocked);
    for (const f of faults) console.log(`FAIL: ${f}`);
    if (!faults.length) console.log(`PASS: the page names all three men${blocked.length ? ` and says ${blocked.join(" and ")} fell back, with the reason` : ", each drawn from his built files"}.`);
    code = faults.length ? 1 : 0;
  } catch (e) {
    console.error(`The read failed: ${e.message}`);
    for (const l of consoleLines.slice(-8)) console.error("  page " + l);
  } finally {
    await browser.close().catch(() => {});
    await served.close().catch(() => {});
  }
  process.exit(code);
}
