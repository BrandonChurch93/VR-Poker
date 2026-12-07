#!/usr/bin/env node
// Which of the game's groups a test row's boxes need (the lead's B2568 (2) and B2594 (1)). A row that judges a few
// boxes of one still may leave the game's other groups out of that still, and so make fewer programs and send fewer
// textures; this is the reading that says which groups may be left out, kept in the repo so that a row's keep-list
// can be made again. Run from the repository's root:
//   node pipeline/look/bench/table_pack/row_boxes.mjs [--out out/work/table_pack/row_boxes.json]
//     [--query "mode=capture&preset=hand.ante&seed=42&tier=rough&w=1280&h=720"] [--size 1280x720] [--view eyes]
//     [--step 2] [--boxes "tie:632,362,650,384;shirt:620,356,629,368;..."] [--keep "sal.built,room.walls"]
//     [--row lab | grade-on | grade-off]
// The defaults (--row lab) are the row "keeps Sal's rough tie, shirt, and vest within 6 Lab of film at rest ..." of
// tests/world.sal.bodymask.test.ts: its page, its steps, its view and its five boxes (x0,y0,x1,y1; x1 and y1 are
// not in the box, as the row reads them). --row grade-on and grade-off are the two pages of that file's row
// "B1913 (2) / B1915 (3): rough skin grade leaves Sal's collar, tie, vest, and jacket within 1.0 CIELAB ...": its
// voice files answered as the row answers them, Sal set at rest looking at the seat, the row's camera, its five
// boxes at 512x384, with the men's grade on and off (&mengrade=0). A keep-list for that row must hold on both.
// Method, one page: the still as it is; then, for each child of the game's own group (the parent of sal.built),
// the still with that child alone not drawn (`visible` false, put back after); then the still as it is again,
// which must hold the same bytes as the first or the reading is void. For each child: the px of each box that
// differ from the first still and the largest step of 255 on a channel. A child that moves no px of any box is
// "not needed"; the rest are the keep-list.
// With --keep (names, commas between): a second, fresh page draws only the named children; each box's bytes are
// compared with the first page's still as it is, and the programs, textures, draws and triangles of both are said.
// The keep-list holds when every box is the same.
// What it does not say: whether a child left out throws light or shade into a box at another frame, pose or
// seed; it reads the one still the row reads. Only numbers leave the page; no picture is written.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { frozenSite, serveDirs } = await lib("frozen.mjs");
const { launch } = await lib("browser.mjs");
const flag = (name, fallback) => {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 && process.argv[i + 1] !== undefined ? process.argv[i + 1] : fallback;
};
const GRADE = {
  query: "mode=capture&preset=hand.before-draw&seed=1987&tier=rough&w=512&h=384",
  size: "512x384",
  boxes: "collar:150,195,195,235;tie:202,235,242,295;vest:255,295,295,345;jacket:20,135,110,225;face:165,20,265,110",
  prep: "sal-at-rest",
  voice: true,
};
const ROWS = {
  lab: {
    query: "mode=capture&preset=hand.ante&seed=42&tier=rough&w=1280&h=720",
    size: "1280x720",
    boxes: "tie:632,362,650,384;shirt:620,356,629,368;vest:604,360,622,390;handL:556,362,590,380;handR:716,376,740,394",
    prep: "step",
    voice: false,
  },
  "grade-on": GRADE,
  "grade-off": { ...GRADE, query: `${GRADE.query}&mengrade=0` },
};
const rowName = flag("row", "lab");
const row = ROWS[rowName];
if (!row) throw new Error(`--row ${rowName} is none of ${Object.keys(ROWS).join(", ")}`);
const out = resolve(flag("out", "out/work/table_pack/row_boxes.json"));
const query = flag("query", row.query);
const [width, height] = flag("size", row.size).split("x").map(Number);
const view = flag("view", "eyes");
const step = Number(flag("step", "2"));
const boxes = Object.fromEntries(
  flag("boxes", row.boxes)
    .split(";")
    .filter(Boolean)
    .map((b) => [b.split(":")[0], b.split(":")[1].split(",").map(Number)]),
);
const keep = flag("keep", "").split(",").filter(Boolean);

// Runs inside the page. `only`: null draws all and then leaves each child out in turn; a list draws only those.
const reading = async ({ boxes, view, step, only, prep }) => {
  const api = window.vrPoker;
  await api.ready;
  if (prep === "step") api.step(step);
  else {
    // As the B1913 row sets it: tick 1260, nobody speaking, Sal idle and looking at the seat, the row's camera.
    const w = api.state();
    w.tick = 1260;
    w.talk.speaking.length = 0;
    const m = w.men.Sal;
    m.lineId = null;
    m.lastLineId = null;
    m.lineSince = 0;
    m.lineUntil = 0;
    m.action = "idle";
    m.actionSince = 0;
    m.actionUntil = 0;
    m.temper = 0;
    m.tells = [];
    const SEAT_EYE = [0, 1.32, 0.85];
    m.lookPoint = SEAT_EYE;
    m.lookFromPoint = SEAT_EYE;
    m.lookFromEyes = SEAT_EYE;
    m.lookFromShoulders = SEAT_EYE;
    m.lookFromStand = SEAT_EYE;
    m.lookSince = 1080;
    api.setCamera([0, 1.25, 0.9], [0.04, 1.01, -0.58], 18);
  }
  let top = window.vrPokerWorld.lights.group;
  while (top.parent) top = top.parent;
  const game = top.children.find((c) => c.children.some((d) => d.name === "sal.built"));
  if (!game) throw new Error("the game's group (the parent of sal.built) was not found");
  const read = async () => {
    const t = performance.now();
    const url = api.still(view);
    const ms = Math.round(performance.now() - t);
    const stats = typeof api.stats === "function" ? api.stats() : null;
    const img = new Image();
    await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const px = {};
    for (const [k, [x0, y0, x1, y1]] of Object.entries(boxes)) px[k] = Array.from(ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data);
    return { ms, draws: stats?.calls ?? null, triangles: stats?.triangles ?? null, programs: stats?.programs ?? null, textures: stats?.textures ?? null, px };
  };
  const children = game.children.map((g) => ({ name: g.name, visible: g.visible }));
  if (only) {
    const notDrawn = [];
    for (const g of game.children) if (!only.includes(g.name) && g.visible) { g.visible = false; notDrawn.push(g.name); }
    return { children, notDrawn, still: await read() };
  }
  const first = await read();
  const left = [];
  for (const g of game.children) {
    if (!g.visible) { left.push({ name: g.name, still: null }); continue; }
    g.visible = false;
    const s = await read();
    g.visible = true;
    left.push({ name: g.name, still: s });
  }
  return { children, first, left, again: await read() };
};

const differ = (a, b) => {
  let px = 0, largest = 0;
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]), Math.abs(a[i + 3] - b[i + 3]));
    if (d) { px++; if (d > largest) largest = d; }
  }
  return { px, of: a.length / 4, largestStep: largest };
};
const byBox = (A, B) => Object.fromEntries(Object.keys(boxes).map((k) => [k, differ(A.px[k], B.px[k])]));
const cost = (s) => ({ ms: s.ms, draws: s.draws, triangles: s.triangles, programs: s.programs, textures: s.textures });

const site = await frozenSite();
const served = await serveDirs([site.dir, site.publicDir]);
const onPage = async (only) => {
  const { browser, page } = await launch({ width, height });
  if (row.voice) {
    const PEAK_SOUND = { seconds: 4.0, bursts: [[0.1, 3.5]], level30: Array(120).fill(-10) };
    await page.route("**/audio/*/voice/*.json", (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(PEAK_SOUND) }));
  }
  try {
    await page.goto(`${served.address}?${query}`, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
    return await page.evaluate(reading, { boxes, view, step, only, prep: row.prep });
  } finally {
    await page.goto("about:blank").catch(() => {});
    await browser.close();
  }
};
const report = { what: { row: rowName, query, width, height, view, step, boxes, keep } };
try {
  const all = await onPage(null);
  const again = byBox(all.first, all.again);
  report.groups = all.children.length;
  report.asItIs = cost(all.first);
  report.asItIsAgainSameBytes = Object.values(again).every((d) => d.px === 0);
  report.leftOut = all.left.map((l) => {
    if (!l.still) return { name: l.name, note: "not visible as it is" };
    const d = byBox(all.first, l.still);
    return { name: l.name, ms: l.still.ms, movesAPx: Object.values(d).some((b) => b.px > 0), boxes: Object.fromEntries(Object.entries(d).filter(([, b]) => b.px > 0)) };
  });
  report.needed = report.leftOut.filter((l) => l.movesAPx).map((l) => l.name);
  report.notNeeded = report.leftOut.filter((l) => l.movesAPx === false).map((l) => l.name);
  if (keep.length) {
    const some = await onPage(keep);
    const d = byBox(all.first, some.still);
    report.kept = { drawn: keep, notDrawn: some.notDrawn, cost: cost(some.still), boxes: d, everyBoxSameBytes: Object.values(d).every((b) => b.px === 0) };
  }
} finally {
  await served.close();
}
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(report, null, 1)}\n`);
console.log(JSON.stringify({ groups: report.groups, asItIsAgainSameBytes: report.asItIsAgainSameBytes, needed: report.needed, notNeeded: report.notNeeded.length, kept: report.kept ? { everyBoxSameBytes: report.kept.everyBoxSameBytes, notDrawn: report.kept.notDrawn.length, cost: report.kept.cost } : null, asItIs: report.asItIs }));
process.exit(0);
