#!/usr/bin/env node
// THE GAME INSIDE ANOTHER SITE'S FRAME (kit/05-ARCHITECTURE.md, Hosting and the live address: "whether the game
// is the top page or sits inside a frame, and whether the feature is allowed there"; kit/09-QA-GAUNTLET.md,
// row 15; the lead's asks of Dec 16, 2026). The live address answers a headless browser with a bot check, so
// tools/hostcheck.mjs --live reads UNKNOWN there. This tool puts the question on this machine instead: the
// built site is served from one address, and a second address serves a page that holds it in a frame with the
// very attributes the live address's frame had when its HTML was read (tools/lib/framed-plan.mjs, LIVE_FRAME).
// The game's own document is then read, case by case (casesOf): its own page; a frame that is allowed the
// feature; the live frame on an open host, where the page must offer the link to its own address, a real
// press on it must open the game as a top page that is allowed the feature, with nothing after the path
// passed along, and a seated visitor must be left with the bare picture; the same where nothing may open;
// and a host of the private preview's kind, where the page must offer no link and no address, only its
// sentence. The cases with a headset browser's name send that name only: no headset is behind it.
//
//   node tools/framed.mjs [--only id,id] [--out out/work/framed]
//
// Exit 0: every case read and without fault. 1: a fault, or a case not read. 2: bad options. A desk browser
// with no headset: no line here is a pass in a headset, and the live address is not read by this tool.
import { createServer, get } from "node:http";
import { createServer as createSecureServer } from "node:https";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { launch, browserVersion } from "./lib/browser.mjs";
import { serveDirs } from "./lib/frozen.mjs";
import { builtSite, builtWords } from "./lib/builtsite.mjs";
import { main, parse, shown, oneLine } from "./lib/cli.mjs";
import { root, config as readConfig, commit, dirty, mountainTime } from "./lib/paths.mjs";
import { fromSrc } from "./lib/src.mjs";
import { LIVE_FRAME, PRIVATE_TEST_HOST, SECRET_TAIL, HEADSET_AGENT, hostPage, casesOf, faultsOf, linesOf, codeOf } from "./lib/framed-plan.mjs";

const USAGE = "node tools/framed.mjs [--only <id,id>] [--out <dir>]";
const config = readConfig();

/** A second address (another port is another origin) whose pages hold the game's address in a frame. */
const serveHost = (pages) =>
  new Promise((done) => {
    const server = createServer((req, res) => {
      const body = pages[new URL(req.url, "http://x").pathname];
      res.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" });
      res.end(body ?? "not found");
    });
    server.listen(0, "127.0.0.1", () => done({ address: `http://127.0.0.1:${server.address().port}`, close: () => new Promise((r) => (server.closeAllConnections?.(), server.close(r))) }));
  });

/**
 * The same site again over https under another name: every host under .app is asked for by https only (the
 * browser's own list), so the private kind of host cannot be stood in for by plain http. The key is made for
 * this run by openssl, signed by nobody, kept in the machine's temporary folder and deleted at the end; the
 * tool's browser is told to take it. Every request is handed on to the plain server.
 */
const serveSecure = (plainAddress, name) =>
  new Promise((done, fail) => {
    const dir = mkdtempSync(join(tmpdir(), "framed-"));
    try {
      execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", `/CN=${name}`, "-addext", `subjectAltName=DNS:${name}`, "-keyout", join(dir, "k.pem"), "-out", join(dir, "c.pem")], { stdio: "ignore" });
    } catch (e) {
      rmSync(dir, { recursive: true, force: true });
      fail(new Error(`openssl made no key for the https stand-in: ${oneLine(e)}`));
      return;
    }
    const server = createSecureServer({ key: readFileSync(join(dir, "k.pem")), cert: readFileSync(join(dir, "c.pem")) }, (req, res) => {
      get(new URL(req.url, plainAddress), (r) => {
        res.writeHead(r.statusCode ?? 502, r.headers);
        r.pipe(res);
      }).on("error", () => res.writeHead(502).end());
    });
    server.once("error", fail);
    server.listen(0, "127.0.0.1", () =>
      done({ address: `https://${name}:${server.address().port}/`, close: () => new Promise((r) => (rmSync(dir, { recursive: true, force: true }), server.closeAllConnections?.(), server.close(r))) }),
    );
  });

/** What the game's own document says and shows, asked inside it. A string, so it runs in any frame. */
const READ = (feature, host) => `(() => {
  const policy = document.featurePolicy ?? document.permissionsPolicy;
  const seen = (el) => { if (!el) return false; const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && s.display !== "none" && !el.closest("[hidden]"); };
  const link = document.getElementById("own-page");
  const address = document.getElementById("own-address");
  const how = document.getElementById("how-own-page");
  const still = document.querySelector("#still img");
  const view = document.getElementById("view");
  const picture = seen(still) ? still : view;
  return {
    path: location.origin + location.pathname,
    href: location.href,
    title: document.title,
    top: window.top === window,
    feature: policy && typeof policy.allowsFeature === "function" ? (policy.allowsFeature(${JSON.stringify(feature)}) ? "allowed" : "not allowed") : "unknown",
    xr: !!navigator.xr,
    secure: window.isSecureContext,
    game: !!document.getElementById("sit"),
    kind: document.body.dataset.ownPage ?? null,
    link: link ? { href: link.getAttribute("href"), text: link.textContent, shown: seen(link) } : null,
    addressShown: seen(address),
    address: address ? address.value : null,
    helpShown: seen(document.getElementById("own-help")),
    ownSay: (document.getElementById("own-say") || {}).textContent ?? "",
    say: (document.getElementById("say") || {}).textContent ?? "",
    how: how ? how.textContent : "",
    panelShown: seen(document.getElementById("panel")),
    pictureHeight: picture ? Math.round(picture.getBoundingClientRect().height) : null,
    textHoldsHost: document.body.innerText.includes(${JSON.stringify(host)}),
  };
})()`;

await main(import.meta.url, "framed", USAGE, async (argv) => {
  const o = parse(argv, { valued: ["out", "only"] });
  const outDir = resolve(o.out ?? join(root, "out", "work", "framed"));
  mkdirSync(outDir, { recursive: true });
  const feature = config.host.xrCheck;
  const { copy } = await fromSrc("copy.ts");
  const all = casesOf(feature);
  const only = o.only ? String(o.only).split(",").map((s) => s.trim()) : null;
  if (only) for (const id of only) if (!all.some((c) => c.id === id)) throw new Error(`--only names ${all.map((c) => c.id).join(", ")}`);
  // The page on its own is always read: the others' picture is held against it.
  const cases = only ? all.filter((c) => c.id === "own" || only.includes(c.id)) : all;

  const site = builtSite();
  const served = await serveDirs([site.dir]);
  const secure = cases.some((c) => c.host === "private") ? await serveSecure(served.address, PRIVATE_TEST_HOST) : null;
  const gameAt = { open: served.address, private: secure ? secure.address : null };
  const host = await serveHost(Object.fromEntries(cases.filter((c) => c.frame).map((c) => [`/${c.id}`, hostPage(gameAt[c.host] + SECRET_TAIL, c.frame)])));
  // The private kind of host is this machine under that name, for the tool's own browser only.
  const opened = await launch({ width: 1280, height: 720, frameLimit: true, extraArgs: [`--host-resolver-rules=MAP ${PRIVATE_TEST_HOST} 127.0.0.1`] });
  const read = { what: "framed", when: mountainTime(), commit: `${commit()}${dirty() ? "+changes" : ""}`, browser: browserVersion().version, builtFrom: builtWords(site, commit()), feature, liveFrame: LIVE_FRAME, headsetAgent: HEADSET_AGENT, reads: {}, faults: {}, stopped: {} };
  let code = 1;
  try {
    for (const c of cases) {
      const context = await opened.browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1, ignoreHTTPSErrors: true, ...(c.agent === "headset" ? { userAgent: HEADSET_AGENT } : {}) });
      const page = await context.newPage();
      page.setDefaultTimeout(180000);
      const errors = [];
      page.on("pageerror", (e) => errors.push(oneLine(e)));
      try {
        await page.goto(c.frame ? `${host.address}/${c.id}` : served.address, { waitUntil: "domcontentloaded", timeout: 120000 });
        const frame = c.frame ? await (await page.waitForSelector("#game", { timeout: 60000 })).contentFrame() : page.mainFrame();
        await frame.waitForSelector("#sit", { state: "attached", timeout: 120000 });
        const r = await frame.evaluate(READ(feature, new URL(gameAt[c.host]).hostname));
        await page.screenshot({ path: join(outDir, `${c.id}.png`) });
        if (c.press && r.link) {
          const before = r.path;
          const popupSoon = context.waitForEvent("page", { timeout: 8000 }).catch(() => null);
          await (await frame.waitForSelector("#own-page")).click();
          const popup = await popupSoon;
          let there = null;
          if (popup) {
            await popup.waitForSelector("#sit", { state: "attached", timeout: 120000 }).catch(() => {});
            there = await popup.evaluate(READ(feature, new URL(gameAt[c.host]).hostname)).catch((e) => ({ error: oneLine(e) }));
            await popup.screenshot({ path: join(outDir, `${c.id}.newtab.png`) }).catch(() => {});
            await popup.close().catch(() => {});
          }
          const after = await frame.evaluate(READ(feature, new URL(gameAt[c.host]).hostname));
          r.pressed = { opened: after.kind === "opened", popup: there, say: after.ownSay, address: after.address, helpShown: after.helpShown, framePathBefore: before, framePathAfter: after.path, pictureHeight: after.pictureHeight };
          await page.screenshot({ path: join(outDir, `${c.id}.pressed.png`) });
        }
        if (c.sit) {
          // A desk visitor in the frame sits down after all: the page must leave him the bare picture.
          await frame.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 180000 });
          await frame.evaluate(() => window.vrPoker.ready);
          await (await frame.waitForSelector("#sit")).click();
          await frame.waitForFunction(() => window.vrPoker.seated(), null, { timeout: 180000 });
          const s = await frame.evaluate(READ(feature, new URL(gameAt[c.host]).hostname));
          r.seated = { helpShown: s.helpShown, linkShown: !!(s.link && s.link.shown), panelShown: s.panelShown, say: s.say, pictureHeight: s.pictureHeight };
          await page.screenshot({ path: join(outDir, `${c.id}.seated.png`) });
        }
        r.pageErrors = errors;
        read.reads[c.id] = r;
      } catch (e) {
        read.reads[c.id] = null;
        read.stopped[c.id] = oneLine(e);
      } finally {
        await context.close().catch(() => {});
      }
    }
    for (const c of cases) read.faults[c.id] = faultsOf(c, read.reads[c.id], copy, c.id === "own" ? null : read.reads.own);
    for (const line of linesOf(cases, read.reads, read.faults, feature)) console.log(line);
    for (const [id, why] of Object.entries(read.stopped)) console.log(`  ${id} stopped: ${why}`);
    code = codeOf(cases, read.reads, read.faults);
    const n = cases.filter((c) => read.reads[c.id] && read.faults[c.id].length === 0).length;
    console.log(`framed: ${n} of ${cases.length} cases without fault, on a build served from this machine (a desk browser with no headset; not the live address). Record: ${shown(join(outDir, "framed.json"))}`);
  } finally {
    writeFileSync(join(outDir, "framed.json"), JSON.stringify(read, null, 1) + "\n");
    await opened.close().catch(() => {});
    await served.close().catch(() => {});
    await host.close().catch(() => {});
    if (secure) await secure.close().catch(() => {});
  }
  return code;
});
