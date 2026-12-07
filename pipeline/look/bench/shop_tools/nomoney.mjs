#!/usr/bin/env node
// VRPOKER_AGENT=<name> node pipeline/look/bench/shop_tools/nomoney.mjs --out <folder outside the repo> [--tier rough]
//     [--seed 141] [--item ball] [--after 31] [--ticks 4200] [--times 3] [--png] [--presses 30:boombox,60:camera,...]
// THE BUY CARD READING NO MONEY, FROM THE SEAT (the lead's B1537 (3), B1593 (4); src/shop/plate.ts).
// One take of a night of the lead's list as tests/shop.nomoney.test.ts plays it: the preset night.later, the seed
// of --seed, the game playing itself, the whole menu pressed round, one press every 300 ticks from tick 30
// (`shop.buy:<thing>`, thing number (n + seed) of the menu). The tool reads from the take the first tick on which
// the shop's list of orders that left for want of dollars (world.shop.short) holds --item, and makes the take a
// second time with ONE press more: `shop.tile:<item>` two ticks after that tick, which opens that thing's page on
// the card and buys nothing (a later press of the round has turned the card to another thing's page by then). It
// says whether the second take's rows of the shop are the first's, tick for tick, card apart.
// With --presses <tick:thing,...> those presses of Buy are the night's and the round is not pressed (the made
// night of tests/shop.nomoney.test.ts: six things for the 200 dollars, no Buy struck).
// Written, with its record: nomoney_seed<seed>_tick<tick>_<times>x_<tier>.jpg (or .png with --png): the house
// card by the free camera at the seat's eye place, aimed at the card's middle, the field of view of 70 degrees
// narrowed --times times, on the tick --after ticks after the order left (rounded down to a drawn frame; a drawn
// frame is 2 ticks). The record holds the take's own row of the shop on that tick and the player's dollars.
// A JPEG at quality 90 unless --png: no number in the record is read from the picture's pixels (B831, 3).
// Nothing is said of how the picture looks.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { args, openPage, pngOf, writeRecord } from "../../../../tools/lib/page.mjs";
import { root, config } from "../../../../tools/lib/paths.mjs";

const a = args();
const cfg = config();
const tier = a.flag("tier", "rough");
const outFlag = a.flag("out", "");
if (!outFlag) { console.error("nomoney.mjs: give --out <folder>"); process.exit(2); }
const outDir = resolve(outFlag);
mkdirSync(outDir, { recursive: true });
const SEED = Number(a.flag("seed", "141"));
const ITEM = a.flag("item", "ball");
const AFTER = Number(a.flag("after", "31"));
const TICKS = Number(a.flag("ticks", "4200"));
const TIMES = Number(a.flag("times", "3"));
const PNG = a.has("png");
const items = cfg.shop.items.map((i) => i.id);
if (!Number.isInteger(SEED) || SEED < 0 || !items.includes(ITEM) || !Number.isInteger(AFTER) || AFTER < 2 || !Number.isInteger(TICKS) || TICKS < 60 || !(TIMES >= 1)) {
  console.error("nomoney.mjs: --seed a whole number, --item a thing of the menu, --after ticks (2 or more), --ticks a whole number, --times 1 or more");
  process.exit(2);
}
const format = tier === "film" ? { width: 2720, height: 1530 } : { width: 1280, height: 720 };
const git = (...argv) => execFileSync("git", argv, { cwd: root, encoding: "utf8" }).trim();
const fullCommit = () => git("rev-parse", "HEAD") + (git("status", "--porcelain").length > 0 ? "+changes" : "");
const EYE = [0, cfg.seat.eyeHeightM, cfg.seat.tableDiameterM / 2 + 0.3];
const PRESET = "night.later";
const EVERY = 300;
const FIRST = 30;
const PRESSES = a.flag("presses", "");
const round = [];
if (PRESSES) {
  for (const one of PRESSES.split(",")) {
    const [at, thing] = one.split(":");
    if (!Number.isInteger(Number(at)) || !items.includes(thing)) { console.error(`nomoney.mjs: --presses ${one} is not <tick>:<thing of the menu>`); process.exit(2); }
    round.push({ tick: Number(at), presses: [`shop.buy:${thing}`] });
  }
  round.sort((x, y) => x.tick - y.tick);
} else {
  for (let n = 0; FIRST + n * EVERY < TICKS; n++) round.push({ tick: FIRST + n * EVERY, presses: [`shop.buy:${items[(n + SEED) % items.length]}`] });
}

const T0 = Date.now();
const stage = (said) => console.error(`[${((Date.now() - T0) / 1000).toFixed(1)} s] ${said}`);
stage(`opening the page, tier ${tier}, ${format.width} by ${format.height}`);
const { page, close, consoleLines } = await openPage({ width: format.width, height: format.height, tier, seed: SEED, query: { preset: PRESET } });
let code = 0;
try {
  // The take, and what it says of the shop: the rows on which the list of orders that left for want of dollars changed.
  const takeOf = (script, load) => page.evaluate(async ({ preset, seed, script, ticks, load }) => {
    const v = window.vrPoker;
    const t = await v.makeTake({ preset, seed, script, ticks, autoplay: true });
    const take = JSON.parse(t.text);
    if (load) await v.loadTake(t.text);
    const info = v.info();
    // each row of the shop without the card's own state (which page lies open), as text: the same night has the same rows
    // (a take writes a row when any of the slice changed, so a row on which the card's page alone changed is left out here)
    const shopRows = [];
    for (const [at, part] of take.slices.shop ?? []) {
      const { cardOpen, card, ...rest } = part ?? {};
      const text = JSON.stringify(rest);
      if (shopRows.length === 0 || shopRows[shopRows.length - 1][1] !== text) shopRows.push([at, text]);
    }
    const short = (take.slices.shop ?? []).map(([at, part]) => ({ tick: at, short: part?.short ?? null }));
    const game = (take.slices.game ?? []).map(([at, part]) => [at, part?.view?.seats?.You?.dollars ?? null]);
    const shopParts = (take.slices.shop ?? []).map(([at, part]) => [at, {
      orders: part?.orders ?? null,
      serve: part?.serve ? { uid: part.serve.uid ?? null, item: part.serve.item ?? part.serve.itemId ?? null, phase: part.serve.phase ?? null } : null,
      full: part?.full ?? null,
      short: part?.short ?? null,
      cardOpen: part?.cardOpen ?? null,
      card: part?.card ?? null,
      bought: (part?.bought ?? []).length,
    }]);
    return { sha256: t.sha256, ticks: t.ticks, autoplay: take.autoplay, startTick: take.startTick, ticksPerFrame: info.tickHz / info.captureFps, shopRows, short, game, shopParts };
  }, { preset: PRESET, seed: SEED, script, ticks: TICKS, load });
  const lastUpTo = (rows, tick) => { let got = null; for (const [at, v] of rows) if (at <= tick) got = v; return got; };
  const leftOf = (made) => {
    const row = made.short.find((r) => Array.isArray(r.short) && r.short.some((s) => s.item === ITEM));
    return row ? row.tick : null;
  };

  stage("the page is open; making the take of the night as the test plays it");
  const plain = await takeOf(round, false);
  const left = leftOf(plain);
  if (left === null) { console.error(`nomoney.mjs: in ${TICKS} ticks of seed ${SEED} no order of ${ITEM} left for want of dollars`); process.exit(1); }
  const tileAt = left + 2;
  const drawTick = Math.floor((left + AFTER) / plain.ticksPerFrame) * plain.ticksPerFrame;
  if (drawTick <= tileAt || drawTick > TICKS) { console.error(`nomoney.mjs: tick ${drawTick} to draw is not after the press of tick ${tileAt} and within ${TICKS}`); process.exit(1); }
  const nextBuy = round.find((r) => r.tick >= tileAt);
  if (nextBuy && nextBuy.tick <= drawTick) { console.error(`nomoney.mjs: the round's press of tick ${nextBuy.tick} turns the card's page before tick ${drawTick}`); process.exit(1); }
  stage(`the ${ITEM} left for want of dollars on tick ${left}; making the take again with shop.tile:${ITEM} on tick ${tileAt}`);
  const script = [...round, { tick: tileAt, presses: [`shop.tile:${ITEM}`] }].sort((x, y) => x.tick - y.tick);
  const made = await takeOf(script, true);
  const sameNight = made.shopRows.length === plain.shopRows.length && made.shopRows.every(([at, text], i) => plain.shopRows[i][0] === at && plain.shopRows[i][1] === text);
  const leftAgain = leftOf(made);
  stage(`the take is made and loaded: ${made.ticks} ticks; the shop's rows without the card's page ${sameNight ? "are" : "are NOT"} the first take's`);
  if (!sameNight) {
    const i = made.shopRows.findIndex(([at, text], k) => !plain.shopRows[k] || plain.shopRows[k][0] !== at || plain.shopRows[k][1] !== text);
    console.error(`nomoney.mjs: the shop's rows first differ at row ${i} of ${made.shopRows.length} against ${plain.shopRows.length}: with the press tick ${made.shopRows[i]?.[0]} ${String(made.shopRows[i]?.[1]).slice(0, 400)} | without, tick ${plain.shopRows[i]?.[0]} ${String(plain.shopRows[i]?.[1]).slice(0, 400)}`);
    process.exit(1);
  }
  if (leftAgain !== left) { console.error(`nomoney.mjs: with the press more the ${ITEM} left on ${leftAgain}, not ${left}`); process.exit(1); }

  const frame = drawTick / made.ticksPerFrame;
  await page.evaluate(({ frame }) => window.vrPoker.still("room.v1", frame), { frame });
  const cardAt = await page.evaluate((cardName) => {
    let scene = window.vrPokerWorld.lights.group;
    while (scene.parent) scene = scene.parent;
    const shop = scene.getObjectByName("shop.scene");
    const c = shop ? shop.getObjectByName(cardName) : null;
    if (!c) return null;
    c.updateWorldMatrix(true, false);
    c.geometry.computeBoundingBox();
    const b = c.geometry.boundingBox;
    const e = c.matrixWorld.elements;
    const cx = (b.min.x + b.max.x) / 2, cy = (b.min.y + b.max.y) / 2, cz = (b.min.z + b.max.z) / 2;
    return { at: [e[0] * cx + e[4] * cy + e[8] * cz + e[12], e[1] * cx + e[5] * cy + e[9] * cz + e[13], e[2] * cx + e[6] * cy + e[10] * cz + e[14]] };
  }, "shop.house-card.lit");
  if (!cardAt) { console.error("nomoney.mjs: no shop.house-card.lit under shop.scene"); process.exit(1); }
  const camera = { place: EYE, aim: cardAt.at, fov: (2 * Math.atan(Math.tan((70 * Math.PI) / 360) / TIMES) * 180) / Math.PI };
  await page.evaluate(({ place, aim, fov }) => window.vrPoker.setCamera(place, aim, fov), camera);
  const url = await page.evaluate(({ frame, png }) => {
    const still = window.vrPoker.still("room.v1", frame);
    return png ? still : document.querySelector("canvas").toDataURL("image/jpeg", 0.9);
  }, { frame, png: PNG });
  await page.evaluate(() => window.vrPoker.setCamera(null));
  const name = `nomoney_seed${SEED}_tick${drawTick}_${TIMES}x_${tier}.${PNG ? "png" : "jpg"}`;
  const file = join(outDir, name);
  writeFileSync(file, PNG ? pngOf(url) : Buffer.from(url.split(",")[1], "base64"));
  const shopOnLeft = lastUpTo(made.shopParts, left);
  const shopOnDraw = lastUpTo(made.shopParts, drawTick);
  const lastShortTick = (() => { let last = null; for (const [at, part] of made.shopParts) if (Array.isArray(part.short) && part.short.some((s) => s.item === ITEM)) last = at; return last; })();
  const firstWithout = made.shopParts.find(([at, part]) => at > left && !(Array.isArray(part.short) && part.short.some((s) => s.item === ITEM)));
  const record = {
    commit: fullCommit(),
    what: `the house card at ${TIMES}x, from the seat, on a tick the shop keeps an order of the ${ITEM} that left for want of dollars`,
    tier,
    format,
    preset: PRESET,
    seed: SEED,
    autoplay: made.autoplay,
    takeSha256: made.sha256,
    takeTicks: made.ticks,
    script: `${script.length} rows: ${PRESSES ? `the presses of Buy ${PRESSES} and no round` : `the whole menu pressed round, shop.buy:<thing number (n + ${SEED}) of the menu> on tick ${FIRST} + ${EVERY} n (the night of tests/shop.nomoney.test.ts)`}, and ONE press more, shop.tile:${ITEM} on tick ${tileAt}: it opens that thing's page on the card and buys nothing`,
    theShopsRowsAreTheNightsWithoutThatPress: sameNight,
    item: ITEM,
    price: cfg.shop.items.find((i) => i.id === ITEM).price,
    leftForWantOfDollarsOnTick: left,
    dollarsOnThatTick: lastUpTo(made.game, left),
    shopOnThatTick: shopOnLeft,
    theShopKeepsItToTick: firstWithout ? firstWithout[0] - 1 : lastShortTick,
    frame,
    tick: drawTick,
    ticksAfterItLeft: drawTick - left,
    dollarsOnTheDrawnTick: lastUpTo(made.game, drawTick),
    shopOnTheDrawnTick: shopOnDraw,
    view: "free camera",
    times: TIMES,
    camera,
    file: name,
    // what the page said of errors while it drew (a shader of the game's that did not compile is named here)
    pageErrors: consoleLines.filter((l) => /^(error|pageerror)/.test(l)).map((l) => l.split("\n").filter((x) => /ERROR|Material Name|Shader Error/.test(x)).join(" | ").slice(0, 600)),
  };
  writeRecord(file, record);
  console.log(`${name}: seed ${SEED}, the ${ITEM} left for want of dollars on tick ${left} with ${record.dollarsOnThatTick} dollars against ${record.price}; drawn on tick ${drawTick} (${drawTick - left} after); the take's shop row there ${JSON.stringify(shopOnDraw)}`);
  console.log(`the shop keeps it in world.shop.short from tick ${left} to tick ${record.theShopKeepsItToTick}; the shop's rows without the card's page ${sameNight ? "are" : "are NOT"} those of the night without the press of tick ${tileAt}`);
  console.log(`commit ${record.commit}`);
  for (const l of consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(-8)) { console.log("  page " + l); code = 1; }
} catch (e) {
  code = 1;
  console.error(`nomoney.mjs failed: ${e.message}`);
  for (const l of consoleLines.slice(-12)) console.error("  page " + l);
} finally {
  await close();
}
process.exit(code);
