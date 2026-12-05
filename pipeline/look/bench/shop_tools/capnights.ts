// THE CAP ON BOUGHT THINGS OVER THE TEN PLAYED NIGHTS (the lead's B877, 2; src/shop/cap.ts).
//
//   npx tsx pipeline/look/bench/shop_tools/capnights.ts --out <folder outside the repo> [--to 3600 | --to end]
//       [--menu nine | all] [--every 300] [--first 30] [--head still | sweep] [--takeoff none | standin] [--allow-changes]
//
// The nights: the ten played nights (tests/table.helpers.ts, PLAYED_NIGHTS: the engine's night.later, seeds 1 to
// 10, the made-up player's hands playing; the lead's B500 and B507, 2). The list of lines is read first
// (readTheList, the lead's B813), so the nights are not the silent-lengths nights; "list read" or not is written.
//
// The buys, as in tests/table.shopdraws.test.ts: by the page's own press, `shop.buy:<item>`, one every --every
// ticks from tick --first of the preset's start, the menu's things in an order that turns by one with each seed.
// --menu nine: the nine of that test, once each. --menu all: the eighteen of the menu, round and round to the
// last tick. The money is the night's own: the game takes each spend or refuses it.
//
// The head: --head still is the night's own (no script of the head; where it looks is written). --head sweep adds
// a head at the seat's eye place that looks at the table for 600 ticks and then turns to the player's left and
// back (170 degrees, 8 degrees a tick, 60 ticks away), over and over: a made-up player who looks round every 10 s.
//
// An order is told by its `orderId` (order_<n>), which no other order of the night has. Its `uid` (bought.<n>) is
// NOT one order's alone: the name of an order dropped unpaid goes to the next order pressed (buying.ts,
// nextOrderUid). The first cut of this tool told orders by uid and so counted a dropped order and the later order
// of its name as one; its counts at e7dc2fee are wrong wherever an order was dropped.
// An order is served when it leaves the queue from `sliding` (the step that delivers it takes it out); it is
// dropped when it leaves the queue from any other phase, and the player's dollars, the price and the shop's
// events of that tick are written.
// Counted for each order: the ticks it was `waiting` (0 for one that never waited), whether it was served, and
// whether it lay by the floor. An order still waiting on the last tick is listed apart with its wait so far.
//
// THINGS THAT LEAVE OR COME WITH NO HAND ON THEM (the lead's B930, 5; the bar is 0 in the player's view):
//   left: every thing of an order named to go for room (world.shop.gone) leaves with no hand on it. Counted: how
//         many of them were within IN_PICTURE_DEGREES of straight ahead of the head on that tick (the headset's
//         picture reaches about 61 degrees to its corners, src/shop/cap.ts), and within the cap's own angle.
//   came: a bought thing that stands in the room for the first time, of an order that was not served and is not
//         being served on that tick. Every other bought thing comes by Sal's serve.
// THE TAKE-OFF (B930, 2; src/shop/takeoff.ts). --takeoff none: the engine as it is built (no mayTakeOff until the
// table's builder pushes his: nothing is named). --takeoff standin: a STAND-IN for the table, in this tool alone:
// mayTakeOff says yes for every thing, and the named thing's row says "away" 196 ticks after it was named. What
// the take-off did is counted from the engine's own log (named, done, taken by the player, given up).
// Nothing is drawn; no browser is opened. Written: capnights.json and capnights.md into --out.
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { startNight } from "../../../../src/capture/worldtake";
import { config } from "../../../../src/core/config";
import { stillInputs } from "../../../../src/core/world";
import { SHOP_CAP, SHOP_CAP_VIEW_DEGREES, SHOP_WAIT_LIMIT_SECONDS } from "../../../../src/shop/cap";
import { SHOP_ITEMS } from "../../../../src/shop/catalog";
import { TAKE_OFF } from "../../../../src/shop/takeoff";
import { readTheList } from "../../../../src/sound/testing/listread";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const argv = process.argv.slice(2);
const flag = (name: string, or: string): string => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : or;
};
const out = flag("out", "");
if (!out) throw new Error("--out <folder outside the repo> is needed.");
const outDir = resolve(out);
if (!relative(root, outDir).startsWith("..")) throw new Error(`--out must be outside the repo: ${outDir}`);
const git = (...a: string[]) => execFileSync("git", a, { cwd: root, encoding: "utf8" }).trim();
const changes = git("status", "--porcelain").split("\n").filter((l) => l.trim().length > 0);
if (changes.length > 0 && !argv.includes("--allow-changes")) {
  console.error(`The tree has ${changes.length} changed or untracked file(s); a count is made from a clean commit. First: ${changes[0]}`);
  process.exit(2);
}
const commit = git("rev-parse", "HEAD") + (changes.length > 0 ? `+${changes.length} changes` : "");
mkdirSync(outDir, { recursive: true });

const NIGHTS = { preset: "night.later", seeds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], autoplay: true } as const;
const NINE = ["darts", "ball", "boombox", "hairspray", "flare", "bottle_rocket", "extinguisher", "clippers", "tonic"];
const menu = flag("menu", "nine");
const items: string[] = menu === "all" ? SHOP_ITEMS.map((i) => i.id) : NINE;
const every = Number(flag("every", "300"));
const first = Number(flag("first", "30"));
const toFlag = flag("to", "3600");
const TO = toFlag === "end" ? 400_000 : Number(toFlag);
const headKind = flag("head", "still");
const takeOffKind = flag("takeoff", "none");
if (takeOffKind !== "none" && takeOffKind !== "standin") throw new Error(`--takeoff none | standin, not ${takeOffKind}`);
/** The headset's picture reaches about this far from straight ahead, to its corners (src/shop/cap.ts). */
const IN_PICTURE_DEGREES = 61;
const hz = config.clock.tickHz;
const secs = (ticks: number): number => +(ticks / hz).toFixed(2);

const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
/** The angle, in degrees, between straight ahead of the head and a point (as tests/shop.cap.test.ts reckons it). */
const degreesOff = (head: { p: readonly number[]; q: readonly number[] }, at: readonly number[]): number => {
  const [x, y, z, w] = head.q;
  const ahead = [-(2 * (x * z + w * y)), -(2 * (y * z - w * x)), -(1 - 2 * (x * x + y * y))];
  const d = [at[0] - head.p[0], at[1] - head.p[1], at[2] - head.p[2]];
  const cos = (ahead[0] * d[0] + ahead[1] * d[1] + ahead[2] * d[2]) / (Math.hypot(...ahead) * Math.hypot(...d));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};
/** The made-up look round: 600 ticks at the table, 22 ticks turning, 60 away, 22 back. */
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};

interface OrderRow { orderId: string; left: null | { tick: number; from: string; playerDollars: number; priceDollars: number; nightOver: boolean; events: string[] }; uid: string; item: string; pressedTick: number; waitTicks: number; servedTick: number | null; byFloor: boolean; stillWaiting: boolean; dropped: boolean; lastPhase: string; lastTick: number; heldTicks: number; firstTicks: number; paidWaitTicks: number; reachTick: number | null; byGuard: boolean }
interface NightRow { seed: number; ticks: number; over: boolean; presses: number; orders: OrderRow[]; mostStanding: number; mostByFloor: number; headYawMoved: number; refusedSpends: number; named: number; namedThings: number; nearestNamedDegrees: number | null; leftInPicture: string[]; leftInCapView: string[]; cameWithNoServe: string[]; takeOff: { named: number; done: number; takenByPlayer: number; gaveUp: number; orderLeft: number; each: string[] } }

const read = await readTheList();
const nights: NightRow[] = [];
let mostInQueue = 0;
for (const seed of NIGHTS.seeds) {
  const night = startNight({ preset: NIGHTS.preset, seed, autoplay: NIGHTS.autoplay });
  const world = night.engine.world;
  const shop = night.set.shop.engine();
  if (takeOffKind === "standin") shop.mayTakeOff = () => true;
  const leftInPicture: string[] = []; const leftInCapView: string[] = []; const cameWithNoServe: string[] = [];
  const seenThings = new Set<string>();
  let presses = 0;
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      if (headKind === "sweep") {
        const yaw = sweepYaw(now);
        inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      }
      const n = (now - first) / every;
      if (now >= first && Number.isInteger(n) && (menu === "all" || n < items.length)) {
        inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
        presses += 1;
      }
      return inputs;
    },
  });
  const orders = new Map<string, OrderRow>();
  const servedByUid = new Map<string, OrderRow>();
  let mostStanding = 0; let mostByFloor = 0; let refusedSpends = 0; let named = 0; let namedThings = 0; let nearestNamed: number | null = null;
  const yaw0 = [...world.hands.head.q];
  let headYawMoved = 0;
  let tick = 0;
  while (tick < TO && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    mostInQueue = Math.max(mostInQueue, shop.buying.queue.length);
    for (const [at, o] of shop.buying.queue.entries()) {
      let row = orders.get(o.orderId);
      if (!row) { row = { orderId: o.orderId, left: null, uid: o.uid, item: o.itemId, pressedTick: tick, waitTicks: 0, servedTick: null, byFloor: false, stillWaiting: false, dropped: false, lastPhase: o.phase, lastTick: tick, heldTicks: 0, firstTicks: 0, paidWaitTicks: 0, reachTick: null, byGuard: false }; orders.set(o.orderId, row); }
      if (o.phase === "waiting") row.waitTicks += 1;
      // the guard (B907, 2a): the ticks an order is `queued` or `waiting`, the ticks it waits paid for, the tick its reach begins
      if (o.phase === "queued" || o.phase === "waiting") row.heldTicks += 1;
      // the guard's clock (B993, 3): the ticks it is queued or waiting with no order before it in the queue
      if ((o.phase === "queued" || o.phase === "waiting") && at === 0) row.firstTicks += 1;
      if (o.phase === "waiting" && o.paid) row.paidWaitTicks += 1;
      if (o.phase === "reaching_under" && row.reachTick === null) row.reachTick = tick;
      row.lastPhase = o.phase; row.lastTick = tick;
    }
    // an order that is in the queue no more: served if it left from `sliding`, dropped otherwise
    const inQueueNow = new Set(shop.buying.queue.map((o) => o.orderId));
    for (const row of orders.values()) {
      if (row.left !== null || inQueueNow.has(row.orderId)) continue;
      const price = SHOP_ITEMS.find((i) => i.id === row.item)?.price ?? 0;
      row.left = { tick, from: row.lastPhase, playerDollars: world.game.view?.seats.You.dollars ?? -1, priceDollars: price, nightOver: world.game.over, events: shop.raisedEvents.filter((e) => e.tick === world.tick).map((e) => e.event) };
      if (row.lastPhase === "sliding") { row.servedTick = tick; servedByUid.set(row.uid, row); } else row.dropped = true;
    }
    for (const h of world.game.happenings) if (h.kind === "move_refused" && h.tried === "spend") refusedSpends += 1;
    // The stand-in for the table's part of a take-off: the named thing is out of the room 196 ticks after its naming.
    const off = world.shop.takeOff;
    if (takeOffKind === "standin" && off && shop.tick >= off.since + TAKE_OFF.awayTicks) {
      const t = world.things.list.find((x) => x && x.id === off.thing);
      if (t && t.where !== "away") { t.where = "away"; t.heldBy = null; t.v = [0, 0, 0]; t.w = [0, 0, 0]; }
    }
    const standing = world.things.list.filter((t) => t && t.where !== "away" && typeof t.data?.bought === "string");
    // a bought thing in the room for the first time: its order was served, or is being served on this tick
    for (const t of standing) {
      if (seenThings.has(t.id)) continue;
      seenThings.add(t.id);
      const uid = t.data.bought as string;
      if (!servedByUid.has(uid) && world.shop.serve?.uid !== uid) cameWithNoServe.push(`seed ${seed} ${t.kind} (${t.id}) on tick ${tick}`);
    }
    for (const t of standing) if (t.data.on === "floor" || t.where === "floor") { const row = servedByUid.get(t.data.bought as string); if (row) row.byFloor = true; }
    mostStanding = Math.max(mostStanding, standing.length);
    // an order named to go on this tick (world.shop.gone): how far each of its things is from straight ahead of the head
    for (const uid of world.shop.gone) {
      named += 1;
      for (const t of standing) if (t.data.bought === uid) {
        namedThings += 1;
        const off = degreesOff(world.hands.head, t.p);
        nearestNamed = nearestNamed === null ? off : Math.min(nearestNamed, off);
        if (off <= IN_PICTURE_DEGREES) leftInPicture.push(`seed ${seed} ${t.kind} (${t.id}) on tick ${tick}, ${off.toFixed(1)} degrees`);
        if (off <= SHOP_CAP_VIEW_DEGREES) leftInCapView.push(`seed ${seed} ${t.kind} (${t.id}) on tick ${tick}, ${off.toFixed(1)} degrees`);
      }
    }
    mostByFloor = Math.max(mostByFloor, new Set(standing.filter((t) => t.where === "floor").map((t) => t.data.bought)).size);
    const q = world.hands.head.q;
    headYawMoved = Math.max(headYawMoved, (2 * Math.acos(Math.min(1, Math.abs(q[0] * yaw0[0] + q[1] * yaw0[1] + q[2] * yaw0[2] + q[3] * yaw0[3]))) * 180) / Math.PI);
  }
  const byGuard = new Set(shop.fullOrders.map((f) => f.orderId));
  for (const row of orders.values()) row.byGuard = byGuard.has(row.orderId);
  const inQueue = new Map(shop.buying.queue.map((o) => [o.orderId, o.phase]));
  for (const row of orders.values()) row.stillWaiting = inQueue.get(row.orderId) === "waiting";
  const log = shop.takeOffLog;
  const takeOff = { named: log.filter((l) => l.did === "named").length, done: log.filter((l) => l.did === "done").length, takenByPlayer: log.filter((l) => l.did === "taken_by_player").length, gaveUp: log.filter((l) => l.did === "gave_up").length, orderLeft: log.filter((l) => l.did === "order_left").length, each: log.map((l) => `seed ${seed} ${l.did} ${l.thing} on tick ${l.tick - night.startTick} for ${l.orderId}`) };
  nights.push({ leftInPicture, leftInCapView, cameWithNoServe, takeOff, seed, ticks: tick, over: world.game.over, presses, orders: [...orders.values()], mostStanding, mostByFloor, headYawMoved: +headYawMoved.toFixed(1), refusedSpends, named, namedThings, nearestNamedDegrees: nearestNamed === null ? null : +(nearestNamed as number).toFixed(1) });
}

const pct = (sorted: number[], p: number): number => (sorted.length === 0 ? 0 : sorted[Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1)]);
const all = nights.flatMap((n) => n.orders);
const served = all.filter((o) => o.servedTick !== null);
const waits = served.map((o) => o.waitTicks).sort((a, b) => a - b);
const waitsOfWaited = served.filter((o) => o.waitTicks > 0).map((o) => o.waitTicks).sort((a, b) => a - b);
const still = all.filter((o) => o.stillWaiting);
const summary = {
  commit, linesTimed: read.said, cap: SHOP_CAP, nights: NIGHTS, menu, items, every, first, to: toFlag, head: headKind, takeOff: takeOffKind,
  noHand: {
    inPictureDegrees: IN_PICTURE_DEGREES,
    thingsNamedToGo: nights.reduce((a, n) => a + n.namedThings, 0),
    leftInThePicture: nights.flatMap((n) => n.leftInPicture),
    leftInTheCapsView: nights.flatMap((n) => n.leftInCapView),
    cameWithNoServe: nights.flatMap((n) => n.cameWithNoServe),
  },
  takeOffs: {
    named: nights.reduce((a, n) => a + n.takeOff.named, 0), done: nights.reduce((a, n) => a + n.takeOff.done, 0), takenByPlayer: nights.reduce((a, n) => a + n.takeOff.takenByPlayer, 0),
    gaveUp: nights.reduce((a, n) => a + n.takeOff.gaveUp, 0), orderLeft: nights.reduce((a, n) => a + n.takeOff.orderLeft, 0), aNight: nights.map((n) => n.takeOff.named),
  },
  orders: all.length, served: served.length, dropped: all.filter((o) => o.dropped).length, stillWaitingAtTheEnd: still.length,
  droppedLastSeen: nights.flatMap((n) => n.orders.filter((o) => o.dropped).map((o) => `seed ${n.seed} ${o.item} ${o.lastPhase} on tick ${o.lastTick} of ${n.ticks}, waited ${secs(o.waitTicks)} s, the player's dollars ${o.left?.playerDollars} against the price ${o.left?.priceDollars}${o.left?.nightOver ? ", the night over" : ""}`)).join("; "),
  droppedWithDollarsShort: all.filter((o) => o.dropped && o.left !== null && !o.left.nightOver && o.left.playerDollars < o.left.priceDollars).length,
  droppedByTheGuard: all.filter((o) => o.byGuard).length,
  droppedByTheGuardEach: nights.flatMap((n) => n.orders.filter((o) => o.byGuard).map((o) => `seed ${n.seed} ${o.item}: in the queue from tick ${o.pressedTick}, gone on tick ${o.left?.tick}, ${o.heldTicks} ticks queued or waiting`)),
  guard: { limitSeconds: SHOP_WAIT_LIMIT_SECONDS, longestQueuedOrWaitingTicks: Math.max(0, ...all.map((o) => o.heldTicks)), longestFirstInLineTicks: Math.max(0, ...all.map((o) => o.firstTicks)), mostOrdersInTheQueueAtOnce: mostInQueue, paidAndWaited: all.filter((o) => o.paidWaitTicks > 0).map((o) => `${o.item}: ${o.paidWaitTicks} ticks paid for and waiting, reach ${o.reachTick === null ? "never" : `${o.reachTick - o.pressedTick} ticks after it came into the queue`}`) },
  droppedAtTheNightsEnd: all.filter((o) => o.dropped && o.left !== null && o.left.nightOver).length,
  waitedAndNeverServed: nights.flatMap((n) => n.orders.filter((o) => o.servedTick === null && o.waitTicks > 0).map((o) => `seed ${n.seed} ${o.item}: pressed on tick ${o.pressedTick}, waiting ${secs(o.waitTicks)} s, last seen ${o.lastPhase} on tick ${o.lastTick} of ${n.ticks}${o.left?.nightOver ? " (the night's last tick)" : ""}`)),
  queuedBehindAndNeverServed: nights.map((n) => n.orders.filter((o) => o.servedTick === null && o.waitTicks === 0).length),
  servedThatWaited: waitsOfWaited.length,
  waitSecondsPerServedOrder: { median: secs(pct(waits, 0.5)), nineInTen: secs(pct(waits, 0.9)), longest: secs(waits[waits.length - 1] ?? 0) },
  waitSecondsOfThoseThatWaited: { median: secs(pct(waitsOfWaited, 0.5)), nineInTen: secs(pct(waitsOfWaited, 0.9)), longest: secs(waitsOfWaited[waitsOfWaited.length - 1] ?? 0) },
  stillWaitingSecondsSoFar: still.map((o) => secs(o.waitTicks)).sort((a, b) => a - b),
  ordersByFloorANight: nights.map((n) => n.orders.filter((o) => o.byFloor).length),
  mostStanding: Math.max(...nights.map((n) => n.mostStanding)), mostByFloor: Math.max(...nights.map((n) => n.mostByFloor)),
  ordersNamedToGo: nights.reduce((a, n) => a + n.named, 0), viewDegrees: SHOP_CAP_VIEW_DEGREES,
  nearestNamedDegrees: nights.reduce((a: number | null, n) => (n.nearestNamedDegrees === null ? a : a === null ? n.nearestNamedDegrees : Math.min(a, n.nearestNamedDegrees)), null),
};
writeFileSync(join(outDir, "capnights.json"), JSON.stringify({ summary, nights }, null, 1) + "\n");
const md = [
  `# The cap over the ten played nights, at ${commit}`,
  "",
  `Lines: ${read.said}. Nights: ${NIGHTS.preset}, seeds ${NIGHTS.seeds.join(", ")}, the made-up player's hands playing; each to ${toFlag === "end" ? "its end" : `tick ${TO}`}.`,
  `Buys: \`shop.buy:<item>\`, one every ${every} ticks from tick ${first}, ${menu === "all" ? "the eighteen of the menu, round and round" : "the nine of tests/table.shopdraws.test.ts, once each"}, turned by one with each seed. Head: ${headKind === "sweep" ? `made up: ${SWEEP.rest} ticks at the table, then ${SWEEP.yaw} degrees to the player's left at ${SWEEP.step} degrees a tick, ${SWEEP.away} ticks away, and back` : "the night's own"}.`,
  "",
  `Orders ${summary.orders}: served ${summary.served}, in the queue and then gone with no serve ${summary.dropped} (${summary.droppedWithDollarsShort} with the player's dollars under the price on that tick, ${summary.droppedAtTheNightsEnd} on the night's last tick; each: ${summary.droppedLastSeen || "none"}), still waiting on the last tick ${summary.stillWaitingAtTheEnd}. Served orders that waited at all: ${summary.servedThatWaited}.`,
  `The wait of a served order, seconds: median ${summary.waitSecondsPerServedOrder.median}, 9 in 10 ${summary.waitSecondsPerServedOrder.nineInTen}, longest ${summary.waitSecondsPerServedOrder.longest}.`,
  `Of the served orders that waited, seconds: median ${summary.waitSecondsOfThoseThatWaited.median}, 9 in 10 ${summary.waitSecondsOfThoseThatWaited.nineInTen}, longest ${summary.waitSecondsOfThoseThatWaited.longest}.`,
  `Orders that waited and were never served: ${summary.waitedAndNeverServed.join("; ") || "none"}. Orders never served that did not wait themselves (in the queue behind, first in first out), a night: ${summary.queuedBehindAndNeverServed.join(", ")}.`,
  `The guard (${SHOP_WAIT_LIMIT_SECONDS} s on the order's own clock, src/shop/cap.ts; an order is in the queue from the tick after its press): orders it dropped ${summary.droppedByTheGuard} (${summary.droppedByTheGuardEach.join("; ") || "none"}). The longest any order was queued or waiting, served or not: ${summary.guard.longestQueuedOrWaitingTicks} ticks; the longest any was so with no order before it in the queue: ${summary.guard.longestFirstInLineTicks} ticks; the most orders in the queue at once: ${summary.guard.mostOrdersInTheQueueAtOnce}. Orders that waited paid for: ${summary.guard.paidAndWaited.join("; ") || "none"}.`,
  `Still waiting on the last tick, seconds so far: ${summary.stillWaitingSecondsSoFar.join(", ") || "none"}.`,
  `Most bought things standing at once ${summary.mostStanding}; most orders by the floor at once ${summary.mostByFloor}.`,
  `Things that left with no hand on them (every thing of an order named to go): ${summary.noHand.thingsNamedToGo}. Of them within ${IN_PICTURE_DEGREES} degrees of straight ahead of the head on that tick (the headset's picture to its corners): ${summary.noHand.leftInThePicture.length} (${summary.noHand.leftInThePicture.join("; ") || "none"}); within the cap's ${SHOP_CAP_VIEW_DEGREES} degrees: ${summary.noHand.leftInTheCapsView.length} (${summary.noHand.leftInTheCapsView.join("; ") || "none"}). Bought things that came into the room of an order not served and not being served: ${summary.noHand.cameWithNoServe.length} (${summary.noHand.cameWithNoServe.join("; ") || "none"}).`,
  `The take-off: ${takeOffKind === "standin" ? "a STAND-IN for the table in this tool alone (mayTakeOff yes for every thing; the named thing away 196 ticks after its naming)" : "the engine as built, with no mayTakeOff: nothing can be named"}. Things named ${summary.takeOffs.named} (a night: ${summary.takeOffs.aNight.join(", ")}), taken off ${summary.takeOffs.done}, taken by the player before the touch ${summary.takeOffs.takenByPlayer}, given up ${summary.takeOffs.gaveUp}, ended because the order left ${summary.takeOffs.orderLeft}.`,
  `Orders named to go for room: ${summary.ordersNamedToGo}; the nearest of their things to straight ahead of the head on the tick it was named: ${summary.nearestNamedDegrees ?? "none"} degrees (a thing within ${SHOP_CAP_VIEW_DEGREES} degrees is not named, but for an order paid for and past the guard's limit).`,
  "",
  "| seed | ticks played | night over | presses | orders | served | dropped | still waiting | by the floor | waited (s, each served order that waited) | most standing | most by the floor | the head turned at most (degrees) | spends refused | orders named to go | their things | the nearest of them to straight ahead (degrees) |",
  "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|",
  ...nights.map((n) => `| ${n.seed} | ${n.ticks} | ${n.over ? "yes" : "no"} | ${n.presses} | ${n.orders.length} | ${n.orders.filter((o) => o.servedTick !== null).length} | ${n.orders.filter((o) => o.dropped).length} | ${n.orders.filter((o) => o.stillWaiting).map((o) => `${o.item} ${secs(o.waitTicks)} s`).join(", ") || "0"} | ${n.orders.filter((o) => o.byFloor).length} | ${n.orders.filter((o) => o.servedTick !== null && o.waitTicks > 0).map((o) => `${o.item} ${secs(o.waitTicks)}`).join(", ") || "none"} | ${n.mostStanding} | ${n.mostByFloor} | ${n.headYawMoved} | ${n.refusedSpends} | ${n.named} | ${n.namedThings} | ${n.nearestNamedDegrees ?? "none"} |`),
  "",
];
writeFileSync(join(outDir, "capnights.md"), md.join("\n"));
console.log(md.join("\n"));
