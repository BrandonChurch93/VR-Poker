#!/usr/bin/env node
// node tools/reviewmenu.mjs [--address URL] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 18: "The review menu | Every address parameter of `kit/05-ARCHITECTURE.md`, Modes,
// works with the example in `README.md`; a bad value is repaired with a console note | Test report".
//
// The parameters are read from the kit's own sentence and the examples from README.md's own table. With no
// --address it serves this tree's dist as `npm run build` leaves it (tools/lib/builtsite.mjs) from this
// machine; with one it opens that address. One fresh browser. Each example is opened as it is written, a "?"
// and the one parameter, so the page is the visitor's own (live play), and what the page took is read from
// it: `vrPoker.info()` for tier, seed, preset, captions and view; for stats the page's meter and, once
// seated, the note under the picture; and
// for cards, line and gag the night is started by a real click on "Sit down" and stepped by ticks, then read
// from `vrPoker.state()`. Then five bad values are opened and the console is read for the game's own note.
// It writes <out>/reviewmenu.json and a report <out>/reviewmenu.md. Exit 0 only when every line passes. A
// build served from this machine is not the live address.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, closeBrowser, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { UsageError, main, parse, shown, oneLine } from "./lib/cli.mjs";
import { at, machine, mountainTime, commit, dirty, workDir, config as readConfig } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { kitParameters, readmeExamples, valueIn, reviewLines, lastLine } from "./lib/reviewmenu-plan.mjs";

export const USAGE = "Usage: node tools/reviewmenu.mjs [--address URL] [--out DIR]";

/** The bad values tried: a name one letter off, a seed that is no number, a switch that is neither on nor off. */
export const BAD = [
  { name: "tier", given: "ruogh" },
  { name: "seed", given: "abc" },
  { name: "preset", given: "hand.whol" },
  { name: "view", given: "standin" },
  { name: "captions", given: "maybe" },
];
const usedOf = { tier: (i) => i.tier, seed: (i) => i.seed, preset: (i) => i.preset, view: (i) => i.diagnostic, captions: (i) => (i.captions ? 1 : 0) };

const run = async (argv) => {
  const o = parse(argv, { valued: ["address", "out"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const config = readConfig();
  const hz = config.clock.tickHz;
  const { readCards } = await fromSrc("core", "address.ts");
  const { SHOP_GAGS } = await fromSrc("shop", "gags.ts");
  const outDir = o.out ? resolve(o.out) : workDir("reviewmenu");
  mkdirSync(outDir, { recursive: true });
  const kit = kitParameters(readFileSync(at("kit", "05-ARCHITECTURE.md"), "utf8"));
  const readme = readmeExamples(readFileSync(at("README.md"), "utf8"));

  let served = null;
  let address = o.address;
  let from = `the address ${o.address}`;
  if (!address) {
    const site = builtSite();
    served = await serveDirs([site.dir]);
    address = served.address;
    from = builtWords(site, `${commit()}${dirty() ? " with changes not committed" : ""}`);
  }
  const urlOf = (example) => {
    const u = new URL(address);
    for (const [k, v] of new URLSearchParams(example.replace(/^\?/, ""))) u.searchParams.set(k, v);
    return u.href;
  };

  const { browser, page } = await launch({ width: 1280, height: 720, frameLimit: true });
  page.setDefaultTimeout(180000);
  let notes = [];
  let errors = [];
  page.on("console", (m) => {
    if (m.type() === "warning" && /^VR Poker: /.test(m.text())) notes.push(m.text());
  });
  page.on("pageerror", (e) => errors.push(oneLine(e)));

  /** Opens one address and reads what the page says of itself. `after`: more to read, given the page. */
  const open = async (example, name, after, waitMs = 180000) => {
    notes = [];
    errors = [];
    const read = { asked: urlOf(example) };
    const t0 = Date.now();
    try {
      await page.goto(read.asked, { waitUntil: "load", timeout: 120000 });
      await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: waitMs });
      await page.evaluate(() => window.vrPoker.ready);
      await page.waitForFunction(() => typeof window.vrPoker.info === "function" && document.body.dataset.page === "first", null, { timeout: waitMs });
      if (after) await after(read);
      read.info = await page.evaluate(() => {
        const i = window.vrPoker.info();
        return { tier: i.tier, sceneTier: i.sceneTier ?? null, seed: i.seed, preset: i.preset, captions: i.captions, diagnostic: i.diagnostic, mode: i.mode };
      });
      if (usedOf[name]) read.used = usedOf[name](read.info);
      read.meterShown = await page.evaluate(() => {
        const n = document.getElementById("stats");
        const r = n ? n.getBoundingClientRect() : null;
        return !!n && !n.hidden && !!r && r.width > 0 && r.height > 0 && getComputedStyle(n).display !== "none";
      });
    } catch (e) {
      read.failed = oneLine(e);
    }
    read.seconds = Math.round((Date.now() - t0) / 100) / 10;
    read.notes = notes.slice();
    read.errors = errors.slice();
    return read;
  };
  const sit = async () => {
    await page.waitForFunction(() => document.getElementById("sit") && document.getElementById("sit").disabled !== true);
    await page.click("#sit");
    await page.waitForFunction(() => window.vrPoker.seated());
  };
  const step = (n) => page.evaluate((k) => void window.vrPoker.step(k), n);

  const afters = {
    stats: async (read) => {
      const box = (id) =>
        page.evaluate((name) => {
          const n = document.getElementById(name);
          const r = n ? n.getBoundingClientRect() : null;
          return { shown: !!n && !n.hidden && !!r && r.width > 0 && r.height > 0 && getComputedStyle(n).display !== "none", text: n ? (n.textContent ?? "") : "" };
        }, id);
      // The meter counts frames: it says a cost once a few have been drawn.
      await page.waitForFunction(() => /ms a frame/.test(document.getElementById("stats")?.textContent ?? ""), null, { timeout: 120000 }).catch(() => {});
      const meter = await box("stats");
      await page.screenshot({ path: join(outDir, "review.stats.png") });
      read.still = shown(join(outDir, "review.stats.png"));
      await sit();
      await step(1);
      await page.waitForFunction(() => /^tick \d+, seed \d+, \d+ draws/m.test(document.getElementById("note")?.textContent ?? "") && document.body.dataset.page === "seated", null, { timeout: 120000 }).catch(() => {});
      read.stats = { meter, note: await box("note") };
      await page.screenshot({ path: join(outDir, "review.stats.seated.png") });
      read.stillSeated = shown(join(outDir, "review.stats.seated.png"));
    },
    cards: async (read, value) => {
      const wanted = readCards(value).cards;
      await sit();
      // The made-up player plays the visitor's moves, so that a hand is dealt with nobody at the mouse.
      await page.evaluate(() => void window.vrPoker.setAutoplay(true));
      const limit = 120 * hz;
      let held = [];
      let ticks = 0;
      let tick = 0;
      while (ticks < limit && held.length !== 5) {
        await step(30);
        ticks += 30;
        ({ held, tick } = await page.evaluate(() => {
          const w = window.vrPoker.state();
          return { held: (w.game.view?.seats.You.cards ?? []).map((c) => ({ rank: c.rank, suit: c.suit })), tick: w.tick };
        }));
      }
      read.cards = { wanted: wanted.map((c) => ({ rank: c.rank, suit: c.suit })), held, ticks, tick };
    },
    line: async (read, value) => {
      await sit();
      await step(1);
      read.line = await page.evaluate((id) => {
        const w = window.vrPoker.state();
        const l = w.talk.started.find((x) => x.lineId === id);
        return { started: !!l, tick: l ? l.startTick : null, now: w.tick };
      }, value);
    },
    gag: async (read, value) => {
      const gag = SHOP_GAGS[value];
      const buys = gag ? [...new Set(gag.steps.filter((st) => st.press.startsWith("shop.buy:")).map((st) => st.press.slice("shop.buy:".length)))] : [];
      await sit();
      const total = Math.max(120, gag ? Math.ceil(gag.seconds * hz) : 0);
      const inShop = new Set();
      let ticks = 0;
      while (ticks < total && !(buys.length && buys.every((b) => inShop.has(b)))) {
        await step(30);
        ticks += 30;
        for (const item of await page.evaluate(() => {
          const s = window.vrPoker.state().shop;
          return [...s.orders.map((x) => x.item), ...(s.serve ? [s.serve.item] : []), ...s.bought.map((x) => x.item)];
        }))
          inShop.add(item);
      }
      read.gag = { buys, inShop: [...inShop], ticks, gagSeconds: gag ? gag.seconds : null };
    },
  };

  const r = { kit, readme, reads: {}, bad: [] };
  try {
    for (const name of kit) {
      const row = readme.find((x) => x.name === name);
      const value = row ? valueIn(row.example, name) : null;
      if (!row || value === null) continue;
      // The film tier's first picture is slow on a machine with no graphics card: it is given time.
      r.reads[name] = await open(row.example, name, afters[name] ? (read) => afters[name](read, value) : null, name === "tier" ? 1800000 : 180000);
      console.log(`${row.example}: ${r.reads[name].failed ? `failed: ${r.reads[name].failed}` : "read"} (${r.reads[name].seconds} s)`);
    }
    // The meter without stats in the address: read on the first other example that opened.
    const other = Object.entries(r.reads).find(([name, read]) => name !== "stats" && !read.failed);
    if (r.reads.stats?.stats && other) r.reads.stats.stats.without = { shown: other[1].meterShown, example: other[1].asked };
    for (const b of BAD) {
      const example = `?${b.name}=${b.given}`;
      const read = await open(example, b.name, null);
      r.bad.push({ ...b, example, read });
      console.log(`${example}: ${read.failed ? `failed: ${read.failed}` : "read"} (${read.seconds} s)`);
    }
  } catch (e) {
    r.failed = oneLine(e);
  } finally {
    await closeBrowser(browser);
    if (served) await served.close().catch(() => {});
  }
  const lines = reviewLines(r);
  const record = {
    what: "kit/09-QA-GAUNTLET.md, row 18: the review menu",
    label: "MEASURED on this machine by tools/reviewmenu.mjs",
    when: mountainTime(),
    commit: commit() + (dirty() ? "+changes" : ""),
    from,
    liveAddress: Boolean(o.address),
    machine: machine(),
    browser: browserVersion(),
    stills: Object.values(r.reads).flatMap((x) => [x.still, x.stillSeated]).filter(Boolean),
    lines,
    last: lastLine(lines),
    read: r,
  };
  writeFileSync(join(outDir, "reviewmenu.json"), JSON.stringify(record, null, 1) + "\n");
  const md = [`# The review menu, commit ${record.commit}`, "", `\`node tools/reviewmenu.mjs\` on ${record.when}; ${from}. The parameters are the kit's (${kit.join(", ")}); each example is README.md's own, opened as written.`, "", ...lines.map((l) => `- ${l.state}: ${l.name}: ${l.words}`), "", `**${record.last}**`, ""];
  writeFileSync(join(outDir, "reviewmenu.md"), md.join("\n"));
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  console.log(record.last);
  console.log(`Written ${shown(join(outDir, "reviewmenu.md"))}`);
  return record.last.startsWith("Review menu: PASS") ? 0 : 1;
};

await main(import.meta.url, "Review menu", USAGE, run);
