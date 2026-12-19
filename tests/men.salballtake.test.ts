// A REAL BALL OR DART THROWN AT SAL WHILE HE TAKES MONEY (the lead's B8342, Dec 16, 2026: "Carry the action queue
// through a real thrown ball while taking a price ... Make the table outcome and his physical answer agree,
// don't rebook his money twice."; set-up corrected under the lead's B12257 and B12266, Dec 19, 2026).
//
// WHY THE SET-UP CHANGED. The file bought one thing and threw it into the take of its own price. The price of a
// thing is now taken before the thing is served (MEASURED Dec 18, 2026: bought on 30, take 36 to 336, the thing
// lying still on 850), so a thing can never reach him in the take of its own price. Two set-ups stand in for it,
// each its own fixture (the lead's B12266):
//
//   FIXTURE 1, NO SERVE READY BEFORE HIS ANSWER IS OVER (the file's old order had no serve after its take). A hand
//   is played: the player antes, stands pat and shows when the game asks him. The lighter is bought by the card's
//   own press while the first thing lies on the table, and the thrown thing reaches him in the take of the
//   lighter's price. His own turn of the game comes after the take, and the shop's reach for the lighter begins
//   only after that turn, later than his answer's end: thrown or not, the lighter is served and handed over on
//   the same ticks. Every bar of the file as it stood is held here, with the old bar on the lines undiluted: a
//   ball changes no line of anyone's, tick for tick.
//   (A take with no order at all after it was looked for and is not this: the take of a FINE, MEASURED Dec 19,
//   2026: at the temper at which he fines, a ball that hits him is answered by one more fine and not by his
//   answer, so the queue's carrying of an answer through a take is not played there.)
//
//   FIXTURE 2, THE SERVE READY THE MOMENT THE TAKE IS OVER. No hand is played (the player never antes). The same
//   second order; the shop's reach for the lighter begins some ten ticks after the take. His answer to a ball is
//   played whole after the take and the serve waits for it, so the lighter is handed over later and the two
//   lines that hang on the hand-over and on the free gap after it (G2.01, A1.11) move. What is held there is
//   said at that fixture.
//
// What both play: night.later, seed 1987, the three men seated as on the page (seatThree, rough; Sal's own
// giver registered). The ball or the darts are bought by the card's own press on step 30; the left hand takes
// the thing by the hands' own take and tosses it at Sal by the hands' own toss (as tests/shop.ballback.test.ts
// does). No tick of a night is written here: every tick is read from a night of the same build (a scout) or from
// the events of the night itself. Ticks are counted; nothing waits on wall time. A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { spotOf } from "../src/scenes/table/cards";
import { dartsHeldOf } from "../src/shop/stuck";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { SERVE_HAND_COMES_TICKS } from "../src/shop/buying";
import { secondsToTicks } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";
import { MOMENT_OF_ENTRY } from "../src/talk/data";

vi.setConfig({ testTimeout: 900_000 });
/** SET-UP ONLY: the thing is thrown this many ticks after it lies still, where no other tick is given. */
const WAIT = 120;
/** SET-UP ONLY, not a thing held: the thrown thing is aimed to reach him this many ticks into the take. His take
 * is 300 ticks and its money sounds on its 120th, so the thing comes after his hand is on the stack and before
 * the take's end. The rows below hold that it did. */
const LEAD = 230;
/** SET-UP ONLY: in the hand played, the lighter is pressed this many steps after the first thing lies still, and
 * the player's own move follows the game's asking by no less than this many ticks. */
const SECOND_AFTER = 300, MOVE_EVERY = 60;
/** His body steps on every K-th tick. */
const K = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
/** The first step of his body after tick `t`. */
const stepAfter = (t: number): number => (Math.floor(t / K) + 1) * K;

type Plan = {
  /** The step the lighter is pressed on, or null. */
  lighter: number | null;
  /** The player plays his hand: he antes, stands pat and shows, each when the game asks him. */
  poker: boolean;
  /** The tick the hand is asked to take and toss the thing, from the tick it lay still on; null: nothing thrown. */
  toss: ((asleepAt: number) => number) | null;
  ticks: number;
};

const purchase = (kind: "ball" | "dart", plan: Plan) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const extra: string[] = [];
  let n = 0;
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push(kind === "ball" ? "shop.buy:ball" : "shop.buy:darts");
      if (plan.lighter !== null && n === plan.lighter) inputs.presses.push("shop.buy:lighter");
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  return { night, world, hands, extra };
};

type Line = { speaker: string; id: string; start: number; end: number };
type Serve = { uid: string; reach: number; held: number; slide: number; gone: number };

function timeline() {
  const orders: string[] = [], spoken = new Set<string>(), cut = new Set<string>();
  const paid: number[] = [];
  /** Every happening of the game's but a thing done (the shop's and the room's own) and a line said (the lines
   * are read from the talk itself), as the game wrote it. */
  const poker: string[] = [];
  const done: { name: string; tick: number; happened: number }[] = [];
  const nudges: { about: string; which: number; tick: number }[] = [];
  const serves: Serve[] = [];
  let last = "", was: { uid: string; phase: string; since: number } | null = null;
  const sample = (w: World) => {
    const pending = w.game.pending;
    const now = pending && pending.what + ":" + pending.actor + "@" + w.game.nextStepTick;
    if (now && now !== last) { last = now; orders.push(w.tick + " " + now); }
    for (const e of w.game.happenings) {
      if (e.kind === "ante_paid" && e.seat === "Sal") paid.push(e.tick);
      if (e.kind === "thing_done") done.push({ name: e.name, tick: e.tick, happened: e.happenedTick ?? e.tick });
      else if ((e.kind as string) !== "line_said") poker.push(JSON.stringify(e));
      if (e.kind === "nudge_due") nudges.push({ about: e.about, which: e.which, tick: e.tick });
    }
    for (const l of w.talk.speaking) {
      spoken.add(l.speaker + " " + l.lineId + "@" + l.startTick + ":" + l.endTick);
      if (l.cutTick !== null && l.cutTick !== undefined) cut.add(l.speaker + " " + l.lineId + "@" + l.startTick + " cut " + l.cutTick);
    }
    // The shop's own clock for the order in hand: the tick its reach began, the ticks the reach's clock was held
    // (the shop moves `since` on by one on each of them), the tick its slide began and the tick it was gone.
    const s = w.shop.serve;
    const tick = w.tick - 1;
    const row = serves[serves.length - 1];
    if (s && s.phase === "reaching_under") {
      if (!was || was.uid !== s.uid || was.phase !== "reaching_under") serves.push({ uid: s.uid, reach: s.since, held: 0, slide: -1, gone: -1 });
      else if (s.since !== was.since) serves[serves.length - 1]!.held += s.since - was.since;
    } else if (s && s.phase === "sliding" && row && row.uid === s.uid && row.slide < 0) row.slide = s.since;
    if (row && row.slide >= 0 && row.gone < 0 && (!s || s.uid !== row.uid)) row.gone = tick;
    was = s ? { uid: s.uid, phase: s.phase, since: s.since } : null;
  };
  return { orders, spoken, cut, paid, poker, done, nudges, serves, sample };
}

type Act = { action: string; variant: number; since: number; until: number; args: string };
type Seated = Awaited<ReturnType<typeof seatThree>>;

/** One night. `seated`: the men to draw Sal on (the wrists are read only then). */
const play = (kind: "ball" | "dart", plan: Plan, seated: Seated | null) => {
  const { night, world, hands, extra } = purchase(kind, plan);
  let wait = 0;
  const track = timeline();
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null;
  let asleepAt = -1, tossAsked = -1;
  const hits: number[] = [], prices: number[] = [], heard: number[] = [];
  const acts: Act[] = [];
  const takeTicks: { tick: number; since: number }[] = [];
  const catches = new Set<number>();
  const event = kind === "ball" ? "use.ball.hit.sal" : "use.darts.hit.sal";
  let queuedDart = false, catchDuringPayment = false;
  // B12317. What the thrown thing comes to at him: his cards as the hit finds them (the men's state and the table's
  // spots), the sounds of it at him (a catch in his palm, a bounce off him), the ticks the shop has the dart held by
  // him, and how near his left hold comes to the place the shop draws the held dart at (src/shop/stuck.ts,
  // placeDartsHeldInList: its row's `from`). His cards on every tick, for the night with nothing thrown to be held to.
  let cardsAtHit = "", fanAtHit = -1, heldTicks = 0, nearL = Infinity, soundsRead = 0;
  const palms: number[] = [], bounces: number[] = [], cardRows: string[] = [];
  // B12327. The take's end: his action as the hit finds it, the hand his catch is played with, how near his right
  // hold comes to the held dart and on how many of the held ticks it is at it (HAND_AT_DART_MM).
  let actAtHit = "", nearR = Infinity, atR = 0;
  const sides = new Set<string>();
  const hold = new THREE.Vector3();
  const queueRows: { tick: number; since: number; queue: string }[] = [];
  const was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
  const p = new THREE.Vector3();
  const most: Record<string, { mm: number; at: string }> = {};
  for (let i = 0; i < plan.ticks; i++) {
    const pend = world.game.pending;
    if (plan.poker && wait <= 0 && pend && pend.actor === "You") {
      extra.push(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
      wait = MOVE_EVERY;
    }
    wait--;
    night.engine.step(1);
    track.sample(world);
    const tick = world.tick - 1;
    if (id === null) {
      const t = world.things.list.find((x) => !before.has(x.id) && x.kind === kind);
      if (t && t.asleep) { id = t.id; asleepAt = tick; }
    } else if (plan.toss && tossAsked < 0 && tick >= plan.toss(asleepAt)) {
      const eyes = tablePort.layout(world).menEyes.Sal;
      hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
      tossAsked = tick;
    }
    for (const h of world.things.happened as unknown as { what: string; id: string; on?: string; cue?: string }[]) {
      if (h.id === id && h.what === "hit" && h.on === "Sal") hits.push(tick);
      // The money of a price or of a fine, his hand on the stack.
      if (h.cue === "money.price" || h.cue === "money.fine") prices.push(tick);
    }
    for (const e of world.game.happenings) if (e.kind === "thing_done" && e.name === event) heard.push(e.tick);
    const s = world.men.Sal;
    const spots = (spot: string): number => world.things.list.filter((c) => c && c.kind === "card" && c.data.seat === "Sal" && spotOf(c) === spot).length;
    const cardsNow = `${String(s.cards)}, fan ${spots("fan")}, row ${spots("row")}`;
    if (cardRows.length === 0 || cardRows[cardRows.length - 1]!.split(": ")[1] !== cardsNow) cardRows.push(`${tick}: ${cardsNow}`);
    if (hits.length > 0 && fanAtHit < 0) [cardsAtHit, fanAtHit, actAtHit] = [String(s.cards), spots("fan"), s.action];
    for (; soundsRead < world.sound.events.length; soundsRead++) {
      const ev = world.sound.events[soundsRead] as unknown as { id: string; action: string; source?: unknown };
      if (ev.action !== "play" || String(ev.source) !== "Sal") continue;
      if (ev.id === "catch.palm") palms.push(tick);
      if (ev.id === "darts.bounce") bounces.push(tick);
    }
    const heldRow = id === null ? undefined : dartsHeldOf(world).find((d) => d.id === id && d.man === "Sal");
    if (heldRow) heldTicks += 1;
    if (s.catchMotion && s.catchMotion.id === id) {
      catches.add(s.catchMotion.since);
      sides.add(s.catchMotion.side);
      if (s.action === TAKE_ACTION && s.catchMotion.side === "L" && !s.catchMotion.release) catchDuringPayment = true;
    }
    if (s.queue.some(q => q.action === "answer" && q.args[0] === "use.darts.hit.sal")) queuedDart = true;
    const last = acts[acts.length - 1];
    if (!last || last.action !== s.action || last.since !== s.actionSince) acts.push({ action: s.action, variant: s.variant, since: s.actionSince, until: s.actionUntil, args: JSON.stringify(s.args) });
    else last.until = s.actionUntil;
    if (s.action === TAKE_ACTION) {
      takeTicks.push({ tick, since: s.actionSince });
      if (s.queue.length > 0) queueRows.push({ tick, since: s.actionSince, queue: JSON.stringify(s.queue.map((q) => [q.action, ...q.args])) });
    }
    if (seated) {
      const sal = seated.men.Sal;
      sal.drawAt(world, world.tick);
      sal.root.updateMatrixWorld(true);
      if (heldRow) {
        sal.root.getObjectByName("sal_hold_L")!.getWorldPosition(hold);
        nearL = Math.min(nearL, Math.hypot(hold.x - heldRow.from[0]!, hold.y - heldRow.from[1]!, hold.z - heldRow.from[2]!) * 1000);
        sal.root.getObjectByName("sal_hold_R")!.getWorldPosition(hold);
        const toR = Math.hypot(hold.x - heldRow.from[0]!, hold.y - heldRow.from[1]!, hold.z - heldRow.from[2]!) * 1000;
        nearR = Math.min(nearR, toR);
        if (toR <= HAND_AT_DART_MM) atR += 1;
      }
      for (const side of ["L", "R"] as const) {
        seated.bones.Sal[side].getWorldPosition(p);
        if (i > 0) {
          const mm = p.distanceTo(was[side]) * 1000;
          const name = `${side} ${s.action}`;
          if (!most[name] || mm > most[name].mm) most[name] = { mm, at: `tick ${world.tick}, since ${s.actionSince}` };
        }
        was[side].copy(p);
      }
    }
  }
  return { night, world, track, event, asleepAt, tossAsked, hits, prices, heard, acts, takeTicks, catches, catchDuringPayment, queuedDart, queueRows, most, cardsAtHit, fanAtHit, heldTicks, nearL, palms, bounces, cardRows, actAtHit, nearR, atR, sides: [...sides] };
};
type Night = ReturnType<typeof play>;
/** A hand at the dart: his hold within this of the place the shop draws the held dart at (tests/shop.dartserve.test.ts, the same bar). */
const HAND_AT_DART_MM = 150;
type Track = ReturnType<typeof timeline>;

/** A line as the timeline wrote it, "Sal G3.01@736:961": its row, its first tick and its last. */
const lineOf = (s: string): Line => { const m = /^(\S+) (\S+)@(\d+):(\d+)$/.exec(s)!; return { speaker: m[1]!, id: m[2]!, start: Number(m[3]), end: Number(m[4]) }; };
/** Every line of a night, in the order begun. */
const all = (track: Track): Line[] => [...track.spoken].map(lineOf).sort((a, b) => a.start - b.start);
/** Sal's lines of a night. */
const said = (track: Track): Line[] => all(track).filter((l) => l.speaker === "Sal");
/** The first tick, from `t` on, on which no line of `lines` is going (the row `not` left out): a thing that comes
 * due while a line is going waits for the last tick of its words, and for the words that follow them unbroken. */
const freeFrom = (lines: readonly Line[], t: number, not?: string): number => {
  for (let n = 0; n <= lines.length; n++) {
    const l = lines.find((x) => x.id !== not && x.start <= t && t < x.end);
    if (!l) return t;
    t = l.end;
  }
  return t;
};
/** The tick the game set for Sal's ante, read from its own order ("ante:Sal@625"), the first time it is seen. */
const anteDue = (track: Track): number => {
  const m = track.orders.map((o) => /^\d+ ante:Sal@(\d+)$/.exec(o)).find((x) => x !== null);
  return m ? Number(m[1]) : NaN;
};

/** What a night with a thing thrown into a take is read for, by both fixtures. */
const read = (run: Night, control: Night) => {
  const { world, hits, prices, acts } = run;
  const takes = acts.filter((a) => a.action === TAKE_ACTION);
  const stillTakes = control.acts.filter((a) => a.action === TAKE_ACTION);
  // The take that is going when the thing reaches him.
  const take = takes.find((a) => a.since <= hits[0]! && hits[0]! < a.until)!;
  const price = prices.find((t) => take && t >= take.since && t < take.until);
  const after = acts[acts.indexOf(take) + 1]!;
  const next = acts[acts.indexOf(after) + 1];
  const antes = acts.filter((a) => a.action === "ante");
  const taken = (world.things as unknown as { owedTaken?: { tick: number; kind: string; what: string } | null }).owedTaken;
  const owed = ((world.things as unknown as { owed?: { hand: string; stacks: number }[] }).owed ?? []).filter((r) => r.hand === "Sal" && r.stacks > 0);
  const firstQueued = run.queueRows.find((r) => take && r.since === take.since);
  return { takes, stillTakes, take, price, after, next, antes, taken, owed, queuedAt: firstQueued?.tick ?? -1, queued: firstQueued?.queue ?? "" };
};

/** The bars of the file as it stood on the take, the money, the one answer, the ante and the wrists: held by
 * both fixtures, word for word. `takesMeant`: the takes of the night (one for each order or fine, none for the
 * thing thrown). `fan`: his fan is in his left when the thing reaches him (B12317: a dart then bounces off him;
 * with no fan his left catches it). */
const holdTheTake = (kind: "ball" | "dart", run: Night, control: Night, takesMeant: number, fan: boolean) => {
  const still = control.track, thrown = run.track;
  const { night, event, hits, prices, acts, catches, catchDuringPayment, queuedDart, most } = run;
  const { takes, stillTakes, take, price, after, next, antes, taken, owed, queuedAt, queued } = read(run, control);
  const ante = antes[0];
  console.log(`MEASURED the ${kind}: lay still on ${run.asleepAt}, take and toss asked on ${run.tossAsked}, hit Sal on ${hits.join(", ")}, the game said it on ${run.heard.join(", ")}; his takes ${takes.map((t) => `${t.since} to ${t.until}`).join(", ")} (nothing thrown: ${stillTakes.map((t) => `${t.since} to ${t.until}`).join(", ")}); money on ${prices.join(", ")} (nothing thrown: ${control.prices.join(", ")}); queued on ${queuedAt}: ${queued}; then ${after?.action}.${after?.variant} ${after?.since} to ${after?.until} ${after?.args}, ${!next || next.since >= after.until ? "played to its end" : `CUT on ${next.since} by ${next.action}`}; his ante ${ante?.since} to ${ante?.until}, by the game ${anteDue(thrown)}, paid ${thrown.paid.join(", ")}`);
  console.log(`MEASURED wrists' longest step by action, mm: ${Object.entries(most).filter(([k]) => [TAKE_ACTION, "answer", "ante", "serve"].includes(k.slice(2))).map(([k, m]) => `${k} ${m.mm.toFixed(1)} (${m.at})`).join("; ")}`);
  console.log("MEASURED Sal's orders", acts.filter((a) => a.action !== "idle").map(a => a.action + "@" + a.since + ":" + a.until + a.args).join(", "));
  for (const track of [still, thrown]) console.log(track === still ? "NOTHING THROWN" : "THROWN", track.orders.join(", "), "paid", track.paid, [...track.spoken].join(", "), "| cut:", [...track.cut].join(", ") || "none", "| things done:", track.done.map((d) => `${d.name}@${d.tick}${d.happened !== d.tick ? `(happened ${d.happened})` : ""}`).join(", "), "| nudges:", track.nudges.map((x) => `${x.about}.${x.which}@${x.tick}`).join(", "), "| serves:", track.serves.map((s) => `${s.uid} reach ${s.reach} held ${s.held} slide ${s.slide} gone ${s.gone}`).join(", "));
  // As many takes as with nothing thrown: one for each order or fine, none for the thing thrown.
  expect(takes.length, "takes begun").toBe(stillTakes.length);
  expect(takes.length, "takes begun, one for each order or fine").toBe(takesMeant);
  expect(hits.length, "hits on Sal").toBeGreaterThan(0);
  // Each sum is taken once: one sound of money in each take, none outside one.
  expect(prices.length, "the sums taken").toBe(takes.length);
  expect(takes.map((t) => prices.filter((x) => x >= t.since && x < t.until).length), "money in each take").toEqual(takes.map(() => 1));
  expect(prices, "the money, on the ticks of the night with nothing thrown").toEqual(control.prices);
  // The hit is in the take, after his hand is on the stack.
  expect(take, "a take is going when the thing reaches him").toBeDefined();
  expect(takes.indexOf(take), "the take reached is the night's last").toBe(takesMeant - 1);
  expect(hits[0]!).toBeGreaterThan(price!);
  expect(hits[0]!).toBeLessThan(take.until);
  // The take is whole: every tick from its first to its last, and its end as it was begun.
  const takeTicks = run.takeTicks.filter((r) => r.since === take.since).map((r) => r.tick);
  expect(take.until - take.since).toBe(300);
  expect(takeTicks.length).toBe(take.until - take.since);
  // (His state after the step of tick t is the puppet's of t + 1: the take is read from the tick before its first to two before its end.)
  expect(takeTicks[0]).toBe(take.since - 1);
  expect(takeTicks[takeTicks.length - 1]).toBe(take.until - 2);
  expect(taken?.tick, "owedTaken").toBe(price);
  expect(owed, "rows still owed to his hand").toEqual([]);
  expect(night.set.shop.dispatchedEvents().filter(row => row.event === event)).toHaveLength(1);
  expect(run.heard, "the game says the hit once").toHaveLength(1);
  const replies = acts.filter(a => a.action === "answer" && a.args === JSON.stringify([event]));
  // HIS CARDS (B12317). The thrown thing takes none from him and gives him none: they go through the same states, in
  // the same order, as with nothing thrown (the ticks after the hit may be later by his one reply, as his serve is).
  console.log(`MEASURED his cards, thrown: ${run.cardRows.join(" | ")}\nMEASURED his cards, nothing thrown: ${control.cardRows.join(" | ")}`);
  const cardsTo = (rows: string[], tick: number): string[] => rows.filter((r) => Number(r.split(": ")[0]) <= tick);
  expect(cardsTo(run.cardRows, hits[0]!), "his cards to the hit, tick for tick").toEqual(cardsTo(control.cardRows, hits[0]!));
  expect(run.cardRows.map((r) => r.split(": ")[1]), "his cards' states in order").toEqual(control.cardRows.map((r) => r.split(": ")[1]));
  if (kind === "ball") {
    expect(replies).toHaveLength(1);
    expect(queued).toBe(JSON.stringify([["answer", event]]));
    expect(queuedAt).toBeGreaterThanOrEqual(hits[0]!);
    expect(queuedAt - hits[0]!).toBeLessThanOrEqual(8);
    expect(after).toBe(replies[0]);
    expect(after.since).toBe(take.until);
  } else {
    // B12317 (the lead, Dec 19, 2026: "yes to bounce during payment with the fan held. Do not preserve a floating
    // dart. The no-fan free left catch is mandatory"). His right takes the money; his left is free only with no
    // fan in it. MEASURED before, true base, the hand played: catch motion L from 1983, the dart held 60 ticks and
    // sal_hold_L 290 mm from it on every one, never moving (logs salball.T0b, salball.T1b).
    console.log(`MEASURED the dart at him: his cards "${run.cardsAtHit}", ${run.fanAtHit} in his fan (meant: ${fan ? "a fan held" : "no fan"}); catch.palm on ${run.palms.join(", ") || "none"}; darts.bounce on ${run.bounces.join(", ") || "none"}; held ${run.heldTicks} ticks; sal_hold_L nearest the held dart ${Number.isFinite(run.nearL) ? run.nearL.toFixed(1) : "-"} mm; catch motions ${catches.size}`);
    expect(hits, "the dart hits him once").toHaveLength(1);
    expect(run.fanAtHit > 0 && run.cardsAtHit === "held", "the circumstances: his fan in his left when the dart reaches him").toBe(fan);
    if (fan) {
      expect(run.bounces, "it bounces off him, once, on the tick of the hit").toEqual([hits[0]]);
      expect(run.palms, "no catch is heard").toEqual([]);
      expect(run.heldTicks, "the shop never has it held by him").toBe(0);
      expect(catches.size, "no catch motion").toBe(0);
      expect(catchDuringPayment).toBe(false);
    } else {
      expect(run.palms, "the catch is heard once, the tick after the hit").toEqual([hits[0]! + 1]);
      expect(run.bounces, "no bounce is heard").toEqual([]);
      expect(catchDuringPayment).toBe(true);
      expect(catches.size).toBe(1);
      expect(run.heldTicks, "the shop has it held by him").toBeGreaterThan(0);
      expect(run.nearL, "his left hand comes to the dart (mm)").toBeLessThanOrEqual(HAND_AT_DART_MM);
    }
    expect(queuedDart).toBe(false);
    expect(replies).toEqual([]);
  }
  // HIS ANTE ON ITS TICK. The file as it stood wrote 736, 961 and 1293. What they said: he pays once, on the
  // tick the game set, or, where a line of his is going on that tick, on the last tick of his words ("not
  // through his own words"); and the thrown thing moves it by nothing.
  expect(Number.isFinite(anteDue(still)) && Number.isFinite(anteDue(thrown)), "the game's order for his ante is seen").toBe(true);
  expect(still.paid).toEqual([freeFrom(said(still), anteDue(still))]);
  expect(thrown.paid).toEqual([freeFrom(said(thrown), anteDue(thrown))]);
  expect(thrown.paid).toEqual(still.paid);
  const due = thrown.paid[0]!;
  expect(antes).toHaveLength(1);
  expect(ante?.since).toBe(stepAfter(due));
  // His right wrist in his takes and in his ante.
  expect(most[`R ${TAKE_ACTION}`]!.mm).toBeLessThanOrEqual(BAR_MM);
  // Check the hand as actually drawn, including the former jump on the return from the pot.
  expect(most["R ante"]!.mm, most["R ante"]!.at).toBeLessThanOrEqual(BAR_MM);
  console.log(`MEASURED his right wrist's longest step in his take ${most[`R ${TAKE_ACTION}`]!.mm.toFixed(1)} mm and in his ante ${most["R ante"]!.mm.toFixed(1)} mm (${most["R ante"]!.at}); limit ${BAR_MM} mm`);
};

/** The dart's own lines, as the file held them: the buy warning G3.01 once, on the same ticks thrown or not; his
 * reply G3.04 once and only when thrown, after the hit, beginning on the last tick of the words of his that were
 * going when the game said the hit. A ball: neither line. */
const holdTheDartLines = (kind: "ball" | "dart", run: Night, control: Night) => {
  const darts = (track: Track) => [...track.spoken].filter(s => /^Sal G3\.0[14]@/.test(s));
  expect(darts(control.track).map((x) => lineOf(x).id)).toEqual(kind === "dart" ? ["G3.01"] : []);
  expect(darts(run.track).map((x) => lineOf(x).id)).toEqual(kind === "dart" ? ["G3.01", "G3.04"] : []);
  expect(darts(run.track)[0], "the warning, on the same ticks").toEqual(darts(control.track)[0]);
  if (kind === "dart") {
    const reply = lineOf(darts(run.track)[1]!);
    expect(reply.start, "the reply comes after the hit").toBeGreaterThan(run.heard[0]!);
    expect(reply.start, "the reply waits for the last tick of his words").toBe(freeFrom(said(run.track), run.heard[0]!, "G3.04"));
  }
};

describe("an object thrown at Sal while he takes a price, no serve of the shop's ready before his answer is over", () => {
  it.each(["ball", "dart"] as const)("%s, seed 1987, a hand played: one whole take, one price, one response, every line and the ante on its tick", async kind => {
    await readTheList();
    const seated = await seatThree("rough");
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    const TICKS = 3400;
    // The scouts. One, nothing played: the thing thrown tells how long it is on its way. Two, the hand played:
    // it tells the tick the first thing lies still on.
    const scout = play(kind, { lighter: null, poker: false, toss: (a) => a + WAIT, ticks: 1300 }, null);
    expect(scout.hits.length, "the scout's hits on Sal").toBeGreaterThan(0);
    const way = scout.hits[0]! - scout.tossAsked;
    const lies = play(kind, { lighter: null, poker: true, toss: null, ticks: 1700 }, null);
    expect(lies.asleepAt, "the first thing lies still in the hand played").toBeGreaterThan(0);
    const second = lies.asleepAt + SECOND_AFTER;
    // The night with nothing thrown tells the tick his take of the lighter's price begins on.
    const control = play(kind, { lighter: second, poker: true, toss: null, ticks: TICKS }, null);
    const begun = control.acts.filter((a) => a.action === TAKE_ACTION)[1];
    expect(begun, "his take of the lighter's price, nothing thrown").toBeDefined();
    // The thrown night: the thing thrown so as to reach him LEAD ticks into that take.
    const run = play(kind, { lighter: second, poker: true, toss: () => begun!.since + LEAD - way, ticks: TICKS }, seated);
    off();
    seated.leave();
    console.log(`MEASURED set-up, the ${kind}, a hand played: the scout's thing on its way ${way} ticks (asked ${scout.tossAsked}, hit ${scout.hits[0]}); the first thing lies still on ${lies.asleepAt}, so the lighter is pressed on step ${second}; his take of its price with nothing thrown ${begun!.since} to ${begun!.until}; so the toss is asked on ${begun!.since + LEAD - way}`);
    // A hand is played: his fan is in his left when the thing reaches him (asserted in holdTheTake).
    holdTheTake(kind, run, control, 2, true);
    const still = control.track, thrown = run.track;
    const { after, next } = read(run, control);
    void next;
    // NO SERVE IS READY BEFORE HIS ANSWER IS OVER. In a hand played his own turn of the game comes after the take
    // and the shop's reach for the second order begins only after it: with nothing thrown that reach begins no
    // sooner than the answer ends when thrown. So his serve begins, and the thing is handed over, on the same
    // tick thrown or not. (A dart: his reply G3.04 is said before the game goes on, as the game waits for his
    // words in any hand, so the turns after it and the serve are later by that; MEASURED below, not held.)
    const serveOf = (n: Night) => n.acts.filter((a) => a.action === "serve" && a.since >= begun!.until)[0]!;
    const handedOf = (n: Night) => n.track.done.filter((d) => d.name === "buy.lighter").map((d) => d.happened);
    expect(serveOf(control), "his serve of the second order, nothing thrown").toBeDefined();
    expect(serveOf(run), "his serve of the second order, thrown").toBeDefined();
    console.log(`MEASURED, a hand played, the ${kind}: what follows his take ${after.action} ${after.since} to ${after.until}${next ? `, then ${next.action} from ${next.since}` : ""}; his serve of the second order from ${serveOf(control).since} with nothing thrown, from ${serveOf(run).since} thrown; the lighter handed over on ${handedOf(control).join(", ")} with nothing thrown, on ${handedOf(run).join(", ")} thrown; the shop's clock: ${thrown.serves.map((s) => `${s.uid} reach ${s.reach} held ${s.held} slide ${s.slide}`).join(", ")} (nothing thrown: ${still.serves.map((s) => `${s.uid} reach ${s.reach} held ${s.held} slide ${s.slide}`).join(", ")})`);
    expect(still.serves.length, "orders served, nothing thrown").toBe(2);
    expect(thrown.serves.length, "orders served, thrown").toBe(2);
    expect(handedOf(control).length, "the lighter handed over, nothing thrown").toBe(1);
    expect(handedOf(run).length, "the lighter handed over, thrown").toBe(1);
    if (kind === "ball") {
      expect(after.until, "the answer is over before the shop's reach for the second order begins").toBeLessThanOrEqual(still.serves[1]!.reach);
      expect(thrown.serves, "the shop's clock for both orders, thrown or not").toEqual(still.serves);
      expect(serveOf(run).since, "his serve begins on the same tick, thrown or not").toBe(serveOf(control).since);
      expect(handedOf(run), "the lighter handed over on the same tick, thrown or not").toEqual(handedOf(control));
    }
    // HIS LINES. The file as it stood wrote their ticks (G3.01@736:961, G3.04@961:1155, A1.11@1089:1227 and
    // @1155:1293). What those ticks said is held here against the events of these nights:
    //   - the ball changes no line of anyone's: every line of the night, row, first tick and last, tick for tick;
    //   - the dart: see holdTheDartLines.
    // (His calls for the player's ante, A1.10 and A1.11, are not said in a hand the player plays: they are held
    // in the second fixture.)
    holdTheDartLines(kind, run, control);
    if (kind === "ball") expect([...thrown.spoken]).toEqual([...still.spoken]);
    expect([...thrown.cut], "lines cut, thrown").toEqual([...still.cut]);
    // The game, a ball: every happening of the hand, word for word and tick for tick; and the things done but the hit.
    const others = (t: Track) => t.done.filter((d) => d.name !== run.event).map((d) => `${d.name}@${d.tick}:${d.happened}`);
    if (kind === "ball") {
      expect(thrown.poker).toEqual(still.poker);
      expect(others(thrown)).toEqual(others(still));
    } else {
      expect(others(thrown).map((x) => x.split("@")[0]), "the things done, a dart").toEqual(others(still).map((x) => x.split("@")[0]));
      console.log(`MEASURED, not held, a dart in a hand played: happenings of the game ${thrown.poker.length} against ${still.poker.length} with nothing thrown, ${JSON.stringify(thrown.poker) === JSON.stringify(still.poker) ? "the same" : "not the same ticks"}`);
    }
  });
});

// B12327 (the lead, Dec 19, 2026: "Keep actual hand occupancy at impact as the rule. A believable bounce on that
// last occupied tick is allowed, including if his hand frees a tick later. Assert adjacent free-hand catches").
// The night of the fixture above (a hand played: his fan in his left; no reach of the shop's follows his take
// here, MEASURED below), the dart thrown to reach him on the last tick of that take and on the two ticks after it.
// On the last tick his right is on the money and his left has the fan: it bounces off him. On the next his right
// is free: he catches it with that hand and the hand comes to it. The ticks are his take's own (its `until`), none
// written here. This file counts a step by the tick it began on (world.tick less one), so the last step that
// leaves him in his take is `until` less two and the first that leaves him out of it `until` less one (MEASURED,
// logs te0b.299, te1.299: the hit "on 2051" of a take "1752 to 2052" finds him idle); which it is is held below
// by his action as the hit finds it, not by the count.
describe("a dart at Sal on the last tick of his take and on the first ticks after it, a hand played", () => {
  const ENDS = [
    { past: -2, name: "the take's last tick", inTake: true },
    { past: -1, name: "the first tick after the take", inTake: false },
    { past: 0, name: "the second tick after the take", inTake: false },
  ];
  const TICKS = 2400;
  // The scouts and the night with nothing thrown, played once for the three rows (as in the fixture above).
  let setUp: { way: number; second: number; control: Night; begun: Night["acts"][number]; end: number } | null = null;
  const setUpOnce = async (): Promise<NonNullable<typeof setUp>> => {
    if (setUp) return setUp;
    await readTheList();
    const scout = play("dart", { lighter: null, poker: false, toss: (a) => a + WAIT, ticks: 1300 }, null);
    expect(scout.hits.length, "the scout's hits on Sal").toBeGreaterThan(0);
    const way = scout.hits[0]! - scout.tossAsked;
    const lies = play("dart", { lighter: null, poker: true, toss: null, ticks: 1700 }, null);
    expect(lies.asleepAt, "the first thing lies still in the hand played").toBeGreaterThan(0);
    const second = lies.asleepAt + SECOND_AFTER;
    const control = play("dart", { lighter: second, poker: true, toss: null, ticks: TICKS }, null);
    const begun = control.acts.filter((a) => a.action === TAKE_ACTION)[1];
    expect(begun, "his take of the lighter's price, nothing thrown").toBeDefined();
    const end = begun!.until!;
    expect(end, "the end of that take").toBeGreaterThan(begun!.since);
    return (setUp = { way, second, control, begun: begun!, end });
  };
  const takesOf = (n: Night): string[] => n.acts.filter((a) => a.action === TAKE_ACTION).map((a) => `${a.since}:${a.until}`);
  it.each(ENDS)("seed 1987, $name: a bounce off him while his right is on the money, his right hand's catch once it is not", async (row) => {
    const { way, second, control, begun, end } = await setUpOnce();
    {
      const seated = await seatThree("rough");
      const off = registerSalHandSteps(seated.men.Sal as never, config);
      const run = play("dart", { lighter: second, poker: true, toss: () => end + row.past - way, ticks: TICKS }, seated);
      off();
      seated.leave();
      const hit = run.hits[0]!;
      const serves = run.acts.filter((a) => a.action === "serve").map((a) => a.since);
      // A serve of his over before the hit, or begun after the ticks a caught dart is held (60, from the tick after the hit).
      const clear = run.acts.filter((a) => a.action === "serve").every((a) => (a.until !== null && a.until <= hit) || a.since > hit + 61);
      console.log(`MEASURED ${row.name}: his take ${begun!.since} to ${end}; hit on ${run.hits.join(", ")}; his action "${run.actAtHit}", his cards "${run.cardsAtHit}", ${run.fanAtHit} in his fan; catch.palm on ${run.palms.join(", ") || "none"}; darts.bounce on ${run.bounces.join(", ") || "none"}; catch motions ${run.catches.size} (${run.sides.join(", ") || "no hand"}); held ${run.heldTicks} ticks; sal_hold_R nearest the held dart ${Number.isFinite(run.nearR) ? run.nearR.toFixed(1) : "none"} mm, within ${HAND_AT_DART_MM} mm on ${run.atR} of them; his serve from ${serves.join(", ") || "none in these ticks"}; wrists' longest steps, mm: ${Object.entries(run.most).map(([k, m]) => `${k} ${m.mm.toFixed(1)} (${m.at})`).join("; ")}`);
      // The circumstances.
      expect(run.hits, `${row.name}: one hit, on that tick`).toEqual([end + row.past]);
      expect(run.fanAtHit > 0 && run.cardsAtHit === "held", `${row.name}: his fan in his left`).toBe(true);
      expect(run.actAtHit === TAKE_ACTION, `${row.name}: his right on the money as the dart reaches him`).toBe(row.inTake);
      expect(clear, `${row.name}: no serve of his within the ticks of a catch`).toBe(true);
      // The take, the money and his cards: as with nothing thrown.
      expect(takesOf(run), `${row.name}: his takes`).toEqual(takesOf(control));
      expect(run.prices, `${row.name}: the money`).toEqual(control.prices);
      expect(run.cardRows.filter((x) => Number(x.split(": ")[0]) <= hit), `${row.name}: his cards to the hit`).toEqual(control.cardRows.filter((x) => Number(x.split(": ")[0]) <= hit));
      if (row.inTake) {
        expect(run.bounces, `${row.name}: it bounces off him, once, on the tick of the hit`).toEqual([hit]);
        expect(run.palms, `${row.name}: no catch is heard`).toEqual([]);
        expect(run.heldTicks, `${row.name}: the shop never has it held by him`).toBe(0);
        expect(run.catches.size, `${row.name}: no catch is played`).toBe(0);
      } else {
        expect(run.palms, `${row.name}: the catch is heard once, the tick after the hit`).toEqual([hit + 1]);
        expect(run.bounces, `${row.name}: no bounce is heard`).toEqual([]);
        expect(run.catches.size, `${row.name}: one catch is played`).toBe(1);
        expect(run.sides, `${row.name}: with his right hand`).toEqual(["R"]);
        expect(run.heldTicks, `${row.name}: the shop has it held by him`).toBeGreaterThan(0);
        expect(run.nearR, `${row.name}: his right hand comes to the dart (mm)`).toBeLessThanOrEqual(HAND_AT_DART_MM);
      }
    }
  }, 600_000);
});

describe("an object thrown at Sal while he takes the price of a second order, its serve to come", () => {
  // What is held:
  //   - every bar of the take, the money, the one answer, the ante and the wrists, as in the first fixture;
  //   - the answer to a ball is played whole, to its last tick, before he serves;
  //   - every happening of the game's but the things done: the same, word for word and tick for tick, as with
  //     nothing thrown; the things done: the same names as often, on the same ticks, but the hit (only thrown) and
  //     the hand-over of the second order;
  //   - THE TWO TICKS OF THE SERVICE, each derived from the first tick it can come on and not from a slack:
  //       his serve begins on the first step of his body after the shop's reach began, or on the last tick of his
  //       answer where that is later;
  //       the shop slides the thing when its reach has run its length (shop.reachUnderSeconds), not counting the
  //       ticks it held its clock for his hand, and the thing is gone from his hand shop.slideAcrossSeconds later;
  //       the shop holds its clock on every tick from SERVE_HAND_COMES_TICKS after the reach began until it sees
  //       his body at the serve;
  //   - every line of anyone's but A1.11 and G2.01: the same row, first tick and last tick as with nothing thrown
  //     (but the dart's own reply, held as in the first fixture);
  //   - A1.11 and G2.01, in the night with nothing thrown and in the thrown night alike: said once; begun on the
  //     first tick from its cause on which no other line is going (A1.11: the game's second word that the ante is
  //     due; G2.01: the hand-over of the lighter and the wait its row of the script names, "right away"); the one
  //     whose cause comes first is said first; as long as with nothing thrown; not cut; over no other line.
  it.each(["ball", "dart"] as const)("%s, seed 1987: the take, the whole answer, the serve after it and the two lines that wait for it", async kind => {
    await readTheList();
    const seated = await seatThree("rough");
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    const TICKS = 2600;
    // The scout: one order, the thing thrown. Where the thing reaches him tells where the second order goes.
    const scout = play(kind, { lighter: null, poker: false, toss: (a) => a + WAIT, ticks: 1300 }, null);
    expect(scout.hits.length, "the scout's hits on Sal").toBeGreaterThan(0);
    const second = scout.hits[0]! - LEAD;
    expect(second, "the second order is pressed after the first thing lies still").toBeGreaterThan(scout.asleepAt);
    const control = play(kind, { lighter: second, poker: false, toss: null, ticks: TICKS }, null);
    const run = play(kind, { lighter: second, poker: false, toss: (a) => a + WAIT, ticks: TICKS }, seated);
    off();
    seated.leave();
    console.log(`MEASURED set-up, the ${kind}: the scout's hit on ${scout.hits[0]}, so the lighter is pressed on step ${second}`);
    // No hand is played: he holds no cards, his left is free when the thing reaches him (asserted in holdTheTake).
    holdTheTake(kind, run, control, 2, false);
    const still = control.track, thrown = run.track;
    const { take, after, next } = read(run, control);
    // THE ANSWER IS WHOLE. (holdTheTake: it begins on the take's last tick.)
    const answer = kind === "ball" ? after : null;
    if (answer) expect(next ? next.since : Infinity, "nothing of his begins before the answer's last tick").toBeGreaterThanOrEqual(answer.until);
    // THE GAME.
    expect(thrown.poker).toEqual(still.poker);
    const others = (t: Track) => t.done.filter((d) => d.name !== "buy.lighter" && d.name !== run.event).map((d) => `${d.name}@${d.tick}:${d.happened}`);
    expect(others(thrown)).toEqual(others(still));
    expect(thrown.done.filter((d) => d.name === "buy.lighter").length, "the lighter handed over, thrown").toBe(1);
    expect(still.done.filter((d) => d.name === "buy.lighter").length, "the lighter handed over, nothing thrown").toBe(1);
    // THE TWO TICKS OF THE SERVICE.
    const reachTicks = secondsToTicks(config.shop.reachUnderSeconds), slideTicks = secondsToTicks(config.shop.slideAcrossSeconds);
    const service = (n: Night, busyUntil: number) => {
      const order = n.track.serves[1]!;
      const serve = n.acts.filter((a) => a.action === "serve" && (JSON.parse(a.args) as unknown[])[0] === order.uid)[0]!;
      const handed = n.track.done.find((d) => d.name === "buy.lighter")!;
      const begins = Math.max(stepAfter(order.reach), busyUntil);
      return { order, serve, handed, begins };
    };
    expect(thrown.serves.length, "orders served, thrown").toBe(2);
    expect(still.serves.length, "orders served, nothing thrown").toBe(2);
    const quiet = service(control, 0), loud = service(run, answer ? answer.until : 0);
    for (const s of [quiet, loud]) {
      expect(s.serve.since, "his serve begins on the first tick it can").toBe(s.begins);
      // The shop holds its clock on every tick that is more than SERVE_HAND_COMES_TICKS after the reach began
      // and before the tick his serve began on.
      expect(s.order.held, "ticks the shop held the reach's clock").toBe(Math.max(0, s.serve.since - (s.order.reach + SERVE_HAND_COMES_TICKS) - 1));
      expect(s.order.slide, "the slide begins").toBe(s.order.reach + reachTicks + s.order.held);
      // (The game says the hand-over on the tick the slide is over; the thing left his hand the tick before.)
      expect(s.handed.tick, "the thing is handed over").toBe(s.order.slide + slideTicks);
      expect(s.handed.happened, "the tick the hand-over happened on").toBe(s.handed.tick - 1);
    }
    expect(loud.order.reach, "the shop's reach begins on the same tick, thrown or not").toBe(quiet.order.reach);
    expect(take.until, "the reach begins after the take").toBeLessThanOrEqual(loud.order.reach);
    const serveLate = loud.serve.since - quiet.serve.since, handedLate = loud.handed.happened - quiet.handed.happened;
    expect(serveLate, "his serve is later by his answer and no more").toBe(answer ? answer.until - stepAfter(quiet.order.reach) : 0);
    expect(handedLate, "the hand-over is later by the ticks the shop's clock was held more").toBe(loud.order.held - quiet.order.held);
    console.log(`MEASURED THE SERVICE, the ${kind}: the shop's reach from ${quiet.order.reach} (thrown ${loud.order.reach}); his serve ${quiet.serve.since} to ${quiet.serve.until}, thrown ${loud.serve.since} to ${loud.serve.until}: ${serveLate} ticks later; the reach's clock held ${quiet.order.held} ticks, thrown ${loud.order.held}; the slide from ${quiet.order.slide}, thrown ${loud.order.slide}; handed over on ${quiet.handed.happened} (the game said it on ${quiet.handed.tick}), thrown ${loud.handed.happened} (${loud.handed.tick}): ${handedLate} ticks later; caught up ${serveLate - handedLate} ticks; reach ${reachTicks} ticks, slide ${slideTicks} ticks`);
    // EVERY OTHER LINE.
    const MOVED = ["A1.11", "G2.01"];
    const rest = (t: Track) => all(t).filter((l) => !(l.speaker === "Sal" && MOVED.includes(l.id)) && !(kind === "dart" && l.speaker === "Sal" && l.id === "G3.04")).map((l) => `${l.speaker} ${l.id}@${l.start}:${l.end}`);
    expect(rest(thrown)).toEqual(rest(still));
    expect(rest(still).filter((l) => l.startsWith("Sal A1.10@")).length, "his first call for the ante, nothing thrown").toBe(1);
    expect([...thrown.cut], "lines cut, thrown").toEqual([]);
    expect([...still.cut], "lines cut, nothing thrown").toEqual([]);
    holdTheDartLines(kind, run, control);
    // A1.11 AND G2.01.
    const hz = config.clock.tickHz;
    const waitOf = (id: string): number => {
      const entry = MOMENT_OF_ENTRY.get(id)!.entries.find((e) => e.id === id)!;
      return Math.round(((config.talk.gapSeconds as Record<string, number | null>)[entry.lands] ?? 0) * hz);
    };
    const causes = (n: Night) => {
      const nudge = n.track.nudges.filter((x) => x.about === "ante" && x.which === 2);
      const handed = n.track.done.filter((d) => d.name === "buy.lighter");
      expect(nudge.length, "the game's second word that the ante is due").toBe(1);
      return [{ id: "A1.11", cause: nudge[0]!.tick, due: nudge[0]!.tick + waitOf("A1.11") }, { id: "G2.01", cause: handed[0]!.happened, due: handed[0]!.happened + waitOf("G2.01") }].sort((a, b) => a.due - b.due);
    };
    const rows: string[] = [];
    for (const n of [control, run]) {
      const lines = all(n.track);
      const order = causes(n);
      let floor = 0;
      for (const c of order) {
        const mine = lines.filter((l) => l.speaker === "Sal" && l.id === c.id);
        expect(mine.length, `${c.id} is said once`).toBe(1);
        const line = mine[0]!;
        // The first tick from its cause on which no other line is going, and not before the one due before it.
        const first = freeFrom(lines, Math.max(c.due, floor), c.id);
        expect(line.start, `${c.id} begins on the first free tick from its cause (${c.cause}, due ${c.due})`).toBe(first);
        const quietLine = all(still).find((l) => l.speaker === "Sal" && l.id === c.id)!;
        expect(line.end - line.start, `${c.id} is as long as with nothing thrown`).toBe(quietLine.end - quietLine.start);
        // Over no other line.
        expect(lines.filter((l) => l !== line && l.start < line.end && line.start < l.end).map((l) => l.id), `lines going with ${c.id}`).toEqual([]);
        rows.push(`${n === control ? "nothing thrown" : "thrown"} ${c.id}: cause ${c.cause}, due ${c.due}, said ${line.start} to ${line.end} (${line.end - line.start} ticks), ${line.start - c.due} ticks after it was due`);
        floor = line.start;
      }
      expect(order.map((c) => c.id), "the one due first is said first").toEqual(lines.filter((l) => l.speaker === "Sal" && MOVED.includes(l.id)).map((l) => l.id));
    }
    console.log(`MEASURED THE TWO LINES, the ${kind}: ${rows.join("; ")}`);
  });
});
