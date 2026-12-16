// A MAN TOPS UP AND THE PAYMENT THAT FOLLOWS (the lead's B8297, Dec 16, 2026: "when a man tops up, the following
// ante must begin from the right stack and count once ... compare balances on two actual hands").
//
// The game tops a man up on the very tick he cannot cover a payment, and says the payment after it on the same
// tick (src/game/game.ts, pay). Night.first, seed 1987, autoplay, every system. For each top up of the night's
// first stretch: the stacks the table made in his hand, the stacks his payment sent to the pot and where each
// was on the tick before, and for that hand and the next the money on the felt against the game's count for
// every seat and the pot on every tick.
//
// HELD: the table makes as many stacks as the game gave him and his money on the felt is the game's on that tick
// (counted once); every stack a payment of his takes in the two hands lay still on a pile with nothing of his left
// lying over it; at the end of both hands every seat's felt and the pot are the game's.
// MEASURED Dec 16, 2026 on the lead's 505ad5ed1c (money.ts toppingUp, potWait, stepPotWaits): the payment of the top
// up's own tick takes the top up's last stacks, which are the pot's by count on that tick, are carried down with
// the top up, lie on his piles 96 to 108 ticks on and go to the pot from there. (Before those commits, on the stage
// tree 21180b382f, they went to the pot from the place in the air they were made in: this file's first reading.)
// No body is built here: the hand's contact is read in tests/table.topuppay.test.ts. A headset: UNKNOWN.
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Thing, Vec3, World } from "../src/core/world";
import { TABLE } from "../src/scenes/table";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import type { SeatName } from "../src/game/events";

vi.setConfig({ testTimeout: 900_000 });
const SEATS4: readonly SeatName[] = ["You", "Sal", "Vince", "Donnie"];
const r3 = (v: readonly number[]) => v.map((x) => Number(x.toFixed(3)));
type Snap = { where: string; p: Vec3; path: boolean; spot: unknown; owner: string | null; pile: unknown };
const snapOf = (w: World): Map<string, Snap> => {
  const m = new Map<string, Snap>();
  for (const t of w.things.list) if (t && t.kind === "stack") m.set(t.id, { where: t.where, p: [t.p[0], t.p[1], t.p[2]], path: t.data.path === true, spot: t.data.spot, owner: t.owner, pile: t.data.pile });
  return m;
};

describe("a man's top up and the payment after it", () => {
  it("night.first seed 1987: each top up, the stacks its payment takes, and felt against game for two hands after", () => {
    const set = makeSystems();
    const engine = createEngine({ seed: 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world;
    const WANT = Number(process.env.TOPUPS ?? 3);
    const MOST = Number(process.env.MOST_TICKS ?? 150000);
    type Up = { gameTick: number; man: SeatName; stacks: number; pay: string; payStacks: number; hand: number; made: string[]; madeTick: number; sent: { id: string; tick: number; kind: unknown; was: Snap | null }[]; pays: string[]; lay: number; all: number; feltAfter: number; gameAfter: number; own: { id: string; t0: number; from: Vec3; moved: number; hiddenTo: number; rest: number; alone: number; withSteps: number; far: number }[]; bad: string[]; handsEnded: number; lines: string[]; unequal: Record<string, number>; worst: Record<string, number> };
    const ups: Up[] = [];
    let prev = snapOf(w);
    let done = 0;
    const feltOf = (seat: SeatName) => worthOf(moneyOf(w.things, seat));
    for (let i = 0; i < MOST && done < WANT; i++) {
      engine.step(1);
      const tick = w.tick - 1;
      const hs = w.game.happenings;
      for (let k = 0; k < hs.length; k++) {
        const h = hs[k]!;
        if (h.kind !== "man_tops_up") continue;
        const after = hs.slice(k + 1).find((x) => (x.kind === "ante_paid" || x.kind === "move") && (x as { seat?: string }).seat === h.man) as { kind: string; stacks?: number; move?: string } | undefined;
        ups.push({ gameTick: h.tick, man: h.man, stacks: Math.round(h.dollars / config.game.stackValue), pay: after ? (after.kind === "move" ? String(after.move) : "ante") : "none on the tick", payStacks: after?.stacks ?? 0, hand: h.hand, made: [], madeTick: -1, sent: [], pays: [], lay: -1, all: 0, feltAfter: -1, gameAfter: -1, own: [], bad: [], handsEnded: 0, lines: [], unequal: {}, worst: {} });
      }
      const now = snapOf(w);
      for (const up of ups) {
        if (up.handsEnded >= 2) continue;
        // the stacks the table made in his hand for it: new ids of his, in the first ticks after
        if (up.madeTick < 0 || tick === up.madeTick) {
          for (const [id, s] of now) if (!prev.has(id) && id.startsWith(`stack.${up.man}.`) && s.where === "man") (up.made.push(id), (up.madeTick = tick));
        }
        if (tick === up.madeTick && up.lay < 0) {
          up.lay = [...prev.values()].filter((o) => o.owner === up.man && o.spot === "pile").length;
          up.all = [...now.keys()].filter((id) => !prev.has(id) && id.startsWith(`stack.${up.man}.`)).length;
          up.feltAfter = feltOf(up.man);
          up.gameAfter = w.game.view!.seats[up.man].stacks;
          for (const t of w.things.list as Thing[]) if (t && t.kind === "stack" && !prev.has(t.id) && t.id.startsWith(`stack.${up.man}.`) && t.data.spot === "pot") up.own.push({ id: t.id, t0: tick, from: [t.p[0], t.p[1], t.p[2]], moved: -1, hiddenTo: -1, rest: -1, alone: 0, withSteps: 0, far: 0 });
        }
        // the payment's own stacks out of his hand: drawn or not, with a hand's steps or alone, to the tick they lie in the pot
        for (const o of up.own) {
          if (o.rest >= 0) continue;
          const t = (w.things.list as Thing[]).find((x) => x && x.id === o.id)!;
          const d = drawnOnMove(w, t, tick);
          const sm = stepsOnMove(w.things.list as Thing[], t);
          if (d?.hidden) o.hiddenTo = tick;
          if (sm) sm.alone ? o.alone++ : o.withSteps++;
          const at = d ? d.p : t.p;
          if (o.moved < 0 && Math.hypot(at[0] - o.from[0], at[1] - o.from[1], at[2] - o.from[2]) > 1e-4) o.moved = tick;
          if (t.where === "table" && t.data.path !== true) o.rest = tick;
        }
        // the stacks his payment sent to the pot on the tick the table showed it
        if (up.madeTick >= 0 && tick <= up.madeTick + 1 && up.sent.length === 0) {
          for (const t of w.things.list as Thing[]) {
            if (!t || t.kind !== "stack" || t.data.spot !== "pot") continue;
            const was = prev.get(t.id) ?? null;
            if (was && was.spot === "pot") continue;
            if ((was ? was.owner : up.made.includes(t.id) ? up.man : null) !== up.man) continue;
            up.sent.push({ id: t.id, tick, kind: t.data.mvKind, was });
          }
        }
        // every payment of his in the two hands: each stack it took, where it lay the tick before, what lay over it, and the hand's steps for it
        for (const t of w.things.list as Thing[]) {
          if (!t || t.kind !== "stack" || t.data.spot !== "pot") continue;
          const was = prev.get(t.id) ?? null;
          if (was ? was.spot === "pot" || was.owner !== up.man : !t.id.startsWith(`stack.${up.man}.`)) continue;
          let over = 0, higherLying = 0;
          if (was) for (const [id, o] of prev) {
            if (id === t.id || o.owner !== up.man || o.spot !== "pile" || o.where !== "table" || o.path) continue;
            if (o.pile === was.pile && o.p[1] > was.p[1] + 1e-4) over++;
            if (o.p[1] > was.p[1] + 1e-4) higherLying++;
          }
          if (was) for (const [id, o] of prev) {
            if (id === t.id || o.owner !== up.man || o.spot !== "pile" || o.where !== "table" || o.path || o.pile !== was.pile || !(o.p[1] > was.p[1] + 1e-4)) continue;
            if (now.get(id)?.spot !== "pot") up.bad.push(`tick ${tick} ${t.id} was taken from under ${id}`);
          }
          if (was && (was.where !== "table" || was.path)) up.bad.push(`tick ${tick} ${t.id} was taken ${was.where}${was.path ? " on its way" : ""}`);
          const sm = stepsOnMove(w.things.list as Thing[], t);
          const hold = sm && !sm.alone ? sm.steps.holdAt(sm.steps.touch) : null;
          const from = was ? was.p : null;
          const gap = hold && from ? Math.hypot(hold[0] - from[0], hold[1] - from[1], hold[2] - from[2]) : NaN;
          up.pays.push(`tick ${tick} ${String(t.data.mvKind)} ${t.id}: ${was ? `${was.where}${was.path ? " ON ITS WAY" : ""} pile ${was.pile} at ${JSON.stringify(r3(was.p))}, ${over} of his lying over it on that pile, ${higherLying} lying higher anywhere` : "NEW out of his hand"}; hand's steps ${sm ? (sm.alone ? "ALONE" : `touch +${sm.steps.touch - tick}, hold to stack ${(gap * 1000).toFixed(0)} mm`) : "none"}; his action ${w.men[up.man as "Sal"].action} since ${w.men[up.man as "Sal"].actionSince}`);
        }
        // felt against game, every tick, for the hand of the top up and the next
        const view = w.game.view;
        if (view) {
          for (const seat of SEATS4) {
            const d = feltOf(seat) - view.seats[seat].stacks;
            if (d !== 0) {
              up.unequal[seat] = (up.unequal[seat] ?? 0) + 1;
              if (Math.abs(d) > Math.abs(up.worst[seat] ?? 0)) up.worst[seat] = d;
            }
          }
          const dp = worthOf(potOf(w.things)) - view.potStacks;
          if (dp !== 0) {
            up.unequal.pot = (up.unequal.pot ?? 0) + 1;
            if (Math.abs(dp) > Math.abs(up.worst.pot ?? 0)) up.worst.pot = dp;
          }
        }
        for (const h of hs) {
          if (h.kind !== "hand_ended") continue;
          up.handsEnded++;
          const v = w.game.view!;
          up.lines.push(`hand ${h.hand} ended on game tick ${h.tick}: ` + SEATS4.map((s) => `${s} felt ${feltOf(s)} game ${v.seats[s].stacks}`).join(", ") + `; pot felt ${worthOf(potOf(w.things))} game ${v.potStacks}`);
          if (up.handsEnded === 2) done++;
        }
      }
      prev = now;
    }
    expect(ups.length, "top ups seen").toBeGreaterThan(0);
    for (const up of ups) {
      const pileTop = (s: Snap | null) => (s ? `${s.where}${s.path ? " on its way" : ""} at ${JSON.stringify(r3(s.p))} (${((s.p[1] - TABLE.feltY) * 1000).toFixed(0)} mm over the felt) pile ${s.pile}` : "NEW on this tick (out of his hand)");
      console.log(
        `TOPUP ${up.man} game tick ${up.gameTick} hand ${up.hand}: ${up.stacks} stacks, then his ${up.pay} of ${up.payStacks}; the table made ${up.made.length} [${up.made.join(",")}] on tick ${up.madeTick}; ` +
          `sent to the pot: ${up.sent.map((s) => `${s.id} (${s.kind}) on tick ${s.tick}, before: ${pileTop(s.was)}`).join(" | ") || "none seen"}`,
      );
      console.log(`TOPUP ${up.man} ${up.gameTick}: before it ${up.lay} of his lay; new stacks made ${up.all}; on that tick felt ${up.feltAfter} game ${up.gameAfter}; its payment's own out of the hand: ${up.own.map((o) => `${o.id} made at ${JSON.stringify(r3(o.from))} (${((o.from[1] - TABLE.feltY) * 1000).toFixed(0)} mm over the felt), not drawn to +${o.hiddenTo < 0 ? "never hidden" : o.hiddenTo - o.t0}, first drawn elsewhere +${o.moved - o.t0}, lies in the pot +${o.rest - o.t0}; ticks with a hand's steps ${o.withSteps}, alone ${o.alone}`).join(" | ") || "none"}`);
      // COUNTED ONCE: the table made as many stacks as the game gave him, and his money on the felt is the game's on that tick.
      expect(up.all, `${up.man} ${up.gameTick}: stacks made`).toBe(up.stacks);
      expect(up.feltAfter, `${up.man} ${up.gameTick}: felt on the tick of the top up`).toBe(up.gameAfter);
      expect(up.own.length + Math.min(up.lay, 0), `${up.man} ${up.gameTick}: the payment's stacks out of the hand`).toBeLessThanOrEqual(up.payStacks);
      // THE RIGHT STACK: every stack a payment of his took in the two hands lay still on a pile with nothing of his left lying over it.
      expect(up.bad, `${up.man} ${up.gameTick}`).toEqual([]);
      expect(up.handsEnded, `${up.man} ${up.gameTick}: hands ended after it`).toBe(2);
      for (const line of up.lines) {
        const m = [...line.matchAll(/felt (\d+) game (\d+)/g)];
        expect(m.length).toBe(5);
        for (const x of m) expect(x[1], line).toBe(x[2]);
      }
      expect(up.unequal[up.man] ?? 0, `${up.man} ${up.gameTick}: ticks his felt was not the game's`).toBeLessThanOrEqual(2);
      for (const line of up.pays) console.log(`TOPUP ${up.man} ${up.gameTick} PAY ${line}`);
      for (const line of up.lines) console.log(`TOPUP ${up.man} ${up.gameTick}: ${line}`);
      console.log(`TOPUP ${up.man} ${up.gameTick}: ticks with felt != game over the two hands ${JSON.stringify(up.unequal)}, furthest ${JSON.stringify(up.worst)}`);
    }
    console.log(`TOPUP: ${ups.length} top ups to tick ${w.tick}`);
  });
});
