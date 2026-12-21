// PROPOSED (talk_builder, B12149, second window): A BOUGHT THING THROWN BY THE HAND, AND THE POKER GOES ON.
//
// What stood before this file. tests/shop.by-hands.test.ts holds that the shop HEARS a bought thing the hand
// took and tossed at a man (its rows stop 480 ticks after the toss; nobody plays the player's poker in them, so
// no hand of the game ends). tests/shop.cooloff.test.ts plays hands on after a bare hand on Vince's hair. The
// gag rows (tests/shop.through-game.test.ts) get the event from a press that names it. "Said once a night" is
// held on the talk's bench alone (tests/talk-parts.test.ts). Nothing played a BOUGHT thing by the hand and then
// played the night on, and nothing brought the same event a second time, past the lockout, in a played night.
//
// What a row plays: night.later, seed 1987, every system (startNight). The thing is bought by the card's own
// press `shop.buy:<item>` (as tests/shop.by-hands.test.ts buys it), Sal serves it, the hands' own scripted
// source takes it with the left hand and tosses it toward the man. No `shop.use:` or `shop.hands:` is pressed
// and no gag is played. The player's poker is played the way tests/shop.cooloff.test.ts plays it: at his turn,
// the move's own press (ante, cards past the line, knock).
//
// The second group of rows buys nothing: the right hand is led into the bowl of peanuts that stands by the table
// (the way of tests/shop.by-hands.test.ts, peanutOutOfTheBowl), the table makes one peanut, and the left hand
// takes that peanut and tosses it at the man (hands.peanut.<man>, the script's rows C6.m02, C6.m03, C6.m04). Before
// this file only the mouse's hands were held to bring that event (tests/hands.mouse-peanut.test.ts). In place of
// the shop's list, hold 1 reads what the table wrote on the peanut: the bowl it came out of and the tick.
//
// The third and fourth groups toss what the hand first made of a bought thing: a loose quarter out of the roll
// the hand cracked on the rail (use.quarters.hit.<man>; the crack as tests/shop.by-hands.test.ts strikes it), and
// one cracker the index finger pulled off the string (use.firecrackers.single.<man>; no test pulled one off by
// the hand before). Hold 1 then reads the roll or the string in the shop's list, what the shop heard of the
// hand's blow or pull, and the id of the roll or string that is written on the quarter or the cracker.
//
// Held, each read from the world on its own tick; no tick is written here:
//   1. THE THING: the shop's own list of what was bought (world.shop.bought) names the item under the id of the
//      thing the hand held; the table wrote its hit on the man FOR THAT ID; the shop heard a throw of the hands
//      on that tick or after; the shop said the event, of that man, once for each toss; and no press of a use or
//      of a hand was ever in the inputs;
//   2. THE WORDS: the line of the buy (where script/shop_events.json gives buy.<item> a moment) starts after the
//      buy, and the line of the event (where it has a moment) starts after the event; each runs to its end and
//      is not cut; the buy's line has ended when the event's line starts;
//   3. THE ACT: after the event an action or a gesture of the man's own starts that carries the event's name (which
//      of the two, row by row, is said at `holds`); one row has neither and says so;
//   4. THE TEMPER: it goes up by the event's step and has come down again by the end;
//   5. THE POKER: the night is not over; after the event the hand in play ends, the next hand is dealt AFTER
//      that end, that hand ends, and the hand after it is dealt after THAT end (each deal paired to the end
//      before it by the game's own hand number).
//   6. ONCE, PAST THE LOCKOUT (the last row): the same thing is bought and tossed a second time when
//      talk.lockoutSeconds have passed since the event's line started. The event is said twice; no line marked
//      "once" is said twice.
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { safeActionOf } from "../src/scenes/sal/puppet/actions";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TABLE } from "../src/scenes/table/layout";
import { gripPointOf } from "../src/scenes/table/queries";
import { MOMENT, SHOP_EVENTS } from "../src/talk/data";

vi.setConfig({ testTimeout: 900_000 });
type Man = "Sal" | "Vince" | "Donnie";
const hz = config.clock.tickHz;
const HANDS_AFTER = 2;
/** Stops for the loops only, so a night that never serves or never deals again fails here instead of running on. */
const SERVED_AT_MOST = 2400, NIGHT_AT_MOST = 40_000;
/** As tests/shop.by-hands.test.ts waits: the thing lies still this long before the hand is asked to take it. */
const STILL_TICKS = 120;
/** The item name of the rows that buy nothing: one peanut out of the bowl that stands by the table. */
const PEANUT = "peanut";
/** As tests/shop.by-hands.test.ts takes a peanut out (its peanutOutOfTheBowl): the right hand's grip point is led in
 *  50 ticks to 0.02 m over the middle of the bowl, from 0.25 m above it, stays closed 40 ticks, opens and goes back. */
const BOWL = { before: 30, ticks: 50, hold: 40, over: 0.02, above: 0.25 };
/** The item name of the rows that buy nothing and toss one of the player's own stacks of money. */
const STACK = "stack";
/** How long after the first deal has started the stack is looked for, in ticks: the LATE rows and the rows INTO
 *  THE DEAL. The holds are the same for both. MEASURED on Dec 18, 2026: with 600 (and with 1200) the man's own
 *  action names the event; with 0, when the toss falls into the first deal, the event is raised and Sal says his
 *  line but no action of Sal's or Donnie's names the event. The rows into the deal are RED on that hold today and
 *  are kept as they are: they say what is missing. */
const STACK_AFTER_DEAL = 600, STACK_INTO_DEAL = 0;
/** The item name of the rows that toss one loose quarter out of a bought roll the hand cracked on the rail. */
const QUARTER = "quarter";
/** As tests/shop.by-hands.test.ts cracks the roll: held 150 ticks, the left wrist brought in 16 ticks from 0.25 m
 *  over the rail's top to 0.05 m under it, kept there 30 ticks, back, and 300 ticks more for the quarters to lie. */
const RAIL = { take: 150, ticks: 16, hold: 30, under: 0.05, above: 0.25, after: 300 };
/** The item name of the rows that toss one cracker the finger pulled off a bought string of firecrackers. */
const CRACKER = "firecracker";
/** The string is held 150 ticks in the left hand; its index finger is open 10 ticks, closed 10, open again (the shop
 *  hears a held thing worked so: src/shop/hears.ts, pull_single); 150 ticks more for the cracker to lie. */
const PULL = { take: 150, open: 10, closed: 10, after: 150 };
/** The player's poker is played (false only in the control that shows row 5 can fail). */
const PLAY_POKER = true;

interface Said { id: string; what: string; moment: string | null; start: number; end: number; cut: number | null }
/** One state of the tossed thing on the table (world.things), and what happened to it while it was in that state. */
interface Track { tick: number; uid: string; where: string; owner: string; asleep: boolean; hand: string; p: [number, number, number]; happened: { tick: number; what: string; on: string; at: [number, number, number] }[] }
interface Toss { uid: string; item: string; boughtAt: number; still: number; asked: number; held: number; hitAt: number[]; heardAt: number[]; raisedAt: number[]; throwsHeard: number[] }

/** `askWhen`: where given, the thing lies still and the hand is not asked to take it until this is true. */
const route = (item: string, man: Man, event: string, times: number, stackAfter = STACK_AFTER_DEAL, askWhen?: (w: World) => boolean) => {
  const row = SHOP_EVENTS.find(e => e.event === event);
  const fromBowl = item === PEANUT, ownStack = item === STACK;
  /** What the card sells: the roll for a loose quarter, else the item itself. */
  const sold = item === QUARTER ? "quarters" : item === CRACKER ? "firecrackers" : item;
  /** The hand that tosses: the right where the left still holds the string. */
  const side = item === CRACKER ? "right" : "left";
  const buyRow = fromBowl || ownStack ? undefined : SHOP_EVENTS.find(e => e.event === `buy.${sold}`);
  expect(row, `${event} is an event of script/shop_events.json`).toBeDefined();
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  let n = 0;
  let pull = -1;
  let lead: { side: "left" | "right"; from: number; ticks: number; hold: number; close: boolean; to: number[]; via: number[] } | null = null;
  const extra: string[] = [];
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30 && !fromBowl && !ownStack) inputs.presses.push(`shop.buy:${sold}`);
      if (pull >= 0 && n >= pull && n < pull + 2 * PULL.open + PULL.closed) inputs.hands.left.pinch = n - pull >= PULL.open && n - pull < PULL.open + PULL.closed ? 1 : 0;
      if (lead && n >= lead.from && n < lead.from + 2 * lead.ticks + lead.hold) {
        // The wrist goes to the place by the place above it, stays there (closed, where asked) and comes back.
        const k = n - lead.from;
        const u = k < lead.ticks ? (k + 1) / lead.ticks : k < lead.ticks + lead.hold ? 1 : 1 - (k - lead.ticks - lead.hold + 1) / lead.ticks;
        const hand = inputs.hands[lead.side];
        if (lead.close && k >= lead.ticks && k < lead.ticks + lead.hold) { hand.curl = [1, 1, 1, 1, 1]; hand.pinch = 1; }
        const a: readonly number[] = u > 0.5 ? lead.via : hand.wrist.p, b: readonly number[] = u <= 0.5 ? lead.via : lead.to;
        const x = u <= 0.5 ? u * 2 : (u - 0.5) * 2;
        hand.wrist = { p: [a[0]! + (b[0]! - a[0]!) * x, a[1]! + (b[1]! - a[1]!) * x, a[2]! + (b[2]! - a[2]!) * x], q: hand.wrist.q };
      }
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const said: Said[] = [];
  const game: { kind: string; hand: number; tick: number }[] = [];
  const temper: number[] = [], shopPresses: string[] = [], moves: string[] = [], gestures: { tick: number; id: string; event: string | null; thing: string | null; began: number | null }[] = [];
  /** The tossed thing after the shop heard its hit, as the table holds it: one row for each change. */
  const track: Track[] = [];
  let tracked = "";
  const tosses: Toss[] = [];
  // The dice are one purchase and one throw, but two physical things.
  // Keep identities as well as ticks so losing the lead's hit cannot pass.
  const dieHits: { id: string; tick: number }[] = [];
  const firstFloor = new Map<string, number>();
  let together = 0;
  /** For a peanut and a loose quarter: the id the table wrote on it as where it came from, and the bowl or the roll the hand went to. */
  const fromOf: { uid: string; from: string | null; source: string; led: number }[] = [];
  const dollars: string[] = [];
  const heard: string[] = [], acts: { tick: number; until: number; action: string; variant: number; of: string | null }[] = [];
  let acted = "";
  let over = false, wait = 0, seen = 0, heardSeen = 0, cued = "";
  let now: Toss | null = null;
  const step = (): void => {
    const pend = world.game.pending as unknown as { actor: string; what: string } | null;
    if (PLAY_POKER && wait <= 0 && pend && pend.actor === "You") {
      extra.push(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
      moves.push(`${world.tick} ${pend.what}`);
      wait = 60;
    }
    wait--;
    // The tick this step plays. The table's rows and the temper carry no tick of their own and are read by it;
    // the game's happenings, the shop's events and what the shop heard carry their own tick and are read by that.
    const stepped = world.tick;
    night.engine.step(1);
    for (const h of world.game.happenings as unknown as { kind: string; hand: number; tick: number }[]) {
      if (h.kind === "deal_started" || h.kind === "hand_ended") game.push({ kind: h.kind, hand: h.hand, tick: h.tick });
      if (h.kind === "hand_ended") dollars.push(`hand ${h.hand}: ${JSON.stringify((h as unknown as { dollarsAfter?: unknown }).dollarsAfter ?? null)}`);
      if (h.kind === "night_ended") over = true;
    }
    const all = night.set.shop.dispatchedEvents();
    for (; seen < all.length; seen++) if (all[seen]!.event === event && all[seen]!.man === man && now) { now.heardAt.push(all[seen]!.dispatchedTick); now.raisedAt.push(all[seen]!.raisedTick); }
    const byHands = night.set.shop.heardByHands();
    for (; heardSeen < byHands.length; heardSeen++) {
      heard.push(`${byHands[heardSeen]!.tick} ${byHands[heardSeen]!.by} ${String(byHands[heardSeen]!.what)}`);
      if (byHands[heardSeen]!.by === "throw" && now) now.throwsHeard.push(byHands[heardSeen]!.tick);
    }
    // What the man is doing, as the men's own code reads it (src/scenes/men/lineplay.ts: action "answer", args[0] the event).
    const m = world.men[man] as unknown as { action: string; variant: number; actionSince: number; actionUntil: number; args?: (string | number)[] };
    if (`${m.action}@${m.actionSince}` !== acted) acts.push({ tick: m.actionSince, until: m.actionUntil, action: m.action, variant: m.variant, of: typeof m.args?.[0] === "string" ? m.args[0] : null });
    acted = `${m.action}@${m.actionSince}`;
    for (const p of world.hands.presses) if (p.startsWith("shop.use:") || p.startsWith("shop.hands:")) shopPresses.push(p);
    if (now) {
      if (world.hands[side].holds === now.uid) now.held++;
      if (item !== "dice") {
        for (const h of world.things.happened) if (h.id === now.uid && h.what === "hit" && h.on === man) now.hitAt.push(stepped);
      } else {
        const uid = now.uid, mate = uid + ".2";
        if (world.hands[side].holds === uid && world.things.list.some(d =>
          d.id === mate && d.heldBy === side && d.where === "hand" && d.data.with === uid)) together++;
        for (const h of world.things.happened) {
          if (h.id !== uid && h.id !== mate) continue;
          if (h.what === "landed" && h.on === "floor" && !firstFloor.has(h.id)) firstFloor.set(h.id, stepped);
          if (h.what !== "hit" || h.on !== man) continue;
          // Not a second payment, house die, unrelated toss or simultaneous
          // throw from the other hand. Verify the table's joint launch stamp.
          const hand = world.hands.more[side];
          expect(hand.lastHeld).toBe(uid);
          for (const id of [uid, mate]) {
            const d = world.things.list.find(x => x.id === id);
            expect(d).toMatchObject({ kind: "die", heldBy: null,
              data: { bought: uid, pair: uid, throwTick: hand.letGoAt, thrown: true } });
            if (id === mate) expect(d!.data.pairLaunchTick).toBe(hand.letGoAt);
          }
          dieHits.push({ id: h.id, tick: stepped });
          now.hitAt.push(stepped); // Chronological table contacts, whichever die is first.
        }
      }
    }
    for (const l of world.talk.started) said.push({ id: l.lineId, what: l.what, moment: l.momentId, start: l.startTick, end: l.endTick, cut: null });
    for (const l of world.talk.speaking) if (l.cutTick !== null) { const s = said.find(x => x.id === l.lineId && x.start === l.startTick); if (s) s.cut = l.cutTick; }
    const t = world.shop.temper[man];
    if (temper.at(-1) !== t) temper.push(t);
    const g = world.men[man].gesture;
    const key = g ? `${g.id}@${g.cue}` : "";
    if (g && key !== cued) gestures.push({ tick: g.cue, id: g.id, event: g.event ?? null, thing: g.thing ?? null, began: null });
    // The stroke itself: the men's code writes `since` on the gesture on the tick his hand starts it.
    if (g && g.since != null && gestures.length > 0 && gestures.at(-1)!.began === null) gestures.at(-1)!.began = g.since;
    if (now && now.heardAt.length > 0) {
      const x = world.things.list.find(y => y.id === now!.uid);
      const acts = (world.things as unknown as { peanutActs?: { man: string; id: string; released: boolean }[] }).peanutActs ?? [];
      const mine = acts.find(a => a.id === now!.uid);
      const row: Track = { tick: world.tick, uid: now.uid, where: x ? String(x.where) : "gone", owner: x ? String(x.owner) : "gone", asleep: x ? x.asleep === true : true,
        hand: mine ? `${mine.man} ${mine.released ? "let go" : "holds"}` : "none", p: x ? [x.p[0], x.p[1], x.p[2]] : [0, 0, 0], happened: [] };
      const k = `${row.uid}|${row.where}|${row.owner}|${row.asleep}|${row.hand}`;
      if (k !== tracked) track.push(row);
      tracked = k;
      for (const h of world.things.happened) if (h.id === now.uid) track.at(-1)!.happened.push({ tick: world.tick, what: String(h.what), on: String(h.on), at: [h.at[0], h.at[1], h.at[2]] });
    }
    cued = key;
  };
  /** After tick `from`: the hand in play ends, the next is dealt after that end, and so on, HANDS_AFTER times. */
  const pairsAfter = (from: number): { end: number; deal: number; hand: number }[] => {
    const out: { end: number; deal: number; hand: number }[] = [];
    let at = from;
    for (;;) {
      const end = game.find(h => h.kind === "hand_ended" && h.tick > at);
      const deal = end && game.find(h => h.kind === "deal_started" && h.tick > end.tick && h.hand > end.hand);
      if (!end || !deal) return out;
      out.push({ end: end.tick, deal: deal.tick, hand: end.hand });
      at = deal.tick;
    }
  };
  const toss = (): Toss => {
    const had = new Set(world.shop.bought.map(b => b.uid));
    let uid: string | null = null, boughtAt = -1;
    if (fromBowl) {
      // Nothing is bought: the hand takes one peanut out of the bowl, and the table makes it and writes on it the
      // bowl it came from and the tick (src/scenes/table/peanut.ts). That peanut, by its id, is the one tossed.
      for (let i = 0; i < BOWL.before; i++) step();
      const bowl = world.things.list.find(x => x.kind === "peanut_bowl");
      expect(bowl, "a bowl of peanuts stands there").toBeDefined();
      const nuts = new Set(world.things.list.filter(x => x.kind === PEANUT).map(x => x.id));
      const wrist = world.hands.right.wrist, g = gripPointOf(wrist), led = world.tick;
      const to = [bowl!.p[0] - (g[0] - wrist.p[0]), bowl!.p[1] + BOWL.over - (g[1] - wrist.p[1]), bowl!.p[2] - (g[2] - wrist.p[2])];
      lead = { side: "right", from: n, ticks: BOWL.ticks, hold: BOWL.hold, close: true, to, via: [to[0]!, to[1]! + BOWL.above, to[2]!] };
      for (let i = 0; i < SERVED_AT_MOST && uid === null && !over; i++) {
        step();
        const nut = world.things.list.find(x => x.kind === PEANUT && !nuts.has(x.id) && x.where !== "away" && x.asleep);
        const made = nut?.data as { from?: string; madeAt?: number } | undefined;
        if (nut && world.tick >= led + 2 * BOWL.ticks + BOWL.hold) { uid = nut.id; boughtAt = made?.madeAt ?? -1; fromOf.push({ uid: nut.id, from: made?.from ?? null, source: bowl!.id, led }); }
      }
    } else if (ownStack) {
      // Nothing is bought: STACK_AFTER_DEAL ticks after the first deal has started, one of the stacks that lie still in the player's
      // own pile, his by the table's own word on it (owner "You"), is the one tossed.
      for (let i = 0; i < SERVED_AT_MOST && uid === null && !over; i++) {
        step();
        const mine = game.some(h => h.kind === "deal_started" && world.tick > h.tick + stackAfter) ? world.things.list.find(x => x.kind === STACK && x.owner === "You" && x.where === "table" && x.asleep && (x.data as { spot?: string }).spot === "pile") : undefined;
        if (mine) { uid = mine.id; fromOf.push({ uid: mine.id, from: String(mine.owner), source: "You", led: world.tick }); }
      }
    } else for (let i = 0; i < SERVED_AT_MOST && uid === null && !over; i++) {
      step();
      const b = world.shop.bought.find(x => !had.has(x.uid) && x.item === sold);
      if (b && world.things.list.find(x => x.id === b.uid)?.asleep) { uid = b.uid; boughtAt = b.tick; }
    }
    expect(uid, ownStack ? "a stack of the player's own lies still in his pile" : fromBowl ? "a peanut came out of the bowl and lies still" : `the ${sold} was served and lies still`).not.toBeNull();
    if (item === QUARTER) {
      // The roll is taken and brought down on the rail; it cracks, the table sends the paper roll away and makes
      // the loose quarters, each with the roll's id written on it. One of those, by its id, is the one tossed.
      const roll = uid!;
      for (let i = 0; i < STILL_TICKS; i++) step();
      hands.add([{ do: "take", hand: "left", thing: roll }]);
      for (let i = 0; i < RAIL.take; i++) step();
      const before = new Set(world.things.list.map(x => x.id));
      const th = world.things.list.find(x => x.id === roll)!;
      const wrist = world.hands.left.wrist.p, led = world.tick;
      const d = Math.hypot(th.p[0], th.p[2]), r = (TABLE.radius + TABLE.feltRadius) / 2, top = TABLE.feltY + TABLE.railRise;
      const dx = (th.p[0] / d) * r - th.p[0], dz = (th.p[2] / d) * r - th.p[2];
      lead = { side: "left", from: n, ticks: RAIL.ticks, hold: RAIL.hold, close: false, to: [wrist[0] + dx, wrist[1] + (top - RAIL.under - th.p[1]), wrist[2] + dz], via: [wrist[0] + dx, wrist[1] + (top + RAIL.above - th.p[1]), wrist[2] + dz] };
      for (let i = 0; i < 2 * RAIL.ticks + RAIL.hold + RAIL.after; i++) step();
      hands.add([{ do: "rest", hand: "left" }]);
      const coin = world.things.list.find(x => !before.has(x.id) && x.kind === QUARTER && x.asleep && x.where === "table");
      expect(coin, "the roll cracked on the rail and a loose quarter lies still on the table").toBeDefined();
      fromOf.push({ uid: coin!.id, from: (coin!.data as { from?: string }).from ?? null, source: roll, led });
      uid = coin!.id;
    }
    if (item === CRACKER) {
      // The string is taken and the finger closes on it once: one cracker comes off, made by the shop where the
      // string is, with the string's id written on it. That cracker, by its id, is the one tossed.
      const string = uid!;
      for (let i = 0; i < STILL_TICKS; i++) step();
      hands.add([{ do: "take", hand: "left", thing: string }]);
      for (let i = 0; i < PULL.take; i++) step();
      const before = new Set(world.things.list.map(x => x.id));
      const led = world.tick;
      pull = n;
      for (let i = 0; i < 2 * PULL.open + PULL.closed + PULL.after; i++) step();
      const one = world.things.list.find(x => !before.has(x.id) && x.kind === CRACKER && x.asleep);
      expect(one, "one cracker came off the string and lies still").toBeDefined();
      fromOf.push({ uid: one!.id, from: (one!.data as { from?: string }).from ?? null, source: string, led });
      uid = one!.id;
    }
    const t: Toss = { uid: uid!, item, boughtAt, still: world.tick, asked: -1, held: 0, hitAt: [], heardAt: [], raisedAt: [], throwsHeard: [] };
    for (let i = 0; i < STILL_TICKS; i++) step();
    const eyes = tablePort.layout(world).menEyes[man];
    const steps: ScriptStep[] = [{ do: "take", hand: side, thing: t.uid }, { do: "toss", hand: side, toward: [eyes[0], eyes[2]] }, { do: "rest", hand: side }];
    if (askWhen) for (let i = 0; i < NIGHT_AT_MOST && !over && !askWhen(world); i++) step();
    hands.add(steps);
    t.asked = world.tick;
    now = t;
    tosses.push(t);
    return t;
  };
  const playOn = (until: () => boolean): void => { for (let i = 0; i < NIGHT_AT_MOST && !over && !until(); i++) step(); };
  const lockout = Math.round(config.talk.lockoutSeconds * hz);
  for (let k = 0; k < times; k++) {
    if (k > 0) {
      // The second time comes when the lockout of the event's own line is over (or, with no line, of the event).
      const first = said.find(s => s.moment === row!.moment && s.what === "line")?.start ?? tosses[0]!.heardAt[0] ?? world.tick;
      playOn(() => world.tick > first + lockout);
      if (!fromBowl && !ownStack) extra.push(`shop.buy:${sold}`);
    }
    const t = toss();
    playOn(() => t.heardAt.length > 0 && pairsAfter(t.heardAt[0]!).length >= HANDS_AFTER);
  }
  // With no toss asked (times 0) the same night is played by the same presses until the first hands have ended.
  if (times === 0) playOn(() => dollars.length >= HANDS_AFTER);
  const last = tosses.at(-1);
  const pairs = last && last.heardAt.length > 0 ? pairsAfter(last.heardAt[0]!) : [];
  console.log("MEASURED " + JSON.stringify({ item, man, event, times, stackAfter: item === STACK ? stackAfter : null, track: track.map(x => `${x.tick} ${x.where} owner ${x.owner} ${x.asleep ? "still" : "moving"} hand ${x.hand} at ${x.p.map(v => v.toFixed(3)).join(",")}${x.happened.map(h => ` [${h.tick} ${h.what} on ${h.on} at ${h.at.map(v => v.toFixed(3)).join(",")}]`).join("")}`), tosses, fromOf, heard, acts: acts.filter(a => tosses.some(t => t.heardAt.length > 0 && a.tick >= t.heardAt[0]! - 1 && a.tick < t.heardAt[0]! + 5 * hz)), bought: world.shop.bought.filter(b => b.item === sold), kind: tosses.map(t => world.things.list.find(x => x.id === t.uid)?.kind ?? "gone"),
    buyMoment: buyRow?.moment ?? null, said: said.filter(s => s.moment !== null && (s.moment === row!.moment || s.moment === buyRow?.moment)).map(s => `${s.id}:${s.what}:${s.start}-${s.end}${s.cut === null ? "" : " cut " + s.cut}`),
    gestures: gestures.filter(g => g.event !== null || tosses.some(t => t.heardAt.length > 0 && g.tick >= t.heardAt[0]! && g.tick < t.heardAt[0]! + 5 * hz)), thingsAtEnd: tosses.map(t => { const x = world.things.list.find(y => y.id === t.uid); return x ? `${x.kind} ${String(x.where)} heldBy ${String(x.heldBy)} owner ${String(x.owner)}` : "gone"; }), temper, moves: moves.length, game: game.map(h => `${h.kind === "hand_ended" ? "end" : "deal"} ${h.hand} @${h.tick}`), dollars, pairs, over, at: world.tick }));
  return { dieHits, firstFloor, together, events: night.set.shop.dispatchedEvents().map(e => ({ event: e.event, man: e.man, tick: e.raisedTick })), row: row!, buyRow, world, said, tosses, fromOf, heard, acts, shopPresses, gestures, track, dollars, temper, pairs, over };
};

/**
 * The holds of one row. `act` says where the man's own act for the event is read, after each toss:
 *   "action": an action of his starts whose first word is the event (world.men.<man>.action and args, as
 *             src/scenes/men/lineplay.ts reads them; Sal's is "answer");
 *   "event":  his gesture (world.men.<man>.gesture) is cued and carries the event;
 *   "thing":  his gesture carries the event AND the id of the thing tossed;
 *   "return": he throws the thing itself back, and that is read on the table (Donnie and the peanut; see below).
 * Which it is for a row is what the night showed (MEASURED Dec 18, 2026, tree T7 with the patches named in the
 * report).
 */
/** What the four hold after each of the first hands of the same night with the same presses and NOTHING thrown or
 *  bought: played once, the first time a row asks, and kept. Each row is held against it on its own, so a row
 *  run alone (a -t filter) holds the same as in the whole file. */
let PLAIN: Record<string, number>[] | null = null;
const moneyOf = (dollars: string[]): Record<string, number>[] => dollars.slice(0, HANDS_AFTER).map(d => JSON.parse(d.slice(d.indexOf("{"))) as Record<string, number>);
const plainMoney = (): Record<string, number>[] => (PLAIN ??= moneyOf(route(PEANUT, "Sal", "hands.peanut.sal", 0).dollars));

const holds = (item: string, man: Man, event: string, times: number, act: "return" | "event" | "thing" | "action", stackAfter = STACK_AFTER_DEAL): void => {
    held(item, man, event, times, act, stackAfter);
};
/** The same holds, and what was played, for a row that holds more. */
const held = (item: string, man: Man, event: string, times: number, act: "return" | "event" | "thing" | "action", stackAfter = STACK_AFTER_DEAL, askWhen?: (w: World) => boolean) => {
    const r = route(item, man, event, times, stackAfter, askWhen);
    // 1. the thing
    expect(r.tosses.length).toBe(times);
    expect(new Set(r.tosses.map(t => t.uid)).size, "each toss is of its own thing").toBe(times);
    for (const t of r.tosses) {
      if (item === STACK) {
        const f = r.fromOf.find(x => x.uid === t.uid);
        expect(r.world.things.list.find(x => x.id === t.uid)?.kind, `${t.uid} is a stack`).toBe(STACK);
        expect(f?.from, `${t.uid} was the player's own when the hand was asked to take it`).toBe("You");
        expect(r.world.shop.bought.filter(b => b.tick >= f!.led), "nothing was bought for it").toEqual([]);
      } else if (item === PEANUT) {
        const f = r.fromOf.find(x => x.uid === t.uid);
        expect(r.world.things.list.find(x => x.id === t.uid)?.kind, `${t.uid} is a peanut`).toBe(PEANUT);
        expect(f?.from, `the table wrote on ${t.uid} that it came out of the bowl ${f?.source}`).toBe(f?.source);
        expect(t.boughtAt, "and that it was made after the hand was led to the bowl").toBeGreaterThan(f!.led);
        expect(r.world.shop.bought.filter(b => b.tick >= f!.led), "nothing was bought for it").toEqual([]);
      } else if (item === QUARTER) {
        const f = r.fromOf.find(x => x.uid === t.uid);
        expect(r.world.shop.bought.find(b => b.uid === f?.source)?.item, `the shop's list has ${f?.source} as the roll of quarters`).toBe("quarters");
        expect(r.heard.filter(h => h.endsWith(" strike quarters.crack_roll")).length, "the shop heard the roll crack by the hand's blow, once").toBe(1);
        expect(r.world.things.list.find(x => x.id === f?.source)?.where, "the paper roll is sent away").toBe("away");
        expect(r.world.things.list.find(x => x.id === t.uid)?.kind, `${t.uid} is a quarter`).toBe(QUARTER);
        expect(f?.from, `the table wrote on ${t.uid} that it came out of the roll ${f?.source}`).toBe(f?.source);
      } else if (item === CRACKER) {
        const f = r.fromOf.find(x => x.uid === t.uid);
        expect(r.world.shop.bought.find(b => b.uid === f?.source)?.item, `the shop's list has ${f?.source} as the string of firecrackers`).toBe("firecrackers");
        expect(r.heard.filter(h => h.endsWith(" work firecrackers.pull_single")).length, "the shop heard one cracker pulled off by the finger, once").toBe(1);
        expect(f?.from, `the shop wrote on ${t.uid} that it came off the string ${f?.source}`).toBe(f?.source);
        expect(r.world.things.list.find(x => x.id === t.uid)?.where, `${t.uid} went off: it is sent away`).toBe("away");
        expect(r.world.hands.left.holds, "the left hand still holds the string").toBe(f?.source);
      } else expect(r.world.shop.bought.find(b => b.uid === t.uid)?.item, `the shop's list has ${t.uid} as the ${item}`).toBe(item);
      expect(t.held, `the hand held ${t.uid}`).toBeGreaterThan(0);
      expect(t.hitAt.length, `the table wrote the hit of ${t.uid} on ${man}`).toBeGreaterThan(0);
      expect(t.throwsHeard.filter(x => x >= t.hitAt[0]!).length, "the shop heard a throw of the hands on that tick or after").toBeGreaterThan(0);
      expect(t.heardAt.length, `the shop said ${event} once for this toss`).toBe(1);
      expect(t.heardAt[0]!, "and not before the hit").toBeGreaterThanOrEqual(t.hitAt[0]!);
    }
    expect(r.shopPresses, "no press of a use or of a hand was in the inputs").toEqual([]);
    // 2. the words
    const first = r.tosses[0]!;
    if (item === "dice") {
      const { uid, hitAt } = first, mate = uid + ".2";
      const impact = Math.min(...hitAt);
      expect(r.together).toBe(first.held);
      expect(first.throwsHeard).toEqual([impact]);
      expect(first.heardAt).toEqual([impact]);
      expect(first.raisedAt).toEqual([impact]);
      expect(r.heard.filter(h => h.endsWith(" throw dice.throw_at_man"))).toEqual([`${impact} throw dice.throw_at_man`]);
      const answers = r.acts.filter(a => a.of === event);
      expect(answers).toHaveLength(1);
      expect(answers[0]).toMatchObject({ action: "lean in", tick: 1680 });
      expect(r.gestures.filter(g => g.event === event)).toEqual([
        { id: "brush.donnie", tick: impact, began: 1844, thing: null, event },
      ]);
      // Separate fixture proof for night.later seed 1987. The paid mate
      // strikes first; the hand's own primary die still has to hit him.
      expect(r.dieHits).toEqual([{ id: mate, tick: 1676 }, { id: uid, tick: 1677 }]);
      for (const id of [uid, mate]) {
        expect(r.firstFloor.get(id)).toBe(1699);
        expect(r.world.things.list.find(t => t.id === id)).toMatchObject({
          where: "floor", asleep: true, heldBy: null, owner: "You",
        });
      }
      const sounds = r.world.sound.events.filter(e => ["hit.body", "catch.palm", "dice.floor"].includes(e.id))
        .map(e => [e.tick, e.id]);
      console.log("B17026", JSON.stringify({ together: r.together, hits: r.dieHits, floor: [...r.firstFloor], sounds, answers }));
      expect(sounds).toEqual([[impact, "hit.body"], [1699, "dice.floor"]]);
    }
    const linesOf = (moment: string | null | undefined) => (moment ? r.said.filter(s => s.moment === moment && s.what === "line") : []);
    const whole = (s: Said) => { expect(s.cut, `${s.id} is not cut`).toBeNull(); expect(s.end, `${s.id} has ended`).toBeLessThanOrEqual(r.world.tick); };
    const buyLines = linesOf(r.buyRow?.moment), eventLines = linesOf(r.row.moment);
    if (r.buyRow?.moment) {
      expect(buyLines.length, `a line of ${r.buyRow.moment} (the buy) is said`).toBeGreaterThan(0);
      expect(buyLines[0]!.start, "after the buy").toBeGreaterThanOrEqual(first.boughtAt);
      buyLines.forEach(whole);
    }
    if (r.row.moment) {
      expect(eventLines.length, `a line of ${r.row.moment} (the event) is said`).toBeGreaterThan(0);
      expect(eventLines[0]!.start, "after the event").toBeGreaterThanOrEqual(first.heardAt[0]!);
      eventLines.forEach(whole);
      if (buyLines.length > 0) expect(buyLines[0]!.end, "the buy's line has ended when the event's line starts").toBeLessThanOrEqual(eventLines[0]!.start);
    }
    for (const lines of [buyLines, eventLines]) {
      const once = lines.map(s => s.id).filter(id => [r.buyRow?.moment, r.row.moment].some(m => m && MOMENT.get(m)?.entries.find(e => e.id === id)?.repeat === "once"));
      expect(once.filter((id, i) => once.indexOf(id) !== i), "no once line is said twice").toEqual([]);
    }
    // 3. the act (see `act` above). What is held is that his act FOR THIS EVENT starts; how it looks (Sal catches
    // the dart, Donnie throws the ball back) is not read here.
    if (act === "action") for (const t of r.tosses) {
      const n = r.acts.findIndex(a => a.of === event && a.tick >= t.heardAt[0]!);
      expect(n, `an action of ${man}'s own that names ${event} starts after the toss of ${t.uid}`).toBeGreaterThanOrEqual(0);
      // A stack of money (late and into the deal): the answer is his to its own end, not begun and cut at once.
      // (Not held for the other rows: MEASURED, the game's order cuts Sal's second dart answer 8 ticks in.)
      if (item === STACK) {
        const next = r.acts.slice(n + 1).find(a => a.tick > r.acts[n]!.tick);
        expect(next?.tick ?? Infinity, `${man}'s "${r.acts[n]!.action}" for ${event} (from ${r.acts[n]!.tick}, its own end ${r.acts[n]!.until}) is not cut before its end`).toBeGreaterThanOrEqual(r.acts[n]!.until);
      }
    }
    else if (act === "event" || act === "thing") for (const t of r.tosses) {
      // The gesture is this toss's own: its cue is the tick the shop raised the event for this toss, not a later
      // or an earlier one. (The game's thing_done for it is one tick after; MEASURED Dec 18, 2026.)
      const own = r.gestures.filter(g => g.event === event && g.tick === t.raisedAt[0]! && (act === "event" || g.thing === t.uid));
      expect(own.length, `${man}'s own gesture is cued for ${event}${act === "thing" ? " with " + t.uid : ""} on the tick the shop raised it for ${t.uid}`).toBe(1);
      expect(own[0]!.began, "and his hand starts the stroke: the men's code wrote when").not.toBeNull();
      expect(own[0]!.began!, "after the cue").toBeGreaterThanOrEqual(own[0]!.tick);
    } else for (const t of r.tosses) {
      // "return": he throws the SAME thing back. Read on the table (world.things), not on a gesture's name:
      // the thing tossed goes to his hand, his hand lets it go, it flies, comes down on the felt on the player's
      // half and lies still; it hits no head and no man on the way.
      const rows = r.track.filter(x => x.uid === t.uid);
      const got = rows.findIndex(x => x.where === "man" && x.owner === man && x.hand === `${man} holds` && x.asleep);
      expect(got, `${t.uid}, the thing tossed, is in ${man}'s hand after it hit him`).toBeGreaterThanOrEqual(0);
      expect(rows[got]!.tick, "after the shop raised the event").toBeGreaterThan(t.raisedAt[0]!);
      const flew = rows.findIndex((x, n) => n > got && x.hand === `${man} let go` && x.where === "air" && x.owner !== man && !x.asleep);
      expect(flew, `${man}'s hand lets ${t.uid} go and it flies`).toBeGreaterThan(got);
      expect(Math.hypot(rows[flew]!.p[0] - rows[got]!.p[0], rows[flew]!.p[1] - rows[got]!.p[1], rows[flew]!.p[2] - rows[got]!.p[2]), "his hand moved it before he let go").toBeGreaterThan(0);
      const after = rows.slice(flew).flatMap(x => x.happened);
      expect(after[0], `the first thing that happens to ${t.uid} after he lets go`).toMatchObject({ what: "landed", on: "felt" });
      // The table's centre is the origin (src/scenes/table/layout.ts) and the player sits on the +z side of it.
      expect(after[0]!.at[2], "it comes down on the player's half of the felt").toBeGreaterThan(0);
      expect(after[0]!.at[2], "nearer the player than where he let it go").toBeGreaterThan(rows[flew]!.p[2]);
      expect(after.filter(h => h.what === "hit" && ["You", "Sal", "Vince", "Donnie"].includes(h.on)), "it hits no head and no man").toEqual([]);
      const last = rows.at(-1)!;
      expect([last.where, last.asleep, last.hand], `${t.uid} lies still on the table at the end, in no hand`).toEqual(["table", true, "none"]);
    }
    // 3b. the bets. The presses of the poker are the same as in the night with nothing thrown. So after each of
    // the first hands every man holds what he holds in that night; a stack thrown at a man is a gift, his and
    // out of the player's money, and nobody else's money moves.
    const plain = plainMoney(), mine = moneyOf(r.dollars);
    expect(plain.length, "the night with nothing thrown ended its first hands").toBe(HANDS_AFTER);
    for (let n = 0; n < HANDS_AFTER; n++) for (const m of ["Sal", "Vince", "Donnie"] as const) {
      if (item === STACK && m === man) {
        expect(mine[n]![m], `hand ${n + 1}: ${m} was given the stack and holds more than with nothing thrown`).toBeGreaterThan(plain[n]![m]!);
        expect(mine[n]![m]! - plain[n]![m]!, "and what he has more the player has less").toBe(plain[n]!.You! - mine[n]!.You!);
      } else expect(mine[n]![m], `hand ${n + 1}: ${m}'s money is as with nothing thrown`).toBe(plain[n]![m]);
    }
    if (item === STACK) for (const t of r.tosses) expect(r.track.some(x => x.uid === t.uid && x.owner === man), `${t.uid} is ${man}'s on the table after it hit him`).toBe(true);
    // 4. the temper
    if (r.row.temper > 0) {
      const top = Math.max(...r.temper);
      expect(r.temper[0], "he starts at rest").toBe(0);
      expect(top, "his temper goes up by the event's step").toBe(r.row.temper);
      expect(r.temper.at(-1), "left alone, he has cooled by the end").toBeLessThan(top);
    }
    // 5. the poker
    expect(r.over, "the night is not over").toBe(false);
    expect(r.pairs.length, "after the event a hand ends and the next is dealt after that end, twice").toBeGreaterThanOrEqual(HANDS_AFTER);
    for (const p of r.pairs) expect(p.deal, `the deal after hand ${p.hand} comes after its end`).toBeGreaterThan(p.end);
    return r;
};

describe("a bought thing thrown at a man by the hand, and the poker goes on (no press of a use, no gag)", () => {
  // One with a line and a step of temper, one with no word at all (act only), one a man catches (no step), and
  // the first again a second time past the lockout.
  it.each([["darts", "Sal", "use.darts.hit.sal", 1, "action"], ["dice", "Donnie", "hands.throw.donnie", 1, "event"], ["ball", "Donnie", "use.ball.catch.donnie", 1, "action"], ["darts", "Sal", "use.darts.hit.sal", 2, "action"]] as const)(
    "the %s, bought, taken and tossed at %s: %s is said, answered, and the hands go on (%i time)", (item, man, event, times, act) => holds(item, man, event, times, act));
});

describe("a peanut out of the bowl thrown at a man by the hand, and the poker goes on (nothing bought, no press, no gag)", () => {
  // Each man has his own row of the script (C6.m02, C6.m03, C6.m04). Vince's gesture carries the event and the
  // peanut's own id; Sal's action "answer" names the event; Donnie has his line and nothing else that names it.
  it.each([["Sal", "hands.peanut.sal", "action"], ["Vince", "hands.peanut.vince", "thing"], ["Donnie", "hands.peanut.donnie", "return"]] as const)(
    "a peanut out of the bowl, taken and tossed at %s: %s is said, answered, and the hands go on", (man, event, act) => holds(PEANUT, man, event, 1, act));
});

describe("a loose quarter out of a bought roll the hand cracked on the rail, thrown at a man, and the poker goes on (no press of a use, no gag)", () => {
  // Sal and Vince have no words for it in the script (act only); Donnie has (G3.m11).
  it.each([["Sal", "use.quarters.hit.sal", "action"], ["Vince", "use.quarters.hit.vince", "event"], ["Donnie", "use.quarters.hit.donnie", "action"]] as const)(
    "a quarter out of the cracked roll, taken and tossed at %s: %s is said, answered, and the hands go on", (man, event, act) => holds(QUARTER, man, event, 1, act));
});

describe("one cracker the finger pulled off a bought string, thrown at a man by the other hand, and the poker goes on (no press of a use, no gag)", () => {
  // None of the three has words for it in the script (act only).
  it.each([["Sal", "use.firecrackers.single.sal", "action"], ["Vince", "use.firecrackers.single.vince", "event"], ["Donnie", "use.firecrackers.single.donnie", "event"]] as const)(
    "a cracker off the string, taken and tossed at %s: %s is said, answered, and the hands go on", (man, event, act) => holds(CRACKER, man, event, 1, act));
});

describe("one of the player's own stacks of money thrown at a man by the hand, and the poker goes on (nothing bought, no press, no gag)", () => {
  // Sal has words for it (C10.m01); Donnie has none (act only). What becomes of the money is printed, not held.
  it.each([["Sal", "hands.cash.sal", "action"], ["Donnie", "hands.cash.donnie", "action"]] as const)(
    "a stack of the player's own, taken and tossed at %s: %s is said, answered, and the hands go on", (man, event, act) => holds(STACK, man, event, 1, act));
});

describe("REGRESSION: the same stack thrown INTO the first deal (nothing bought, no press, no gag)", () => {
  // The same route and the same holds as the rows above; only the toss is made while the first hand is being
  // dealt. MEASURED Dec 18, 2026 on the tree as it was: the stack hits the man, the shop raises the event, Sal
  // says C10.01, the money is his, the hands go on, but NO action of the man's names the event (Sal is in the
  // game's "deal", Donnie in "look at his cards", and the reaction was dropped). RED there on the act's hold.
  // Not softened and not timed around: it is green where the man answers once his hands are free.
  it.each([["Sal", "hands.cash.sal", "action"], ["Donnie", "hands.cash.donnie", "action"]] as const)(
    "a stack of the player's own, tossed at %s INTO the first deal: %s is said, answered, and the hands go on", (man, event, act) => holds(STACK, man, event, 1, act, STACK_INTO_DEAL));
});

describe("the bought ball thrown at Donnie while his hands are in the game: it bounces off him (no press of a use, no gag)", () => {
  // script/shop_events.json, use.ball.hit.donnie: "The ball bounces off Donnie and he does not catch it". He
  // catches a ball that comes within reach of a free hand (the row above, use.ball.catch.donnie); a hand of his
  // that is doing an action is not free (src/shop/ballback.ts). So the same ball, bought the same way, is thrown
  // the same way, only later: so that it reaches him in the middle of an action of the game of his. No tick is
  // written here. When to ask the hand is worked out from two plays of the same night: the one where the ball is
  // bought and never thrown (what Donnie does, and when), and the catch row's (how long from the asking of the
  // hand to the ball at the man).
  it("the ball, bought, taken and tossed at Donnie in the middle of an action of the game of his: use.ball.hit.donnie, he does not catch it, he answers, and the hands go on", () => {
    const never = route("ball", "Donnie", "use.ball.hit.donnie", 0);
    const caught = route("ball", "Donnie", "use.ball.catch.donnie", 1).tosses[0]!;
    const flight = caught.hitAt[0]! - caught.asked;
    const middle = (a: { tick: number; until: number }): number => Math.floor((a.tick + a.until) / 2);
    const busy = never.acts.find(a => safeActionOf(a.action).kind === "game" && middle(a) - flight >= caught.asked);
    expect(busy, "Donnie has an action of the game late enough for the ball to be served and thrown into it").toBeDefined();
    const askAt = middle(busy!) - flight;
    const r = held("ball", "Donnie", "use.ball.hit.donnie", 1, "action", STACK_AFTER_DEAL, w => w.tick >= askAt);
    const t = r.tosses[0]!;
    // The reason it bounced: on the tick it reached him an action of the game was his (he was not idle).
    const his = r.acts.filter(a => a.tick <= t.hitAt[0]! && a.until > t.hitAt[0]!).at(-1);
    expect(his && safeActionOf(his.action).kind, `what Donnie was doing when the ball reached him (${his?.action})`).toBe("game");
    // He did not catch it: no catch is raised, the ball is never his and never in his hand, and it comes to
    // rest in no hand.
    expect(r.events.filter(e => e.event.startsWith("use.ball.") && e.tick >= t.asked).map(e => e.event), "the one event of the ball").toEqual(["use.ball.hit.donnie"]);
    const rows = r.track.filter(x => x.uid === t.uid);
    expect(rows.filter(x => x.owner === "Donnie" || x.where === "man" || x.where === "away").map(x => `${x.tick} ${x.where} ${x.owner}`), "the ball is never Donnie's, in a man's hand or away").toEqual([]);
    expect(rows.flatMap(x => x.happened).filter(h => h.what === "hit").map(h => h.on), "it hit Donnie, once, and no other man").toEqual(["Donnie"]);
    expect([rows.at(-1)!.asleep, rows.at(-1)!.hand, rows.at(-1)!.owner], "it lies still at the end, in no hand, the player's").toEqual([true, "none", "You"]);
    // His gesture for it is cued on the tick the shop raised it, and his hand starts the stroke.
    const own = r.gestures.filter(g => g.event === "use.ball.hit.donnie" && g.tick === t.raisedAt[0]!);
    expect(own.length, "one gesture of his is cued for it on the tick the shop raised it").toBe(1);
    expect(own[0]!.began, "and his hand starts the stroke").not.toBeNull();
  }, 300_000);
});
