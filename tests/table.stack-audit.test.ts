// A PER-STACK AUDIT OF WHAT THE PLAYER PAYS THE HOUSE IN ONE NIGHT (the lead's B9971, Dec 17, 2026: "a repeatable
// per-stack audit for the price from his own roll and the house (record debits, actual things, timing, count each
// taken stack once, including top ups, keys case end), including mixed-method orders"). Tests only; no product code.
//
// THE NIGHT is the one tests/shop.takeoff-table.test.ts plays ("the ten nights, the head looking round"): preset
// "night.later", the game playing itself, one thing of the list pressed every 300 ticks from tick 30, the head
// sweeping round. Its script is copied here, unchanged; that file is the shop's and is not touched.
//   AUDIT_SEED   the night's seed (default 6, the short one; 1 is the long one)
//   AUDIT_OUT    a path: the ledger is written there, one line a record (optional)
//
// THE LEDGER (every tick is the night's own, from its first step):
//   DEBIT  the game's `money_spent`: payee, name, stacks (OUT OF HIS ROLL when `roll_broken` is said on that tick)
//   ROW    the debt the table wrote for it (things.owed), seen the tick after: n, kind, what, stacks, the debit's tick
//   ROLL   the game's `roll_broken` on that tick (a price debited on the same tick is OUT OF HIS ROLL)
//   MADE   a stack or roll first seen: id, owner, where (a roll's change, a top-up, the keys' stake, a pot's share)
//   TAKE   stacks that became the house's or a man's for a row: by "felt" (`owedTakes`: lifted off the felt) or by
//          "hand" (`owedHanded`: settled hand to hand out of a roll; a line with no such list has none), with what
//          each stack was the tick before (owner, where, spot)
//   BACK   stacks said back to the player (`owedBack`)
//   SERVED the shop's handover (purchaseHistory)
//   G      the game's own words for top-ups, the keys hand, a pot's end, a Leave, the night's end
//   OFF    a tick the felt, less what is owed, is not the game's count
// WHAT IS HELD (the same on any line that keeps the rules; no tick and no stack's name is pinned):
//   1 no stack is taken twice, in one list or across the two
//   2 every row: its takes and what it still owes at the end are its debit, no more and no less
//   3 the night: takes + still owed + given back by the game at a Leave = debits
//   4 every take is after its row's debit; every stack taken was the player's the tick before; one off the felt lay
//     in his pile on the table, one by hand was in a man's hand and never lay
//   5 each taken stack says the same of itself (data.owedRow, owedKind) and no other stack says it paid a price
//   6 the felt, less what is owed, is the game's count on every tick but a debit's own (and a Leave's own)
// CONSTRUCTED: scripted presses, the still hands. NOT HELD: a finger's press, a headset.
import { beforeAll, expect, it, vi } from "vitest";
import { writeFileSync } from "node:fs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { stillInputs, type OwedRow, type Thing, type ThingsSlice, type World } from "../src/core/world";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const EVERY = 300;
const FIRST = 30;
const NIGHT_BOUND = 60_000;
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
type Said = NonNullable<ThingsSlice["owedTakes"]>[number];
type Was = { owner: string | null; where: string; spot: string; path: boolean; kept: boolean };
type Take = { tick: number; by: "felt" | "hand"; n: number; what: string; ids: string[]; was: (Was | undefined)[]; left: number };
type Row = { n: number; kind: OwedRow["kind"]; to: string; what: string; stacks: number; tick: number; spent: number; roll: boolean };
const SAID = new Set(["man_tops_up", "keys_offered", "keys_staked", "keys_matched", "keys_won", "keys_lost", "keys_kept", "pot_ended", "player_left", "night_ended", "player_all_in"]);

beforeAll(async () => { await readTheList(); });

it("every stack the player pays is taken once, for its own debit, and the felt keeps the game's count", () => {
  const seed = Number(process.env.AUDIT_SEED ?? 6);
  const out: string[] = [];
  const items = SHOP_ITEMS.map((i) => i.id);
  const night = startNight({ preset: "night.later", seed, autoplay: true });
  const world = night.engine.world as World;
  const shop = night.set.shop.engine();
  night.setSource({
    name: "scripted",
    at: (tick) => {
      const inputs = stillInputs(tick, config);
      const now = tick - night.startTick;
      const yaw = sweepYaw(now);
      inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head;
      const n = (now - FIRST) / EVERY;
      if (now >= FIRST && Number.isInteger(n)) inputs.presses.push(`shop.buy:${items[(n + seed) % items.length]}`);
      return inputs;
    },
  });

  const rows = new Map<number, Row>();
  const takes: Take[] = [];
  const backs: [number, string[]][] = [];
  const debits: [tick: number, toWhat: string, stacks: number, outOfRoll: boolean][] = [];
  const unpaired: string[] = [];
  const offs: number[] = [];
  const debitTicks = new Set<number>();
  const leftTicks = new Set<number>();
  const was = new Map<string, Was>();
  const seenSaid = new Set<string>();
  let givenBack = 0;
  let histWas = 0;
  let backWas = -1;
  let tick = 0;
  const first = new Set(world.things.list.filter((t) => t && (t.kind === "stack" || t.kind === "roll")).map((t) => t.id));
  out.push(`0 START stacks and rolls ${first.size}; You ${worthOf(moneyOf(world.things, "You"))} stacks' worth`);

  while (tick < NIGHT_BOUND && !world.game.over) {
    night.engine.step(1);
    tick = world.tick - night.startTick;
    const things = world.things as ThingsSlice & { owedHanded?: Said[] };
    let rollNow = false;
    for (const e of world.game.happenings) {
      const x = e as unknown as Record<string, unknown>;
      if (x.kind === "roll_broken") {
        rollNow = true;
        out.push(`${tick} ROLL broken, rolls left ${x.rollsLeft}, loose ${x.looseStacks}`);
      } else if (x.kind === "money_spent") {
        debits.push([tick, `${x.to}:${x.what}`, Number(x.stacks), rollNow]);
        debitTicks.add(tick);
        out.push(`${tick} DEBIT to ${x.to} ${x.what} ${x.stacks}${rollNow ? " OUT OF HIS ROLL" : ""}`);
      } else if (SAID.has(String(x.kind))) {
        if (x.kind === "player_left") {
          leftTicks.add(tick);
          givenBack += Number(x.givenBackDollars ?? x.givenBack ?? 0) / config.game.stackValue;
        }
        const y = { ...x };
        delete y.tick;
        out.push(`${tick} G ${JSON.stringify(y).slice(0, 240)}`);
      }
    }
    for (const r of things.owed ?? []) {
      if (rows.has(r.n)) continue;
      const taken = takes.filter((t) => t.n === r.n).reduce((a, t) => a + t.ids.length, 0);
      // The row is the table's word for the game's debit: the rows.size-th row is the rows.size-th debit.
      const d = debits[rows.size];
      const row: Row = { n: r.n, kind: r.kind, to: r.to, what: r.what, stacks: r.stacks + taken, tick: d ? d[0] : tick, spent: r.spent, roll: d ? d[3] : false };
      if (!d || d[1] !== `${r.to}:${r.what}` || d[2] !== row.stacks) unpaired.push(`row ${r.n} ${r.to}:${r.what} ${row.stacks} seen ${tick}, debit ${d ? d.join(" ") : "none"}`);
      rows.set(r.n, row);
      out.push(`${tick} ROW ${r.n} ${r.kind} to ${r.to} ${r.what} ${row.stacks}, debited ${row.tick}${row.roll ? ", out of his roll" : ""}`);
    }
    for (const t of world.things.list) {
      if (!t || (t.kind !== "stack" && t.kind !== "roll") || first.has(t.id)) continue;
      first.add(t.id);
      out.push(`${tick} MADE ${t.id} owner ${t.owner} where ${t.where} spot ${String(t.data.spot)}${typeof t.data.kept === "number" ? " kept" : ""}`);
    }
    for (const [by, list] of [["felt", things.owedTakes ?? []], ["hand", things.owedHanded ?? []]] as const) {
      for (const r of list) {
        const key = `${by} ${r.tick} ${r.n}`;
        if (seenSaid.has(key)) continue;
        seenSaid.add(key);
        const take: Take = { tick, by, n: r.n, what: r.what, ids: [...r.things], was: r.things.map((id) => was.get(id)), left: r.left };
        takes.push(take);
        out.push(`${tick} TAKE by ${by} row ${r.n} ${r.what}: ${take.ids.map((id, i) => `${id} (${take.was[i] ? `${take.was[i]!.owner}, ${take.was[i]!.where}, ${take.was[i]!.spot}${take.was[i]!.kept ? ", kept" : ""}` : "unseen"})`).join(", ")}; row left ${r.left}`);
      }
    }
    const back = things.owedBack;
    if (back && back.tick !== backWas) {
      backWas = back.tick;
      backs.push([tick, [...back.things]]);
      out.push(`${tick} BACK ${back.things.join(", ")}`);
    }
    const hist = shop.buying.purchaseHistory.length;
    if (hist !== histWas) out.push(`${tick} SERVED ${shop.buying.purchaseHistory.slice(histWas).map((p) => `${p.uid}:${p.itemId}`).join(", ")}`);
    histWas = hist;
    const v = world.game.view!;
    const felt = [...SEATS.map((s) => worthOf(moneyOf(world.things, s))), worthOf(potOf(world.things))];
    const game = [...SEATS.map((s) => v.seats[s].stacks), v.potStacks];
    const less = [felt[0]! - owedStacksOf(world.things) + owedBackOf(world).length, ...felt.slice(1)];
    if (less.join() !== game.join()) {
      offs.push(tick);
      out.push(`${tick} OFF felt less owed ${less.join()} game ${game.join()}`);
    }
    for (const t of world.things.list) {
      if (!t || t.kind !== "stack") continue;
      was.set(t.id, { owner: t.owner ?? null, where: String(t.where), spot: String(t.data.spot), path: t.data.path === true, kept: typeof t.data.kept === "number" });
    }
  }

  // THE RECONCILIATION
  const openAtEnd = new Map((world.things.owed ?? []).map((r) => [r.n, Math.max(0, r.stacks)]));
  const all = takes.flatMap((t) => t.ids);
  const prices = [...rows.values()].filter((r) => r.kind === "purchase");
  const perRow = [...rows.values()].map((r) => {
    const mine = takes.filter((t) => t.n === r.n);
    return {
      n: r.n, kind: r.kind, what: r.what, debit: r.stacks, at: r.tick, roll: r.roll,
      taken: mine.reduce((a, t) => a + t.ids.length, 0),
      touches: mine.map((t) => `${t.by}@${t.tick}x${t.ids.length}`),
      mixed: new Set(mine.map((t) => t.by)).size > 1,
      open: openAtEnd.get(r.n) ?? 0,
    };
  });
  const paidPrice = (t: Readonly<Thing>): boolean => t.kind === "stack" && t.data.owedKind === "purchase";
  const selfSaid = world.things.list.filter((t) => t && paidPrice(t)).map((t) => `${t.id}>${String(t.data.owedRow)}`).sort();
  const listSaid = takes.filter((t) => rows.get(t.n)?.kind === "purchase").flatMap((t) => t.ids.map((id) => `${id}>${t.n}`)).sort();
  const backIds = backs.flatMap((b) => b[1]);
  const sum = {
    seed,
    ticks: tick,
    over: world.game.over === true,
    debits: debits.length,
    debitStacks: debits.reduce((a, d) => a + d[2], 0),
    rows: rows.size,
    priceRows: prices.length,
    priceStacks: prices.reduce((a, r) => a + r.stacks, 0),
    rowStacks: [...rows.values()].reduce((a, r) => a + r.stacks, 0),
    taken: all.length,
    takenFelt: takes.filter((t) => t.by === "felt").reduce((a, t) => a + t.ids.length, 0),
    takenHand: takes.filter((t) => t.by === "hand").reduce((a, t) => a + t.ids.length, 0),
    touchesFelt: new Set(takes.filter((t) => t.by === "felt").map((t) => t.tick)).size,
    openAtEnd: [...openAtEnd.values()].reduce((a, b) => a + b, 0),
    back: backIds.length,
    givenBack,
    outOfRoll: perRow.filter((r) => r.roll).map((r) => `${r.n}:${r.what}:${r.debit}:${r.touches.join("+")}`),
    moreThanOneTouch: perRow.filter((r) => r.touches.length > 1).map((r) => `${r.n}:${r.what}:${r.debit}:${r.touches.join("+")}`),
    mixed: perRow.filter((r) => r.mixed).map((r) => r.n),
    served: histWas,
    off: offs.filter((t) => !debitTicks.has(t) && !leftTicks.has(t)),
  };
  for (const r of perRow) out.push(`END ROW ${r.n} ${r.kind} ${r.what}: debit ${r.debit} at ${r.at}${r.roll ? " (out of his roll)" : ""}; taken ${r.taken} [${r.touches.join(" + ")}]; open ${r.open}`);
  out.push(`END SUM ${JSON.stringify(sum)}`);
  if (process.env.AUDIT_OUT) writeFileSync(process.env.AUDIT_OUT, out.join("\n") + "\n");

  // 1
  expect(new Set(all).size, "no stack is taken twice").toBe(all.length);
  // 2
  expect(perRow.filter((r) => r.taken + r.open !== r.debit && leftTicks.size === 0), "every row: takes + still owed = its debit").toEqual([]);
  expect(perRow.filter((r) => r.taken > r.debit), "no row is paid more than its debit").toEqual([]);
  // 3
  expect(rows.size, "one row for every debit").toBe(debits.length);
  expect(unpaired, "each row is its own debit: the same payee, name and stacks, in the game's order").toEqual([]);
  if (leftTicks.size === 0) expect(sum.taken + sum.openAtEnd, "the night: takes + still owed = debits").toBe(sum.debitStacks);
  // 4
  const wrong: string[] = [];
  for (const t of takes) {
    const row = rows.get(t.n);
    if (!row || t.tick <= row.tick) wrong.push(`row ${t.n} taken ${t.tick}, not after its debit ${row?.tick}`);
    t.ids.forEach((id, i) => {
      const w = t.was[i];
      if (!w || w.owner !== "You") wrong.push(`${id} taken ${t.tick}: not the player's the tick before (${w?.owner})`);
      else if (t.by === "felt" && (w.where !== "table" || w.spot !== "pile" || w.kept)) wrong.push(`${id} taken off the felt ${t.tick}: it was ${w.where}, ${w.spot}${w.kept ? ", kept" : ""}`);
      else if (t.by === "hand" && (w.where !== "man" || !w.kept)) wrong.push(`${id} settled by hand ${t.tick}: it was ${w.where}${w.kept ? ", kept" : ", not kept"}`);
    });
  }
  expect(wrong, "every take after its debit, of a stack that was the player's, off his pile or out of a man's hand").toEqual([]);
  // 5
  if (leftTicks.size === 0) expect(selfSaid, "each taken stack says the same of itself, and no other says it paid a price").toEqual(listSaid);
  // 6
  expect(sum.off, "the felt, less what is owed, is the game's count on every tick but a debit's own").toEqual([]);
});
