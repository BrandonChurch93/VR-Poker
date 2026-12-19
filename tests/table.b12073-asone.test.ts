// B12073 (the lead's narrow rule): both of his hands open, the fan in one and one card of his own in the other.
// Every night is played by two controllers (poses, trigger and squeeze only) through headsetSource and
// emulatedController, seed 1987, as tests/table.b11972-layback.test.ts plays its rows. Each row for either card hand.
//   as one:  the card's middle is within radiusOf(card), in 3D, of a fan card's middle and both hands open on ONE
//            tick. All five lie in his row at rest, none loose, the same five ids each in its slot, and all five
//            lie as the fan's own four looked (the script's fan hold reads face up), whatever way the fifth looked
//            in his hand: a card pulled at the draw, a card tossed home and taken from his row (it looks down), a
//            card pulled at his show, a pulled card turned in his hand until it looks down, a card held 25 mm off.
//            At the draw the lay is a show the game refuses (move_refused, tried show, reason not_now) and the
//            draw is still his; at his show it is booked once (hand_shown, seat You). No swap, no money moved.
//   apart:   the card is NOT of the lay: it is loose on the table in no hand, the other four lie in his row, the same
//            five ids, no swap. Held 32, 64, 150 mm further in than the fan card, and 150 mm in and low over the
//            felt, hands open on one tick; and held on the fan card with the fan hand opening one tick BEFORE it.
//   card hand first by one tick: the card let go alone at the fan joins it on its own tick (the single-card rule,
//            not this one) and the fan is laid a tick later: five in his row.
//   past:    the card is held past his line when both hands open: a genuine discard, one swap of count 1.
// These rows hold the fan over the felt and never jump: they are apart from the rail rows and the snap rows of
// tests/table.b11972-layback.test.ts.
// Each row prints one line, ASONE {...}: the figures at the open (the card, the fan's four, both grips, his line),
// its steps, the let-gos, every change of a card of his from the open on, the game's happenings and the moves.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../src/core/world";
import { add, len, lerp3, sub } from "../src/hands/math";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, handOf } from "../src/scenes/table/cards";
import { LINE, TABLE } from "../src/scenes/table/layout";
import { qAxis, qMul, qTurn } from "../src/scenes/table/kinds";
import { isMoney, isPastLineOf } from "../src/scenes/table/money";
import { FAN_ID, gripPointOf } from "../src/scenes/table/queries";
import { radiusOf } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

type Case = "draw" | "row" | "show" | "past";
/** gap: 0 both hands open on one tick, +1 the card hand one tick before the fan hand, -1 the fan hand first.
 *  sep: metres the card is held further in (toward the table's middle) than the fan card nearest its slot.
 *  low: and lowered to 60 mm over the felt. turn: the card hand's controller is turned, pose only, until the card
 *  it holds looks down. want: what the row holds the night to. */
type Plan = { gap: -1 | 0 | 1; sep: number; low: boolean; turn: boolean; want: "one" | "apart" | "past" };
type Out = { failed: string[]; steps: string[] } & Record<string, unknown>;

/** How far the fan hand is brought toward the middle of the table before the lay: the fan is then over the felt. */
const FAN_IN: Vec3 = [0, 0, -0.16];
/** Where the card is held in the past row: the stock put's place past his line. */
const PAST_AT: [number, number] = [-0.07, 0.085];
/** Ticks watched after the open. */
const WATCH = 400;
const run = (side: HandSide, kind: Case, plan: Plan): Out => {
  const { gap, sep, low, turn, want } = plan;
  const fan: HandSide = side === "left" ? "right" : "left";
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let flick = -1, offset: Vec3 = [0, 0, 0], fanOffset: Vec3 = [0, 0, 0], open = false, openFan = false, turnBy = 0, turnAxis: Vec3 = [1, 0, 0];
  n.setSource(headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    const card = side === "left" ? left : right, other = side === "left" ? right : left;
    // the toss of the row case: the stock xr row's own lift and flick of the controller
    if (flick >= 0) {
      const i = flick++;
      offset = [0, 0.115 * Math.max(0, Math.min(1, i / 22, (78 - i) / 22)), -0.15 * Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24))];
    }
    card.grip.p = add(card.grip.p, offset);
    if (turnBy > 0) card.grip.q = qMul(qAxis(turnAxis, turnBy), card.grip.q);
    other.grip.p = add(other.grip.p, fanOffset);
    if (open) card.trigger = card.squeeze = 0;
    if (openFan) other.trigger = other.squeeze = 0;
    return { head: a.head, left: { ...left, joints: null }, right: { ...right, joints: null } };
  }, stillInputs(0, config)));

  const mine = () => handOf(w.things, "You");
  const mm = (p: readonly number[]) => p.map((v) => +(v * 1000).toFixed(1));
  const pend = () => `${w.game.pending?.actor}:${w.game.pending?.what}`;
  const stage = () => `${w.game.view?.stage}|${pend()}`;
  const ident = () => mine().map((c) => `${c.data.slot}:${c.id}`);
  const fanCards = () => mine().filter((c) => c.heldBy === fan && c.data.spot === "fan");
  const moneySig = (): Record<string, string> => Object.fromEntries(w.things.list.filter((t) => isMoney(t)).map((t) => [t.id, `${t.owner}:${t.data.spot}:${t.heldBy ?? t.where}:${t.p.map((c) => Math.round(c * 1000)).join(",")}`]));
  const moneyChanged = (a: Record<string, string>, b: Record<string, string>) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);

  let toCall = 0, tracing = false, timing = false;
  const speedMost = { left: 0, right: 0 };
  const game: { tick: number; kind: string; seat?: string; tried?: string; reason?: string; count?: number }[] = [];
  const moves: { tick: number; move: string }[] = [];
  const letGos: { tick: number; hand: HandSide; thing: string }[] = [];
  const trace: string[] = []; const last: Record<string, string> = {};
  const tick1 = () => {
    const was = { left: [...w.hands.left.wrist.p] as Vec3, right: [...w.hands.right.wrist.p] as Vec3 };
    const held = { left: w.things.handWas.left.holds, right: w.things.handWas.right.holds };
    n.engine.step(1);
    for (const s of ["left", "right"] as const) {
      if (timing) speedMost[s] = Math.max(speedMost[s], len(sub(w.hands[s].wrist.p as Vec3, was[s])) * 60);
      if (held[s] !== null && w.hands[s].holds !== held[s]) letGos.push({ tick: w.tick, hand: s, thing: held[s]! });
    }
    for (const e of w.game.happenings) {
      const x = e as unknown as { kind: string; seat?: string; tried?: string; reason?: string; count?: number; toCallStacks?: number };
      if (x.kind === "turn_started" && x.seat === "You") toCall = x.toCallStacks ?? 0;
      game.push({ tick: w.tick, kind: x.kind, ...(x.seat !== undefined ? { seat: x.seat } : {}), ...(x.tried !== undefined ? { tried: x.tried } : {}), ...(x.reason !== undefined ? { reason: x.reason } : {}), ...(x.count !== undefined ? { count: x.count } : {}) });
    }
    for (const m of w.hands.moves) moves.push({ tick: w.tick, move: JSON.stringify(m) });
    if (tracing) for (const c of mine()) {
      const sig = `${c.heldBy ?? c.where}:${c.data.spot}${c.data.path ? ":way" : ""}${c.asleep ? ":rest" : ""}:${c.data.faceUp === true ? "up" : "down"}`;
      if (last[c.id] !== sig) { last[c.id] = sig; trace.push(`${w.tick} ${c.id} slot ${c.data.slot} ${sig} at [${mm(c.p).join(", ")}]`); }
    }
  };
  /** Steps until the test holds, at most 2400 ticks (the stock xr row's own limit); says whether it held. */
  const wait = (test: () => boolean): boolean => { for (let i = 0; i < 2400 && !test(); i++) tick1(); return test(); };
  const play = (...st: ScriptStep[]): boolean => { hands.add(st); tick1(); return wait(() => hands.idle()); };
  const out: Out = { side, kind, plan, failed: [], steps: [] };
  const must = (name: string, ok: boolean): boolean => { out.steps.push(`${w.tick} ${name}: ${ok ? "yes" : "NO"}`); if (!ok) out.failed.push(name); return ok; };
  const done = (): Out => {
    Object.assign(out, { stage: stage(), letGos: letGos.slice(-4), wristMost: { left: +speedMost.left.toFixed(2), right: +speedMost.right.toFixed(2) }, cards: mine().map((c) => `${c.data.slot}:${c.id}:${c.heldBy ?? c.where}:${c.data.spot}:${c.data.faceUp === true ? "up" : "down"} at [${mm(c.p).join(", ")}]`), trace });
    console.log(`ASONE ${JSON.stringify(out)}`);
    return out;
  };

  // The night up to the card in his hand.
  wait(() => pend() === "You:ante");
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  let x: Thing;
  wait(() => pend() === "You:turn");
  if (kind === "show") {
    // Played to his show: every turn of his is a knock or the call, the draw keeps all five.
    for (let g = 0; g < 12; g++) {
      if (!wait(() => w.game.pending?.actor === "You")) break;
      const p = pend();
      if (p !== "You:turn" && p !== "You:draw") break;
      const sc = scriptFor(config, tablePort, w, p === "You:turn" && toCall > 0 ? { do: "push_stacks", stacks: toCall } : { do: "knock" }, w.hands.right.holds === FAN_ID);
      if (!sc) break;
      play(...sc);
      if (!wait(() => pend() !== p)) break;
    }
    if (!must("the show comes to You", stage() === "showdown|You:show")) return done();
    // The fan is brought into this row's fan hand: laid at his row by the other and taken up, or taken from the row.
    if (w.hands[side].holds === FAN_ID) play({ do: "put", hand: side, at: [0.08, 0.448] }, { do: "rest", hand: side });
    if (w.hands[fan].holds !== FAN_ID) play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
    x = mine()[1];
    play({ do: "pull", hand: side, card: 1 });
  } else {
    play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
    play({ do: "knock", hand: side }, { do: "rest", hand: side });
    if (kind === "row") {
      // The stock xr row's own free return: card 2 is tossed, comes home to his row, and is taken up from it.
      x = mine()[2];
      play({ do: "pull", hand: side, card: 2 });
      flick = 0;
      hands.add([{ do: "toss", hand: side, toward: [0.18, 0.02] }, { do: "rest", hand: side }]);
      const home = wait(() => !!w.things.cardThrows?.some((f) => f.id === x.id)) && wait(() => x.data.spot === "row" && !!x.data.path) && wait(() => hands.idle() && x.asleep && !x.data.path);
      flick = -1;
      if (!must("the tossed card came home to his row", home)) return done();
      play({ do: "take", hand: side, thing: x.id });
      if (!must("the draw comes to You, the card from his row in his hand", wait(() => pend() === "You:draw") && w.hands[side].holds === x.id)) return done();
    } else {
      if (!must("the draw comes to You", wait(() => pend() === "You:draw"))) return done();
      x = mine()[1];
      play({ do: "pull", hand: side, card: 1 });
    }
  }
  if (!must(`the card is in the ${side} hand, the fan's other four in the ${fan} hand`, w.hands[side].holds === x.id && w.hands[fan].holds === FAN_ID && fanCards().length === 4 && mine().length === 5)) return done();
  const slot = Number(x.data.slot);
  const r3 = (v: number) => +v.toFixed(3);
  const upY = (q: readonly number[]) => r3(qTurn(q as never, [0, 1, 0])[1]);
  const snaps: unknown[] = [];
  const snap = (label: string) => {
    const four = mine().filter((c) => c.id !== x.id);
    const d3 = (c: Thing) => len(sub(c.p as Vec3, x.p as Vec3));
    const dFlat = (c: Thing) => Math.hypot(c.p[0] - x.p[0], c.p[2] - x.p[2]);
    const nearest = four.slice().sort((a, b) => d3(a) - d3(b))[0];
    const line = (p: readonly number[]) => ({ fromTableMiddleMm: +(Math.hypot(p[0], p[2]) * 1000).toFixed(1), outsideLineRingByMm: +((Math.hypot(p[0], p[2]) - LINE.radius) * 1000).toFixed(1), pastHisLine: isPastLineOf("You", [p[0], p[2]]) });
    const hand = (s: HandSide) => { const h = w.hands[s]; const g = gripPointOf(h.wrist); return { holds: h.holds, grip: h.grip, gripMm: mm(g), wristMm: mm(h.wrist.p), q: (h.wrist.q as readonly number[]).map((v) => +v.toFixed(4)), upAxis: qTurn(h.wrist.q, [0, 1, 0]).map(r3), forwardAxis: qTurn(h.wrist.q, [0, 0, -1]).map(r3), ...line(g) }; };
    const gl = gripPointOf(w.hands.left.wrist), gr = gripPointOf(w.hands.right.wrist);
    const ups = four.map((c) => qTurn(c.q, [0, 1, 0])[1]);
    snaps.push({ label, tick: w.tick, stage: stage(),
      card: { id: x.id, slot, state: `${x.heldBy ?? x.where}:${x.data.spot}${x.data.path ? ":way" : ""}`, atMm: mm(x.p), q: (x.q as readonly number[]).map((v) => +v.toFixed(4)), upY: upY(x.q), ...line(x.p) },
      four: four.map((c) => ({ slot: c.data.slot, id: c.id, state: `${c.heldBy ?? c.where}:${c.data.spot}${c.data.path ? ":way" : ""}`, atMm: mm(c.p), upY: upY(c.q), fromCardMm: +(d3(c) * 1000).toFixed(1), fromCardFlatMm: +(dFlat(c) * 1000).toFixed(1) })),
      nearest: nearest ? { slot: nearest.data.slot, id: nearest.id, mm: +(d3(nearest) * 1000).toFixed(1), flatMm: +(dFlat(nearest) * 1000).toFixed(1), radii: r3(d3(nearest) / radiusOf(x)), radiusMm: +(radiusOf(x) * 1000).toFixed(1) } : null,
      meanUpOfFour: r3(ups.reduce((a, b) => a + b, 0) / Math.max(1, ups.length)), meanUpOfFive: r3((ups.reduce((a, b) => a + b, 0) + qTurn(x.q, [0, 1, 0])[1]) / (ups.length + 1)),
      gripsApartMm: +(len(sub(gl, gr)) * 1000).toFixed(1), left: hand("left"), right: hand("right") });
    out.figures = snaps;
  };
  if (turn) {
    const u = qTurn(x.q, [0, 1, 0]);
    // The controller's turn about (0,-1,0) x u, by the angle from u to straight down, brings the card's up axis down.
    const cr: Vec3 = [u[2], 0, -u[0]];
    const l = Math.hypot(cr[0], cr[1], cr[2]);
    turnAxis = l > 1e-6 ? [cr[0] / l, 0, cr[2] / l] : [1, 0, 0];
    const angle = Math.acos(Math.max(-1, Math.min(1, -u[1])));
    for (let i = 1; i <= 60; i++) { turnBy = angle * i / 60; tick1(); }
    for (let k = 0; k < 20; k++) tick1();
    out.turn = { axis: turnAxis.map(r3), angleDeg: +(angle * 180 / Math.PI).toFixed(1), cardUpY: upY(x.q) };
    if (!must("the card looks down in his hand after the turn (its up axis under -0.6), still held", upY(x.q) < -0.6 && w.hands[side].holds === x.id)) return done();
  }
  const idsBefore = ident();
  timing = true;
  for (let k = 0; k < 60; k++) tick1();

  // The fan hand is brought over the felt; the card is carried to the fan card nearest its own slot (past: to the
  // stock put's place past his line) and held still 12 ticks.
  for (let i = 1; i <= 40; i++) { fanOffset = lerp3([0, 0, 0], FAN_IN, i / 40); tick1(); }
  for (let k = 0; k < 20; k++) tick1();
  const f = fanCards();
  const mid: [number, number] = [f.reduce((s, c) => s + c.p[0], 0) / f.length, f.reduce((s, c) => s + c.p[2], 0) / f.length];
  const to0 = f.slice().sort((a, b) => Math.abs(Number(a.data.slot) - slot) - Math.abs(Number(b.data.slot) - slot))[0];
  const to: Vec3 = kind === "past" ? [PAST_AT[0] - x.p[0], 0, PAST_AT[1] - x.p[2]] : add(sub(to0.p as Vec3, x.p as Vec3), [0, low ? TABLE.feltY + 0.06 - to0.p[1] : 0, -sep]);
  const from: Vec3 = [...offset] as Vec3;
  for (let i = 1; i <= 30; i++) { offset = lerp3(from, add(from, to), i / 30); tick1(); }
  for (let k = 0; k < 12; k++) tick1();
  const near = Math.min(...fanCards().map((c) => len(sub(c.p as Vec3, x.p as Vec3))));
  const past = isPastLineOf("You", [x.p[0], x.p[2]]);
  out.atOpen = { card: x.id, slot, cardAtMm: mm(x.p), nearestFanCardMm: +(near * 1000).toFixed(1), reachMm: +(radiusOf(x) * 1000).toFixed(1), pastHisLine: past, fanMiddleFromTableMiddleMm: +(Math.hypot(mid[0], mid[1]) * 1000).toFixed(1), feltRadiusMm: TABLE.feltRadius * 1000, stage: stage() };
  must("the fan's middle is over the felt", Math.hypot(mid[0], mid[1]) < TABLE.feltRadius);
  if (kind === "past") must("the card is held past his line", past);
  else if (sep > radiusOf(x)) must("the card is held on his side, further than its radius from every fan card", !past && near > radiusOf(x));
  else must("the card is held on his side, within its radius of a fan card", !past && near <= radiusOf(x));
  must("still held: the card in one hand, four of the fan in the other", w.hands[side].holds === x.id && fanCards().length === 4);

  // The hands open: on one tick, or one tick apart in this row's order.
  const stage0 = stage(), money0 = moneySig(), g0 = game.length, m0 = moves.length;
  tracing = true;
  snap("last tick both held");
  const fourUp = (snaps[snaps.length - 1] as { meanUpOfFour: number }).meanUpOfFour;
  if (want !== "past") must("the fan's own four look up (mean up axis over 0.6): its lay is face up", fourUp > 0.6);
  if (gap >= 0) open = true;
  if (gap <= 0) openFan = true;
  tick1();
  if (gap !== 0) snap("after the first let-go");
  open = true; openFan = true;
  tick1(); tick1();
  const two = letGos.slice(-2);
  must(gap === 0 ? "both hands let go on one tick: the card and the fan" : "the two let-gos are one tick apart, in this row's order",
    two.length === 2 && two[1].tick - two[0].tick === Math.abs(gap) && two.some((g) => g.hand === side && g.thing === x.id) && two.some((g) => g.hand === fan && g.thing === FAN_ID) && (gap === 0 || two[0].hand === (gap > 0 ? side : fan)));
  const openedAt = two[0]?.tick ?? w.tick;
  const since = () => game.slice(g0);
  const swaps = () => since().filter((e) => e.kind === "cards_swapped" && e.seat === "You");
  const shown = () => since().filter((e) => (e.kind === "hand_shown" && e.seat === "You") || e.kind === "player_showed_after_win");
  const refused = () => since().filter((e) => e.kind === "move_refused");
  const pastLine = () => moves.slice(m0).filter((m) => m.move.includes("cards_past_line"));
  const lying = (c: Thing) => c.data.spot === "row" && c.where === "table" && c.heldBy === null && c.asleep && !c.data.path;
  const atRest = () => mine().every((c) => c.asleep && !c.data.path && c.heldBy === null);
  const others = () => mine().filter((c) => c.id !== x.id);
  const rowOfFive = (when: string) => {
    const five = mine().slice().sort((a, b) => Number(a.data.slot) - Number(b.data.slot));
    const port = tablePort.playerCards(w);
    must(`${when}: five cards of his, each slot once`, five.length === 5 && five.every((c, i) => Number(c.data.slot) === i));
    must(`${when}: the same five ids, each in its slot`, JSON.stringify(ident()) === JSON.stringify(idsBefore));
    must(`${when}: all five lie in his row at rest, none loose, none in a hand`, five.length === 5 && five.every(lying));
    must(`${when}: the hands' reader sees all five on the felt at rest`, port.length === 5 && port.every((c) => c.onFelt && c.atRest && c.heldBy === null && c.inFan));
    must(`${when}: all five lie face up, as the fan's own four looked`, five.length === 5 && five.every((c) => c.data.faceUp === true));
    out.loose = five.filter((c) => !lying(c)).map((c) => `${c.id} slot ${c.data.slot} ${c.heldBy ?? c.where}:${c.data.spot}`);
  };

  if (want === "past") {
    const swapped = wait(() => swaps().length > 0 || w.tick - openedAt >= WATCH);
    must("the discard is booked: one swap of count 1", swapped && swaps().length === 1 && swaps()[0].count === 1);
    must("no money moved from the open to the swap", moneyChanged(money0, moneySig()).length === 0);
    wait(() => (w.game.view?.stage !== "draw" || pend() !== "You:draw") && mine().length === 5 && mine().every((c) => !c.data.path) || w.tick - openedAt >= WATCH);
    for (let k = 0; k < 120; k++) tick1();
    const now = mine().find((c) => Number(c.data.slot) === slot);
    must("still one swap; one cards_past_line move, cards [1]", swaps().length === 1 && pastLine().length === 1 && pastLine()[0].move.includes(`"cards":[${slot}]`));
    must("the discarded card is out of his hand, in the discards", !mine().some((c) => c.id === x.id) && x.data.spot === "discards");
    must("five cards of his, a new card in the slot, the other four ids as before", mine().length === 5 && !!now && now.id !== x.id && idsBefore.filter((s) => !s.startsWith(`${slot}:`)).every((s) => ident().includes(s)));
    must("the draw is no longer his", pend() !== "You:draw");
  } else if (want === "apart") {
    // The card is not of the lay. Money is read when everything of his is at rest or his show is booked, whichever
    // comes first (after a booking the pot is named and pushed).
    wait(() => atRest() || shown().length > 0 || w.tick - openedAt >= WATCH);
    must("no money moved from the open to the rest (or the booking)", moneyChanged(money0, moneySig()).length === 0);
    const rest = wait(() => atRest() || w.tick - openedAt >= WATCH);
    out.restAfterTicks = w.tick - openedAt;
    must("everything of his comes to rest in no hand", rest && atRest());
    must("the card is not of the lay: loose, on the table, in no hand", x.data.spot === "loose" && x.where === "table" && x.heldBy === null);
    must("the other four lie in his row at rest", others().length === 4 && others().every(lying));
    must("the same five ids, each in its slot", mine().length === 5 && JSON.stringify(ident()) === JSON.stringify(idsBefore));
    must("no swap, no cards_past_line move", swaps().length === 0 && pastLine().length === 0);
    out.loose = mine().filter((c) => !lying(c)).map((c) => `${c.id} slot ${c.data.slot} ${c.heldBy ?? c.where}:${c.data.spot}`);
  } else if (kind === "show") {
    // Up to the booking of his show; money is read on that tick, before the pot is named and pushed.
    const booked = wait(() => shown().length > 0 || w.tick - openedAt >= WATCH);
    must("his show is booked: hand_shown, seat You", booked && shown().length === 1 && shown()[0].kind === "hand_shown");
    out.bookedAfterTicks = shown().length ? shown()[0].tick - openedAt : null;
    must("no money moved from the open to the booking", moneyChanged(money0, moneySig()).length === 0);
    rowOfFive("at the booking");
    for (let k = 0; k < 60; k++) tick1();
    must("60 ticks on: booked once, nothing refused, the show is no longer his to make", shown().length === 1 && refused().length === 0 && pend() !== "You:show");
    must("no swap, no cards_past_line move", swaps().length === 0 && pastLine().length === 0);
  } else {
    const rest = wait(() => atRest() || w.tick - openedAt >= WATCH);
    out.restAfterTicks = w.tick - openedAt;
    must("everything of his comes to rest in no hand", rest && atRest());
    rowOfFive("at rest");
    while (w.tick - openedAt < WATCH) tick1();
    rowOfFive(`${WATCH} ticks on`);
    must("no swap, no cards_past_line move, no show booked", swaps().length === 0 && pastLine().length === 0 && shown().length === 0);
    must("no money moved", moneyChanged(money0, moneySig()).length === 0);
    must("the stage and whose move it is are as at the open", stage() === stage0);
    must("the early show is refused once: move_refused, tried show, reason not_now", refused().length === 1 && refused()[0].tried === "show" && refused()[0].reason === "not_now");
  }
  must("52 cards, no id twice", cardsOf(w.things).length === 52 && new Set(cardsOf(w.things).map((c) => c.id)).size === 52);
  must("both wrists are under 2.2 m/s from the card in his hand to the end", speedMost.left < 2.2 && speedMost.right < 2.2);
  Object.assign(out, { openedAt, stageAtOpen: stage0, moneyThings: Object.keys(money0).length, moneyChanged: moneyChanged(money0, moneySig()).length, game: since().filter((e) => e.kind !== "line_said").slice(0, 40), moves: moves.slice(m0).slice(0, 12), idsBefore, idsAfter: ident() });
  return done();
};

const P = (p: Partial<Plan>): Plan => ({ gap: 0, sep: 0, low: false, turn: false, want: "one", ...p });
const ROWS: [string, HandSide, Case, Plan][] = (["left", "right"] as const).flatMap((side) => [
  ["as one", side, "draw", P({})],
  ["as one", side, "row", P({})],
  ["as one", side, "show", P({})],
  ["as one, the fifth turned to look down", side, "show", P({ turn: true })],
  ["as one, the fifth turned to look down", side, "draw", P({ turn: true })],
  ["as one, held 25 mm off", side, "draw", P({ sep: 0.025 })],
  ["apart, held 32 mm off", side, "draw", P({ sep: 0.032, want: "apart" })],
  ["apart, held 64 mm off", side, "draw", P({ sep: 0.064, want: "apart" })],
  ["apart, held 150 mm off", side, "draw", P({ sep: 0.15, want: "apart" })],
  ["apart, held 150 mm off and low over the felt", side, "draw", P({ sep: 0.15, low: true, want: "apart" })],
  ["apart, held 150 mm off", side, "show", P({ sep: 0.15, want: "apart" })],
  ["apart, the fan hand first by one tick", side, "draw", P({ gap: -1, want: "apart" })],
  ["apart, the fan hand first by one tick", side, "show", P({ gap: -1, want: "apart" })],
  ["the card hand first by one tick (the single-card rule)", side, "draw", P({ gap: 1 })],
  ["past his line: a discard", side, "past", P({ want: "past" })],
] as [string, HandSide, Case, Plan][]);
describe("B12073: his fan in one hand and a card of his own in the other, let go as one or apart", () => {
  it.each(ROWS)("%s: card in the %s hand, %s", async (_name, side, kind, plan) => {
    await readTheList();
    const o = run(side, kind, plan);
    expect(o.steps.length).toBeGreaterThan(6);
    expect(o.failed).toEqual([]);
  }, 90_000);
});
