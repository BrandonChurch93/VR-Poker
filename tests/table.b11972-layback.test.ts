// B11972 (the lead's): his own card laid back by hand against the fan his other hand holds goes back into its own slot.
// Every night is played by a controller (poses, trigger and squeeze only), as the stock xr row of
// tests/hands.mouse-cardtoss.test.ts plays its landed fifth card. Rows that must join: pulled (never put), canceled (put
// over the line, taken back before the count is due), regrip (laid back, pulled again, laid back, pulled again and truly
// traded), earlier (after one true trade, with three in the fan). Rows that must not: fast (let go at the fan while the
// hand moves), far (let go farther than the card's radius), unsaid (a let-go the table is not told is the hand's own:
// lost tracking and a named place arrive so). Rows that stay as they were: free return, real.
// B11980: lost (the controller is gone for 12 ticks at the fan and comes back: an actual drop and reacquisition), named
// (the controller's let-go at the fan names a place on the felt), corrected (the table is told this let-go's speed was
// set to nothing by a tracking correction): none joins. "jump" makes a real input discontinuity on release;
// "both" opens the two controllers in one sample. Ordinary gestures stay under 2.2 m/s.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headsetSource, noHeadsetHand } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandSide, type Thing, type Vec3 } from "../src/core/world";
import { add, len, lerp3, qConj, rot, sub, toRoom } from "../src/hands/math";
import { skinPoints } from "../src/hands/grips";
import { handPoints, shownCurls } from "../src/hands/skeleton";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { cardsOf, handOf } from "../src/scenes/table/cards";
import { isPastLineOf } from "../src/scenes/table/money";
import { FAN_ID, release } from "../src/scenes/table/queries";
import { radiusOf } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";
import { emulatedController } from "../tools/emulator/controllers-map";

const HALF: Vec3 = [0.0635 / 2, 0.0003 / 2, 0.089 / 2];
const NAMES = ["thumb tip", "index tip", "middle tip", "ring tip", "little tip", "index knuckle", "middle knuckle", "ring knuckle", "little knuckle", "wrist", "palm"];
const boxDist = (c: Thing, pt: Vec3): number => {
  const l = rot(qConj(c.q), sub(pt, c.p as Vec3));
  return len([0, 1, 2].map((i) => l[i] - Math.max(-HALF[i], Math.min(HALF[i], l[i]))) as Vec3);
};

type Out = Record<string, unknown>;
/** cover: the open tossing hand lies over the tossed card's home as it lands. coverDeal: after the trade's put, the open
 *  hand lies over the traded slot's home as the replacement is dealt. Everything else is the stock xr row's own play. */
type AtFan = "far" | "fast" | "unsaid" | "lost" | "named" | "corrected" | "said" | "jump" | "both";
type Kind = "free return" | "pulled" | "canceled" | "real" | "regrip" | "earlier" | AtFan;
const run = (side: HandSide, kind: Kind): Out => {
  const cover = false, coverDeal = false;
  const fan: HandSide = side === "left" ? "right" : "left";
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world;
  const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  let flick = -1, offset: Vec3 = [0, 0, 0], open = false, back = false;
  let target: Vec3 | null = null; let lead = 0.024;
  let phase = "before";
  let slow = false, gripWas: Vec3 | null = null, lostNow = false, nameTo: [number, number] | null = null;
  const btn = { tr: false, sq: false }; const buttons: string[] = [];
  const pts = (s: HandSide): Vec3[] => { const h = w.hands[s]; const p = handPoints(s, h.wrist, h.pinch, h.curl); return [...p.tips, ...p.knuckles, p.wrist, p.palmPoint]; };
  const FINGERS = ["thumb", "index", "middle", "ring", "little"];
  const skin = (s: HandSide) => {
    const h = w.hands[s];
    const c = shownCurls(h.pinch, h.curl);
    return [0, 1, 2, 3, 4].flatMap((f) => skinPoints(s, f, c[f], 0).map((k) => ({ at: toRoom(h.wrist, k.at), skin: k.skin, who: `${s} ${FINGERS[f]}` })));
  };
  const headset = headsetSource((tick, world) => {
    const a = hands.at(tick, world);
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    const single = side === "left" ? left : right;
    if (flick >= 0) {
      const i = flick++;
      offset = [0, 0.115 * Math.max(0, Math.min(1, i / 22, (78 - i) / 22)), -0.15 * Math.max(0, Math.min(1, (i - 44) / 8, (78 - i) / 24))];
    } else if (target) {
      const err = sub(target, pts(side)[10]);
      const by = Math.min(1, lead / Math.max(len(err), 1e-9));
      offset = add(offset, [err[0] * by, err[1] * by, err[2] * by]);
    } else if (back) {
      const far = len(offset);
      const keep = far <= 0.024 ? 0 : 1 - 0.024 / far;
      offset = [offset[0] * keep, offset[1] * keep, offset[2] * keep];
    }
    single.grip.p = add(single.grip.p, offset);
    if (slow && gripWas) {
      const d = sub(single.grip.p as Vec3, gripWas); const l = len(d);
      if (l > 0.028) single.grip.p = add(gripWas, [d[0] * 0.028 / l, d[1] * 0.028 / l, d[2] * 0.028 / l]);
    }
    gripWas = [...single.grip.p] as Vec3;
    if (open) single.trigger = single.squeeze = 0;
    if (open && kind === "both") left.trigger = left.squeeze = right.trigger = right.squeeze = 0;
    // What truly crosses the boundary for the playing hand: its trigger and squeeze, each change over or under a half.
    const tr = single.trigger > 0.5, sq = single.squeeze > 0.5;
    if (tr !== btn.tr || sq !== btn.sq) { btn.tr = tr; btn.sq = sq; if (buttons.length < 80) buttons.push(`${tick} ${phase}: trigger ${single.trigger.toFixed(2)} squeeze ${single.squeeze.toFixed(2)}`); }
    return { head: a.head, left: lostNow && side === "left" ? noHeadsetHand() : { ...left, joints: null }, right: lostNow && side === "right" ? noHeadsetHand() : { ...right, joints: null } };
  }, stillInputs(0, config));
  // The controller names a place for what it lets go (HandInput.sentTo) while `nameTo` is set.
  n.setSource({
    get name() { return headset.name; },
    at(tick, world) {
      const x = headset.at(tick, world);
      return nameTo ? { ...x, hands: { ...x.hands, [side]: { ...x.hands[side], sentTo: nameTo } } } : x;
    },
  });
  // The read of every tick: every card of the player's not in a hand against both hands' skin, by phase and state.
  const best: Record<string, { d: number; tick: number; who: string; card: string }> = {};
  const inAt: Record<string, number[]> = {};
  const marks: string[] = [];
  const st0: Record<string, string> = {};
  const happened: string[] = [];
  const moves: string[] = [];
  let speedMost = 0, speedAt = -1, speedPhase = "", speedNow = 0; const swapsAll: string[] = [];
  const tick1 = () => {
    const was = [...w.hands[side].wrist.p] as Vec3;
    n.engine.step(1);
    const v = len(sub(w.hands[side].wrist.p as Vec3, was)) * 60; speedNow = v;
    for (const e of w.game.happenings) if (e.kind === "cards_swapped" && e.seat === "You") swapsAll.push(`${w.tick} ${e.seat} count ${(e as { count: number }).count}`);
    if (phase !== "before" && v > speedMost) { speedMost = v; speedAt = w.tick; speedPhase = phase; }
    if (phase === "before") return;
    const sk = [...skin("left"), ...skin("right")];
    for (const c of handOf(w.things, "You")) {
      const state = c.heldBy ? "held" : c.data.path ? "on a path" : c.where === "air" ? "free flight" : c.asleep ? "at rest" : `moving on ${c.where}`;
      if (st0[c.id] !== state) { st0[c.id] = state; if (marks.length < 60) marks.push(`${w.tick} ${phase}: slot ${c.data.slot} ${c.id} ${state}`); }
      if (state === "held") continue;
      const key = `${phase} | ${state}`;
      let inside = false;
      for (const p of sk) {
        const d = boxDist(c, p.at) - p.skin;
        if (!best[key] || d < best[key].d) best[key] = { d, tick: w.tick, who: p.who, card: `slot ${c.data.slot}` };
        if (d < 0) inside = true;
      }
      if (inside) (inAt[key] ??= []).push(w.tick);
    }
    for (const h of w.things.happened) if (String(h.id).startsWith("card")) happened.push(`${w.tick} ${phase}: ${h.id} ${h.what}${h.on ? ` on ${h.on}` : ""}`);
    for (const m of w.hands.moves) if (moves.length < 30) moves.push(`${w.tick} ${phase}: ${JSON.stringify(m)}`);
  };
  const steps: string[] = [];
  const out: Out = { side, kind };
  const done = (): Out => {
    Object.assign(out, {
      steps, pending: `${w.game.pending?.actor}:${w.game.pending?.what}`, stage: w.game.view?.stage,
      holds: { [side]: w.hands[side].holds, [fan]: w.hands[fan].holds },
      cards: handOf(w.things, "You").map((c) => `${c.data.slot}:${c.id}:${c.heldBy ?? c.where}:${c.data.spot}`), cardsInAll: cardsOf(w.things).length, buttons, counts: { mine: handOf(w.things, "You").length, inFan: handOf(w.things, "You").filter((c) => c.data.spot === "fan").length, onRow: handOf(w.things, "You").filter((c) => c.data.spot === "row").length, all: cardsOf(w.things).length, ids: new Set(cardsOf(w.things).map((c) => c.id)).size, spots: Object.fromEntries([...cardsOf(w.things).reduce((m, c) => m.set(String(c.data.spot), (m.get(String(c.data.spot)) ?? 0) + 1), new Map<string, number>())]) },
      nearest: Object.fromEntries(Object.entries(best).map(([k, b]) => [k, `${(b.d * 1000).toFixed(1)} mm at ${b.tick}, ${b.who}, ${b.card}`])),
      inSkin: Object.fromEntries(Object.entries(inAt).map(([k, a]) => [k, `${new Set(a).size} ticks, ${Math.min(...a)} to ${Math.max(...a)}`])),
      wristSpeedMost: `${speedMost.toFixed(2)} m/s at ${speedAt} in ${speedPhase}`, marks, happened: happened.slice(0, 30), moves,
    });
    console.log(`LAYBACK ${JSON.stringify(out)}`);
    return out;
  };
  /** Steps until the test holds, at most 2400 ticks (the stock row's own limit); says whether it held. */
  const wait = (test: () => boolean): boolean => { for (let i = 0; i < 2400 && !test(); i++) tick1(); return test(); };
  const play = (...st: ScriptStep[]): boolean => { hands.add(st); tick1(); return wait(() => hands.idle()); };
  const must = (name: string, ok: boolean): boolean => { steps.push(`${w.tick} ${name}: ${ok ? "yes" : "NO"}`); return ok; };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  play({ do: "take", hand: fan, thing: FAN_ID }, { do: "look", hand: fan });
  play({ do: "knock", hand: side }, { do: "rest", hand: side });
  const mine = () => handOf(w.things, "You");
  const mm = (p: readonly number[]) => p.map((v) => +(v * 1000).toFixed(1));
  const ident = () => mine().map((c) => `${c.data.slot}:${c.id}:${c.heldBy ?? c.where}:${c.data.spot}`);
  const movesOf = () => moves.filter((m) => m.includes("cards_past_line"));
  const pend = () => `${w.game.pending?.actor}:${w.game.pending?.what}`;
  const fanCards = () => mine().filter((c) => c.heldBy === fan && c.data.spot === "fan");
  const read = (x: Thing) => {
    const ds = fanCards().filter((c) => c.id !== x.id).map((c) => ({ id: c.id, slot: c.data.slot, at: mm(c.p), d: len(sub(c.p as Vec3, x.p as Vec3)) })).sort((a, b) => a.d - b.d);
    return { tick: w.tick, card: x.id, slot: x.data.slot, heldBy: x.heldBy, where: x.where, spot: String(x.data.spot), rowPickup: x.data.rowPickup === true, cardAtMm: mm(x.p), fanCount: fanCards().length, fanHeldBy: [...new Set(fanCards().map((c) => c.heldBy))], nearestFanCard: ds[0] ? `${ds[0].id} slot ${ds[0].slot} at [${ds[0].at.join(", ")}]` : null, nearestFanCardMm: ds[0] ? +(ds[0].d * 1000).toFixed(1) : null, reachMm: +(radiusOf(x) * 1000).toFixed(1), pastLine: isPastLineOf("You", [x.p[0], x.p[2]]), wristSpeed: +speedNow.toFixed(3), pending: pend() };
  };
  /** The stock xr row's own join: the held card is carried to the nearest slot's fan card and the hand is opened.
   *  far: carried to 60 mm over it instead. fast: let go while the hand sweeps through it at 9 mm a tick.
   *  unsaid: carried there and let go by the table's own call with no tick of the hand's. */
  const lays: unknown[] = [];
  const layAtFan = (x: Thing, how: AtFan | "lay" = "lay"): boolean => {
    const to0 = fanCards().slice().sort((a, b) => Math.abs(Number(a.data.slot) - Number(x.data.slot)) - Math.abs(Number(b.data.slot) - Number(x.data.slot)))[0];
    const at = sub(to0.p as Vec3, x.p as Vec3);
    const to: Vec3 = how === "far" ? add(at, [0, 0.06, 0]) : at;
    const from: Vec3 = how === "fast" ? add(to, [0, 0.09, 0]) : [0, 0, 0];
    if (how === "fast") for (let i = 1; i <= 30; i++) { offset = lerp3([0, 0, 0], from, i / 30); tick1(); }
    else for (let i = 1; i <= 30; i++) { offset = lerp3([0, 0, 0], to, i / 30); tick1(); }
    for (let k = 0; k < 12; k++) tick1();
    let heldLast = read(x); let atLetGo: ReturnType<typeof read> | null = null;
    if (how === "jump" || how === "both") {
      must("one card right at the other four", x.heldBy === side && heldLast.nearestFanCardMm !== null &&
        heldLast.nearestFanCardMm <= heldLast.reachMm && !heldLast.pastLine && fanCards().length === 4);
      // Keep the last true card position at the fan. Change the actual controller pose
      // on the very sample that opens it, not the card, table or hand-system state.
      if (how === "jump") offset = add(offset, [0, 0.35, 0]);
      open = true;
      tick1();
      const m = w.hands.more[side], other = w.hands.more[fan];
      const first = read(x);
      must("the live controller lets go of this single card", w.hands[side].tracked &&
        w.hands[side].holds === null && m.lastHeld === x.id && m.letGoAt >= w.tick - 1);
      if (how === "jump") {
        must("the 35 cm jump clears the throw record", Math.abs(len(m.v) - 21) < 0.01 && !w.things.handWas[side].moved?.length);
        must("the four stay in the opposite hand", w.hands[fan].holds === FAN_ID && fanCards().length === 4);
      } else {
        must("both tracked hands let go on the same tick", w.hands[fan].tracked && w.hands[fan].holds === null &&
          other.lastHeld === FAN_ID && m.letGoAt === other.letGoAt && !fanCards().length);
      }
      let everHeld = x.heldBy !== null || x.data.spot === "fan";
      for (let k = 0; k < 240; k++) {
        tick1();
        if (x.heldBy !== null || x.data.spot === "fan") everHeld = true;
      }
      must("no join, even for one tick", !everHeld);
      must("the released card settles on the table", x.asleep && !x.data.path && x.where === "table");
      must("all five accounted for after the count", sameFive() && pend() === "You:draw" &&
        mine().every(c => c.heldBy === fan && how === "jump" || c.heldBy === null && c.asleep && !c.data.path));
      out.lays = [{ how, heldLast, first, later: read(x) }];
      return everHeld;
    }
    if (how === "said") {
      // The pair of "corrected": the same call of the table's, the hand's tick given and the speed read.
      release(w.things, x.id, [0, 0, 0], [0, 0, 0], undefined, w.tick);
      const joined = x.data.spot === "fan" && x.heldBy === fan;
      must(`${x.id} let go at the fan with the hand's tick and its speed read is in the fan`, joined);
      lays.push({ how, aimedAt: `${to0.id} slot ${to0.data.slot}`, heldLast, joined });
      out.lays = lays;
      return joined;
    }
    if (how === "unsaid" || how === "corrected") {
      if (how === "unsaid") release(w.things, x.id, [0, 0, 0], [0, 0, 0], undefined, undefined);
      else release(w.things, x.id, [0, 0, 0], [0, 0, 0], undefined, w.tick, { preventFanJoin: true });
      const joined = x.data.spot === "fan";
      must(how === "unsaid" ? `${x.id} let go at the fan with no tick of the hand's is not in the fan` : `${x.id} let go at the fan with its speed set to nothing by a correction is not in the fan`, !joined && heldLast.nearestFanCardMm !== null && heldLast.nearestFanCardMm <= heldLast.reachMm);
      lays.push({ how, aimedAt: `${to0.id} slot ${to0.data.slot}`, heldLast, joined });
      out.lays = lays;
      return joined;
    }
    if (how === "lost") {
      // The controller is gone for 12 ticks with the card at the fan, then back, its trigger and squeeze as they were;
      // 6 ticks on the hand is opened. The card is never in the fan on any tick of it.
      let inFan = 0, heldInRecovery = 0, recoveryTicks = 0; const seen: string[] = []; let st = "";
      const watch = (k: number) => { for (let i = 0; i < k; i++) {
        tick1();
        const m = (w.hands.more as unknown as Record<string, { recoveryStep?: boolean }>)[side];
        if (x.data.spot === "fan") inFan++;
        if (m?.recoveryStep) { recoveryTicks++; if (w.hands[side].holds === x.id) heldInRecovery++; }
        const now = `${w.hands[side].tracked ? "tracked" : "untracked"}, hand holds ${w.hands[side].holds}, card ${x.heldBy ?? x.where}:${x.data.spot}${x.data.path ? " on a path" : ""}`;
        if (now !== st) { st = now; seen.push(`${w.tick} ${now}`); }
      } };
      lostNow = true; watch(12);
      const droppedAt = seen.find((r) => !r.includes(`hand holds ${x.id}`)) ?? null;
      lostNow = false; watch(6);
      open = true; watch(20);
      hands.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
      open = false;
      wait(() => hands.idle());
      watch(200);
      must(`${x.id} was held at the fan when the controller went, and was dropped`, heldLast.nearestFanCardMm !== null && heldLast.nearestFanCardMm <= heldLast.reachMm && droppedAt !== null);
      must(`${x.id} is in the fan on no tick of the loss, the return or after`, inFan === 0 && x.data.spot !== "fan");
      lays.push({ how, aimedAt: `${to0.id} slot ${to0.data.slot}`, heldLast, droppedAt, seen, recoveryTicks, heldInRecovery, ticksInFan: inFan, later: read(x) });
      out.lays = lays;
      out.expected = `${x.id} not in the fan`;
      out.actual = `${x.id} slot ${x.data.slot}: ${x.heldBy ?? x.where}:${x.data.spot} at [${mm(x.p).join(", ")}]${x.asleep ? " at rest" : ""}`;
      return false;
    }
    let namedSeen: string | null = null;
    if (how === "fast") {
      // 9 mm a tick down through the fan card; the hand opens 9 mm before it and goes on.
      for (let i = 1; i <= 20; i++) {
        offset = add(from, [0, -0.009 * i, 0]);
        if (i >= 9) open = true;
        tick1();
        if (!atLetGo && x.heldBy !== side) atLetGo = read(x); else if (!atLetGo) heldLast = read(x);
      }
    } else {
      open = true;
      if (how === "named") nameTo = [0.1, 0.3];
      for (let k = 0; k < 20; k++) {
        tick1();
        const sent = (w.hands.more as unknown as Record<string, { sentTo?: { id: string; at: number[]; tick: number } }>)[side]?.sentTo;
        if (sent && sent.id === x.id && !namedSeen) namedSeen = `${sent.tick} ${sent.id} to [${sent.at.join(", ")}]`;
        if (!atLetGo && x.heldBy !== side) { atLetGo = read(x); nameTo = null; } else if (!atLetGo) heldLast = read(x);
      }
      nameTo = null;
    }
    const joined = x.heldBy === fan && x.data.spot === "fan";
    const near = heldLast.nearestFanCardMm !== null && heldLast.nearestFanCardMm <= heldLast.reachMm;
    if (how === "lay") must(`${x.id} let go at the fan is in the fan, held by the ${fan} hand`, joined);
    if (how === "far") must(`${x.id} let go farther than its radius from every fan card is not in the fan`, !joined && !near);
    if (how === "named") must(`${x.id} let go at the fan with a place named for it is not in the fan`, !joined && near && namedSeen !== null);
    if (how === "fast") must(`${x.id} let go inside its radius of a fan card by a moving hand is not in the fan`, !joined && near && heldLast.wristSpeed >= 0.35);
    const last: Vec3 = [...offset] as Vec3;
    hands.add([{ do: "drop", hand: side }, { do: "rest", hand: side }]);
    for (let i = 1; i <= 32; i++) { offset = lerp3(last, [0, 0, 0], i / 32); tick1(); }
    open = false;
    wait(() => hands.idle());
    for (let k = 0; k < 200; k++) tick1();
    lays.push({ how, aimedAt: `${to0.id} slot ${to0.data.slot}`, heldLast, atLetGo, joined, ...(how === "named" ? { namedSeen } : {}), later: read(x) });
    out.lays = lays;
    out.expected = how === "lay" ? `${x.id} in slot ${x.data.slot} of the fan, held by the ${fan} hand` : `${x.id} not in the fan`;
    out.actual = `${x.id} slot ${x.data.slot}: ${x.heldBy ?? x.where}:${x.data.spot} at [${mm(x.p).join(", ")}]${x.asleep ? " at rest" : ""}`;
    return joined;
  };
  const sameFive = (): boolean => JSON.stringify(mine().map((c) => c.id)) === JSON.stringify((out.identityBefore as string[]).map((s2) => s2.split(":")[1])) && mine().every((c, i) => c.data.slot === i);
  const end = (): Out => {
    must("52 cards, no id twice", cardsOf(w.things).length === 52 && new Set(cardsOf(w.things).map((c) => c.id)).size === 52);
    if (kind !== "jump") must("the wrist is under 2.2 m/s all night", speedMost < 2.2);
    out.identityAfter = ident(); out.swapsAll = swapsAll; out.pastLineMoves = movesOf();
    return done();
  };
  if (kind === "free return") {
    const card = mine()[2];
    out.identityBefore = ident();
    play({ do: "pull", hand: side, card: 2 });
    if (!must("card 2 pulled", w.hands[side].holds === card.id)) return end();
    flick = 0;
    hands.add([{ do: "toss", hand: side, toward: [0.18, 0.02] }, { do: "rest", hand: side }]);
    if (!must("the throw is seen", wait(() => !!w.things.cardThrows?.some((f) => f.id === card.id)))) return end();
    phase = "1 landing";
    must("card on its way home in the row", wait(() => card.data.spot === "row" && !!card.data.path));
    must("hands idle, card asleep at home", wait(() => hands.idle() && card.asleep && !card.data.path));
    flick = -1;
    out.atHome = read(card);
    phase = "3 take and join";
    play({ do: "take", hand: side, thing: card.id });
    if (!must("the returned card is taken from the row", w.hands[side].holds === card.id)) return end();
    out.taken = read(card);
    layAtFan(card);
    must("no cards_past_line move", movesOf().length === 0);
    return end();
  }
  if (!must("the draw comes to You", wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "draw"))) return end();
  phase = "4 discard";
  out.identityBefore = ident();
  const x = mine()[1];
  play({ do: "pull", hand: side, card: 1 });
  if (!must("card 1 pulled at the draw", w.hands[side].holds === x.id)) return end();
  out.pulled = read(x);
  if (kind === "pulled" || kind === "regrip") {
    for (let k = 0; k < 60; k++) tick1();
    layAtFan(x);
    must("no swap, no cards_past_line move, the draw is still Yours", swapsAll.length === 0 && movesOf().length === 0 && pend() === "You:draw");
    must("the same five ids, each in its slot, all five in the fan hand", sameFive() && fanCards().length === 5);
    if (kind === "pulled") return end();
    // Regrip: the same card is pulled again and laid back again; then pulled a third time and truly traded.
    slow = true;
    play({ do: "pull", hand: side, card: 1 });
    if (!must("the joined card is pulled again", w.hands[side].holds === x.id && fanCards().length === 4)) return end();
    for (let k = 0; k < 30; k++) tick1();
    layAtFan(x);
    must("laid back a second time: no swap, no move, the same five in the fan hand", swapsAll.length === 0 && movesOf().length === 0 && pend() === "You:draw" && sameFive() && fanCards().length === 5);
    play({ do: "pull", hand: side, card: 1 });
    if (!must("the joined card is pulled a third time", w.hands[side].holds === x.id)) return end();
  }
  if (kind !== "canceled" && kind !== "regrip" && kind !== "earlier" && kind !== "real") {
    for (let k = 0; k < 60; k++) tick1();
    layAtFan(x, kind);
    must("no swap, no cards_past_line move", swapsAll.length === 0 && movesOf().length === 0);
    must("still five cards of his, no slot twice", mine().length === 5 && new Set(mine().map((c) => c.data.slot)).size === 5);
    return end();
  }
  const real = kind === "real" || kind === "regrip" || kind === "earlier";
  hands.add(real ? [{ do: "put", hand: side, at: [-0.07, 0.085] }, { do: "rest", hand: side }] : [{ do: "put", hand: side, at: [-0.07, 0.085] }]);
  tick1();
  wait(() => w.hands.reading.some((r) => r.input.do === "cards_past_line") || hands.idle());
  const rd = w.hands.reading.find((r) => r.input.do === "cards_past_line");
  if (!must("the count on the put card is read", !!rd)) return end();
  out.put = { ...read(x), countSince: rd!.sinceTick, countDue: rd!.commitTick, input: JSON.stringify(rd!.input) };
  if (real) {
    phase = "5 replacement";
    must("cards_swapped count 1", wait(() => swapsAll.length > 0) && swapsAll.length === 1 && swapsAll[0].endsWith(" count 1"));
    must("after_draw with five cards", wait(() => w.game.view?.stage === "after_draw" && mine().length === 5));
    for (let k = 0; k < 120; k++) tick1();
    const now = mine()[1];
    must("the discarded card is out of the hand, in the discards", !mine().some((c) => c.id === x.id) && x.data.spot === "discards");
    must("slot 1 holds a new card", !!now && now.id !== x.id);
    out.expected = `${x.id} in the discards, a new card in slot 1`;
    out.actual = `${x.id}: ${x.heldBy ?? x.where}:${x.data.spot} at [${mm(x.p).join(", ")}]; slot 1 is ${now?.id}: ${now?.heldBy ?? now?.where}:${now?.data.spot} at [${now ? mm(now.p).join(", ") : ""}]`;
    must("one cards_past_line move, cards [1]", movesOf().length === 1 && movesOf()[0].includes('"cards":[1]'));
    if (kind !== "earlier") return end();
    // Earlier discard: the trade is done, three of the fan stay held when another is pulled; it is laid back.
    phase = "6 after the trade";
    slow = true;
    wait(() => hands.idle() && !!now && now.asleep && !now.data.path);
    const five = mine().map((c) => c.id);
    const y = mine()[3];
    play({ do: "pull", hand: side, card: 3 });
    if (!must("card 3 pulled after the trade, three left in the fan hand", w.hands[side].holds === y.id && fanCards().length === 3)) return end();
    out.pulledAfter = read(y);
    for (let k = 0; k < 30; k++) tick1();
    layAtFan(y);
    must("after the lay: still one swap, one move, the same five ids each in its slot", swapsAll.length === 1 && movesOf().length === 1 && JSON.stringify(mine().map((c) => c.id)) === JSON.stringify(five) && mine().every((c, i) => c.data.slot === i));
    must("four in the fan hand, the new card where it was dealt", fanCards().length === 4 && !!now && now.id === mine()[1].id && now.heldBy !== side);
    return end();
  }
  for (let k = 0; k < 5; k++) tick1();
  phase = "5 cancel";
  hands.add([{ do: "take", hand: side, thing: x.id }]);
  tick1();
  wait(() => w.hands[side].holds === x.id || swapsAll.length > 0);
  out.takenBack = { ...read(x), ticksBeforeCountDue: rd!.commitTick - w.tick };
  if (!must("the put card is held again before the count is due, no swap", w.hands[side].holds === x.id && swapsAll.length === 0 && w.tick < rd!.commitTick)) return end();
  wait(() => hands.idle());
  for (let k = 0; k < 100; k++) tick1();
  must("held 100 ticks: no swap, no cards_past_line move, the draw is still Yours", swapsAll.length === 0 && movesOf().length === 0 && pend() === "You:draw");
  layAtFan(x);
  must("after the let-go: no swap, no cards_past_line move, the draw is still Yours", swapsAll.length === 0 && movesOf().length === 0 && pend() === "You:draw");
  must("the same five ids, each in its slot, all five in the fan hand", sameFive() && fanCards().length === 5);
  for (let k = 0; k < 150; k++) tick1();
  must("150 ticks on (past the count's due tick): no swap, no move, the draw is still Yours", w.tick > rd!.commitTick && swapsAll.length === 0 && movesOf().length === 0 && pend() === "You:draw");
  return end();
};

const JOINS: Kind[] = ["pulled", "canceled", "regrip", "earlier", "said"];
const STAYS: Kind[] = ["fast", "far", "unsaid", "lost", "named", "corrected", "jump", "both", "free return", "real"];
const ROWS: [HandSide, Kind][] = (["left", "right"] as const).flatMap((side) => [...JOINS, ...STAYS].map((kind): [HandSide, Kind] => [side, kind]));

describe("B11972: his own card laid back against the fan his other hand holds", () => {
  it.each(ROWS)("%s hand, %s", async (side, kind) => {
    await readTheList();
    const o = run(side, kind);
    expect((o.steps as string[]).filter((s) => s.endsWith(": NO"))).toEqual([]);
    expect((o.steps as string[]).length).toBeGreaterThan(2);
  }, 90_000);
});
