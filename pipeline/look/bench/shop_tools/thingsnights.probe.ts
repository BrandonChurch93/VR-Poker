// HOW MANY BOUGHT THINGS ARE IN THE ROOM AT ONCE ON THE THREE NIGHTS (the lead's B605, 2).
// A probe of the shop's builder; it is no test of the game and is in no list of vite.config.ts.
// How it is run, from the repository's root, on a clean tree (the copy is taken away after):
//   cp pipeline/look/bench/shop_tools/thingsnights.probe.ts tests/zz.shopthings.test.ts
//   SEEDS=2,5,9 OUT=/tmp/thingsnights.json npx vitest run --project unit tests/zz.shopthings.test.ts ; rm tests/zz.shopthings.test.ts
// What it does: plays whole nights in the engine as the joined game plays them (preset night.first, capture,
// autoplay: the made-up player by name; the way of kit/notes/pace-against-drawn.probe.ts), one tick at a
// time. On every tick it counts the things of world.things that carry data.bought and are not "away", and
// the rows of world.shop.bought and world.shop.orders. For each night it writes the largest count, the first
// tick it stood at, the things then, and every press of the shop the night had. No code of the game is
// changed; no paid call.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";

const git = (...argv: string[]): string => execFileSync("git", argv, { encoding: "utf8" }).trim();

it("the bought things in the room, tick by tick, on whole nights", () => {
  const seeds = (process.env.SEEDS ?? "2").split(",").map(Number);
  const LIMIT = 400000;
  const nights: unknown[] = [];
  for (const seed of seeds) {
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let most = 0;
    let mostTick = -1;
    let mostThings: { id: string; kind: string; where: string }[] = [];
    let mostRows = 0;
    let mostRowsTick = -1;
    let ordersSeen = 0;
    let cardOpenTicks = 0;
    const shopPresses: Record<string, number> = {};
    let hands = 0;
    let t = 0;
    for (; t < LIMIT && !world.game.over; t++) {
      n.engine.step(1);
      const tick = n.engine.clock.tick;
      const here = world.things.list.filter((x) => x.data.bought !== undefined && x.data.bought !== null && x.where !== "away");
      if (here.length > most) {
        most = here.length;
        mostTick = tick;
        mostThings = here.map((x) => ({ id: x.id, kind: x.kind, where: x.where }));
      }
      const rows = world.shop.bought.length;
      if (rows > mostRows) { mostRows = rows; mostRowsTick = tick; }
      ordersSeen = Math.max(ordersSeen, world.shop.orders.length + rows + (world.shop.serve ? 1 : 0));
      if (world.shop.cardOpen) cardOpenTicks++;
      for (const p of world.hands.presses ?? []) if (typeof p === "string" && p.startsWith("shop.")) shopPresses[p] = (shopPresses[p] ?? 0) + 1;
      if (world.game.happenings.some((e) => e.kind === "hand_started")) hands += 1;
    }
    nights.push({ seed, ticks: t, over: world.game.over, hands, mostBoughtThingsInTheRoom: most, firstTickOfIt: mostTick, thingsThen: mostThings, mostRowsOfShopBought: mostRows, firstTickOfThat: mostRowsTick, ordersSeen, cardOpenTicks, shopPresses });
  }
  const out = { what: "the bought things in the room at once on whole nights played by name (night.first, capture, autoplay)", commit: git("rev-parse", "HEAD"), changes: git("status", "--porcelain").split("\n").filter((l) => l && !l.includes("tests/zz.shopthings.test.ts")).length, seeds, nights };
  if (process.env.OUT) writeFileSync(process.env.OUT, JSON.stringify(out, null, 2) + "\n");
  console.log(JSON.stringify(out));
}, 600000);
