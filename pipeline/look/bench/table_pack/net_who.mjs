// B2260 (2), the packer's list (4): what asks for https in the browser's log ("ssl_client_socket ... handshake
// failed ... net_error -100"). The workspace's pinned browser is launched as the tools and tests launch it
// (tools/lib/browser.mjs) with the browser's own net log written to a file; a page is opened (about:blank, or a
// URL given) and held for some seconds; then the log is read: every https request, who it went to and how it ended.
// A reading only: no file of the game is touched and nothing is ended by name.
//   node <this> [--read a-net-log.json |  --url about:blank | --vite "xr=emulator&preset=hand.ante&tier=rough&w=640&h=360"] [--seconds 45] --out file.json
// --vite serves the tree with vite's own server as tests/engine.headset.test.ts does and opens the page with that query.
import { resolve } from "node:path";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { launch } = await lib("browser.mjs");
const flag = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d; };
let url = flag("url", "about:blank");
let server = null;
if (flag("vite", null) !== null) {
  const { createServer } = await import(pathToFileURL(resolve(root, "node_modules/vite/dist/node/index.js")).href);
  const { config } = await lib("paths.mjs");
  server = await createServer({ server: { port: 0, host: "127.0.0.1", hmr: false, watch: null }, logLevel: "silent", clearScreen: false, optimizeDeps: { include: ["iwer"] } });
  await server.listen();
  url = `http://127.0.0.1:${server.httpServer.address().port}/?${flag("vite", "")}&seed=${config().seed}`;
}
const seconds = Number(flag("seconds", "45"));
const out = resolve(flag("out", "out/work/net_who.json"));
const read = flag("read", null);
const netlog = read ? resolve(read) : `${out}.netlog`;
const t0 = Date.now();
const asked = [];
const failed = [];
if (!read) {
// B2299 (4): --extra "--one-argument --another" hands the browser arguments more, to read what a flag changes.
const extra = (flag("extra", "") || "").split(/\s+/).filter(Boolean);
const { browser, page } = await launch({ width: 320, height: 180, extraArgs: [`--log-net-log=${netlog}`, "--net-log-capture-mode=Default", ...extra] });
page.on("request", (r) => { if (/^https:/.test(r.url())) asked.push(r.url().slice(0, 200)); });
page.on("requestfailed", (r) => failed.push(`${r.url().slice(0, 200)} ${r.failure()?.errorText}`));
await page.goto(url);
await new Promise((r) => setTimeout(r, seconds * 1000));
await browser.close();
if (server) await server.close();
}
let text = readFileSync(netlog, "utf8").trim();
let log;
try { log = JSON.parse(text); } catch { log = JSON.parse(text.replace(/,\s*$/, "") + "]}"); }
const typeName = Object.fromEntries(Object.entries(log.constants.logEventTypes).map(([k, v]) => [v, k]));
const srcName = Object.fromEntries(Object.entries(log.constants.logSourceType).map(([k, v]) => [v, k]));
const errName = Object.fromEntries(Object.entries(log.constants.netError).map(([k, v]) => [v, k]));
const bySource = new Map();
for (const e of log.events) { const k = e.source.id; if (!bySource.has(k)) bySource.set(k, { type: srcName[e.source.type], events: [] }); bySource.get(k).events.push(e); }
const requests = [];
const sslFails = [];
for (const [id, s] of bySource) {
  const urls = s.events.filter((e) => e.params?.url).map((e) => e.params.url);
  const errs = s.events.filter((e) => typeof e.params?.net_error === "number" && e.params.net_error !== 0).map((e) => `${typeName[e.type]} ${errName[e.params.net_error] ?? e.params.net_error}`);
  if (s.type === "URL_REQUEST" && urls.length) requests.push({ id, url: urls[0].slice(0, 160), errors: [...new Set(errs)], ms: Number(s.events[0].time) - Number(log.events[0].time), annotation: s.events.find((e) => e.params?.traffic_annotation !== undefined)?.params.traffic_annotation });
  const host = s.events.find((e) => e.params?.host || e.params?.address || e.params?.group_id);
  if (errs.some((x) => /SSL|CONNECTION_CLOSED/.test(x)) && s.type !== "URL_REQUEST") sslFails.push({ id, type: s.type, what: (host?.params.host ?? host?.params.group_id ?? host?.params.address ?? "").toString().slice(0, 120), errors: [...new Set(errs)] });
}
const got = { url, seconds, extra: (flag("extra", "") || ""), ms: Date.now() - t0, thePageAskedHttps: asked, thePagesFailedRequests: failed, events: log.events.length, requests, sslFails };
writeFileSync(out, JSON.stringify(got, null, 1));
if (!read && flag("keep", null) === null) rmSync(netlog);
const tally = {};
for (const r of requests) { const k = `${new URL(r.url).protocol}//${new URL(r.url).host} | ${r.errors.join("; ") || "no error"}`; tally[k] = (tally[k] ?? 0) + 1; }
console.log(JSON.stringify({ url, seconds, thePageAskedHttps: asked.length, thePagesFailedRequests: failed.length, requests: requests.length, byHost: tally, sslFails: sslFails.length, sslFailWhat: [...new Set(sslFails.map((f) => `${f.type} ${f.what} ${f.errors.join("; ")}`))].slice(0, 12) }, null, 1));
