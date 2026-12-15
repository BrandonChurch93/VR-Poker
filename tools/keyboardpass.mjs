#!/usr/bin/env node
// node tools/keyboardpass.mjs [--address URL] [--seed N] [--out DIR]
// kit/09-QA-GAUNTLET.md, row 17: "The page by keyboard only | Every control reached and worked; each has an
// accessible name and shows focus; no surface pure black or pure white; no em dash or exclamation point in
// `src/copy.ts` | Test report".
//
// With no --address it serves this tree's dist as `npm run build` leaves it (tools/lib/builtsite.mjs) from
// this machine; with one it opens that address. The page runs the game's own start code. One fresh browser, and NO mouse: every
// input is a key. Tab walks the first view; Enter opens How to play and Escape closes it; Space opens Credits
// and Enter on its Close closes it; Enter on "Sit down" seats the player; in the seat W, then H opens the help
// on the watch and L held leaves the table (the mouse hands' own keys, src/hands/mouse-keys.json). At each
// stop it reads the focused control's name and focus ring and every colour of every shown part of the page.
// It writes <out>/keyboardpass.json, a report <out>/keyboardpass.md and five stills. Exit 0 only when every
// line passes. A build served from this machine is not the live address.
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, closeBrowser, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { UsageError, main, parse, whole, shown, oneLine } from "./lib/cli.mjs";
import { at, machine, mountainTime, commit, dirty, workDir, config as readConfig } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { keyboardLines, lastLine, copyFaults, stringsOf } from "./lib/keyboardpass-plan.mjs";

export const USAGE = "Usage: node tools/keyboardpass.mjs [--address URL] [--seed N] [--out DIR]";

/** What the page shows now, read in one go (as tests/page.test.ts reads it). */
const readPage = () => {
  const isShown = (e) => {
    const r = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none";
  };
  // The name a screen reader says: aria-label, else the texts aria-labelledby names, else a button's or link's
  // own words, else a field's label. A card or region with neither aria attribute has no name.
  const nameOf = (c) => {
    const label = c.getAttribute("aria-label");
    if (label && label.trim()) return label.trim();
    const by = c.getAttribute("aria-labelledby");
    if (by) return by.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim();
    if (c.matches("button, a, summary")) return (c.textContent ?? "").trim();
    if (c.matches("input, select, textarea")) return [...(c.labels ?? [])].map((l) => l.textContent ?? "").join(" ").trim();
    return "";
  };
  // A control inside a card is named with its card, so the two Close buttons are two controls.
  const idOf = (c) => {
    const own = c.id || c.className || c.tagName.toLowerCase();
    const card = c.closest("dialog");
    return card && card !== c ? `${card.id} ${own}` : own;
  };
  const a = document.activeElement;
  const focus = a && a !== document.body ? getComputedStyle(a) : null;
  const open = [...document.querySelectorAll("dialog[open]")];
  const scope = open.length ? open[open.length - 1] : document;
  const controls = [...scope.querySelectorAll("button, a[href], input, select, textarea, [tabindex]")].filter(isShown);
  const pure = [];
  for (const e of [document.documentElement, ...document.querySelectorAll("body, body *")]) {
    if (e !== document.documentElement && !isShown(e)) continue;
    // The picture's own container and its colour definitions paint nothing themselves.
    if (["svg", "defs", "radialGradient", "stop"].includes(e.tagName)) continue;
    const s = getComputedStyle(e);
    for (const name of ["color", "backgroundColor", "borderTopColor", "outlineColor", "fill", "stroke"]) {
      const v = s[name];
      if (/^rgb\((0, 0, 0|255, 255, 255)\)$/.test(v) && !(name.startsWith("border") && s.borderTopWidth === "0px") && !(name === "outlineColor" && s.outlineStyle === "none") && !((name === "fill" || name === "stroke") && !(e instanceof SVGElement)))
        pure.push(`${e.tagName.toLowerCase()}#${e.id} ${name} ${v}`);
    }
  }
  const sit = document.getElementById("sit");
  const view = document.getElementById("view");
  return {
    state: document.body.dataset.page ?? null,
    active: a && a !== document.body ? { id: idOf(a), name: nameOf(a), ring: focus ? { style: focus.outlineStyle, width: focus.outlineWidth, colour: focus.outlineColor } : null, inDialog: a.closest("dialog")?.id ?? null } : null,
    controls: controls.map((c) => ({ id: idOf(c), name: nameOf(c) })),
    openDialogs: open.map((d) => d.id),
    sitShown: !!sit && isShown(sit),
    sitDisabled: !!sit && sit.disabled === true,
    canvasShown: !!view && isShown(view),
    pure,
  };
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["address", "seed", "out"] });
  if (o._.length) throw new UsageError(`Not understood: ${o._.join(" ")}`);
  const config = readConfig();
  const { copy } = await fromSrc("copy.ts");
  const outDir = o.out ? resolve(o.out) : workDir("keyboardpass");
  mkdirSync(outDir, { recursive: true });
  const hz = config.clock.tickHz;
  const ticksOf = (seconds) => Math.max(1, Math.round(seconds * hz));

  let served = null;
  let address = o.address;
  let from = `the address ${o.address}`;
  if (!address) {
    const site = builtSite();
    served = await serveDirs([site.dir]);
    address = served.address;
    from = builtWords(site, `${commit()}${dirty() ? " with changes not committed" : ""}`);
  }
  const url = new URL(address);
  if (o.seed !== undefined) url.searchParams.set("seed", String(whole(o.seed, "seed")));

  const { browser, page, consoleLines } = await launch({ width: 1280, height: 720, frameLimit: true });
  page.setDefaultTimeout(180000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(oneLine(e)));
  const keys = [];
  const press = async (...names) => {
    for (const k of names) {
      keys.push(k);
      await page.keyboard.press(k);
    }
  };
  const read = () => page.evaluate(readPage);
  const stills = [];
  const still = async (name) => {
    const file = join(outDir, `keyboard.${name}.png`);
    await page.screenshot({ path: file });
    stills.push(shown(file));
  };
  const r = { first: { controls: [], tabbed: [] }, dialogs: [], sit: null, seat: null, pure: [], errors };
  try {
    await page.goto(url.href, { waitUntil: "load", timeout: 120000 });
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready);
    await page.evaluate(() => window.vrPoker.ready);
    await page.waitForFunction(() => document.body.dataset.page === "first" && document.getElementById("sit") && document.getElementById("sit").disabled !== true);
    let p = await read();
    r.first.controls = p.controls;
    r.pure.push({ where: "the first view", found: p.pure });
    await still("first");

    // Tab walks the first view, twice round, so a control that the first round skips is seen missing.
    for (let i = 0; i < p.controls.length * 2 + 2; i++) {
      await press("Tab");
      const a = (await read()).active;
      if (a) r.first.tabbed.push({ id: a.id, name: a.name, ring: a.ring });
    }
    /** Tab until the focus is on `id`; false if a whole round does not reach it. */
    const tabTo = async (id, key = "Tab") => {
      for (let i = 0; i < 12; i++) {
        if ((await read()).active?.id === id) return true;
        await press(key);
      }
      return (await read()).active?.id === id;
    };
    /** Opens a card with `key` on its button, walks it with Tab, closes it. */
    const card = async ({ opener, key, closeBy }) => {
      const d = { opener, key, opened: false, focusInside: false, controls: [], closedBy: closeBy === "Escape" ? "Escape" : "Enter on its Close", closed: false, focusBack: false };
      r.dialogs.push(d);
      if (!(await tabTo(opener))) return;
      await press(key);
      let q = await read();
      d.opened = q.openDialogs.length === 1;
      d.dialog = q.openDialogs[0] ?? null;
      if (!d.opened) return;
      d.focusInside = q.active?.inDialog === d.dialog;
      r.pure.push({ where: `the card ${d.dialog}`, found: q.pure });
      await still(d.dialog);
      const seen = [];
      if (q.active?.inDialog) seen.push({ id: q.active.id, name: q.active.name, ring: q.active.ring });
      for (let i = 0; i < q.controls.length * 2 + 2; i++) {
        await press("Tab");
        const a = (await read()).active;
        if (a?.inDialog === d.dialog && !seen.some((s) => s.id === a.id && s.name === a.name)) seen.push({ id: a.id, name: a.name, ring: a.ring });
      }
      d.controls = seen;
      d.shownInside = q.controls;
      if (closeBy === "Escape") await press("Escape");
      else {
        for (let i = 0; i < 12 && !/(^| )close$/.test((await read()).active?.id ?? ""); i++) await press("Tab");
        await press("Enter");
      }
      q = await read();
      d.closed = q.openDialogs.length === 0;
      d.focusBack = q.active?.id === opener;
    };
    await card({ opener: "how-open", key: "Enter", closeBy: "Escape" });
    await card({ opener: "credits-open", key: "Space", closeBy: "close" });

    // "Sit down" by Enter.
    r.sit = { key: "Enter", seated: false, state: null, canvasShown: false, controls: [] };
    if (await tabTo("sit", "Shift+Tab")) {
      await press("Enter");
      await page.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 180000 }).catch(() => {});
      r.sit.seated = await page.evaluate(() => window.vrPoker.seated());
      p = await read();
      r.sit.state = p.state;
      r.sit.canvasShown = p.canvasShown;
      r.sit.controls = p.controls.map((c) => ({ ...c, ring: null }));
      r.pure.push({ where: "the seated page", found: p.pure });
      await still("seated");
    }
    // In the seat: the mouse hands' own keys. W brings the watch up, H presses it, L held leaves.
    if (r.sit.seated) {
      const step = (n) => page.evaluate((k) => void window.vrPoker.step(k), n);
      const ui = () =>
        page.evaluate(() => {
          const w = window.vrPoker.state();
          const v = w.game.view;
          return { tick: w.tick, helpOpen: Boolean(w.ui && w.ui.helpOpen), nightOver: Boolean(v && v.nightOver), reason: v ? v.nightEndReason : null };
        });
      const key = async (code) => {
        keys.push(code);
        await page.keyboard.down(code);
        await step(3);
        await page.keyboard.up(code);
        await step(1);
      };
      await step(ticksOf(1));
      await key("KeyW");
      await step(ticksOf(1));
      await key("KeyH");
      await step(ticksOf(1.5));
      const helped = await ui();
      await still("help");
      keys.push("KeyL held");
      await page.keyboard.down("KeyL");
      await step(ticksOf(2.2));
      await page.keyboard.up("KeyL");
      await step(ticksOf(1.5));
      let left = await ui();
      for (let i = 0; i < 20 && !left.nightOver; i++) {
        await step(60);
        left = await ui();
      }
      // The page hears of the night's end on its own next frame.
      await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
      p = await read();
      for (let i = 0; i < 20 && p.state !== "first"; i++) {
        await step(30);
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
        p = await read();
      }
      r.seat = { helpOpen: helped.helpOpen, helpTick: helped.tick, left: left.nightOver, reason: left.reason, leftTick: left.tick, stateAfter: p.state, focusAfter: p.active?.id ?? null, sitShown: p.sitShown };
      await still("left");
    }
  } catch (e) {
    r.failed = oneLine(e);
  } finally {
    await closeBrowser(browser);
    if (served) await served.close().catch(() => {});
  }
  r.copy = copyFaults(copy, readFileSync(at("src", "copy.ts"), "utf8"));
  r.copyStrings = stringsOf(copy).length;
  const lines = keyboardLines(r);
  const record = {
    what: "kit/09-QA-GAUNTLET.md, row 17: the page by keyboard only",
    label: "MEASURED on this machine by tools/keyboardpass.mjs",
    when: mountainTime(),
    commit: commit() + (dirty() ? "+changes" : ""),
    from,
    liveAddress: Boolean(o.address),
    machine: machine(),
    browser: browserVersion(),
    keys,
    stills,
    lines,
    last: lastLine(lines),
    read: r,
    console: consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(0, 10),
  };
  writeFileSync(join(outDir, "keyboardpass.json"), JSON.stringify(record, null, 1) + "\n");
  const md = [`# The page by keyboard only, commit ${record.commit}`, "", `\`node tools/keyboardpass.mjs\` on ${record.when}; ${from}. Keys pressed, in order: ${keys.join(", ")}. No mouse was used.`, "", ...lines.map((l) => `- ${l.state}: ${l.name}: ${l.words}`), "", `**${record.last}**`, "", `Stills: ${stills.join(", ")}.`, ""];
  writeFileSync(join(outDir, "keyboardpass.md"), md.join("\n"));
  for (const l of lines) console.log(`${l.state}  ${l.name}: ${l.words}`);
  console.log(record.last);
  console.log(`Written ${shown(join(outDir, "keyboardpass.md"))}`);
  return record.last.startsWith("Keyboard pass: PASS") ? 0 : 1;
};

await main(import.meta.url, "Keyboard pass", USAGE, run);
