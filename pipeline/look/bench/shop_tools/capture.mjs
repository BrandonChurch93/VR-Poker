#!/usr/bin/env node
// Proof stills of the shop unit (kit/13-SHOP.md), drawn from the game's own page through a take:
// every picture is the world of a scripted take at one frame, with no bench override, so what is
// drawn is what the shop's code does with the presses a script (or, later, a hand) gives it.
//
//   node pipeline/look/bench/shop_tools/capture.mjs --out /tmp/shop_passNN --tier film|rough [--only card,close,seat,lamp] [--things a,b] [--read-ppd 25] [--tabs 1,3] [--eyes-only] [--png] [--lamp-out] [--allow-changes]
//
// The pictures are written OUTSIDE the tree (kit/addenda/015): --out must not be inside the repo. Each
// picture gets a .record.json that names the full commit; with anything changed or untracked in the
// tree the tool stops, unless --allow-changes is given (for trying things; such a record says so and
// is not a proof).
//
// Sets:
//   card   the house card open on each tab, in the left hand, from the player's eyes; and the same frame through
//          a narrow lens to read it. With --read-ppd N that lens is set so the picture's middle holds N pixels to
//          a degree of view: the size of a frame of the kit's reading test (kit/07-QUALITY-BAR.md, Reading;
//          captions.readingPixelsPerDegree in config/showcase.json, 25). Without it the lens is 26 degrees high.
//   tile   (only when asked: --only tile) the card in the left hand with one thing's tile opened, through the
//          reading lens: the thing's name, its price, Buy and Back. One picture a thing (--things a,b for fewer).
//   plate  (only when asked: --only plate) the card in the left hand through the reading lens with the words an
//          order puts on it: ORDERED and ORDERED x2 in place of BUY, and OWNED and OWNED x2 on the grid and on the
//          opened tile once Sal has served the thing. The thing is the first of --things (the lighter without it).
//   close  each bought thing alone, close, where Sal's slide leaves it
//   seat   the same take, from the seat (the view room.v1 and the player's eyes looking down at the felt)
//   lamp   the room from the seat after one pull of the lamp's chain, with three bought things on the felt
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, unlinkSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { openPage, pngOf, now, seconds, record } from "../../../../tools/lib/page.mjs";
import { root, config, git } from "../../../../tools/lib/paths.mjs";

const argv = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : fallback;
};
const has = (name) => argv.includes(`--${name}`);

const tier = flag("tier", "rough");
const cfg = config();
const FORMAT = tier === "film" ? cfg.formats.seatStill : cfg.formats.preview;
const WIDTH = Number(flag("width", FORMAT.width));
const HEIGHT = Number(flag("height", FORMAT.height));
const outDir = resolve(flag("out", ""));
if (!flag("out", "")) throw new Error("--out <folder outside the repo> is needed.");
if (!relative(root, outDir).startsWith("..")) throw new Error(`--out must be outside the repo (kit/addenda/015): ${outDir}`);
mkdirSync(outDir, { recursive: true });

const fullCommit = git("rev-parse", "HEAD");
const changes = git("status", "--porcelain").split("\n").filter((l) => l.trim().length > 0);
if (changes.length > 0 && !has("allow-changes")) {
  console.error(`The tree has ${changes.length} changed or untracked file(s); a proof is drawn from a clean commit. First: ${changes[0]}`);
  process.exit(2);
}

const only = flag("only", "card,close,seat,lamp").split(",");
const SEED = Number(flag("seed", cfg.seed));
const PRESET = flag("preset", "hand.before-draw");
const ITEMS = cfg.shop.items.map((it) => it.id);
const things = flag("things", ITEMS.join(",")).split(",").filter((id) => ITEMS.includes(id));
const CATEGORIES = cfg.shop.categories;
// --read-ppd N: pixels to a degree at the middle of the card set's reading picture (a pinhole lens holds more toward its edges).
const READ_PPD = Number(flag("read-ppd", 0));
// The plate set's take: as long as the preset's hold lasts (--plate-ticks to try another).
const PLATE_TICKS = Number(flag("plate-ticks", 470));
const READ_FOV = READ_PPD > 0 ? +((2 * Math.atan(HEIGHT / 2 / ((READ_PPD * 180) / Math.PI)) * 180) / Math.PI).toFixed(4) : 26;
const HZ = cfg.clock.tickHz;
const TICKS_PER_FRAME = HZ / cfg.clock.captureFps;

// The card set alone: --tabs 1,3 draws those tabs only (all five without it); --lamp-out pulls the lamp's chain
// once before the card is taken up, and the picture's name says so.
const TABS = flag("tabs", "").split(",").filter((t) => t.length > 0).map(Number);
const LAMP_OUT = has("lamp-out");
// A still through the narrow lens is drawn by capture's free camera, and the free camera draws with the look's
// own lens: its focus is not pulled to a card in the hand as the focus of the player's eyes is (src/capture/api.ts,
// drawGame: `lens: named ? look.lens : lensForEyes(...)`). On the rough tier there is one sample and no lens, so
// nothing differs. On the film tier the card in the hand stands out of that focus. MEASURED Dec 6, 2026: its print
// is drawn twice a few px apart in the narrow still, and once in the eyes' own still of the same frame. So a film
// still through the narrow lens says so in its record and in the summary, and is no measure of the card's print.
const FREE_LENS = tier === "film" ? { lens: "the look's own lens, its focus not pulled to the card (the free camera's): the card's print stands out of focus in this still; the eyes' own still of the same frame has the focus on the card" } : {};

// ---- small vector help ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/** The turn of a head (or a camera) at `from` that looks at `to`: it looks down its own -Z with +Y up. */
const lookQuat = (from, to) => {
  const z = unit(sub(from, to));
  const x = unit(cross([0, 1, 0], z));
  const y = cross(z, x);
  const m = [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; // row-major
  const tr = m[0] + m[4] + m[8];
  let q;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    q = [(m[7] - m[5]) / s, (m[2] - m[6]) / s, (m[3] - m[1]) / s, s / 4];
  } else if (m[0] > m[4] && m[0] > m[8]) {
    const s = Math.sqrt(1 + m[0] - m[4] - m[8]) * 2;
    q = [s / 4, (m[1] + m[3]) / s, (m[2] + m[6]) / s, (m[7] - m[5]) / s];
  } else if (m[4] > m[8]) {
    const s = Math.sqrt(1 + m[4] - m[0] - m[8]) * 2;
    q = [(m[1] + m[3]) / s, s / 4, (m[5] + m[7]) / s, (m[2] - m[6]) / s];
  } else {
    const s = Math.sqrt(1 + m[8] - m[0] - m[4]) * 2;
    q = [(m[2] + m[6]) / s, (m[5] + m[7]) / s, s / 4, (m[3] - m[1]) / s];
  }
  return q.map((v) => +v.toFixed(6));
};

const sha256 = (data) => createHash("sha256").update(data).digest("hex");
const written = [];
/** Writes a picture and its record. `.jpg` names are turned from the page's PNG by ffmpeg (4:4:4, quality 2). */
const save = (name, dataUrl, extra) => {
  const png = pngOf(dataUrl);
  let file = join(outDir, name);
  if (name.endsWith(".jpg")) {
    const tmp = file + ".tmp.png";
    writeFileSync(tmp, png);
    execFileSync("ffmpeg", ["-v", "error", "-nostdin", "-y", "-i", tmp, "-q:v", "2", "-pix_fmt", "yuvj444p", file]);
    unlinkSync(tmp);
  } else writeFileSync(file, png);
  const rec = {
    ...record(),
    commit: fullCommit,
    changes: changes.length,
    ...(changes.length ? { notAProof: "drawn with changes in the tree (--allow-changes)" } : {}),
    tier,
    format: { width: WIDTH, height: HEIGHT },
    seed: SEED,
    ...extra,
  };
  writeFileSync(file + ".record.json", JSON.stringify(rec, null, 2) + "\n");
  written.push(name);
  console.log(`[${tier}] ${name}  ${extra.drawSeconds ?? ""}s`);
};

const open = async (query = {}) => {
  const t0 = now();
  const o = await openPage({ width: WIDTH, height: HEIGHT, tier, seed: SEED, query: { preset: PRESET, ...query } });
  o.loadSeconds = +seconds(t0).toFixed(2);
  return o;
};
/** Makes a take in the page from a script and loads it; returns the take (parsed) and its hash. */
const takeOf = async (page, script, ticks, preset = PRESET) => {
  const made = await page.evaluate(async ({ preset, seed, script, ticks }) => {
    const t = await window.vrPoker.makeTake({ preset, seed, script, ticks });
    await window.vrPoker.loadTake(t.text);
    return t;
  }, { preset, seed: SEED, script, ticks });
  return { take: JSON.parse(made.text), sha256: made.sha256, ticks: made.ticks };
};
// The caption's plate of a line said while the card comes up stood in the reading pictures' lower left corner
// (the lead's B1842 and B1845, 8: Sal's line on the first taking up of the card). The card sets wait the line out:
// one take without a press says on which tick after the hold no caption hangs any more, and every press of the
// card and the take's end are put that many ticks later. A buy on the night's first ticks stays where it is.
const captionsAt = (take, t) => {
  let last = take.slices.ui[0][1];
  for (const [at, slice] of take.slices.ui) {
    if (at > t) break;
    last = slice;
  }
  return (last.captions ?? []).length;
};
let waited = null;
const waitOut = async (page, summary) => {
  if (waited !== null) return waited;
  const probe = await takeOf(page, [], 330 + 30 * HZ, "shop.card.held");
  // The quiet stretches after the hold: [first tick, last tick] with no caption hanging.
  const stretches = [];
  for (let t = 330; t <= probe.ticks; t++) {
    if (captionsAt(probe.take, t) > 0) continue;
    const last = stretches.at(-1);
    if (last && last[1] === t - 1) last[1] = t;
    else stretches.push([t, t]);
  }
  // The first stretch half a second long or longer; the still is drawn at its middle, a second in at most.
  const stretch = stretches.find(([from, to]) => to - from >= HZ / 2);
  if (!stretch) summary.errors.push(`card sets: no half second without a caption in the 30 s after the hold (${JSON.stringify(stretches)}); the stills are not waited out`);
  waited = stretch ? stretch[0] + Math.min(Math.floor((stretch[1] - stretch[0]) / 2), HZ) - 330 : 0;
  summary.quietStretches = stretches;
  summary.waitedTicks = waited;
  return waited;
};
// The plate's stills are of nights with a buy on their first ticks, whose lines fall elsewhere than the pressless
// night's: each such take is asked for its own quiet tick, the middle of its last half second with no caption at
// or after `from` (the take's end if none hangs there), or -1 if it has none.
const quietTick = (take, ticks, from) => {
  if (captionsAt(take, ticks) === 0) return ticks;
  let end = -1;
  for (let t = ticks; t >= from; t--) {
    if (captionsAt(take, t) > 0) { end = -1; continue; }
    if (end < 0) end = t;
    if (end - t >= HZ / 2) return t + Math.floor((end - t) / 2);
  }
  return -1;
};
const thingsAt = (take, t) => {
  let last = take.slices.things[0][1];
  for (const [at, slice] of take.slices.things) {
    if (at > t) break;
    last = slice;
  }
  return last;
};
const later = (script, wait) => script.map((s) => (s.tick >= 100 ? { ...s, tick: s.tick + wait } : s));
const shopAt = (take, t) => {
  let last = take.slices.shop[0][1];
  for (const [at, slice] of take.slices.shop) {
    if (at > t) break;
    last = slice;
  }
  return last;
};
/** The first tick of the take on which `test(world.shop)` holds, or -1. */
const firstTick = (take, test) => {
  for (const [at, slice] of take.slices.shop) if (test(slice)) return at;
  return -1;
};
// The card's two faces (src/shop/type.ts): the card's first draw waits for them in the page; a still is drawn
// only once the page says both are in, and the summary carries what the page says of them.
let faces = null;
const facesIn = async (page) => page.evaluate(async () => {
  await document.fonts.ready;
  return {
    typewriter: document.fonts.check("bold 16px 'Shop Typewriter'"),
    pen: document.fonts.check("bold italic 16px 'Shop Pen'"),
    set: [...document.fonts].map((f) => `${f.family} ${f.weight} ${f.style} ${f.status}`),
  };
});
const draw = async (page, view, frame, camera) => {
  faces = await facesIn(page);
  await page.evaluate((c) => window.vrPoker.setCamera(c ? c.place : null, c ? c.aim : undefined, c ? c.fov : undefined), camera ?? null);
  const t0 = now();
  const dataUrl = await page.evaluate(({ view, frame }) => window.vrPoker.still(view, frame), { view, frame });
  return { dataUrl, drawSeconds: +seconds(t0).toFixed(2) };
};
const pageErrors = (o) => o.consoleLines.filter((l) => /^(error|pageerror)/.test(l));

const EYES = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];
const FELT_Y = cfg.seat.tableHeightM;
// --png: the things' stills kept as the page's own PNG, for a still whose pixels are counted (the paper's lying card).
const ext = has("png") ? "png" : "jpg";

const run = async () => {
  const summary = { commit: fullCommit, changes: changes.length, tier, format: { width: WIDTH, height: HEIGHT }, preset: PRESET, seed: SEED, shots: [], captionsUp: [], errors: [], ...(FREE_LENS.lens ? { narrowLens: FREE_LENS.lens } : {}) };

  if (only.some((s) => ["card", "tile", "plate", "close", "seat"].includes(s))) {
    const o = await open();
    const { page } = o;
    try {
      const shopInfo = await page.evaluate(() => (window.vrPokerShop ? window.vrPokerShop.info() : null));
      if (!shopInfo) throw new Error("window.vrPokerShop is not there: the shop's scene was not built.");

      // ---- the card, in the left hand, on each tab ----
      if (only.includes("card")) {
        for (const [i, category] of CATEGORIES.entries()) {
          if (TABS.length > 0 && !TABS.includes(i + 1)) continue;
          // The preset shop.card.held: the left hand goes to the card where it lies, takes it into the grip and
          // holds it to the eyes, and the head looks at it (src/shop/cardhands.ts; taking it up opens it). The
          // script gives one press alone, the tab.
          const wait = await waitOut(page, summary);
          // --lamp-out: one pull of the lamp's chain before the hand goes to the card (as the lamp set pulls it).
          const script = [...(LAMP_OUT ? [{ tick: 30, presses: ["lamp.chain"] }] : []), ...later([{ tick: 200, presses: [`shop.category:${category}`] }], wait)];
          const made = await takeOf(page, script, 330 + wait, "shop.card.held");
          if (captionsAt(made.take, made.ticks) > 0) summary.captionsUp.push(`card tab ${category}`);
          const frame = Math.floor(made.ticks / TICKS_PER_FRAME);
          const shop = shopAt(made.take, made.ticks);
          // What the take says of the lamp at its end: on or out, its level, how often its chain was pulled.
          let room = made.take.slices.room[0][1];
          for (const [at, slice] of made.take.slices.room) if (at <= made.ticks) room = slice;
          const lampSaid = { on: room.lamp.on, level: room.lamp.level, pulls: room.lamp.pulls };
          if (LAMP_OUT && (lampSaid.on || lampSaid.level > 0)) summary.errors.push(`card tab ${category}: --lamp-out, but the lamp is not out at the take's end (on ${lampSaid.on}, level ${lampSaid.level})`);
          if (!LAMP_OUT && !lampSaid.on) summary.errors.push(`card tab ${category}: the lamp is not on at the take's end`);
          const held = made.take.slices.things.at(-1)[1].list.find((t) => t.kind === "house_card");
          if (!held) throw new Error("No thing of kind house_card is on the table.");
          const heldBy = held.heldBy ?? null;
          const wrist = made.take.slices.hands.at(-1)[1].left.wrist.p;
          if (heldBy !== "left") summary.errors.push(`card tab ${category}: the left hand does not hold the card at the take's end (heldBy ${heldBy})`);
          if (!shop.cardOpen || shop.card?.category !== category) summary.errors.push(`card tab ${category}: the card is not open on that tab at the take's end`);
          const d = await draw(page, "eyes", frame, null);
          const name = `card.tab${i + 1}.${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}${LAMP_OUT ? ".lamp-out" : ""}.${tier}.png`;
          const drawn = await page.evaluate(() => window.vrPokerShop.card());
          const common = { frame, take: { preset: "shop.card.held", ticks: made.ticks, sha256: made.sha256, script }, worldShop: { cardOpen: shop.cardOpen, card: shop.card ?? null }, lamp: lampSaid, cardHeldBy: heldBy, cardDrawnAt: drawn, leftWrist: wrist, loadSeconds: o.loadSeconds };
          save(name, d.dataUrl, { what: "the house card open on one tab, in the left hand, from the player's eyes", view: "eyes", ...common, drawSeconds: d.drawSeconds });
          // --eyes-only: the eyes' own still alone (the film tier's narrow still is no measure of the card's print).
          if (has("eyes-only")) {
            summary.shots.push({ name, cardOpen: shop.cardOpen, card: shop.card ?? null });
            continue;
          }
          // The same frame from the same eyes through a narrow lens, to read the card's words and prices.
          const camera = { place: EYES, aim: drawn.centre.map((v) => +v.toFixed(4)), fov: READ_FOV };
          const d2 = await draw(page, "eyes", frame, camera);
          const fromEyes = +len(sub(drawn.centre, EYES)).toFixed(4);
          save(name.replace(`.${tier}.png`, `.read.${tier}.png`), d2.dataUrl, { what: "the same frame from the place of the player's eyes through a narrow lens, to read the card", camera, ...(READ_PPD > 0 ? { pixelsToADegreeAtTheMiddle: READ_PPD } : {}), ...FREE_LENS, cardFromTheEyesM: fromEyes, ...common, drawSeconds: d2.drawSeconds });
          summary.shots.push({ name, cardOpen: shop.cardOpen, card: shop.card ?? null });
        }
      }

      // ---- the card, in the left hand, with one thing's tile opened: its name, its price, Buy and Back ----
      if (only.includes("tile")) {
        for (const it of cfg.shop.items.filter((x) => things.includes(x.id))) {
          // Two presses alone: the thing's tab, then its tile. The hold is the preset's, as in the card set.
          const wait = await waitOut(page, summary);
          const script = later([{ tick: 200, presses: [`shop.category:${it.category}`] }, { tick: 230, presses: [`shop.tile:${it.id}`] }], wait);
          const made = await takeOf(page, script, 330 + wait, "shop.card.held");
          if (captionsAt(made.take, made.ticks) > 0) summary.captionsUp.push(`tile ${it.id}`);
          const frame = Math.floor(made.ticks / TICKS_PER_FRAME);
          const shop = shopAt(made.take, made.ticks);
          const held = made.take.slices.things.at(-1)[1].list.find((t) => t.kind === "house_card");
          const heldBy = held?.heldBy ?? null;
          if (heldBy !== "left") summary.errors.push(`tile ${it.id}: the left hand does not hold the card at the take's end (heldBy ${heldBy})`);
          if (!shop.cardOpen || shop.card?.view !== "detail" || shop.card?.selected !== it.id) summary.errors.push(`tile ${it.id}: the card does not show that thing's tile opened at the take's end (${JSON.stringify(shop.card ?? null)})`);
          // The page says where the card is drawn only once the frame has been drawn: the frame is drawn through the
          // seat's own lens first (not kept), then through the reading lens aimed at the card's middle.
          await draw(page, "eyes", frame, null);
          const drawn = await page.evaluate(() => window.vrPokerShop.card());
          const camera = { place: EYES, aim: drawn.centre.map((v) => +v.toFixed(4)), fov: READ_FOV };
          const d = await draw(page, "eyes", frame, camera);
          const name = `card.tile.${it.id.replace(/[^a-z0-9]+/g, "-")}.read.${tier}.png`;
          save(name, d.dataUrl, { what: "the house card with one thing's tile opened, in the left hand, from the place of the player's eyes through a narrow lens, to read the card", camera, ...(READ_PPD > 0 ? { pixelsToADegreeAtTheMiddle: READ_PPD } : {}), ...FREE_LENS, cardFromTheEyesM: +len(sub(drawn.centre, EYES)).toFixed(4), frame, take: { preset: "shop.card.held", ticks: made.ticks, sha256: made.sha256, script }, worldShop: { cardOpen: shop.cardOpen, card: shop.card ?? null }, cardHeldBy: heldBy, cardDrawnAt: drawn, loadSeconds: o.loadSeconds, drawSeconds: d.drawSeconds });
          summary.shots.push({ name, cardOpen: shop.cardOpen, card: shop.card ?? null });
        }
      }

      // ---- the card, in the left hand, with the words an order puts on it ----
      if (only.includes("plate")) {
        const it = cfg.shop.items.find((x) => x.id === things[0]) ?? cfg.shop.items[0];
        const tab = { tick: 200, presses: [`shop.category:${it.category}`] };
        const tile = { tick: 230, presses: [`shop.tile:${it.id}`] };
        // A press of Buy on the opened tile is an order; the plate says so until Sal has served it. A thing ordered
        // on the night's first ticks is served before the card is up, and is OWNED on the card from then on.
        const cases = [
          { name: "ordered", script: [tab, tile, { tick: 260, presses: ["shop.buy"] }], orders: 1, bought: 0 },
          { name: "ordered-x2", script: [tab, tile, { tick: 260, presses: ["shop.buy"] }, { tick: 290, presses: ["shop.buy"] }], orders: 2, bought: 0 },
          { name: "owned.grid", script: [{ tick: 4, presses: [`shop.buy:${it.id}`] }, tab], orders: 0, bought: 1 },
          { name: "owned.tile", script: [{ tick: 4, presses: [`shop.buy:${it.id}`] }, tab, tile], orders: 0, bought: 1 },
          { name: "owned-x2.grid", script: [{ tick: 4, presses: [`shop.buy:${it.id}`] }, { tick: 8, presses: [`shop.buy:${it.id}`] }, tab], orders: 0, bought: 2 },
          { name: "owned-x2.tile", script: [{ tick: 4, presses: [`shop.buy:${it.id}`] }, { tick: 8, presses: [`shop.buy:${it.id}`] }, tab, tile], orders: 0, bought: 2 },
          // NO MONEY and TABLE'S FULL stand on the plate for seconds only, many seconds after a press (an order
          // that waited out its turn), and no short take reaches them. Their stills are FIXTURES: the take has the
          // tile opened and no order, and the tool gives the drawer the plate's words (window.vrPokerShop.plateForStill).
          { name: "no-money.fixture", script: [tab, tile], orders: 0, bought: 0, fixture: { word: "NO MONEY", orders: 0 } },
          { name: "tables-full.fixture", script: [tab, tile], orders: 0, bought: 0, fixture: { word: "TABLE'S FULL", orders: 0 } },
        ];
        for (const c of cases) {
          const wait = await waitOut(page, summary);
          const script = later(c.script, wait);
          // The still is drawn once the last press has had a second to show and no caption hangs; a take with no
          // such tick is made ten seconds longer, up to nine times (a night with many buys has many lines).
          const settled = Math.max(...script.map((s) => s.tick)) + HZ;
          let made = await takeOf(page, script, PLATE_TICKS + wait, "shop.card.held");
          let quiet = quietTick(made.take, made.ticks, settled);
          for (let more = 1; quiet < 0 && more <= 9; more++) {
            made = await takeOf(page, script, PLATE_TICKS + wait + more * 10 * HZ, "shop.card.held");
            quiet = quietTick(made.take, made.ticks, settled);
          }
          const frame = Math.floor((quiet < 0 ? made.ticks : quiet) / TICKS_PER_FRAME);
          const stillAtTick = frame * TICKS_PER_FRAME;
          if (captionsAt(made.take, stillAtTick) > 0) summary.captionsUp.push(`plate ${c.name}`);
          const shop = shopAt(made.take, stillAtTick);
          const held = thingsAt(made.take, stillAtTick).list.find((t) => t.kind === "house_card");
          const heldBy = held?.heldBy ?? null;
          const waiting = shop.orders.filter((o) => o.item === it.id).length + (shop.serve && shop.serve.item === it.id ? 1 : 0);
          const bought = shop.bought.filter((b) => b.item === it.id).length;
          if (heldBy !== "left") summary.errors.push(`plate ${c.name}: the left hand does not hold the card at the take's end (heldBy ${heldBy})`);
          if (!shop.cardOpen) summary.errors.push(`plate ${c.name}: the card is not open at the take's end`);
          if (waiting !== c.orders || bought !== c.bought) summary.errors.push(`plate ${c.name}: ${waiting} order(s) of the ${it.id} wait and ${bought} are bought at the take's end, not ${c.orders} and ${c.bought}`);
          if (c.dollarsUnder !== undefined && !(shop.card?.dollars < c.dollarsUnder)) summary.errors.push(`plate ${c.name}: the player has $${shop.card?.dollars} at the take's end, not under $${c.dollarsUnder}`);
          // The words of a night short of money: once the first take says what the player has, other things are
          // bought on the night's first ticks, dearest first, until less is left than a dearer thing of the same
          // tab costs. Its box then carries SHORT and its opened tile a BUY that cannot be pressed.
          if (c.name === "ordered" && shop.card) {
            const dear = cfg.shop.items.filter((x) => x.category === it.category && x.id !== it.id).sort((p, q) => q.price - p.price)[0];
            let left = shop.card.dollars + it.price * waiting;
            const spent = [];
            for (const x of [...cfg.shop.items].sort((p, q) => q.price - p.price)) {
              if (!dear || left < dear.price) break;
              if (x.id === dear.id || x.id === it.id || x.price > left) continue;
              spent.push(x.id);
              left -= x.price;
            }
            if (dear && left < dear.price) {
              const buys = spent.map((id, i) => ({ tick: 4 + i * 4, presses: [`shop.buy:${id}`] }));
              cases.push({ name: "short.grid", script: [...buys, tab], orders: 0, bought: 0, dollarsUnder: dear.price, short: dear.id, spent });
              cases.push({ name: "short.tile", script: [...buys, tab, { tick: 230, presses: [`shop.tile:${dear.id}`] }], orders: 0, bought: 0, dollarsUnder: dear.price, short: dear.id, spent });
            }
          }
          await page.evaluate((plate) => window.vrPokerShop.plateForStill(plate), c.fixture ?? null);
          await draw(page, "eyes", frame, null);
          const drawn = await page.evaluate(() => window.vrPokerShop.card());
          const camera = { place: EYES, aim: drawn.centre.map((v) => +v.toFixed(4)), fov: READ_FOV };
          const d = await draw(page, "eyes", frame, camera);
          await page.evaluate(() => window.vrPokerShop.plateForStill(null));
          const name = `card.plate.${c.name}.read.${tier}.png`;
          save(name, d.dataUrl, { what: "the house card in the left hand with the words an order puts on it, from the place of the player's eyes through a narrow lens, to read the card", thing: it.id, ...(c.fixture ? { fixture: { plate: c.fixture, setBy: "the still tool, through window.vrPokerShop.plateForStill, for this one draw", why: "the take's world has no such order, and no press of a short take reaches these words: they stand for seconds only, many seconds after a press" } } : {}), ...(c.short ? { shortOf: c.short, boughtFirst: c.spent } : {}), camera, ...(READ_PPD > 0 ? { pixelsToADegreeAtTheMiddle: READ_PPD } : {}), ...FREE_LENS, cardFromTheEyesM: +len(sub(drawn.centre, EYES)).toFixed(4), frame, stillAtTick, take: { preset: "shop.card.held", ticks: made.ticks, sha256: made.sha256, script }, worldShop: { cardOpen: shop.cardOpen, card: shop.card ?? null, ordersOfTheThingWaiting: waiting, boughtOfTheThing: bought }, cardHeldBy: heldBy, cardDrawnAt: drawn, loadSeconds: o.loadSeconds, drawSeconds: d.drawSeconds });
          summary.shots.push({ name, cardOpen: shop.cardOpen, card: shop.card ?? null, waiting, bought, ...(c.short ? { shortOf: c.short, boughtFirst: c.spent } : {}) });
        }
      }

      // ---- each thing: bought by a press, served by Sal, then drawn close and from the seat ----
      if (only.includes("close") || only.includes("seat")) {
        for (const id of things) {
          // The right hand is drawn back to the table's edge at the start, so the thing is seen whole: the first
          // thing of a night is left where that hand rests (the seat pictures of the lamp set keep both hands at rest).
          const rightRest = (await takeOf(page, [], 2)).take.slices.hands[0][1].right.wrist;
          const aside = [0.47, FELT_Y + 0.06, 0.6];
          const script = [{ tick: 0, right: { wrist: { p: aside, q: rightRest.q } } }, { tick: 4, presses: [`shop.buy:${id}`] }];
          const made = await takeOf(page, script, 20 * HZ);
          const servedAt = firstTick(made.take, (s) => s.bought.some((b) => b.item === id));
          if (servedAt < 0) {
            summary.errors.push(`${id}: not served within ${made.ticks} ticks of the take`);
            console.error(`[${tier}] ${id}: NOT SERVED in the take`);
            continue;
          }
          const frame = Math.min(Math.floor(made.ticks / TICKS_PER_FRAME), Math.ceil((servedAt + 1.5 * HZ) / TICKS_PER_FRAME));
          // The bought thing is the table's, in world.things under its order's name; the shop draws its model there.
          const uid = (made.take.slices.shop.find(([, s]) => s.bought.some((b) => b.item === id))?.[1].bought.find((b) => b.item === id) ?? {}).uid;
          let lying = null;
          for (const [at, slice] of made.take.slices.things) {
            if (at > frame * TICKS_PER_FRAME) break;
            lying = (slice.list ?? []).find((t) => t && t.id === uid && t.where !== "away") ?? lying;
          }
          if (!lying) {
            summary.errors.push(`${id}: served, but no thing "${uid}" is in world.things: the table's system that makes the bought things is not in this build`);
            console.error(`[${tier}] ${id}: NO THING in world.things for ${uid}`);
            continue;
          }
          const sizeOf = await page.evaluate((thing) => window.vrPokerShop.thing(thing), uid);
          const where = { id: lying.id, kind: lying.kind, centre: lying.p, q: lying.q, where: lying.where, size: sizeOf?.size ?? null, radius: sizeOf?.radius ?? 0.05, shopsModel: sizeOf?.model ?? null };
          const centre = where.centre;
          const r = Math.max(0.012, where.radius);
          const common = { item: id, price: cfg.shop.items.find((it) => it.id === id).price, frame, servedAtTick: servedAt, take: { ticks: made.ticks, sha256: made.sha256, script }, lands: where, loadSeconds: o.loadSeconds };
          if (only.includes("close")) {
            const fov = 22;
            const dist = Math.max(0.16, (r * 1.45) / Math.sin(((fov / 2) * Math.PI) / 180));
            const dir = unit([-0.45, 0.5, 0.74]);
            const camera = { place: add(centre, mul(dir, dist)).map((v) => +v.toFixed(4)), aim: centre.map((v) => +v.toFixed(4)), fov };
            const d = await draw(page, "room.v1", frame, camera);
            save(`thing.${id}.close.${tier}.${ext}`, d.dataUrl, { what: "one bought thing alone, close, where it is left on the felt", camera, ...common, drawSeconds: d.drawSeconds });
          }
          if (only.includes("seat")) {
            const d = await draw(page, "room.v1", frame, null);
            save(`thing.${id}.seat.${tier}.${ext}`, d.dataUrl, { what: "the same thing where it lands, from the seat (view room.v1)", view: "room.v1", ...common, drawSeconds: d.drawSeconds });
            // the player's eyes looking down at the felt in front of him
            const aim = [0, FELT_Y, 0.12];
            const camera = { place: EYES, aim, fov: cfg.formats.seatFovDegrees };
            const d2 = await draw(page, "room.v1", frame, camera);
            save(`thing.${id}.felt.${tier}.${ext}`, d2.dataUrl, { what: "the same thing where it lands, from the player's eyes looking down at the felt", camera, ...common, drawSeconds: d2.drawSeconds });
          }
          summary.shots.push({ item: id, servedAtTick: servedAt, lands: where });
        }
      }
      summary.errors.push(...pageErrors(o));
    } finally {
      await o.close();
    }
  }

  // ---- the room with the lamp pulled ----
  if (only.includes("lamp")) {
    const o = await open();
    const { page } = o;
    try {
      // The chain is pulled once by the room's own press (src/scenes/room, PRESS.chain); three things are bought first.
      const buys = ["flare", "boombox", "whiskey_bottle"];
      const script = [...buys.map((id, i) => ({ tick: 4 + i * 4, presses: [`shop.buy:${id}`] })), { tick: 30, presses: ["lamp.chain"] }];
      const made = await takeOf(page, script, 40 * HZ);
      const servedAt = firstTick(made.take, (s) => buys.every((id) => s.bought.some((b) => b.item === id)));
      const roomAt = (t) => {
        let last = made.take.slices.room[0][1];
        for (const [at, slice] of made.take.slices.room) {
          if (at > t) break;
          last = slice;
        }
        return last;
      };
      let darkAt = -1;
      for (const [at, slice] of made.take.slices.room) if (!slice.lamp.on && slice.lamp.level <= 0) { darkAt = at; break; }
      const lastFrame = Math.floor(made.ticks / TICKS_PER_FRAME);
      const frame = servedAt < 0 || darkAt < 0 ? lastFrame : Math.min(lastFrame, Math.ceil((Math.max(servedAt, darkAt) + 1.5 * HZ) / TICKS_PER_FRAME));
      const shop = shopAt(made.take, frame * TICKS_PER_FRAME);
      const lamp = roomAt(frame * TICKS_PER_FRAME).lamp;
      const lampSaid = { on: lamp.on, level: lamp.level, pulls: lamp.pulls };
      if (servedAt < 0) summary.errors.push(`lamp: only ${shop.bought.map((b) => b.item).join(",") || "nothing"} was served within ${made.ticks} ticks`);
      if (darkAt < 0) summary.errors.push(`lamp: the lamp never reached level 0 in ${made.ticks} ticks (on ${lamp.on}, level ${lamp.level}, pulls ${lamp.pulls})`);
      const common = { frame, lamp: lampSaid, bought: shop.bought, take: { ticks: made.ticks, sha256: made.sha256, script }, loadSeconds: o.loadSeconds };
      const d = await draw(page, "room.v1", frame, null);
      save(`room.lamp-pulled.seat.${tier}.png`, d.dataUrl, { what: "the room from the seat (view room.v1) after one pull of the lamp's chain, with bought things on the felt", view: "room.v1", ...common, drawSeconds: d.drawSeconds });
      const camera = { place: EYES, aim: [0, FELT_Y, 0.12], fov: cfg.formats.seatFovDegrees };
      const d2 = await draw(page, "room.v1", frame, camera);
      save(`room.lamp-pulled.felt.${tier}.png`, d2.dataUrl, { what: "the same frame from the player's eyes looking down at the felt", camera, ...common, drawSeconds: d2.drawSeconds });
      summary.shots.push({ name: "room.lamp-pulled", lamp: lampSaid, bought: shop.bought });
      summary.errors.push(...pageErrors(o));
    } finally {
      await o.close();
    }
  }

  summary.files = written;
  summary.faces = faces;
  if (faces && !(faces.typewriter && faces.pen)) summary.errors.push(`the card's faces are not both in the page: ${JSON.stringify(faces)}`);
  writeFileSync(join(outDir, `capture.${tier}.${only.join("-")}.json`), JSON.stringify(summary, null, 2) + "\n");
  console.log(`[${tier}] ${written.length} pictures in ${outDir}; ${summary.errors.length} error(s)`);
  if (summary.errors.length) console.error(summary.errors.join("\n"));
};

await run();
process.exit(0);
