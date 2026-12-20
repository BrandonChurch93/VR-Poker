// B14371: a real buy.card notice before Vince's call. Not the buy.lighter delivery
// of table.noticed-push: that separate LATEBUY night and its guards stay intact.
// Times below are the tick stepped, not the clock of the next frame.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { scriptedSource } from "../../src/core/inputs";
import type { Thing } from "../../src/core/world";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../../src/scenes/sal/built/man";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { owedStacksOf } from "../../src/scenes/table/owed";
import { readTheList } from "../../src/sound/testing/listread";
import { landingWitness } from "../table.landing.witness";

const seats = ["You", "Sal", "Vince", "Donnie"] as const;
const menu = ["shop.card.pick", "shop.tile:lighter", "shop.buy", "shop.back"];
const ids = (pieces: Thing[]) => pieces.map(p => p.id).sort();
const callers = ["stack.Vince.6", "stack.Vince.9"];

// Relative to pot_pushed, by actual piece (not the seat its name came from).
const routes: Record<string, [number, number]> = {
  "stack.Vince.6": [1, 31], "stack.Vince.9": [4, 34], "stack.Donnie.14": [7, 37],
  "stack.Sal.10": [10, 40], "stack.You.14": [13, 43], "stack.Vince.14": [16, 46],
  "stack.Vince.8": [19, 52], "stack.You.12": [22, 52], "stack.Sal.13": [25, 55],
  "stack.Sal.14": [28, 61], "stack.Vince.11": [31, 64],
};

it("the first pickup of the house card precedes Vince's paid call on the same tick; one price, one payout", async ({ onTestFinished }) => {
  await readTheList();
  const seated = await seatThree("rough");
  const off = registerSalHandSteps(seated.men.Sal as unknown as BuiltSal, config);
  onTestFinished(() => { off(); seated.leave(); });
  const night = startNight({ preset: "night.first", seed: 3, mode: "capture", autoplay: true });
  const w = night.engine.world;
  const still = scriptedSource([], config);
  const pressed: string[] = [];
  let pick = -1;
  night.setSource({ name: "scripted", at(t, world) {
    const inputs = still.at(t, world);
    const press = pick >= 0 ? menu[(t - pick) / 16] : undefined;
    if (press) { inputs.presses.push(press); pressed.push(press); }
    return inputs;
  } });

  const witness = landingWitness();
  const notices: [number, string][] = [], debits: number[] = [], takes: number[] = [];
  const offBy: number[] = [], bare: number[] = [], shown: string[] = [];
  const arrived = new Set<string>();
  const starts = new Map<string, number[]>();
  const piece = (id: string) => w.things.list.find(p => p.id === id)!;
  let call = -1, debit = -1, award = -1, end = -1, ante = -1, slide = -1, delivered = -1;
  let beforePot: string[] = [], beforeVince: string[] = [], beforeYou: string[] = [];
  let result = false;
  for (let i = 0; i < 30_000 && !w.game.over; i++) {
    night.engine.step(1);
    const t = w.tick - 1, hs = w.game.happenings, view = w.game.view!, things = w.things;
    const piles = seats.map(s => moneyOf(things, s)), pot = potOf(things);
    const table = [...piles.map(worthOf), worthOf(pot)];
    const game = [...seats.map(s => view.seats[s].stacks), view.potStacks];
    const owed = owedStacksOf(things);
    if (table.join() !== game.join()) bare.push(t);
    if ([table[0] - owed, ...table.slice(1)].join() !== game.join()) offBy.push(t);

    // Derive the pickup from the actual turn, never from the measured call tick.
    if (hs.some(h => h.kind === "move" && h.hand === 2 && h.round === "after_draw" &&
      h.seat === "Donnie" && h.move === "bet" && h.stacks === 2)) {
      expect(pick).toBe(-1);
      expect(w.game.pending).toMatchObject({ actor: "Vince", what: "turn" });
      pick = w.game.nextStepTick! - 1;
      expect(pick).toBeGreaterThan(t);
    }
    if (t === pick) {
      expect(game).toEqual([18, 16, 14, 23, 9]);
      expect(callers.every(id => ids(piles[2]).includes(id))).toBe(true);
    }
    if (pick >= 0 && t === pick + 1) {
      expect(hs).toMatchObject([
        { kind: "thing_done", name: "buy.card", hand: 2 },
        { kind: "move", seat: "Vince", round: "after_draw", move: "call", stacks: 2, dollars: 20, hand: 2 },
        { kind: "turn_started", seat: "Sal", round: "after_draw", hand: 2 },
      ]);
      expect(things.shownEarly).toMatchObject({ n: 2, tick: t + 1 });
      expect(game).toEqual([18, 16, 12, 23, 11]);
      expect(ids(piles[2])).toEqual(beforeVince.filter(id => !callers.includes(id)));
      expect(ids(pot)).toEqual([...beforePot, ...callers].sort());
      call = t;
    }
    if (call >= 0 && t === call + 1) {
      expect(things.shownEarly?.n ?? 0).toBe(0);
      expect([ids(piles[2]), ids(pot)]).toEqual([beforeVince, beforePot]);
    }
    if (call >= 0 && t > call) witness.see(things.list, callers, t);

    for (const h of hs) {
      if (h.kind === "thing_done") notices.push([t, h.name]);
      if (h.kind === "money_spent") {
        expect(h).toMatchObject({ tick: t, hand: 2, what: "lighter", stacks: 1, dollars: 10, to: "house" });
        expect(t).toBe(pick + 33);
        expect([table, game, owed]).toEqual([[18, 16, 12, 23, 11], [17, 16, 12, 23, 11], 0]);
        debit = t;
        debits.push(t);
      }
      if (h.hand === 2 && h.kind === "hand_shown") shown.push(h.seat + ": " + h.name);
      if (h.hand === 2 && h.kind === "pot_ended") {
        expect(result).toBe(false);
        expect(h).toMatchObject({ endedBy: "showdown", winners: ["Donnie"], shares: { Donnie: 11 },
          potStacks: 11, potDollars: 110, oddStacksLeft: 0 });
        result = true;
      }
      if (h.hand === 2 && h.kind === "pot_pushed") {
        expect([result, award, h.to]).toEqual([true, -1, ["Donnie"]]);
        expect(beforePot).toEqual(Object.keys(routes).sort());
        expect(game).toEqual([17, 16, 12, 34, 0]);
        award = t;
        for (const id of beforePot) starts.set(id, [...piece(id).p]);
      }
      if (h.hand === 2 && h.kind === "hand_ended") {
        expect(award).toBeGreaterThan(delivered);
        expect(t - award).toBe(137);
        expect(arrived.size).toBe(11);
        end = t;
      }
      if (h.hand === 3 && h.kind === "ante_paid" && ante < 0) {
        expect(end).toBeGreaterThan(0);
        expect(t - end).toBe(202);
        expect(h).toMatchObject({ seat: "Donnie", stacks: 1, dollars: 10 });
        expect(game).toEqual([17, 16, 12, 33, 1]);
        expect(owed).toBe(0);
        ante = t;
      }
    }

    if (call >= 0 && award < 0) {
      expect(ids(pot)).toEqual(Object.keys(routes).sort());
      for (const id of callers) expect(piece(id).owner).toBeNull();
    }
    if (debit >= 0 && t <= debit + 122) {
      expect(ids(piles[0])).toEqual(beforeYou);
      if (t > debit) expect(owed).toBe(1);
      if (t === debit + 1) expect(things.owed).toMatchObject([
        { kind: "purchase", what: "lighter", hand: "Sal", to: "house", stacks: 1, spent: debit, since: t },
      ]);
    }
    for (const take of things.owedTakes ?? []) if (take.tick === t) {
      expect(take).toMatchObject({ kind: "purchase", what: "lighter", spent: debit, to: "house",
        hand: "Sal", things: ["stack.You.10"], left: 0 });
      expect(ids(piles[0])).toEqual(beforeYou.filter(id => id !== "stack.You.10"));
      expect(piece("stack.You.10").data).toMatchObject({ spot: "gone", mvAction: "take the money",
        mvSince: debit + 3, pathT0: t, path: true });
      expect(owed).toBe(0);
      takes.push(t);
    }
    if (debit >= 0 && t === debit + 243) expect(piece("stack.You.10").where).toBe("away");
    if (w.shop.serve?.phase === "sliding" && slide < 0) slide = t;
    if (w.shop.bought.length && delivered < 0) {
      delivered = t;
      expect([slide - debit, delivered - slide]).toEqual([569, 79]);
      expect(w.shop.bought).toMatchObject([{ item: "lighter", tick: t + 1 }]);
    }

    // Ownership changes at the award. Motion continues independently: require a real
    // path and displacement, no restamp or early/late stop, and no new flight before ante.
    if (award >= 0 && ante < 0) for (const [id, [from, to]] of Object.entries(routes)) {
      const p = piece(id), d = p.data, age = t - award;
      expect([p.owner, d.spot, p.heldBy], id).toEqual(["Donnie", "pile", null]);
      if (age < to) {
        expect([d.path, d.pathT0, Number(d.pathFly) + Number(d.pathSlide)], id).toEqual([true, award + from, to - from]);
        if (age === 1) expect([d.mvKind, d.mvAction, d.mvSince], id).toEqual(["pot", "push the pot", t]);
      } else {
        expect(d.path, id).not.toBe(true);
        if (age === to) {
          expect(p.where, id).toBe("table");
          expect(p.p, id).not.toEqual(starts.get(id));
          arrived.add(id);
        }
      }
    }
    beforeYou = ids(piles[0]); beforeVince = ids(piles[2]); beforePot = ids(pot);
    if (ante >= 0 && t === ante + 240) break;
  }
  expect(ante).toBeGreaterThan(0);
  expect(w.tick).toBe(ante + 241);
  expect(pressed).toEqual(menu);
  expect(delivered).toBeGreaterThan(debit);
  expect(notices).toEqual([[call, "buy.card"], [delivered + 1, "buy.lighter"]]);
  expect([debits, takes, offBy]).toEqual([[pick + 33], [debit + 123], [debit]]);
  expect(bare).toEqual(Array.from({ length: 123 }, (_, i) => debit + i));
  expect([w.shop.bought.length, w.shop.orders.length, w.shop.held.length, w.shop.serve]).toEqual([1, 0, 0, null]);
  expect(shown).toEqual(["Donnie: pair of nines", "Vince: pair of sevens"]);
  expect(witness.faults(callers)).toEqual([]);
  expect(witness.read(callers).map(r => [r.id, r.action, r.since! - call, r.first - call, r.end - call, r.lies - call])).toEqual([
    ["stack.Vince.6", "call", 3, 4, 34, 34],
    ["stack.Vince.9", "call", 3, 1, 31, 31],
  ]);
  console.log("B14371", { pick, call, debit, takes, slide, delivered, award, arrived: arrived.size, end, ante,
    paths: witness.rows(callers, call), offBy });
}, 900_000);
