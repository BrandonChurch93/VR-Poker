// B12061. Use the winnings on the felt first. By hand eight the ten loose stacks are
// all on the rail. On T7, Buy debited the lighter, but Sal never collected it.
import { expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { playerHands, tablePort } from "../src/hands";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { builtOnDisk } from "../src/scenes/sal/built/testing";
import { STEPS } from "../src/scenes/table/handsteps";
import { TABLE } from "../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { freeTopsOf } from "../src/scenes/table/owed";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { cardHands, CARD_PLAYS } from "../src/shop/cardhands";
import { readTheList } from "../src/sound/testing/listread";

it.skipIf(!builtOnDisk("rough"))("Sal takes one ten directly from the rail for a lighter without breaking the player's roll", async () => {
  await readTheList();
  const seats = await seatThree("rough");
  const sal = seats.men.Sal as unknown as BuiltSal;
  const off = registerSalHandSteps(sal, config);
  try {
    const night = startNight({ preset: "night.later", seed: 22, mode: "live", byHands: true, autoplay: true });
    const e = night.engine, w = e.world, shop = night.set.shop.engine();
    // Only the input planner prefers felt money. Do not move pieces or inject events.
    let wanted = 0;
    e.setSource(playerHands(config, {
      ...tablePort,
      playerMoney(world) {
        const all = tablePort.playerMoney(world);
        if ((world.game.view?.handNumber ?? 0) < 2) return all;
        const felt = all.filter(t => !t.pastLine && t.units === 1 && Math.hypot(t.p[0], t.p[2]) < TABLE.feltRadius);
        return felt.length >= wanted ? felt : all;
      },
    }, e.ctx.random, { override(p, v) {
      if (v.handNumber < 2) return;
      if (p.what === "draw") return { do: "knock" };
      if (p.what !== "turn" && p.what !== "ante") return;
      const full = p.what === "ante" ? 1 : v.toCallStacks + (!v.toCallStacks || v.raisesLeftThisRound ? v.betStacks : 0);
      wanted = Math.min(v.seats.You.stacks, full) - v.player.stacksPastTheLine;
      if (wanted > 0) return { do: "push_stacks", stacks: wanted };
    } }));
    const start = 48321;
    while (!w.game.over && w.tick < start) e.step(1);
    const mine = () => moneyOf(w.things, "You");
    const rail = () => mine().filter(t => t.data.pile === 2).map(t => [t.id, t.where, t.heldBy, ...t.p]);
    const pot = () => potOf(w.things).map(t => t.id).sort();
    const before = rail(), stakes = pot();
    expect(w.game.view?.handNumber).toBe(8);
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    expect(w.game.stepNumber).toBe(226);
    expect(shop.wallet).toEqual({ looseStacks: 10, rolls: 1, potDollars: 40 });
    expect(worthOf(mine())).toBe(15);
    expect(before).toHaveLength(10);
    expect(freeTopsOf(w.things).map(t => t.id)).toEqual(["stack.Vince.6"]);
    expect(mine().filter(t => t.kind === "roll").map(t => t.id)).toEqual(["roll.You.0"]);
    const card = cardHands(CARD_PLAYS["where-it-lies"].steps, tablePort, config, w.tick);
    e.setSource(card);
    const fingers: string[] = [], events: string[] = [], receipts: string[] = [];
    let buy = -1, touch = -1, release = -1, rides = 0, gap = 0, flying = -1, landed = -1;
    while (!w.game.over && w.tick < (buy < 0 ? start + 1200 : buy + 5600)) {
      e.step(1);
      for (const p of night.set.shop.cardTouch().presses) {
        if (!p.startsWith("shop.hover:")) fingers.push(p);
        if (p !== "shop.buy") continue;
        expect(buy).toBe(-1);
        buy = w.tick;
        expect(shop.buying.queue).toMatchObject([{ uid: "bought.1", itemId: "lighter", paidStacks: 1, paidDollars: 10 }]);
      }
      for (const h of w.game.happenings) {
        if (h.kind === "roll_broken") throw Error("Unnecessary change at " + w.tick);
        if (h.kind === "money_spent") {
          events.push(h.kind);
          expect(h).toMatchObject({ tick: buy, to: "house", stacks: 1, dollars: 10, what: "lighter" });
        }
      }
      if (w.game.stepNumber !== 226 || w.game.pending?.actor !== "You" || w.game.pending.what !== "turn" ||
          w.game.view?.potDollars !== 40 || w.game.view.seats.You.dollars !== (buy >= 0 && w.tick > buy ? 140 : 150))
        throw Error("The order changed the bet, turn or balance at " + w.tick);
      const r = w.things.owedTaken;
      if (r?.tick === w.tick - 1) {
        expect(r).toMatchObject({ kind: "purchase", to: "house", hand: "Sal", what: "lighter", spent: buy, left: 0 });
        receipts.push(...r.things);
        const paid = w.things.list.find(t => t.id === r.things[0])!;
        const move = stepsOnMove(w.things.list, paid)!;
        expect(move.alone).not.toBe(true);
        expect(move.steps.touch).toBe(r.tick);
        touch = r.tick;
        release = move.steps.letGo;
      }
      if (worthOf(mine()) !== (touch < 0 ? 15 : 14)) throw Error("Physical wallet changed outside the grip at " + w.tick);
      if (touch >= 0 && w.tick <= release + 1) {
        const paid = w.things.list.find(t => t.id === receipts[0])!;
        if (w.tick === release + 1) expect(paid.where).toBe("away");
        else {
          const d = drawnOnMove(w, paid, w.tick);
          if (!d || d.hidden || d.part !== "rides" || paid.heldBy || paid.data.spot !== "gone" || paid.where === "away")
            throw Error("Missing or spendable price during Sal's grip at " + w.tick);
          sal.drawAt(w, w.tick);
          sal.root.updateMatrixWorld(true);
          const hold = sal.body.holds.R.getWorldPosition(new Vector3());
          gap = Math.max(gap, hold.distanceTo(new Vector3(...d.p)));
          rides++;
        }
      }
      const item = w.things.list.find(t => t.data.bought === "bought.1");
      if (item?.where === "air" && flying < 0) flying = w.tick;
      if (item?.where === "table" && landed < 0) landed = w.tick;
    }
    console.log("RESERVE PRICE", { buy, events, receipts, touch, release, rides, gap, flying, landed, through: w.tick });
    expect(card.skipped).toEqual([]);
    expect(fingers).toEqual(["shop.card.pick", "shop.tile:lighter", "shop.buy", "shop.back"]);
    expect(buy).toBe(48568);
    expect(w.tick).toBe(buy + 5600);
    expect(events).toEqual(["money_spent"]);
    expect(receipts).toEqual(["stack.Vince.6"]);
    expect(touch).toBeGreaterThan(buy);
    expect(release).toBeGreaterThan(touch);
    expect(rides).toBe(release - touch);
    expect(gap).toBeLessThanOrEqual(STEPS.touchMostM);
    expect(flying).toBeGreaterThan(release);
    expect(landed).toBeGreaterThan(flying);
    expect(w.shop.bought).toEqual([{ uid: "bought.1", item: "lighter", tick: landed - 1 }]);
    expect(w.things.list.filter(t => t.data.bought === "bought.1")).toMatchObject([
      { id: "bought.1", kind: "lighter", where: "table", owner: "You", heldBy: null },
    ]);
    expect([shop.buying.queue, w.things.owed, w.shop.serve]).toEqual([[], [], null]);
    expect(w.shop.card.dollars).toBe(140);
    expect(shop.wallet).toEqual({ looseStacks: 9, rolls: 1, potDollars: 40 });
    expect(pot()).toEqual(stakes);
    expect(rail()).toEqual(before.filter(([id]) => id !== receipts[0]));
    expect(mine().filter(t => t.kind === "roll").map(t => t.id)).toEqual(["roll.You.0"]);
  } finally {
    off();
    seats.leave();
  }
}, 240_000);
