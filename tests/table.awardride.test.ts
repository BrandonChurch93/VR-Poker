// THE POT'S AWARD AND THE RIDE OF EVERY STACK A HAND MOVES, AND THE COUNTS ON EVERY TICK (the lead's B8333, B8338
// and B8352, Dec 16, 2026: "continue award, overpayment and stack checks"; "Next awards and actual ride";
// "Don't count a hold as a bone").
//
// What it reads: a night played by the engine alone (startNight, autoplay, the sound's list read) with the three
// men seated as on the page (seatThree; Vince's and Donnie's reach and Sal's own giver registered).
//   1. THE RIDE. For every stack stamped to a man's hand (his ante, call, bet, raise; the dealer's "pot" and
//      "take_back"): on the touch tick and on every tick the table draws it as riding (`drawnOnMove`, part "rides"),
//      the man is drawn (`drawAt`) and the nearest BONE of his two hands (wrists and fingers) to the stack's middle
//      as drawn is read. The giver's hold is printed beside it and is not counted as a hand.
//      Also: the longest step it is drawn over in a tick, from the stamp to its rest.
//   2. THE AWARD. On every pot_pushed: the worth of the pieces stamped "pot" on that tick is the pot's (the game's
//      count the tick before), and LANDED ticks on every one of them lies at rest in a pile of a seat the pot went to.
//   3. THE COUNTS. On every tick: each seat's money on the table (`moneyOf`) is the game's count of its stacks, and
//      the pot's (`potOf`) is the game's pot. A tick on which they differ is written down with its seat.
// What it holds (asserted): the counts on every tick, the table's against the game's of that tick or of the tick
// before (the table shows the player's own payments and the pot's push the step after the game counts them); the award's worth and its rest; Vince's and Donnie's bones on
// the touch tick and on every tick of the ride; no stack drawn over STEPS.stepMostM in a tick. Sal's bones are
// printed and not asserted: his hand does not come down to a pile yet (the men's builder has it, B8339), and the
// pot is a heap his two hands sweep, so a piece of it is not asked to have a bone within 60 mm: the nearest and
// the farthest piece from a bone at his touch are printed a pot.
//   4. A SHARED POT AND A STACK THAT COMES BACK (the lead's B8406 and B8426, Dec 16, 2026: "all-pot splitting
//      faults"; "get real hands under the returned stacks ... Require it in the test when fixed. Make mixed returns
//      with every shared-pot order agree with the actual hand too"). No night as played shares a pot (8 seeds, 135
//      pots). With TIE (seats joined by "+") the first deal of hand TIE_HAND is a stacked deck (the game's own
//      `stackedDeck`): each seat named holds ace to ten in other suits, the others eight high; every card after is
//      the game's. The game then plays, ties, gives back and shares by its own rules; the run ends when that pot
//      has landed. MEASURED by a scan with no man's body: seed 11, hand 5, the player goes all in in that hand and
//      one stack comes back to Donnie before the pot is shared (Vince+Donnie 8 and 8; Sal+Donnie; You+Donnie;
//      Sal+Vince+Donnie 6 each, 2 left; all four).
//      Held in every run: every stack that comes back and every piece of a shared pot has a hand's steps (none
//      alone); none of them is drawn leaving from under a stack that is still drawn lying on it; a shared pot's
//      stamped pieces are the winners' even shares and what cannot be shared stays the pot's (the counts, 3).
//      A stack that comes back with a hand's steps is in that hand's grip a tick at least (B8455, B8471); the grip
//      and the free slide after it are printed a stack (GRIP).
//      A REAL GRIP AND RELEASE (the lead's B8496, B8498: "Do not count whole returns until with real grip and
//      release"). A stack that comes back is counted whole only when: it has a hand's steps; it is in the grip two
//      ticks or more; on every tick of the grip a bone of his hand is within BONE_MOST_M of its middle; it is
//      carried in the grip (its place on the last tick of it is not its place on the first); and his action lasts to
//      the let go (it is not cut before it); and it is not drawn off its place before the touch. THE APPROACH (the
//      ticks of his gesture before the touch: his nearest bone to it, tick by tick) and THE EXIT (the bone on the
//      last tick of the grip and of the slide) are printed (APPROACH), and THE MONEY IN ALL on the table and in the
//      game the tick before it is sent and the tick it rests (TOTAL; asked: the table's is the game's on both;
//      B8518). Printed (WHOLE) with what each one lacks, and asked last, softly, so
//      that every line above it is still judged in a run where a return is not whole.
//   5. THE TAIL (B8471). The run's pots and stacks are all judged: the world is stepped past the run's last tick
//      until they are (LANDED + 400 ticks at most); one still not judged then is red.
//   The man and the stack are read at the tick the game draws them (the world's tick after the step).
// What it does not show: the look of anything; a night played by a person's hands.
// AWARD_TIER=film uses the film bodies instead of rough. EXPECT_SAL_OWN_CALLS=1 asks for
// one actual dealer call from his own roll, not merely that any such rows found are sound.
// Ticks are counted; nothing waits on wall time. Env: SEED (1987), MOST_TICKS (75000), PRESET (night.first),
// SAY_MOST (rows printed, 20), TIE and TIE_HAND (1), GIVE (a made first deal of hand TIE_HAND, "Sal=top,You=pair"). MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { kindOf, yawOf } from "../src/scenes/table/kinds";
import { TABLE as TABLE_AT } from "../src/scenes/table/layout";
import { stacksMeet } from "../src/scenes/table/things";
import type { Thing, Vec3, World } from "../src/core/world";
import { scriptedSource } from "../src/core/inputs";
import { config } from "../src/core/config";
import { playerHands } from "../src/hands/player-script";
import { tablePort } from "../src/hands/table-port";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { ROLL_WAIT_MOST_SECONDS, STEPS, hasGiver, registerHandSteps, registerRollReach, waitingForHisAction } from "../src/scenes/table/handsteps";
import { rollBreakReachAt } from "../src/scenes/sal/built/rollbreak";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { OUT_OF_REACH_MOST_TICKS, heldBackLacks, isDealerOwnPiece, ownLacks, routesOf, type Held } from "./table.rollroutes";
import { moneyOf, moneySpotOf, potOf, stacksWorth, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { blockedPaymentOf, ghostAtNightEnd, newOwedEnd, owedAtNightEnd, readOwedEnd, type Piece } from "./table.owedend";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { heldChangeOf } from "../src/scenes/table/rollways";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });
const KINDS = new Set(["ante", "call", "bet", "raise", "pot", "take_back", "roll_in", "change_out"]);
// The dealer breaks the player's roll (the lead's B8694): the roll to his hand and each stack of its change out of it
// are read in the grip as a stack that comes back is.
const ROLL_KINDS = new Set(["roll_in", "change_out"]);
type Man = "Sal" | "Vince" | "Donnie";
const MENS: readonly Man[] = ["Sal", "Vince", "Donnie"];
import { SEATS as SEAT_SPOTS } from "../src/scenes/table/layout";
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const isMan = (x: unknown): x is Man => x === "Sal" || x === "Vince" || x === "Donnie";
/** The most a hand's nearest bone is from the middle of a stack it touches or carries (tests/table.topuppay). */
const BONE_MOST_M = 0.06;
/** Ticks from pot_pushed by which every piece of the pot lies at rest (tests/table.potpushed: LANDED_BY). */
const LANDED = 240;
type Row = { afterAt?: Vec3; id: string; man: Man; kind: string; first: number; sent: number; giver?: boolean; stampAlone?: boolean; stampKnown?: number; stampSince?: number; steps: "none" | "alone" | "hand"; from: Vec3; fromYaw: number; left: number; touch: number; letGo: number; holdMm: number; boneMm: number; boneAt: string; rideTicks: number; rideBoneMm: number; rideBoneTick: number; stepMm: number; stepTick: number; rest: number; last: Vec3 | null; back?: string; toSeat?: string; act?: string; actArgs?: string; restOwner?: string; restSpot?: string; grip?: { tick: number; part: string; boneMm: number; holdMm: number; stepMm: number; at: Vec3 }[]; appr?: { tick: number; boneMm: number; movedMm: number }[]; actSince?: number; actUntil?: number; before?: string; after?: string; wholeOk?: boolean; cut?: number; own?: { tick: number; owner: string | null; fromHand: boolean; lay: Vec3 }; ownTrace?: { tick: number; part: string; hidden: boolean; boneMm: number; boneAt: string; at: Vec3; yaw: number; act: string; inProp: string }[]; ownAct?: string; withdrawn?: boolean; held?: Held; again?: { broke: number; unheld: boolean }; rollBroke?: number; life?: { ticks: number; unheld: number; onWay: number } };
/** The stacked first deal of a tied hand: the seats of `tied` hold ace to ten in other suits, the others eight high; the rest in a fixed made order. */
const tiedDeck = (tied: readonly string[]): Card[] => givenDeck(Object.fromEntries(tied.map((seat) => [seat, "top"])));
/** The hands a made deal may give a seat (GIVE): ace to ten; a pair of sevens; eight high. */
const GIVEN: Record<string, readonly number[]> = { top: [14, 13, 12, 11, 10], pair: [7, 7, 9, 5, 2], low: [8, 6, 4, 3, 2] };
/** A stacked first deal: each seat holds what `give` names for it (eight high where it names none), in suits that differ seat by seat. */
const givenDeck = (give: Readonly<Record<string, string>>): Card[] => {
  const suits = ["s", "h", "d", "c"] as const;
  const order = config.game.order as readonly string[];
  const hands = order.map((seat, k) => (GIVEN[give[seat] ?? "low"] ?? GIVEN.low!).map((rank, i): Card => ({ rank, suit: suits[(i + k) % 4]! })));
  if (new Set(hands.flat().map((c) => `${c.rank}${c.suit}`)).size !== 20) throw new Error("the made deal holds a card twice");
  const rest = freshDeck().filter((c) => !hands.flat().some((u) => u.rank === c.rank && u.suit === c.suit));
  let x = 12345;
  for (let i = rest.length - 1; i > 0; i--) { x = (x * 1103515245 + 12345) % 2147483648; const j = x % (i + 1); [rest[i], rest[j]] = [rest[j]!, rest[i]!]; }
  const deck: Card[] = [];
  for (let r = 0; r < 5; r++) for (const h of hands) deck.push(h[r]!);
  return [...deck, ...rest];
};
const dist = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);

describe("the pot's award, the ride of every stack a hand moves, and the counts on every tick", () => {
  it(`${process.env.PRESET ?? "night.first"}, seed ${process.env.SEED ?? 1987}${process.env.TIE ? `, hand ${process.env.TIE_HAND ?? 1} tied by ${process.env.TIE}` : ""}`, async () => {
    const TIE = (process.env.TIE ?? "").split("+").filter(Boolean);
    const TIE_HAND = Number(process.env.TIE_HAND ?? 1);
    const seed = Number(process.env.SEED ?? 1987);
    const MOST = Number(process.env.MOST_TICKS ?? 75000);
    const NO_STEPS = (process.env.OWN_NO_STEPS ?? "").split(",").filter((x) => x !== "");
    if (NO_STEPS.length) console.log(`AWARDRIDE CONTROL RUN, NOT A NIGHT OF THE GAME: the givers of ${NO_STEPS.join(", ")} are replaced by one that gives no steps; this run must be RED`);
    const SAY = Number(process.env.SAY_MOST ?? 20);
    await readTheList();
    const tier = process.env.AWARD_TIER ?? "rough";
    if (tier !== "rough" && tier !== "film") throw new Error("AWARD_TIER must be rough or film");
    const seated: SeatedMen = await seatThree(tier);
    console.log(`AWARDRIDE BODIES: ${seated.tier}`);
    const offSal = registerSalHandSteps(seated.men.Sal as never, config);
    // THE DEALER'S READING OF HIS REACH OF A ROLL BY PLACE (the lead's B9355; the men's builder's `rollBreakReachAt`, fd6c75aa16,
    // 4:54 PM MT Dec 16, 2026: his own registration of it follows the table's commit). Registered here for the night with
    // a hand that holds the roll (HOLDHAND) only, as his scene will: seat = frameOf("Sal"). REACH_OFF=1: none registered
    // (the table as before this rule; with LAY_AT out of his reach that run MUST be red: the change never comes).
    // MEASURED on the lead's 1ee901f5e2 (Dec 16, 2026, 6:24 PM MT): his scene now registers the same reading itself
    // when his night begins (sal/puppet/system.ts), so leaving this one out turned nothing off: with REACH_OFF=1 the
    // roll was still marked and sent back and the run was whole. THE CONTROL IS KEPT ALIVE HERE: with REACH_OFF=1,
    // once the player has folded (his scene has begun), a reading that reaches every place takes his scene's place
    // (handsteps.ts: "a second takes the first's place"; rollways.ts asks only whether it says NOT reached, so this
    // is the table as with none registered). Nothing of the product is edited.
    let offNoReach: () => void = () => {};
    const offReach = process.env.HOLDHAND && process.env.REACH_OFF !== "1" ? registerRollReach("Sal", (things, lay) => rollBreakReachAt(things, lay, { at: frameOf("Sal").seat, forward: frameOf("Sal").f })) : () => {};
    const handBones = {} as Record<Man, THREE.Object3D[]>;
    for (const m of MENS) {
      const all: THREE.Object3D[] = [];
      for (const side of ["L", "R"] as const) seated.bones[m][side].traverse((o) => { if ((o as THREE.Bone).isBone) all.push(o); });
      handBones[m] = all;
    }
    // GIVE: a made first deal of hand TIE_HAND with no tie asked, "Sal=top,You=pair" (a hand in which stacks come back to Sal).
    const GIVE = Object.fromEntries((process.env.GIVE ?? "").split(",").filter(Boolean).map((x) => x.split("=") as [string, string]));
    const deck = TIE.length ? tiedDeck(TIE) : Object.keys(GIVE).length ? givenDeck(GIVE) : null;
    // BYHANDS=1 (the lead's B8608, "the real controller"): the player's own hands play the night (the systems
    // of tests/table.extraonce) and on his first turn of hand 2 or later with nothing to call he pushes three
    // stacks more than the round asks (EXTRA: how many more); the dealer slides them back.
    const byHands = (): ReturnType<typeof createEngine> => {
      const e = createEngine({ seed, systems: makeSystems({ playerByHands: true }).systems });
      let pushed = false;
      e.setSource(
        playerHands(config, tablePort, e.ctx.random, {
          override: (step, view, tries) => {
            if (pushed || tries > 0 || step.what !== "turn" || view.round !== "before_draw" || view.handNumber < 2 || view.toCallStacks !== 0) return undefined;
            pushed = true;
            console.log(`AWARDRIDE BYHANDS: the player pushes ${view.betStacks} + ${Number(process.env.EXTRA ?? 3)} stacks on tick ${e.world.tick}, hand ${view.handNumber}`);
            return { do: "push_stacks", stacks: view.betStacks + Number(process.env.EXTRA ?? 3) };
          },
        }),
      );
      return e;
    };
    // HOLDHAND=<item id> with BYHANDS=1 (the lead's B9326, 5c, and B9337, "the two-handed case", Dec 16, 2026): A PLAYED
    // HAND ENDS WHILE THE PLAYER STILL HOLDS A SPENT ROLL. The player's own scripted hands play the night. On his
    // first turn of a hand from HOLD_HAND (2) on he folds (the right hand puts the fan past the line); with both
    // hands free the LEFT takes his roll from where it lies; then `shop.buy:<item>` is pressed, one order at a time (the
    // next HOLD_BUY_EVERY, 40, ticks after the game says the last one's price spent), until the game says roll_broken
    // (HOLD_BUYS at the most, 8); HOLD_AFTER (30) ticks after the break
    // the left hand raises the roll to look at it (the script's "look": a move of the hand, the roll in it) and
    // keeps it; the men play the hand out; HOLD_PAST (60) ticks after the game's next ante (hand_started,
    // ante_called or ante_paid of his) the left hand lays the roll back where it took it from (LAY_AT="x,z" in room mm: there) and rests. Nothing of
    // the game, the shop or the table is written: the fold is a move of his, the orders are presses, the rest are
    // his hands. No tick and no seed is written here.
    const HOLDHAND = process.env.HOLDHAND ?? "";
    const holdHand = { phase: "before" as "before" | "folded" | "taking" | "buying" | "broken" | "held" | "ended" | "ante" | "laying" | "laid", foldTick: -1, tookTick: -1, presses: [] as number[], spentSeen: 0, nextPress: -1, broke: -1, lookAt: -1, lookTick: -1, handEnded: -1, nextAnte: -1, nextAnteKind: "", layTick: -1, laidTick: -1, from: null as [number, number] | null, roll: "", heldAtEnd: "", heldAtAnte: "", lines: [] as string[], leaveTick: -1, leaveSaid: false, overTick: -1, lostTick: -1, back: { marked: -1, left: -1, lay: -1, again: -1, ticks: 0, inHand: 0, stepMost: 0, at: null as Vec3 | null, rule: "" } };
    const byHandsHold = (): ReturnType<typeof createEngine> => {
      const e = createEngine({ seed, systems: makeSystems({ playerByHands: true }).systems });
      const w = e.world as World;
      const H = holdHand;
      const FROM = Number(process.env.HOLD_HAND ?? 2);
      // LAY_AT="x,z" in room mm (the men's builder's ask, 4:42 PM MT Dec 16, 2026): where the left hand lays the roll
      // back, for a place out of the dealer's reach. Left out: where it took it from.
      const layAt = process.env.LAY_AT ? (process.env.LAY_AT.split(",").map((v) => Number(v) / 1000) as [number, number]) : null;
      const ph = playerHands(config, tablePort, e.ctx.random, {
        override: (step, view, tries) => {
          // HOLD_LEAVE=<n> (the lead's B9370, Dec 16, 2026: "Test a real leave with a roll still gripped into terminal"):
          // at the ante of the hand that begins with the roll still in his left hand, once his hands have been refused
          // <n> times there, HE CHOOSES TO LEAVE. The script's own lines for a leave are played (player-script.ts: the
          // left wrist is raised, the right finger presses the watch and then "leave"); nothing is pressed by name here.
          if (process.env.HOLD_LEAVE !== undefined && H.phase === "ante" && step.what === "ante" && tries >= Number(process.env.HOLD_LEAVE)) {
            if (H.leaveTick < 0) H.leaveTick = w.tick;
            return { do: "leave" };
          }
          if (H.phase !== "before" || step.what !== "turn" || view.handNumber < FROM) return undefined;
          if (H.foldTick < 0) H.foldTick = w.tick;
          return { do: "cards_past_line", cards: [] };
        },
      });
      const say = (what: string) => {
        const r = w.things.list.find((t) => t && t.id === H.roll);
        const line = `AWARDRIDE HOLDHAND ${what}: tick ${w.tick}${H.broke >= 0 ? ` (+${w.tick - H.broke})` : ""}, hand ${String(w.game.view?.handNumber)}, round ${String(w.game.view?.round)}; hands hold left ${String(w.hands.left.holds)}, right ${String(w.hands.right.holds)}${r ? `; the roll held by ${String(r.heldBy)}, where ${r.where}, spot ${String(r.data.spot)}, at (${r.p.map((q) => (q * 1000).toFixed(0)).join(", ")}) mm` : ""}`;
        H.lines.push(line);
        console.log(line);
      };
      e.setSource({
        name: "scripted",
        at: (tick, world2) => {
          const hs = (w.game.happenings ?? []) as { kind: string; seat?: string; move?: string; to?: string }[];
          // One order at a time: the next press only after the game has said the last one's price spent.
          if (H.phase === "buying" && H.spentSeen < H.presses.length && hs.some((h) => h.kind === "money_spent" && h.to === "house")) { H.spentSeen = H.presses.length; H.nextPress = tick + Number(process.env.HOLD_BUY_EVERY ?? 40); }
          const pendingHis = w.game.pending?.actor === "You";
          if (H.phase === "before" && H.foldTick >= 0 && hs.some((h) => h.kind === "move" && h.move === "fold" && h.seat === "You")) {
            H.phase = "folded";
            say("he folded");
            if (process.env.REACH_OFF === "1") { offNoReach = registerRollReach("Sal", () => true); say("REACH_OFF=1: a reading that reaches every place is registered in his scene's place (the negative control)"); }
          }
          if (H.phase === "folded" && ph.idle() && !pendingHis) {
            const r = w.things.list.find((t) => t && t.kind === "roll" && String(t.id).startsWith("roll.You") && t.where === "table" && t.data.spot !== "gone");
            if (r) {
              H.roll = r.id;
              H.from = [r.p[0], r.p[2]];
              ph.add([{ do: "take", hand: "left", thing: r.id }]);
              H.phase = "taking";
              say("the left hand goes for his roll");
            }
          }
          if (H.phase === "taking" && ph.idle()) {
            if (w.hands.left.holds === H.roll) { H.tookTick = tick; H.phase = "buying"; H.nextPress = tick + 20; say("the left hand holds his roll"); }
            else { H.phase = "folded"; say("THE TAKE DID NOT HOLD, again"); }
          }
          if ((H.phase === "buying") && hs.some((h) => h.kind === "roll_broken")) { H.broke = w.tick - 1; H.lookAt = tick + Number(process.env.HOLD_AFTER ?? 30); H.phase = "broken"; say("the game said roll_broken"); }
          if (H.phase === "broken" && tick >= H.lookAt && ph.idle()) { ph.add([{ do: "look", hand: "left" }]); H.lookTick = tick; H.phase = "held"; say("the left hand raises the roll"); }
          if ((H.phase === "held" || H.phase === "broken") && hs.some((h) => h.kind === "hand_ended")) { H.handEnded = w.tick - 1; H.heldAtEnd = `left holds ${String(w.hands.left.holds)}`; H.phase = "ended"; say("the game said hand_ended"); }
          if (H.phase === "ended" && hs.some((h) => h.kind === "hand_started" || h.kind === "ante_called" || (h.kind === "ante_paid" && h.seat === "You"))) {
            H.nextAnte = w.tick - 1;
            H.nextAnteKind = hs.find((h) => h.kind === "hand_started" || h.kind === "ante_called" || h.kind === "ante_paid")!.kind;
            H.heldAtAnte = `left holds ${String(w.hands.left.holds)}`;
            H.layTick = tick + Number(process.env.HOLD_PAST ?? 60);
            H.phase = "ante";
            say(`the game said ${H.nextAnteKind}`);
          }
          if (H.phase === "ante" && tick >= H.layTick && ph.idle() && process.env.HOLD_NEVER !== "1") {
            if (w.hands.left.holds === H.roll) { ph.add([{ do: "put", hand: "left", at: layAt ?? H.from! }, { do: "rest", hand: "left" }]); H.phase = "laying"; say("the left hand lays the roll back"); }
            else { H.phase = "laid"; say("THE LEFT HAND NO LONGER HOLDS THE ROLL"); }
          }
          if (H.phase === "laying" && w.hands.left.holds !== H.roll) { H.laidTick = tick; H.phase = "laid"; say("the left hand let the roll go"); }
          // THE ROLL'S WAY BACK FROM OUT OF THE DEALER'S REACH (the lead's B9355; rollways.ts `handOffBack`, letgo.ts
          // `sendBrokenRollBack`): read, never written. Each of its ticks is said once.
          if (H.phase === "laid") {
            const r = w.things.list.find((t) => t && t.id === H.roll);
            const mm = (t: Thing) => `(${(t.p[0] * 1000).toFixed(0)}, ${(t.p[2] * 1000).toFixed(0)}) mm, ${((t.p[1] - TABLE_AT.feltY) * 1000).toFixed(1)} mm over the felt`;
            if (r && H.back.marked < 0 && typeof r.data.handOffBack === "number") { H.back.marked = tick; say(`the table marks the roll out of the dealer's reach at ${mm(r)}; held by ${String(r.heldBy)}`); }
            if (r && H.back.marked >= 0 && H.back.left < 0 && r.data.path) { H.back.left = tick; H.back.rule = String(r.data.letGoRule); say(`the roll leaves for its place, where ${r.where}, rule "${H.back.rule}"`); }
            if (r && H.back.left >= 0 && H.back.lay < 0 && !r.data.path && r.where === "table" && r.asleep) { H.back.lay = tick; say(`the roll lies again at ${mm(r)}`); }
            if (r && H.back.left >= 0 && H.back.lay < 0) {
              H.back.ticks++;
              if (r.heldBy !== null) H.back.inHand++;
              const last = H.back.at;
              if (last) H.back.stepMost = Math.max(H.back.stepMost, Math.hypot(r.p[0] - last[0], r.p[1] - last[1], r.p[2] - last[2]));
              H.back.at = [r.p[0], r.p[1], r.p[2]];
            }
            if (r && H.back.again < 0 && typeof r.data.handOffAgain === "number") { H.back.again = tick; say(`the roll is stamped anew at ${mm(r)}`); }
          }
          // THE LEAVE WITH THE ROLL IN HIS HAND (HOLD_LEAVE): read, never written.
          if (H.leaveTick >= 0) {
            const r = w.things.list.find((t) => t && t.id === H.roll);
            const inSal = w.things.list.filter((t) => t && t.kind === "stack" && t.where === "man" && t.data.mvKind === "change_out").length;
            const lamp = (w as unknown as { room?: { lamp?: { level?: number } } }).room?.lamp?.level;
            const more = () => `change in the dealer's hand ${inSal}; held change listed ${heldChangeOf(w).map((x) => `${x.state} ${x.roll} break ${x.brokeAt} [${x.stacks.length}]`).join(", ") || "none"}; owed rows ${owedStacksOf(w.things)} stacks; watch up ${String(w.ui.watchUp)}, help open ${String(w.ui.helpOpen)}, night over ${String(w.game.view?.nightOver)} (${String(w.game.view?.nightEndReason)}); lamp ${String(lamp)}`;
            if (!H.leaveSaid) { H.leaveSaid = true; say(`he chooses to leave at the ante; ${more()}`); }
            if (H.lostTick < 0 && r && (w.hands.left.holds !== H.roll || r.heldBy === null)) { H.lostTick = tick; say(`THE ROLL IS NO LONGER IN HIS LEFT HAND; ${more()}`); }
            if (H.overTick < 0 && (w.game as { over?: boolean }).over === true) { H.overTick = tick; say(`the game is over; ${more()}`); }
            if (H.overTick >= 0 && (tick === H.overTick + 1 || tick === H.overTick + 40 || tick === H.overTick + 120)) say(`+${tick - H.overTick} after the game was over; ${more()}`);
          }
          const inputs = ph.at(tick, world2);
          if (H.phase === "buying" && tick >= H.nextPress && H.spentSeen === H.presses.length && H.presses.length < Number(process.env.HOLD_BUYS ?? 8)) {
            inputs.presses.push(`shop.buy:${HOLDHAND}`);
            H.presses.push(tick);
          }
          return inputs;
        },
      });
      return e;
    };
    // MOUSEBUY="Fun and games/boombox*4" (the lead's B8758, Dec 16: "produce an actual ordinary shop or fine home-break
    // reproduction by hands"): the mouse's own events and nothing else, as tests/hands.mouse-price: on his first
    // turn a press on the house card takes it, F turns its print to him, and presses of the pointer on the print
    // open the tag and the thing and press Buy that many times, each a press of its own. No move of the game is
    // named and no order is written by the test: the shop reads the fingertip, Sal comes to the orders, the shop
    // writes what he pays and the game breaks his roll when his loose stacks are fewer than a price.
    const MOUSEBUY = process.env.MOUSEBUY ?? "";
    // LATEBUY=<item id> (the lead's B9275, Dec 16: "Add a real paid order late in a played hand to the test: script a
    // buy at a stable draw or bet ..., let him finish the hand, then measure at next ante and end of night"). The
    // night is the ordinary one (autoplay plays every seat); the one thing added is the press `shop.buy:<item>`,
    // LATE_AFTER ticks (30) after the game says the round LATE_ROUND ("after_draw", the last bets) is begun in a hand
    // not before LATE_HAND (2), and only if the game is still in that round then. No tick and no seed is written here.
    const LATEBUY = process.env.LATEBUY ?? "";
    const LATE_ROUND = process.env.LATE_ROUND ?? "after_draw";
    const LATE_HAND = Number(process.env.LATE_HAND ?? 2);
    const LATE_AFTER = Number(process.env.LATE_AFTER ?? 30);
    const latePresses: string[] = [];
    const late = {
      due: -1, skipped: 0, pressed: -1, hand: 0, round: "", youBefore: NaN, tableBefore: NaN, boughtBefore: 0, boughtAt: -1,
      spent: [] as { tick: number; stacks: number; what: string }[],
      rows: new Map<number, { n: number; kind: string; what: string; stacks: number; spent: number; first: number; stacksFirst: number; gone: number }>(),
      handEnded: -1, atHandEnd: "", nextAnte: -1, nextAnteKind: "", atNextAnte: [] as { n: number; kind: string; what: string; stacks: number; spent: number }[], youAtNextAnte: NaN, tableAtNextAnte: NaN, owedAtNextAnte: NaN,
    };
    // THE SPENT ROLL IS NEVER TAKEN UP AGAIN (the lead's B9302: "nor can a dead roll be picked up for a second charge ...
    // re-grabs"; B8733). `left`: the first tick after the break it was in no hand. `held`: ticks after that a hand
    // held it or said it did. REGRAB=1: the mouse goes to the roll where it lies, button down 40 ticks, carries.
    const regrab = { left: -1, held: 0, tries: [] as string[], onTable: [] as boolean[], breaks: 0 };
    const heldRoll = { line: [] as string[], says: 0, held: 0, ghost: 0, away: -1, moved: -1, step: 0, last: null as Vec3 | null };
    let homeRollAt: Vec3 | null = null;
    let homeNear = { mm: Infinity, tick: -1, name: "", action: "" };
    const rollAtNow = (): Vec3 | null => {
      const r = (engine.world as World).things.list.find((t) => t.kind === "roll" && String(t.id).startsWith("roll.You"));
      return r ? [r.p[0], r.p[1], r.p[2]] : null;
    };
    let mouseSteps: Generator<void, void, void> | null = null;
    const byMouse = (): ReturnType<typeof createEngine> => {
      const e = createEngine({ seed, systems: makeSystems({ playerByHands: true }).systems });
      const mouse = mouseHands(config, tablePort);
      e.setSource(mouse);
      const w = e.world as World;
      let x = 0, y = -0.2;
      const push = (ev: MouseEvent) => mouse.push(w.tick, ev);
      const wait = function* (n: number): Generator<void, void, void> { for (let i = 0; i < n; i++) yield; };
      const move = function* (to: Vec3, n = 20): Generator<void, void, void> {
        const sc = mouse.screenOf(to)!;
        const x0 = x, y0 = y;
        for (let i = 1; i <= n; i++) { x = x0 + ((sc[0] - x0) * i) / n; y = y0 + ((sc[1] - y0) * i) / n; push({ type: "move", x, y }); yield; }
      };
      const key = function* (code: string): Generator<void, void, void> { push({ type: "key", code, down: true }); yield; push({ type: "key", code, down: false }); yield; };
      const shopOf = () => (w as unknown as { shop?: { card?: { view?: string; selected?: string; dollars?: number } } }).shop;
      const click = function* (press: string): Generator<void, void, void> {
        const region = getHouseCardLayout(cardStateOfWorld(w), config).regions.find((r) => r.press === press);
        if (!region) { console.log(`AWARDRIDE MOUSEBUY: tick ${w.tick}, no spot "${press}" on the print`); return; }
        const [u0, v0, u1, v1] = region.uv;
        yield* move(cardPointOfUv(cardPoseOfWorld(w)!, (u0 + u1) / 2, (v0 + v1) / 2));
        yield* wait(10);
        const was = shopOf()?.card?.dollars;
        push({ type: "down" });
        for (let i = 0; i < 98; i++) { if (i === 8) push({ type: "up" }); yield; }
        console.log(`AWARDRIDE MOUSEBUY: tick ${w.tick}, pressed "${press}": the card says $${String(was)} then $${String(shopOf()?.card?.dollars)}, view ${String(shopOf()?.card?.view)}`);
      };
      mouseSteps = (function* (): Generator<void, void, void> {
        for (let i = 0; i < 60 * 120 && w.game.pending?.actor !== "You"; i++) yield;
        const card = w.things.list.find((t) => t.kind === "house_card")!;
        yield* move(card.p);
        yield* wait(20);
        push({ type: "down" });
        yield* wait(60);
        yield* key("KeyF");
        yield* wait(60);
        const holder = w.hands.left.holds === card.id ? "left" : "right";
        if (mouse.active() === holder) yield* key("Tab");
        yield* wait(10);
        push({ type: "up" });
        yield* wait(30);
        console.log(`AWARDRIDE MOUSEBUY: tick ${w.tick}, the house card in his ${holder} hand, the mouse on the other; holds left ${String(w.hands.left.holds)}, right ${String(w.hands.right.holds)}`);
        for (const one of MOUSEBUY.split(",").filter(Boolean)) {
          const [what, times] = one.split("*") as [string, string | undefined];
          const [tag, thing] = what.split("/") as [string, string];
          yield* click(`shop.category:${tag}`);
          yield* click(`shop.tile:${thing}`);
          for (let n = 0; n < Number(times ?? 1); n++) yield* click("shop.buy");
          yield* click("shop.back");
        }
        // HOLDROLL=1 (the lead's B8758: "Try the broken roll unchanged in the player's hand separately"): with the
        // buys made, the pointer goes to his roll where it lies and the button goes down and stays down.
        if (process.env.HOLDROLL === "1") {
          const roll = w.things.list.find((t) => t.kind === "roll" && String(t.id).startsWith("roll.You"))!;
          yield* move(roll.p);
          yield* wait(12);
          push({ type: "down" });
          for (let i = 0; i < 300 && w.hands.left.holds !== roll.id && w.hands.right.holds !== roll.id; i++) yield;
          console.log(`AWARDRIDE HOLDROLL: tick ${w.tick}, the button down on his roll: hands hold left ${String(w.hands.left.holds)}, right ${String(w.hands.right.holds)}; the roll held by ${String(roll.heldBy)}, where ${roll.where}, at (${roll.p.map((q) => (q * 1000).toFixed(0)).join(", ")}) mm`);
          // EVADE=<mm> (the lead's B8978, Dec 16, 2026: "try real mouse evasion after the break before Sal's touch"): once
          // the game has broken the roll he holds, EVADE_AFTER ticks later (30) the pointer carries it that many mm
          // across in 20 ticks, with the button still down; the button goes up EVADE_UP ticks after the break (420).
          if (process.env.EVADE) {
            for (let i = 0; i < 3000 && roll.data.spot !== "gone"; i++) yield;
            const F = w.tick;
            const say = (what: string) => console.log(`AWARDRIDE EVADE ${what}: tick ${w.tick} (+${w.tick - F}); the roll held by ${String(roll.heldBy)}, where ${roll.where}, at (${roll.p.map((q) => (q * 1000).toFixed(0)).join(", ")}) mm; stamp ${String(roll.data.mvSeat)}/${String(roll.data.mvKind)}, action written ${typeof roll.data.mvSince === "number" ? `+${Number(roll.data.mvSince) - F}` : "no"}; handed +${Number(roll.data.handOffAt) - F}, missed +${Number(roll.data.handOffMissed) - F} at ${(Number(roll.data.handOffMissedM) * 1000).toFixed(1)} mm, his own let go seen +${Number(roll.data.handOffLetGo) - F}; hands hold left ${String(w.hands.left.holds)}, right ${String(w.hands.right.holds)}`);
            say("the break");
            yield* wait(Number(process.env.EVADE_AFTER ?? 30));
            const at: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
            say("before he carries it");
            yield* move([at[0] + Number(process.env.EVADE) / 1000, at[1], at[2]], 20);
            say(`carried, ${(Math.hypot(roll.p[0] - at[0], roll.p[1] - at[1], roll.p[2] - at[2]) * 1000).toFixed(1)} mm from where it was`);
            const up = Number(process.env.EVADE_UP ?? 420);
            while (w.tick < F + 200) yield;
            say("+200");
            while (w.tick < F + up) yield;
            say("before the button goes up");
            push({ type: "up" });
            yield* wait(5);
            say("5 ticks after the button went up");
            yield* wait(120);
            say("125 ticks after the button went up");
            if (process.env.REGRAB === "1") {
              for (let i = 0; i < 400 && !(roll.heldBy === null && roll.where === "table"); i++) yield;
              regrab.onTable.push(roll.heldBy === null && roll.where === "table");
              const was: Vec3 = [roll.p[0], roll.p[1], roll.p[2]];
              const lay = `${roll.where}, held by ${String(roll.heldBy)}, asleep ${String(roll.asleep)}`;
              yield* move(was);
              yield* wait(12);
              push({ type: "down" });
              yield* wait(40);
              const got = `hands hold left ${String(w.hands.left.holds)}, right ${String(w.hands.right.holds)}; the roll held by ${String(roll.heldBy)}, where ${roll.where}`;
              yield* move([was[0] - 0.1, was[1], was[2]], 20);
              const moved = roll.where === "away" ? NaN : Math.hypot(roll.p[0] - was[0], roll.p[1] - was[1], roll.p[2] - was[2]) * 1000;
              regrab.tries.push(`tick ${w.tick} (+${w.tick - F}): the pointer on the spent roll where it lay (${lay}), the button down 40 ticks: ${got}; carried 100 mm with the button down: the roll ${moved.toFixed(1)} mm from where it lay, where ${roll.where}, held by ${String(roll.heldBy)}`);
              say("REGRAB, before the button goes up");
              push({ type: "up" });
              yield* wait(5);
            }
          }
        }
      })();
      return e;
    };
    const engine = MOUSEBUY
      ? byMouse()
      : process.env.BYHANDS === "1" && HOLDHAND
      ? byHandsHold()
      : process.env.BYHANDS === "1"
      ? byHands()
      : deck
      ? createEngine({ seed, mode: "capture", preset: process.env.PRESET ?? "night.first", config, systems: makeSystems({ stackedDeck: (hand, deal) => (hand === TIE_HAND && deal === 1 ? deck : null), config }).systems, autoplay: true })
      : (() => {
          const night = startNight({ preset: process.env.PRESET ?? "night.first", seed, mode: "capture", autoplay: true } as never);
          // LATEBUY (the lead's B9275): the night's own scripted source (still hands, autoplay plays), and on it the
          // one press `shop.buy:<item>` the shop reads from a script (src/shop/system.ts), given on the tick after
          // the read below asks for it. Nothing else of the night is changed.
          if (LATEBUY) {
            const still = scriptedSource([], config);
            night.setSource({ name: "scripted", at: (tick, w) => { const inputs = still.at(tick, w); inputs.presses.push(...latePresses.splice(0)); return inputs; } });
          }
          return night.engine;
        })();
    const world = engine.world as World;
    const rows = new Map<string, Row>();
    const landsOn = new Map<string, { has: boolean; own: boolean }>();
    let pileOrder: { ticks: number; through: string[]; turned: string[] } = { ticks: 0, through: [], turned: [] };
    // A ROLL BROKEN (the lead's B8678: "stacks ... returning to their ... piles"): the player's roll goes to the
    // dealer and its worth comes from him in stacks, to the pot and to the player's piles (money.ts `breakRoll`,
    // `bringStacks`), with no stamp of a hand. Each piece: the dealer's nearest hand bone to it on the first tick
    // it is in the air, and the nearest on its whole way.
    const dealerMan = config.game.dealer as Man;
    const broke: { tick: number; pieces: Map<string, { kind: string; spot: string; firstAir: number; firstMm: number; leastMm: number; rest: number; action: string }> }[] = [];
    const knownIds = new Set<string>();
    const backAt = new Map<number, { id: string; sent: number; part: string; at: Vec3; to: Vec3; from: Vec3 }[]>();
    const v = new THREE.Vector3();
    const drew: Partial<Record<Man, number>> = {};
    const nearBone = (man: Man, at: readonly number[], tick: number): { mm: number; name: string } => {
      if (drew[man] !== tick) { seated.men[man].drawAt(world, tick); drew[man] = tick; }
      seated.men[man].root.updateMatrixWorld(true);
      let best = Infinity, name = "";
      for (const b of handBones[man]) { b.getWorldPosition(v); const d = dist([v.x, v.y, v.z], at); if (d < best) { best = d; name = b.name; } }
      return { mm: best * 1000, name };
    };
    // THE COUNTS
    const off: { seat: string; from: number; to: number; table: number; game: number }[] = [];
    const open: Record<string, { from: number; table: number; game: number } | undefined> = {};
    const lateTicks: Record<string, number> = {};
    // WHAT THE FELT STILL SHOWS OF MONEY THE GAME HAS TAKEN (owed.ts, `owedStacksOf`: "how many stacks the felt still shows
    // too many of at the player's seat: what is owed and not taken yet"). Read on every tick beside the counts.
    const owedRuns: { from: number; to: number; table: number; game: number; owed: number; rows: string; ended: string; wrong: number }[] = [];
    let owedOpen: { from: number; table: number; game: number; owed: number; rows: string; wrong: number } | undefined;
    const owedWrong: string[] = [];
    // THE COUNTS THAT ARE ASKED (the lead's B9243, Dec 16, 2026: "the four EVADE count rows ... diagnose and fix the
    // gameplay faults or stale tests ... Do not relax any test gate"; B8259: "Preserve gameplay ledger as owner of
    // amount, only display follows"; B8304: "Allow the visible payment to arrive later"). The game takes a price on
    // the tick the dealer comes to the order; the felt shows it when his hand has taken the stacks (owed.ts), and
    // until then the table keeps its own row of what is owed. MEASURED (EVADE=150 HOLDROLL=1, the mouse's four buys,
    // seed 1987 to 9,000, on a local join): the four runs of `off` ARE the four runs with a row owed, to the tick;
    // on each of their 2,643 ticks the table's count less the stacks owed is the game's; each ends on the tick a
    // take is said. So `bare` reads every tick as `off` does, with one difference: a tick of the player's is no tick
    // off when the table shows the game's count plus EXACTLY what `owedStacksOf` says is owed (not one stack more
    // or fewer; the game's of that tick or of the tick before, as ever). `off` is still read and printed whole.
    // Asked beside it: no tick with money owed on which that sum is not the game's (`owedWrong`), and every run of
    // money owed that ends, ends on a tick the table says a take.
    const OWED_SKEW = Number(process.env.OWED_SKEW ?? 0);
    type LateRow = { n: number; kind: string; what: string; stacks: number; spent: number };
    const lateRows = (): LateRow[] => (world.things.owed ?? []).map((r) => ({ n: r.n, kind: String(r.kind), what: String(r.what), stacks: r.stacks, spent: r.spent }));
    const lateBought = (): number => ((world as unknown as { shop?: { bought?: unknown[] } }).shop?.bought ?? []).length;
    const lateSay = (rs: LateRow[]) => rs.map((r) => `row ${r.n} ${r.kind} "${r.what}" ${r.stacks} stacks spent ${r.spent}`).join("; ") || "none";
    // (CONTROLS that must be red, for the withdrawn sendings, tests/table.rollroutes.ts: BACK_MARKS=0 reads none of the
    // table's marks of a withdrawn sending, as the test did before; BACK_NO_RETRY=1 forgets the sendings stamped anew.)
    const BACK_MARKS = process.env.BACK_MARKS !== "0";
    const BACK_NO_RETRY = process.env.BACK_NO_RETRY === "1";
    // THE TERMINAL CONDITION (the lead's B9257, Dec 16, 2026: "Add a terminal condition: no hidden debt may survive
    // clean settlement into the next ante or an ended and settled night"): tests/table.owedend.ts, read on every
    // tick here; its red controls are CONSTRUCTED rows, tests/table.owedend.test.ts.
    const owedEnd = newOwedEnd();
    const bare: { seat: string; from: number; to: number; table: number; game: number; owed: number }[] = [];
    const bareOpen: Record<string, { from: number; table: number; game: number; owed: number } | undefined> = {};
    // THE AWARDS
    const pots: { tick: number; to: string[]; game: number; stamped: number; ids: string[]; bad: string[]; checked: boolean; nearMm: number; farMm: number }[] = [];
    let potBefore = 0;
    let events = 0;
    // The table shows some of what the game says a step late (MEASURED, seed 1987: the player's own payments and the
    // pot's push, one tick; a man's payment on the game's tick): a count is right if it is the game's of this tick or
    // of the tick before. The ticks it is the earlier one's are counted a seat.
    let gameBefore: Record<string, number> | null = null;
    // The rules own the debit. Opening Sal's roll is not a second transfer.
    type SalCash = { game: number; pot: number; table: number; middle: number; ids: string[]; inPot: string[] };
    let cashBefore: SalCash | null = null;
    type SalDebit = { action: string; amount: number };
    const ownPayments = new Map<number, { before: SalCash; after: SalCash; fresh: string[]; debits: SalDebit[] }>();
    // THE NEXT ORDER (the lead's B8496, B8507, B8522: "the next real order"; "priority over sip and any new game
    // order"): what the game says, by its tick, and every action the dealer begins, by its first and last tick.
    const said: { kind: string; tick: number }[] = [];
    const salDid: { action: string; since: number; until: number }[] = [];
    // THE MONEY IN ALL, before and after a stack comes back (the lead's B8518: "confirm the money totals before and
    // after"): the table's and the game's counts of the tick before it is sent and of the tick it comes to rest.
    // "Before" is two ticks before the table sends it: the tick before the game's own count changes (the table
    // shows the return the step after the game says it).
    let countsBefore2 = "", countsBefore = "", countsNow = "", wholeBefore2 = true, wholeBefore = true, wholeNow = true;
    // Stacks drawn leaving from under one still drawn lying on it, by the kind of the move.
    const under: { kind: string; line: string }[] = [];
    const drawnNow = new Map<string, Vec3>();
    // A MAN'S OWN BREAK, READ BY THE TABLE'S OWN STATE ON EVERY TICK (the lead's B9160, B9172 and B9197, Dec 16, 2026).
    //   - `ownPieces`: every roll and stack that carried the table's mark of an own break (`mvOwn`) on some tick, with
    //     that break's tick and seat, and where it is drawn on each of OWN_TICKS ticks from the break (shown or not).
    //   - `ownGone`: every roll of a MAN'S that the table takes out of his money (its spot turns "gone"), marked or
    //     not, with the stacks made on that tick and the stacks of his stamped on it: an own break the table has no
    //     hand's move for (no reach registered for its seat, kind and shape) is listed too, and is never a pass.
    const OWN_TICKS = 240;
    const ownPieces = new Map<string, { id: string; kind: string; own: number; man: string; owner: string | null; fromHand: boolean; moveKind: string; act: string; lay: Vec3 }>();
    const ownSeen = new Map<number, { key: string; id: string; kind: string; at: Vec3; yaw: number; part: string; hidden: boolean; act: string }[]>();
    const ownGone: { tick: number; id: string; seat: string; marked: boolean; lying: number | null; made: string[]; stamped: string[] }[] = [];
    const rollSpotWas = new Map<string, string>();
    const ownProps: string[] = [];
    let stackIdsWas = new Set<string>();
    // THE RUN AND ITS TAIL (the lead's B8471: "extending the tail long enough past an in-scope push to judge it"). What
    // is judged is what the game did in the first MOST ticks (or to the game's end). The world is stepped on past that,
    // TAIL_MOST ticks at most, until every pot pushed and every stack stamped in those ticks is judged; a pot pushed
    // and a stack stamped in the tail are not this run's. None of the run's is left out.
    const TAIL_MOST = LANDED + 400;
    let darkAt = -1;
    // THE FIRST DARK TICK AND AFTER IT (the lead's B9401: "close at FIRST dark regardless. The page stops immediately
    // ... Confirm no resurrected change later"): what is still in a man's hand, spent and not away, or in a hand of
    // the player's on the first tick the lamp is read at 0; and every later tick of the read on which any piece of the
    // player's money is not exactly as it was on that tick (id, where, holder, way, place to 0.1 mm).
    const darkRead = () => ({
      inMan: world.things.list.filter((t) => t && t.where === "man").map((t) => t.id),
      spentRolls: world.things.list.filter((t) => t && t.kind === "roll" && t.data.spot === "gone" && t.where !== "away").map((t) => `${t.id} ${t.where}`),
      held: world.things.list.filter((t) => t && t.heldBy !== null).map((t) => `${t.id} by ${String(t.heldBy)}`),
      onWay: moneyOf(world.things, "You").filter((t) => t.data.path === true).map((t) => t.id),
    });
    // (B9410: "identical typed location/ownership, physical seat and pot conservation": every seat's money and the pot's.)
    const darkMoneyOf = () => JSON.stringify([...SEATS.flatMap((seat) => moneyOf(world.things, seat)), ...potOf(world.things)].map((t) => [t.id, t.kind, String(t.owner), String(moneySpotOf(t)), t.where, t.heldBy, t.data.path === true, ...t.p.map((v) => Math.round(v * 10000))]).sort());
    // THE NIGHT'S SETTLEMENT'S OWN RECORD (terminal.ts, the joiner's): the ticks on which it is first written or changes.
    type NightSettled = { tick: number; lit: boolean; rolls: string[]; change: { roll: string; brokeAt: number; state: string; stacks: string[] }[] };
    const settledOf = (): NightSettled | null => (world.things as unknown as { terminal?: { settled?: NightSettled | null } }).terminal?.settled ?? null;
    let settledWas = "null";
    const settledWrites: number[] = [];
    let darkFirst: ReturnType<typeof darkRead> | null = null;
    let darkMoney = "";
    const darkChanged: number[] = [];
    let scopeEnd = -1;
    for (let n = 0; ; n++) {
      { const st = JSON.stringify(settledOf()); if (st !== settledWas) { settledWrites.push(world.tick); settledWas = st; } }
      if (scopeEnd < 0 && (n >= MOST || (world.game as { over?: boolean }).over === true)) scopeEnd = world.tick;
      if (scopeEnd >= 0) {
        const waits = pots.some((p) => !p.checked) || [...rows.values()].some((r) => r.rest < 0);
        // HOLD_LEAVE: the ended night is read on, to the first tick the lamp is at 0 and 60 ticks past it (the night's
        // settlement is made in the dark), 2,400 ticks after the end at the most.
        const lampNow = Number((world as unknown as { room?: { lamp?: { level?: number } } }).room?.lamp?.level ?? 0);
        if (process.env.HOLD_LEAVE !== undefined && darkAt < 0 && lampNow <= 0) {
          darkAt = world.tick;
          darkFirst = darkRead();
          darkMoney = darkMoneyOf();
        } else if (darkAt >= 0 && darkMoneyOf() !== darkMoney) darkChanged.push(world.tick);
        const toDark = process.env.HOLD_LEAVE !== undefined && world.tick < scopeEnd + 2400 && (darkAt < 0 || world.tick < darkAt + Number(process.env.TAIL_DARK ?? 60));
        if ((!waits && !toDark) || (!toDark && world.tick >= scopeEnd + TAIL_MOST)) break;
      }
      if (mouseSteps) (mouseSteps as Generator<void, void, void>).next();
      // A CONTROL RUN, NEVER A NIGHT OF THE GAME (the lead's B9212: "Include a red negative control on missing giver"):
      // with OWN_NO_STEPS="Vince" (seats, comma) the giver registered for each named seat is replaced before every
      // tick by one that gives no steps. The table and the game are not changed; the run MUST then be red.
      for (const seat of NO_STEPS) registerHandSteps(seat as Man, () => null);
      engine.step(1);
      const tick = world.tick - 1;
      // THE DRAWN TICK. The game draws the world it has after a step at that world's own tick (src/core/world.ts, the
      // frame's tick; src/scenes/table/draw.ts and every man's drawAt read it). So the man and the stack are read
      // there, not a tick behind it: a tick behind, on the last tick of his action, the man is already idle in the
      // world and is drawn at home for one tick (the men's builder's probe, 3:55 AM MT Dec 16: seed 11, tick 35615,
      // nearest bone 500.9 mm for that one tick; my reading, not his arm).
      const shown = world.tick;
      let salFresh: string[] | undefined;
      {
        const things = world.things.list.filter((t): t is Thing => !!t && (t.kind === "stack" || t.kind === "roll"));
        const fresh = things.filter((t) => t.kind === "stack" && !stackIdsWas.has(t.id));
        for (const t of things) {
          if (t.kind !== "roll") continue;
          const spot = String(t.data.spot);
          const seat = t.id.split(".")[1]!;
          if (spot === "gone" && rollSpotWas.get(t.id) !== undefined && rollSpotWas.get(t.id) !== "gone" && seat !== "You") {
            if (seat === "Sal") salFresh = fresh.map((x) => x.id);
            const say = (x: Thing) => `${x.id.replace("stack.", "")} ${x.where} spot ${String(x.data.spot)} pile ${String(x.data.pile)} (${x.p.map((v) => (v * 1000).toFixed(1)).join(", ")}) ${x.data.mvKind === undefined ? "no stamp" : `${String(x.data.mvKind)} ${String(x.data.mvNth)}/${String(x.data.mvOf)}${x.data.mvFromHand === true ? " from his hand" : ""}`}`;
            ownGone.push({ tick, id: t.id, seat, marked: typeof t.data.mvOwn === "number", lying: typeof t.data.mvOwnLying === "number" ? t.data.mvOwnLying : null, made: fresh.filter((x) => x.id.split(".")[1] === seat).map(say), stamped: things.filter((x) => x.kind === "stack" && x.id.split(".")[1] === seat && !fresh.includes(x) && x.data.mvFirst === tick && x.data.mvSeat === seat).map(say) });
          }
          rollSpotWas.set(t.id, spot);
        }
        stackIdsWas = new Set(things.filter((t) => t.kind === "stack").map((t) => t.id));
        for (const t of things) {
          if (typeof t.data.mvOwn !== "number") continue;
          const key = `${t.id}|${t.data.mvOwn}`;
          if (!ownPieces.has(key)) ownPieces.set(key, { id: t.id, kind: t.kind, own: t.data.mvOwn, man: String(t.data.mvSeat), owner: t.owner, fromHand: t.data.mvFromHand === true, moveKind: String(t.data.mvKind), act: "", lay: [Number(t.data.mvOwnX), Number(t.data.mvOwnY), Number(t.data.mvOwnZ)] });
          if (typeof t.data.mvAction === "string") ownPieces.get(key)!.act = t.data.mvAction;
        }
        for (const [key, o] of ownPieces) {
          if (shown > o.own + OWN_TICKS) continue;
          const t = world.things.list.find((x) => x && x.id === o.id);
          if (!t) continue;
          const d = t.where === "away" ? null : drawnOnMove(world, t, shown);
          const row = ownSeen.get(shown) ?? [];
          row.push({ key, id: o.id, kind: o.kind, at: d ? [d.p[0], d.p[1], d.p[2]] : [t.p[0], t.p[1], t.p[2]], yaw: yawOf(d ? d.q : t.q), part: t.where === "away" ? "away" : d ? String(d.part) : "world", hidden: d ? d.hidden === true : t.where === "man" || t.where === "away", act: String((world.men?.[o.man as Man] as { action?: string } | undefined)?.action ?? "-") });
          ownSeen.set(shown, row);
        }
      }
      {
        const sal = world.men?.Sal as { action: string; actionSince: number; actionUntil: number } | undefined;
        const lastDid = salDid.at(-1);
        if (sal && (!lastDid || lastDid.since !== sal.actionSince || lastDid.action !== sal.action)) salDid.push({ action: sal.action, since: sal.actionSince, until: sal.actionUntil });
      }
      const list = world.things.list as Thing[];
      const view = world.game.view!;
      for (const h of world.game.happenings as { kind: string; tick: number; to?: string[] }[]) {
        events++;
        said.push({ kind: h.kind, tick });
        if (h.kind === "pot_pushed" && scopeEnd < 0) pots.push({ tick, to: [...(h.to ?? [])], game: potBefore, stamped: 0, ids: [], bad: [], checked: false, nearMm: Infinity, farMm: 0 });
      }
      if ((world.game.happenings as { kind: string }[]).some((h) => h.kind === "roll_broken")) broke.push({ tick, pieces: new Map() });
      if (LATEBUY) {
        // A REAL PAID ORDER LATE IN A PLAYED HAND (the lead's B9275). Read on every tick, nothing written but the press.
        const hs = world.game.happenings as { kind: string; round?: string; seat?: string; to?: string; stacks?: number; what?: string }[];
        const hand = Number((view as { handNumber?: number } | undefined)?.handNumber ?? 0);
        const round = String((view as { round?: unknown } | undefined)?.round);
        if (late.pressed < 0) {
          // Armed by the game saying the round is begun, in a hand not before LATE_HAND; pressed LATE_AFTER ticks on,
          // only if the game is still in that hand and that round (a "stable" draw or bet), else armed again.
          if (hs.some((h) => h.kind === "betting_round_started" && h.round === LATE_ROUND) && hand >= LATE_HAND) late.due = tick + LATE_AFTER;
          if (late.due === tick) {
            if (round === LATE_ROUND && hand >= LATE_HAND) {
              latePresses.push(`shop.buy:${LATEBUY}`);
              Object.assign(late, { pressed: tick + 1, hand, round, youBefore: Number(view?.seats.You.stacks), tableBefore: worthOf(moneyOf(world.things, "You")), boughtBefore: lateBought() });
            } else late.skipped++;
          }
        } else {
          for (const h of hs) {
            if (h.kind === "money_spent" && h.to === "house") late.spent.push({ tick, stacks: Number(h.stacks), what: String(h.what) });
            if (h.kind === "hand_ended" && late.handEnded < 0) { late.handEnded = tick; late.atHandEnd = lateSay(lateRows().filter((r) => r.stacks > 0)); }
            if (late.handEnded >= 0 && tick > late.handEnded && late.nextAnte < 0 && (h.kind === "hand_started" || h.kind === "ante_called" || (h.kind === "ante_paid" && h.seat === "You"))) {
              late.nextAnte = tick;
              late.nextAnteKind = h.kind;
              late.atNextAnte = lateRows().filter((r) => r.stacks > 0);
              late.youAtNextAnte = Number(view?.seats.You.stacks);
              late.tableAtNextAnte = worthOf(moneyOf(world.things, "You"));
              late.owedAtNextAnte = owedStacksOf(world.things);
            }
          }
          const owedOnTick = lateRows();
          for (const r of owedOnTick) {
            if (r.spent < late.pressed || r.stacks <= 0) continue;
            const known = late.rows.get(r.n);
            if (!known) late.rows.set(r.n, { ...r, first: tick, stacksFirst: r.stacks, gone: -1 });
            else known.stacks = r.stacks;
          }
          // Taken: the row is no longer in the table's list with stacks left (owed.ts takes a paid row off it).
          for (const known of late.rows.values()) if (known.gone < 0 && !owedOnTick.some((r) => r.n === known.n && r.stacks > 0)) { known.gone = tick; known.stacks = 0; }
          if (late.boughtAt < 0 && lateBought() > late.boughtBefore) late.boughtAt = tick;
        }
      }
      if (MOUSEBUY) {
        // THE DEALER'S HAND AT THE PLAYER'S PLACE FOR THE PRICE (owed.ts: his hand takes a price out of the player's pile).
        // Each take: where the column lay, how far that is from where the broken roll lay, and his nearest hand bone to
        // the roll's own place on that tick. And the nearest his hand comes to that place in the 700 ticks from the break.
        const took = world.things.owedTaken;
        const b = broke.at(-1);
        if (took && took.tick === tick) {
          const lay = homeRollAt ?? rollAtNow();
          console.log(`AWARDRIDE PRICE TAKEN: tick ${tick}${b ? ` (+${tick - b.tick} from the break)` : ""}, ${took.what} ${took.things.length} stacks (${took.things.join(", ")}) from (${(took.at[0] * 1000).toFixed(0)}, ${(took.at[2] * 1000).toFixed(0)}) mm, the game spent it on tick ${took.spent}, left ${took.left}; that place is ${lay ? (Math.hypot(took.at[0] - lay[0], took.at[2] - lay[2]) * 1000).toFixed(0) : "-"} mm across from where the roll ${homeRollAt ? "lay" : "lies"}; the dealer's nearest hand bone to the roll's place ${lay ? nearBone(dealerMan, lay, shown).mm.toFixed(1) : "-"} mm, action "${String((world.men?.Sal as { action?: string } | undefined)?.action)}"`);
        }
        if (b && tick === b.tick) homeRollAt = rollAtNow();
        // THE ROLL IN HIS HAND AT THE BREAK (B8733, B8758): from the break's tick, every tick a hand of his says it holds
        // the roll, every tick the table has it held, the tick it is away, and how far it goes in a tick.
        if (process.env.HOLDROLL === "1") {
          const r = world.things.list.find((t) => t.kind === "roll" && String(t.id).startsWith("roll.You"));
          if (r && r.data.spot === "gone") {
            const says = world.hands.left.holds === r.id || world.hands.right.holds === r.id;
            if (regrab.left < 0 && r.heldBy === null && !says) regrab.left = tick;
            else if (regrab.left >= 0 && (r.heldBy !== null || says)) regrab.held++;
          }
          regrab.breaks += (world.game.happenings as { kind: string; seat?: string }[]).filter((h) => h.kind === "roll_broken").length;
        }
        if (b && process.env.HOLDROLL === "1" && tick >= b.tick - 1 && tick <= b.tick + 120) {
          const r = world.things.list.find((t) => t.kind === "roll" && String(t.id).startsWith("roll.You"));
          const says = r ? (world.hands.left.holds === r.id ? "left" : world.hands.right.holds === r.id ? "right" : null) : null;
          if (r) {
            const at: Vec3 = [r.p[0], r.p[1], r.p[2]];
            if (tick === b.tick - 1 || tick === b.tick) heldRoll.line.push(`${tick === b.tick ? "+0" : "-1"}: hand says ${String(says)}, table held by ${String(r.heldBy)}, where ${r.where}, spot ${String(r.data.spot)}, on a way ${String(r.data.path === true)}, stamp ${String(r.data.mvKind)}/${String(r.data.mvSeat)}, at (${at.map((q) => (q * 1000).toFixed(0)).join(", ")})`);
            if (tick > b.tick) {
              if (says !== null) heldRoll.says++;
              if (r.heldBy !== null) heldRoll.held++;
              if (r.where === "away" && heldRoll.away < 0) heldRoll.away = tick - b.tick;
              if (r.where !== "away" && heldRoll.last) heldRoll.step = Math.max(heldRoll.step, dist(at, heldRoll.last) * 1000);
              if (r.where !== "away" && heldRoll.last && dist(at, heldRoll.last) > 1e-6 && heldRoll.moved < 0) heldRoll.moved = tick - b.tick;
            }
            heldRoll.last = at;
          }
          const ghost = (["left", "right"] as const).filter((h) => { const id = world.hands[h].holds; const g = id ? world.things.list.find((t) => t.id === id) : null; return id !== null && (!g || g.where === "away" || g.heldBy !== h); });
          if (tick > b.tick && ghost.length > 0) heldRoll.ghost++;
          if (tick === b.tick + 120) console.log(`AWARDRIDE HELD ROLL AT THE BREAK ${b.tick}: ${heldRoll.line.join(" | ")}; in the 120 ticks after: ticks a hand says it holds it ${heldRoll.says}, ticks the table has it held ${heldRoll.held}, ticks a hand holds a thing that is away or not held by it ${heldRoll.ghost}; first moved +${heldRoll.moved}, away +${heldRoll.away}, longest step ${heldRoll.step.toFixed(1)} mm; hands now hold left ${String(world.hands.left.holds)}, right ${String(world.hands.right.holds)}`);
        }
        if (b && homeRollAt && tick >= b.tick && tick <= b.tick + 700) {
          const nb = nearBone(dealerMan, homeRollAt, shown);
          if (nb.mm < homeNear.mm) homeNear = { mm: nb.mm, tick, name: nb.name, action: String((world.men?.Sal as { action?: string } | undefined)?.action) };
          if (tick === b.tick + 700) console.log(`AWARDRIDE HOME ROLL, THE DEALER'S HAND: in the 700 ticks from the break his nearest hand bone to where the roll lay (${(homeRollAt[0] * 1000).toFixed(0)}, ${(homeRollAt[2] * 1000).toFixed(0)}) comes to ${homeNear.mm.toFixed(1)} mm (${homeNear.name}) on tick ${homeNear.tick} (+${homeNear.tick - b.tick}), action "${homeNear.action}"`);
        }
      }
      {
        // What the dealer does on the tick the game breaks it and on the ten after (the stamp waits a puppet step for his action).
        const sal = world.men?.Sal as { action: string; actionSince: number; actionUntil: number; busyUntil?: number | null } | undefined;
        const b = broke.at(-1);
        if (sal && b && tick >= b.tick && tick <= b.tick + 10 && (tick === b.tick || tick === b.tick + 5 || tick === b.tick + 10)) console.log(`AWARDRIDE ROLL BROKEN, THE DEALER +${tick - b.tick}: action "${sal.action}" since ${sal.actionSince} until ${sal.actionUntil}, busy until ${String(sal.busyUntil)}`);
      }
      if ((world.game.happenings as { kind: string }[]).some((h) => h.kind === "roll_broken")) {
        // WHAT BROKE IT AND WHERE THE ROLLS WERE (the lead's B8758: "flag which player-accessible paths fail").
        const rolls = world.things.list.filter((t) => t.kind === "roll" && String(t.id).startsWith("roll.You"));
        const view = world.game.view as { handNumber?: number; round?: string; seats?: Record<string, { stacks?: number }> } | undefined;
        console.log(`AWARDRIDE ROLL BROKEN BY: tick ${tick}, hand ${String(view?.handNumber)}, round ${String(view?.round)}; the game said ${(world.game.happenings as { kind: string; what?: string; stacks?: number; to?: string }[]).map((h) => `${h.kind}${h.what ? ` ${h.what}` : ""}${h.stacks !== undefined ? ` ${h.stacks}` : ""}${h.to ? ` to ${h.to}` : ""}`).join(", ")}; his hands hold left ${String(world.hands.left.holds)}, right ${String(world.hands.right.holds)}; rolls: ${rolls.map((t) => `${t.id} at (${(t.p[0] * 1000).toFixed(0)}, ${(t.p[2] * 1000).toFixed(0)}) mm, ${(Math.hypot(t.p[0] - SEAT_SPOTS.Sal.at[0], t.p[2] - SEAT_SPOTS.Sal.at[1]) * 1000).toFixed(0)} mm from the dealer's seat, where ${t.where}, held by ${String(t.heldBy)}, spot ${String(t.data.spot)}, on a way ${String(t.data.path === true)}`).join("; ")}`);
      }
      for (const b of broke) {
        if (tick <= b.tick + 2) {
          for (const t of list) {
            if (!t || (t.kind !== "stack" && t.kind !== "roll") || !t.id.includes(".You.") || t.data.path !== true || typeof t.data.mvSeat === "string" || b.pieces.has(t.id)) continue;
            if (knownIds.has(t.id) && !(t.kind === "roll" && t.data.spot === "gone")) continue;
            b.pieces.set(t.id, { kind: t.kind, spot: String(t.data.spot), firstAir: -1, firstMm: NaN, leastMm: Infinity, rest: -1, action: "" });
          }
        }
        for (const [id, r] of b.pieces) {
          if (r.rest >= 0) continue;
          const t = list.find((x) => x && x.id === id);
          if (!t || t.data.path !== true || tick > b.tick + 400) { r.rest = tick; continue; }
          if (t.where === "man") continue;
          const d = drawnOnMove(world, t, shown);
          const mm = nearBone(dealerMan, d ? d.p : t.p, shown).mm;
          if (r.firstAir < 0) { r.firstAir = tick; r.firstMm = mm; r.action = String((world.men?.[dealerMan] as { action: string } | undefined)?.action); }
          r.leastMm = Math.min(r.leastMm, mm);
        }
      }
      for (const t of list) if (t) knownIds.add(t.id);
      if (view) {
        const now: Record<string, number> = { You: view.seats.You.stacks, Sal: view.seats.Sal.stacks, Vince: view.seats.Vince.stacks, Donnie: view.seats.Donnie.stacks, "the pot": view.potStacks };
        const middle = potOf(world.things), salPile = moneyOf(world.things, "Sal");
        const table: Record<string, number> = { "the pot": worthOf(middle) };
        for (const s of SEATS) table[s] = worthOf(s === "Sal" ? salPile : moneyOf(world.things, s));
        const cash: SalCash = { game: view.seats.Sal.stacks, pot: view.potStacks, table: table.Sal!, middle: table["the pot"]!,
          ids: salPile.map((x) => x.id), inPot: middle.map((x) => x.id) };
        if (salFresh && cashBefore) {
          const debits: SalDebit[] = [];
          for (const e of world.game.happenings) {
            if ((e.kind === "move" || e.kind === "ante_paid") && e.seat === "Sal")
              debits.push({ action: e.kind === "move" ? e.move : "ante",
                amount: e.dollars === e.stacks * config.game.stackValue ? e.dollars : NaN });
          }
          ownPayments.set(shown, { before: cashBefore, after: cash, fresh: salFresh, debits });
        }
        cashBefore = cash;
        const things = world.things;
        // (A CONTROL that must be red: OWED_SKEW=<n> reads what is owed n stacks off, on every tick with a row owed.)
        const owedNow = owedStacksOf(things) + (owedStacksOf(things) > 0 ? OWED_SKEW : 0);
        const less = table.You! - owedNow;
        // (A CONTROL that must be red on a night with a held roll at an ante: BLOCK_OFF=1 reads no row as blocked, so the
        // debt is one into the ante as before B9348.)
        readOwedEnd(owedEnd, tick, (view as { handNumber?: number }).handNumber, world.game.happenings as { kind: string; seat?: string }[], (things.owed ?? []).map((r) => ({ n: r.n, kind: String(r.kind), what: String(r.what), stacks: r.stacks, spent: r.spent })), (r) => (process.env.BLOCK_OFF === "1" ? null : blockedPaymentOf(things.list as unknown as Piece[], r.spent)), (things.owedTakes ?? []).filter((x) => x.tick === tick).map((x) => ({ n: x.n, left: x.left })), { priceOf: (what) => Number((config.shop.items as readonly { id: string; price: number }[]).find((x) => x.id === what)?.price ?? NaN), handed: world.shop.bought.length, dollars: Number(view.seats.You.dollars) });
        const whole = less === now.You || (gameBefore !== null && less === gameBefore.You);
        {
          if (owedNow > 0 && !whole) owedWrong.push(`tick ${tick}: You table ${table.You}, owed ${owedNow}, game ${now.You}${gameBefore ? ` (the tick before ${gameBefore.You})` : ""}`);
          if (owedNow > 0) {
            if (!owedOpen) owedOpen = { from: tick, table: table.You!, game: now.You!, owed: owedNow, rows: (things.owed ?? []).filter((r) => r.stacks > 0).map((r) => `row ${r.n} ${r.kind} "${r.what}" ${r.stacks} to ${r.to} by ${r.hand}, spent ${r.spent}`).join("; "), wrong: 0 };
            if (!whole) owedOpen.wrong++;
          } else if (owedOpen) {
            const took = things.owedTaken;
            owedRuns.push({ ...owedOpen, to: tick - 1, ended: took && took.tick === tick ? `a take said on ${tick}: ${took.what} ${took.things.length} stacks (${took.things.join(", ")}), spent ${took.spent}` : owedEnd.givenBack.some((g) => g.tick === tick) && (things.owed ?? []).every((r) => !(r.stacks > 0)) ? `given back by the leave on ${tick}: ${owedEnd.givenBack.filter((g) => g.tick === tick).map((g) => `row ${g.n} "${g.what}" ${g.stacks} stacks, its price ${g.dollars} of the ${g.of} dollars player_left gave back`).join("; ")}` : `NO TAKE SAID on ${tick}` });
            owedOpen = undefined;
          }
        }
        for (const seat of [...SEATS, "the pot"]) {
          const o = open[seat];
          // The game's count of this tick, or of the tick before (a step late).
          const late = table[seat] !== now[seat] && gameBefore !== null && table[seat] === gameBefore[seat];
          if (late) lateTicks[seat] = (lateTicks[seat] ?? 0) + 1;
          if (table[seat] === now[seat] || late) { if (o) { off.push({ seat, from: o.from, to: tick - 1, table: o.table, game: o.game }); open[seat] = undefined; } }
          else if (!o) open[seat] = { from: tick, table: table[seat]!, game: now[seat]! };
          // THE SAME, LESS WHAT THE FELT STILL OWES (below, `bare`): a tick of the player's on which the table shows the
          // game's count and, on top of it, exactly the stacks of the rows of `world.things.owed` is no tick off.
          const b = bareOpen[seat];
          const owes = seat === "You" && owedNow > 0 && whole;
          if (table[seat] === now[seat] || late || owes) { if (b) { bare.push({ seat, from: b.from, to: tick - 1, table: b.table, game: b.game, owed: b.owed }); bareOpen[seat] = undefined; } }
          else if (!b) bareOpen[seat] = { from: tick, table: table[seat]!, game: now[seat]!, owed: seat === "You" ? owedNow : 0 };
        }
        const sayCounts = (c: Record<string, number>) => `${[...SEATS, "the pot"].map((x) => `${x} ${c[x]}`).join(", ")}, in all ${[...SEATS, "the pot"].reduce((a, x) => a + c[x]!, 0)}`;
        countsBefore2 = countsBefore;
        wholeBefore2 = wholeBefore;
        countsBefore = countsNow;
        wholeBefore = wholeNow;
        countsNow = `tick ${tick}: the table ${sayCounts(table)}; the game ${sayCounts(now)}`;
        wholeNow = [...SEATS, "the pot"].reduce((a, x) => a + table[x]!, 0) === [...SEATS, "the pot"].reduce((a, x) => a + now[x]!, 0);
        potBefore = view.potStacks;
        gameBefore = now;
      }
      for (const t of list) {
        if (!t || (t.kind !== "stack" && !(t.kind === "roll" && t.data?.mvKind === "roll_in")) || !t.data) continue;
        const man = t.data.mvSeat;
        const key = `${t.id}@${String(t.data.mvFirst)}`;
        // In the tail: only what was stamped on the run's last tick is still the run's (it shows a tick late).
        if (isMan(man) && KINDS.has(String(t.data.mvKind)) && typeof t.data.mvFirst === "number" && !rows.has(key) && (scopeEnd < 0 || tick <= scopeEnd)) {
          rows.set(key, { id: t.id, man, kind: String(t.data.mvKind), first: Number(t.data.mvFirst), sent: tick, steps: "none", from: [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)], fromYaw: Number.isFinite(Number(t.data.fromYaw)) ? Number(t.data.fromYaw) : yawOf(t.q), left: -1, touch: -1, letGo: -1, holdMm: NaN, boneMm: NaN, boneAt: "", rideTicks: 0, rideBoneMm: 0, rideBoneTick: -1, stepMm: 0, stepTick: -1, rest: -1, last: null });
          // The table's own mark of a man's own break (money.ts, `mvOwn`: the break's tick and where his roll lay), read on the stamp's tick.
          rows.get(key)!.giver = hasGiver(man);
          if (typeof t.data.mvOwn === "number") rows.get(key)!.own = { tick: t.data.mvOwn, owner: t.owner, fromHand: t.data.mvFromHand === true, lay: [Number(t.data.mvOwnX), Number(t.data.mvOwnY), Number(t.data.mvOwnZ)] };
          // The table's mark of a sending stamped anew after one it withdrew (rollways.ts, handOffHeldRolls: `mvAgain`, `brokeAt`), read on the stamp's tick.
          if (BACK_MARKS && ROLL_KINDS.has(String(t.data.mvKind)) && t.data.mvAgain === true && typeof t.data.brokeAt === "number") rows.get(key)!.again = { broke: t.data.brokeAt, unheld: t.heldBy === null };
          if (t.data.mvKind === "take_back") { const r0 = rows.get(key)!; r0.before = countsBefore2; r0.wholeOk = wholeBefore2 && wholeBefore; }
          // A stack that comes back to a man: from where to where, when its way begins and ends, and what he does on that tick.
          if (t.data.mvKind === "take_back") {
            const me = world.men[man];
            const mm = (a: readonly number[]) => `(${a.map((x) => (x * 1000).toFixed(0)).join(", ")})`;
            rows.get(key)!.back = `from ${mm(t.p)} to (${(Number(t.data.toX) * 1000).toFixed(0)}, ${(Number(t.data.toZ) * 1000).toFixed(0)}), way begins +${Number(t.data.pathT0) - tick}; his action "${String(me.action)}" since ${String(me.actionSince)} until ${String(me.actionUntil)}; stamp since ${String(t.data.mvSince)} until ${String(t.data.mvUntil)}, alone ${String(t.data.mvAlone)}`;
          }
          const pot = pots.at(-1);
          if (t.data.mvKind === "pot" && pot && tick <= pot.tick + 1) { pot.stamped += stacksWorth(t); pot.ids.push(t.id); }
        }
        const made = rows.get(key);
        if (made?.own && (typeof t.data.mvHold === "number" || typeof t.data.handOffMissed === "number" || t.data.mvAgain === true)) made.withdrawn = true;
        if (made && ROLL_KINDS.has(made.kind) && made.stampKnown === undefined && typeof t.data.mvKnown === "number") { made.stampKnown = t.data.mvKnown; made.stampAlone = t.data.mvAlone === true; made.stampSince = Number(t.data.mvSince); }
        if (made?.back && typeof t.data.mvTo === "string") made.toSeat = t.data.mvTo;
        if (made?.back && !made.back.includes("STAMPED") && typeof t.data.mvKnown === "number") { made.act = String(t.data.mvAction); made.actArgs = typeof t.data.mvArgs === "string" ? t.data.mvArgs : "[]"; made.actSince = Number(t.data.mvSince); made.actUntil = Number(t.data.mvUntil); }
        if (made?.back && !made.back.includes("STAMPED") && typeof t.data.mvKnown === "number") made.back += `; STAMPED +${Number(t.data.mvKnown) - made.sent}: action "${String(t.data.mvAction)}" variant ${String(t.data.mvVariant)} since ${String(t.data.mvSince)} until ${String(t.data.mvUntil)}, alone ${String(t.data.mvAlone)}, cut ${String(t.data.mvCut)}`;
      }
      drawnNow.clear();
      // A piece is read for 400 ticks. For a piece of a roll kind they are counted from the first tick of the action
      // written on it when that is later than its sending (the men's builder, 2:26 PM MT Dec 16, 2026: a held roll
      // stamped anew is sent 6600, his fresh break begins +248, and the read stopped at +400 with "in the grip 0
      // ticks" for change he carries 109 ticks). It reads MORE ticks of such a piece, never fewer; no bar is changed.
      const readFrom = (r: Row) => (Number.isFinite(r.stampSince) ? Math.max(r.sent, r.stampSince!) : r.sent);
      for (const r of rows.values()) {
        if (r.rest >= 0) continue;
        const t = list.find((x) => x && x.id === r.id);
        // THE TABLE'S MARKS OF A SENDING IT WITHDREW (rollways.ts, handOffHeldRolls and `missed`; tests/table.rollroutes.ts,
        // `held`), read while that sending is still the piece's stamp, or on the tick the table took it off.
        //   The roll: `handOffMissed`, a tick of this row (an older miss is of an older row); `handOff` is the break.
        //   A stack of the change: `mvHold` (the break) and `mvBound`, while its stamp is this row's.
        if (BACK_MARKS && t && ROLL_KINDS.has(r.kind) && !r.own) {
          if (r.kind === "roll_in") {
            if (typeof t.data.handOff === "number") r.rollBroke = t.data.handOff;
            if (!r.held && typeof t.data.handOffMissed === "number" && t.data.handOffMissed >= r.sent && typeof r.rollBroke === "number") {
              const life = r.life ?? { ticks: 0, unheld: 0, onWay: 0 };
              r.held = { broke: r.rollBroke, ticks: life.ticks, missed: t.data.handOffMissed, owner: t.owner, unheld: life.unheld, onWay: life.onWay, ...(typeof t.data.handOffMissedM === "number" ? { missedMm: t.data.handOffMissedM * 1000 } : {}) };
            } else if (!r.held && Number(t.data.mvFirst) === r.first) {
              const life = (r.life ??= { ticks: 0, unheld: 0, onWay: 0 });
              life.ticks++;
              if (t.heldBy === null) life.unheld++;
              if (t.data.path === true) life.onWay++;
            }
          } else if (Number(t.data.mvFirst) === r.first && typeof t.data.mvHold === "number") {
            const h = (r.held ??= { broke: t.data.mvHold, ticks: 0, from: tick, to: tick, out: 0, seen: 0, ...(typeof t.data.mvBound === "number" ? { bound: t.data.mvBound } : {}) });
            const dNow = drawnOnMove(world, t, shown);
            h.ticks++;
            h.to = tick;
            if (t.where !== "man") h.out = (h.out ?? 0) + 1;
            if (dNow ? !dNow.hidden : t.where !== "man") h.seen = (h.seen ?? 0) + 1;
            // OUT OF THE DEALER'S REACH (B9380): the table's own marks on the roll of its break, read on every tick.
            for (const x of list) {
              if (!x || x.kind !== "roll" || x.where === "away" || !(x.data.handOff === h.broke || x.data.brokeAt === h.broke)) continue;
              if (typeof x.data.handOffBack === "number") h.outAt ??= x.data.handOffBack;
              if (typeof x.data.handOffLetGo === "number") h.outLetGo ??= x.data.handOffLetGo;
            }
            // PAST ITS LIMIT (B9302): where the roll of its break is on this tick, read off the roll itself.
            if (typeof h.bound === "number" && tick >= h.bound) {
              const rolls = list.filter((x) => x && x.kind === "roll" && x.where !== "away" && (x.data.handOff === h.broke || x.data.brokeAt === h.broke));
              h.past = (h.past ?? 0) + 1;
              if (rolls.some((x) => x.heldBy !== null)) h.pastHeld = (h.pastHeld ?? 0) + 1;
              else if (rolls.some((x) => !(x.where === "table" && x.data.path !== true && x.asleep === true))) h.pastFall = (h.pastFall ?? 0) + 1;
              else {
                h.pastFree = (h.pastFree ?? 0) + 1;
                h.pastFreeAt = tick;
                if (rolls.some((x) => typeof x.data.handOffBack === "number")) h.pastOut = (h.pastOut ?? 0) + 1;
                else h.pastBareAt = tick;
              }
              h.pastFree ??= 0;
            }
          } else if (r.held && !r.held.after && Number(t.data.mvFirst) === r.first && typeof t.data.mvWaitOut === "number") {
            // The hold ended at its limit and the stamp is still this row's (no later sending took it): read on to its rest.
            r.held.after = { tick, alone: t.data.mvAlone === true, air: 0, mm: 0 };
            r.afterAt = [t.p[0], t.p[1], t.p[2]];
          }
          if (r.held?.after && r.held.after.rest === undefined && Number(t.data.mvFirst) === r.first) {
            const a = r.held.after;
            if (t.where !== "man" && t.data.path === true) a.air++;
            a.mm += dist(r.afterAt!, t.p) * 1000;
            r.afterAt = [t.p[0], t.p[1], t.p[2]];
            if (t.data.path !== true && t.where === "table") a.rest = tick;
          }
        }
        // (A stack held back is read for as long as the mark is on it, past the 400 ticks: more ticks, never fewer.)
        const heldNow = BACK_MARKS && !!t && r.kind !== "roll_in" && !!r.held && (typeof t.data.mvHold === "number" || (!!r.held.after && r.held.after.rest === undefined && tick <= r.held.after.tick + 400));
        if (!t || Number(t.data.mvFirst) !== r.first || t.data.mvSeat !== r.man || (tick > readFrom(r) + 400 && !heldNow)) { r.rest = tick; continue; }
        // A roll the dealer breaks is out of the game when its world's way ends: it is not drawn from then.
        if (t.where === "away") { r.rest = shown; r.restOwner = String(t.owner); r.restSpot = String(moneySpotOf(t)); continue; }
        const sm = stepsOnMove(list, t);
        const d = drawnOnMove(world, t, shown);
        const at: Vec3 = d ? [d.p[0], d.p[1], d.p[2]] : [t.p[0], t.p[1], t.p[2]];
        // An own break, printed only (B9139): every tick of its first 60, shown or not, with his nearest bone to it.
        // (A THIRD PROP it is drawn in, B9144 "no pop through a third prop": any other thing on the table, not of this
        // break, whose middle is nearer in the flat than the two narrow half-widths together and nearer in height than
        // the two half-heights together, each less 1 mm. Middles and narrow sides only: a long thing's end is not read.)
        if (r.own && shown <= r.sent + 60) {
          const b = nearBone(r.man, at, shown);
          if (typeof t.data.mvAction === "string") r.ownAct = t.data.mvAction;
          const mine = kindOf(t.kind).size;
          const inProp = d && d.hidden ? "" : list.filter((g) => g && g !== t && g.where === "table" && !(g.data && g.data.mvOwn === r.own!.tick && g.data.mvSeat === r.man)).map((g) => { const z = kindOf(g.kind).size; return { g, flat: Math.hypot(g.p[0] - at[0], g.p[2] - at[2]) - (Math.min(mine[0], mine[2]) + Math.min(z[0], z[2])) / 2, up: Math.abs(g.p[1] - at[1]) - (mine[1] + z[1]) / 2 }; }).filter((x) => x.flat < -0.001 && x.up < -0.001).map((x) => `${x.g.id} (${(-x.flat * 1000).toFixed(1)} mm in, flat; ${(-x.up * 1000).toFixed(1)} mm in, up)`).join(", ");
          (r.ownTrace ??= []).push({ tick: shown, part: d ? String(d.part) : "-", hidden: !!(d && d.hidden), boneMm: b.mm, boneAt: b.name, at, yaw: yawOf(d ? d.q : t.q), act: String(world.men[r.man].action), inProp });
        }
        // One not out of his hand yet is not drawn (`hidden`): its first place is where it is first shown.
        if (d && d.hidden) { r.last = null; }
        else {
          if (r.last) { const step = dist(at, r.last) * 1000; if (step > r.stepMm) { r.stepMm = step; r.stepTick = shown; } }
          // A stack that comes back: THE APPROACH, from the first tick of the gesture written on it to the tick
          // before the touch (B8518: "the whole approach, carrying and exit"): his nearest bone to it, and how far
          // it is drawn from where it lay (it stands until the hand is on it).
          const callerStack = r.man === dealerMan && (r.kind === "call" || r.kind === "raise" || r.kind === "ante") && !!r.own;
          if ((r.kind === "take_back" || (callerStack && !r.own!.fromHand)) && sm && !sm.alone && d && typeof t.data.mvSince === "number" && shown >= t.data.mvSince && shown < sm.steps.touch) {
            (r.appr ??= []).push({ tick: shown, boneMm: nearBone(r.man, at, shown).mm, movedMm: dist(at, r.from) * 1000 });
          }
          // A stack that comes back: every tick from the touch on, the hand's part told from the free slide after it.
          if ((callerStack || r.kind === "take_back" || ROLL_KINDS.has(r.kind)) && sm && !sm.alone && d && shown >= sm.steps.touch && d.part !== "landed") {
            const b = nearBone(r.man, at, shown);
            (r.grip ??= []).push({ tick: shown, part: d.part, boneMm: b.mm, holdMm: dist(sm.steps.holdAt(shown), at) * 1000, stepMm: r.last ? dist(at, r.last) * 1000 : 0, at });
            if (typeof t.data.mvCut === "number") r.cut = t.data.mvCut;
          }
          // A stack that comes back, every tick it is drawn from its touch on (landed too): read against the others
          // of its return below (IN ANOTHER; the lead's B8590).
          if ((r.kind === "take_back" || r.kind === "change_out") && d && d.part !== "stands") {
            let row = backAt.get(shown);
            if (!row) backAt.set(shown, (row = []));
            row.push({ id: r.id, sent: r.sent, part: d.part, at, to: [t.p[0], t.p[1], t.p[2]], from: r.from });
            // Its group's landings on its move (`groupLands`): there, and its own among them where it lies in the end.
            const g = sm?.move.group;
            if (g && !landsOn.has(r.id)) {
              const n = g.findIndex((p) => dist(p, sm!.move.from) < 1e-6);
              const l = sm!.move.groupLands;
              landsOn.set(r.id, { has: l !== undefined && l.length === g.length, own: l !== undefined && n >= 0 && Math.hypot(l[n]![0] - t.p[0], l[n]![1] - t.p[2]) < 1e-6 });
            }
          }
          r.last = at;
          drawnNow.set(r.id, at);
          if (r.left < 0 && dist(at, r.from) > 0.003) r.left = tick;
        }
        if (sm) r.steps = sm.alone ? "alone" : "hand";
        if (sm && !sm.alone) {
          r.touch = sm.steps.touch;
          r.letGo = sm.steps.letGo;
          if (shown === sm.steps.touch) {
            r.holdMm = dist(sm.steps.holdAt(shown), at) * 1000;
            const b = nearBone(r.man, at, shown);
            r.boneMm = b.mm;
            r.boneAt = b.name;
            if (r.kind === "pot") { const p = pots.filter((x) => x.tick <= r.sent && x.ids.includes(r.id)).at(-1); if (p) { p.nearMm = Math.min(p.nearMm, b.mm); p.farMm = Math.max(p.farMm, b.mm); } }
          }
          if (d && d.part === "rides") {
            r.rideTicks++;
            const b = nearBone(r.man, at, shown);
            if (b.mm > r.rideBoneMm) { r.rideBoneMm = b.mm; r.rideBoneTick = shown; }
          }
        }
        // A stack whose man's action is not written yet is drawn standing where it lay (onmove.ts, `waits`), whatever
        // the world has done with it: it is not at rest. (MEASURED, seed 26 with the men's 648b13d4ff: the second
        // return's stack waits 55 ticks for its own gesture; the world has it in his pile at +36; this reading took
        // that for its rest and judged it with no hand's steps. The reading's miss, mended here.)
        const lies = t.where === "table" && t.data.path !== true && tick > r.sent + 1 && waitingForHisAction(t) === null;
        if (lies && (!sm || sm.alone || (shown > sm.steps.touch && (!d || d.part === "landed")))) { r.rest = shown; r.restOwner = String(t.owner); r.restSpot = String(moneySpotOf(t)); if (r.kind === "take_back") { r.after = countsNow; r.wholeOk = (r.wholeOk ?? true) && wholeNow; } }
      }
      // On the tick a stack is first drawn off the place it lay: what is drawn lying right over that place.
      for (const r of rows.values()) {
        if (r.left !== tick) continue;
        const t = list.find((x) => x && x.id === r.id);
        if (!t) continue;
        // How it lay, not how the world has it by now: in the world it is on its way and turning to its pile.
        const myYaw = r.fromYaw;
        for (const o of list) {
          if (!o || o === t || o.kind !== "stack" || o.where !== "table" || o.heldBy !== null) continue;
          const po = drawnNow.get(o.id) ?? o.p;
          if (!(po[1] > r.from[1] + 0.001) || po[1] > r.from[1] + 0.0065) continue;
          const its = [...rows.values()].find((x) => x.id === o.id && x.rest < 0);
          // One a hand has touched by now goes with that hand; one on a way is not lying.
          if (its ? its.left >= 0 || (its.steps === "hand" && tick >= its.touch) : o.data.path === true) continue;
          if (stacksMeet(r.from[0], r.from[2], myYaw, po[0], po[2], yawOf(o.q))) under.push({ kind: r.kind, line: `tick ${tick}: ${r.id} (${r.man} ${r.kind} sent ${r.sent}) leaves (${(r.from[0] * 1000).toFixed(0)}, ${(r.from[1] * 1000).toFixed(0)}, ${(r.from[2] * 1000).toFixed(0)}) from under ${o.id} at (${(po[0] * 1000).toFixed(0)}, ${(po[1] * 1000).toFixed(0)}, ${(po[2] * 1000).toFixed(0)}), ${String(o.owner ?? "the pot")}'s${its ? ` (${its.man} ${its.kind} sent ${its.sent}, not gone yet)` : " (which stays)"}` });
        }
      }
      if (TIE.length && pots.some((p) => p.to.length > 1 && tick > p.tick + LANDED + 30)) break;
      for (const p of pots) {
        if (p.checked || tick < p.tick + LANDED) continue;
        p.checked = true;
        for (const id of p.ids) {
          const t = list.find((x) => x && x.id === id);
          if (!t) { p.bad.push(`${id}: gone`); continue; }
          // One that a later payment took is the pot's again or on its way there: that is not the award's fault.
          if (moneySpotOf(t) === "pot" || (t.data.mvKind !== "pot" && t.data.mvFirst !== undefined && Number(t.data.mvFirst) > p.tick + 1)) continue;
          if (t.where !== "table" || t.heldBy !== null || t.data.path === true) p.bad.push(`${id}: not at rest (${t.where}${t.data.path === true ? ", on a way" : ""})`);
          else if (!p.to.includes(String(t.owner)) || moneySpotOf(t) !== "pile") p.bad.push(`${id}: owner ${String(t.owner)}, spot ${String(t.data.spot)}`);
        }
      }
    }
    offSal();
    offReach();
    offNoReach();
    seated.leave();
    const shared = pots.filter((p) => p.to.length > 1);
    for (const s of Object.keys(open)) { const o = open[s]; if (o) off.push({ seat: s, from: o.from, to: world.tick - 1, table: o.table, game: o.game }); }
    for (const s of Object.keys(bareOpen)) { const o = bareOpen[s]; if (o) bare.push({ seat: s, from: o.from, to: world.tick - 1, table: o.table, game: o.game, owed: o.owed }); }

    const all = [...rows.values()];
    // IN ANOTHER (the lead's B8590: "whether ... one stack vanishes into another after release"): two stacks of one
    // return, neither standing where it lay, nearer in the flat than a stack is wide (63 mm: they overlap however
    // they are turned) and less than a stack's height (6 mm) apart in height. Two that ride are the hand's column
    // (a stack's height apart) and are not counted by this. READ, not asserted.
    {
      const pairs = new Map<string, string[]>();
      let ticks = 0, deepest = 0, nearest = Infinity;
      for (const [tick, row] of [...backAt.entries()].sort((a, b) => a[0] - b[0])) {
        let any = false;
        for (let a = 0; a < row.length; a++) for (let b = a + 1; b < row.length; b++) {
          const A = row[a]!, B = row[b]!;
          if (A.sent !== B.sent) continue;
          const apart = Math.hypot(A.at[0] - B.at[0], A.at[2] - B.at[2]);
          const deep = 0.006 - Math.abs(A.at[1] - B.at[1]);
          if (apart >= 0.063 || deep <= 0.0005) continue;
          any = true;
          deepest = Math.max(deepest, deep);
          if (deep > 0.003) nearest = Math.min(nearest, apart);
          const key = `sent ${A.sent} ${A.id.replace("stack.", "")}/${B.id.replace("stack.", "")}`;
          pairs.set(key, [...(pairs.get(key) ?? []), `+${tick - A.sent} ${A.part}/${B.part} ${(deep * 1000).toFixed(1)} (${(apart * 1000).toFixed(0)} apart)`]);
        }
        if (any) ticks++;
      }
      console.log(`AWARDRIDE IN ANOTHER: ticks a stack that comes back is drawn in another of its return ${ticks}; deepest ${(deepest * 1000).toFixed(1)} mm; the nearest two middles more than 3 mm deep ${Number.isFinite(nearest) ? `${(nearest * 1000).toFixed(0)} mm` : "-"}`);
      for (const [k, v] of pairs) console.log(`AWARDRIDE IN ANOTHER ${k}: ${v.join("; ")}`);
      // PILE ORDER (the lead's B8625: "keep ... pile-order assertions active"): two stacks of one return that lay
      // in one pile (the same place on the felt). THROUGH: on two ticks running both are drawn over one another
      // (nearer than 63 mm in the flat) and the one that was higher is the lower. TURNED OVER: they come to lie
      // in one pile and the one that lay lower lies higher. Both asserted, and no tick in another.
      const through: string[] = [];
      const turned = new Set<string>();
      let mates = 0;
      const seen = new Set<string>();
      const ticksOf = [...backAt.keys()].sort((a, b) => a - b);
      for (const tick of ticksOf) {
        const row = backAt.get(tick)!;
        const next = backAt.get(tick + 1) ?? [];
        for (let a = 0; a < row.length; a++) for (let b = a + 1; b < row.length; b++) {
          const A = row[a]!, B = row[b]!;
          if (A.sent !== B.sent || Math.hypot(A.from[0] - B.from[0], A.from[2] - B.from[2]) > 0.001) continue;
          const key = `sent ${A.sent} ${A.id.replace("stack.", "")}/${B.id.replace("stack.", "")}`;
          if (!seen.has(key)) { seen.add(key); mates++; }
          if (Math.hypot(A.to[0] - B.to[0], A.to[2] - B.to[2]) < 0.063 && (A.to[1] - B.to[1]) * (A.from[1] - B.from[1]) < 0) turned.add(`${key}: lay at ${(A.from[1] * 1000).toFixed(0)} / ${(B.from[1] * 1000).toFixed(0)} mm, lie at ${(A.to[1] * 1000).toFixed(0)} / ${(B.to[1] * 1000).toFixed(0)} mm`);
          const A2 = next.find((x) => x.id === A.id && x.sent === A.sent), B2 = next.find((x) => x.id === B.id && x.sent === B.sent);
          if (!A2 || !B2) continue;
          const near = Math.hypot(A.at[0] - B.at[0], A.at[2] - B.at[2]) < 0.063 && Math.hypot(A2.at[0] - B2.at[0], A2.at[2] - B2.at[2]) < 0.063;
          const d1 = A.at[1] - B.at[1], d2 = A2.at[1] - B2.at[1];
          if (near && Math.abs(d1) > 0.0005 && Math.abs(d2) > 0.0005 && d1 * d2 < 0) through.push(`${key} +${tick - A.sent} to +${tick + 1 - A.sent}: ${(d1 * 1000).toFixed(1)} to ${(d2 * 1000).toFixed(1)} mm`);
        }
      }
      console.log(`AWARDRIDE PILE ORDER: pairs of one return that lay in one pile ${mates}; drawn through one another ${through.length}; turned over where they come to lie ${turned.size}`);
      for (const x of through.slice(0, SAY)) console.log(`AWARDRIDE PILE ORDER THROUGH ${x}`);
      for (const x of [...turned].slice(0, SAY)) console.log(`AWARDRIDE PILE ORDER TURNED OVER ${x}`);
      pileOrder = { ticks, through, turned: [...turned] };
      // NEAR A LANDING (the lead's B8594): how near in the flat a stack still under his hand comes to a place where
      // a stack of its own return lands. READ, not asserted.
      const lands = new Map<number, Map<string, readonly number[]>>();
      for (const row of backAt.values()) for (const x of row) { let m = lands.get(x.sent); if (!m) lands.set(x.sent, (m = new Map())); m.set(x.id, x.to); }
      const least = new Map<number, { mm: number; what: string }>();
      for (const [tick, row] of backAt) for (const x of row) {
        if (x.part !== "rides") continue;
        for (const [id, at] of lands.get(x.sent) ?? []) {
          const mm = Math.hypot(x.at[0] - at[0]!, x.at[2] - at[2]!) * 1000;
          if (mm < (least.get(x.sent)?.mm ?? Infinity)) least.set(x.sent, { mm, what: `${x.id.replace("stack.", "")} +${tick - x.sent} from where ${id.replace("stack.", "")} lands` });
        }
      }
      const ls = [...landsOn.values()];
      console.log(`AWARDRIDE LANDS: stacks that come back with others under one hand ${ls.length}; with every landing of the group on the move ${ls.filter((x) => x.has).length}; its own landing the one it lies on in the end ${ls.filter((x) => x.own).length}`);
      expect.soft(ls.filter((x) => !x.has || !x.own).length, "a stack of a group without its group's landings, or with another's as its own").toBe(0);
      for (const [sent, l] of least) console.log(`AWARDRIDE NEAR A LANDING sent ${sent}: a stack under his hand is ${l.mm.toFixed(0)} mm in the flat at the least from a landing place of its return (${l.what})`);
    }
    const fin = (xs: number[]) => xs.filter((x) => Number.isFinite(x));
    const most = (xs: number[]) => (fin(xs).length ? Math.max(...fin(xs)).toFixed(1) : "-");
    const say = (r: Row) => `${r.man} ${r.kind} sent ${r.sent} ${r.id}: steps ${r.steps}, touch ${r.touch < 0 ? "-" : `+${r.touch - r.sent}`}, let go ${r.letGo < 0 ? "-" : `+${r.letGo - r.sent}`}; at the touch hold ${r.holdMm.toFixed(1)} mm, bone ${r.boneAt} ${r.boneMm.toFixed(4)} mm; rides ${r.rideTicks} ticks, bone most ${r.rideBoneMm.toFixed(4)} mm (tick +${r.rideBoneTick - r.sent}); longest step ${r.stepMm.toFixed(4)} mm (tick +${r.stepTick - r.sent}); rest +${r.rest - r.sent}`;
    console.log(`AWARDRIDE seed ${seed}: the run to tick ${scopeEnd < 0 ? world.tick : scopeEnd}${(world.game as { over?: boolean }).over ? " (the game is over)" : ""}, its tail to tick ${world.tick}: game events ${events}; stacks moved by a man's hand ${all.length}; pots pushed ${pots.length}`);
    for (const k of KINDS) {
      for (const m of MENS) {
        const mine = all.filter((r) => r.kind === k && r.man === m);
        if (!mine.length) continue;
        const hand = mine.filter((r) => r.steps === "hand");
        console.log(`AWARDRIDE ${m} ${k}: ${mine.length} stacks; a hand's steps ${hand.length}, alone ${mine.filter((r) => r.steps === "alone").length}, none ${mine.filter((r) => r.steps === "none").length}; at the touch bone over ${BONE_MOST_M * 1000} mm: ${hand.filter((r) => !(r.boneMm <= BONE_MOST_M * 1000)).length} (most ${most(hand.map((r) => r.boneMm))}); hold over ${STEPS.touchMostM * 1000} mm: ${hand.filter((r) => !(r.holdMm <= STEPS.touchMostM * 1000)).length} (most ${most(hand.map((r) => r.holdMm))}); rode ${hand.filter((r) => r.rideTicks > 0).length}, ride ticks ${Math.min(...hand.map((r) => r.rideTicks))} to ${Math.max(...hand.map((r) => r.rideTicks))}, on the ride bone over ${BONE_MOST_M * 1000} mm: ${hand.filter((r) => r.rideBoneMm > BONE_MOST_M * 1000).length} (most ${most(hand.map((r) => r.rideBoneMm))}); longest step ${most(mine.map((r) => r.stepMm))} mm, over ${STEPS.stepMostM * 1000} mm: ${mine.filter((r) => r.stepMm > STEPS.stepMostM * 1000 + 0.05).length}`);
      }
    }
    const rideFar = all.filter((r) => r.steps === "hand" && (r.rideBoneMm > BONE_MOST_M * 1000 || !(r.boneMm <= BONE_MOST_M * 1000)));
    for (const r of rideFar.filter((x) => x.man !== "Sal").slice(0, SAY)) console.log(`AWARDRIDE FAR ${say(r)}`);
    for (const r of rideFar.filter((x) => x.man === "Sal" && x.kind === "pot").slice(0, Math.min(SAY, 6))) console.log(`AWARDRIDE FAR ${say(r)}`);
    for (const r of all.filter((x) => x.kind === "take_back").slice(0, SAY)) console.log(`AWARDRIDE BACK ${say(r)}; ${r.back ?? ""}`);
    // IN THE GRIP AND AFTER IT (the lead's B8455: "steps and contact during intentional grip, and distinguish the free slide").
    for (const r of all.filter((x) => x.kind === "take_back" && x.grip).slice(0, SAY)) {
      const g = r.grip!;
      const held = g.filter((x) => x.part === "rides");
      const free = g.filter((x) => x.part === "goes");
      const most = (xs: number[]) => (xs.length ? Math.max(...xs).toFixed(1) : "-");
      const least = (xs: number[]) => (xs.length ? Math.min(...xs).toFixed(1) : "-");
      console.log(`AWARDRIDE GRIP ${r.id} sent ${r.sent}: in the grip ${held.length} ticks (+${held.length ? held[0]!.tick - r.sent : "-"} to +${held.length ? held.at(-1)!.tick - r.sent : "-"}), his action cut ${r.cut === undefined ? "no" : `+${r.cut - r.sent}`}, let go said +${r.letGo - r.sent}; nearest bone least ${least(held.map((x) => x.boneMm))} most ${most(held.map((x) => x.boneMm))} mm, each tick ${held.map((x) => x.boneMm.toFixed(0)).join(" ")}; from the hold ${least(held.map((x) => x.holdMm))} to ${most(held.map((x) => x.holdMm))} mm; longest step in the grip ${most(held.slice(1).map((x) => x.stepMm))} mm, the first step into it ${held.length ? held[0]!.stepMm.toFixed(1) : "-"} mm. FREE SLIDE after it ${free.length} ticks (+${free.length ? free[0]!.tick - r.sent : "-"} to +${free.length ? free.at(-1)!.tick - r.sent : "-"}), longest step ${most(free.map((x) => x.stepMm))} mm, nearest bone at its first tick ${free.length ? free[0]!.boneMm.toFixed(1) : "-"} mm, at rest +${r.rest - r.sent}`);
      const a = r.appr ?? [];
      console.log(`AWARDRIDE APPROACH ${r.id} sent ${r.sent}: ${a.length} ticks of his gesture before the touch (+${a.length ? a[0]!.tick - r.sent : "-"} to +${a.length ? a.at(-1)!.tick - r.sent : "-"}); nearest bone from ${a.length ? a[0]!.boneMm.toFixed(1) : "-"} to ${a.length ? a.at(-1)!.boneMm.toFixed(1) : "-"} mm, every fourth tick ${a.filter((_, i) => i % 4 === 0).map((x) => x.boneMm.toFixed(0)).join(" ")}; the stack drawn off its place before the touch ${most(a.map((x) => x.movedMm))} mm. EXIT: nearest bone on the last tick of the grip ${held.length ? held.at(-1)!.boneMm.toFixed(1) : "-"} mm, on the last tick of the slide ${free.length ? free.at(-1)!.boneMm.toFixed(1) : "-"} mm`);
      console.log(`AWARDRIDE TOTAL ${r.id} sent ${r.sent}: BEFORE ${r.before ?? "-"}. AFTER (at rest) ${r.after ?? "-"}. The table's money in all is the game's on both: ${r.wholeOk === true ? "yes" : "NO"}`);
    }
    const longStep = all.filter((r) => r.stepMm > STEPS.stepMostM * 1000 + 0.05);
    for (const r of longStep.slice(0, SAY)) console.log(`AWARDRIDE LONG STEP ${say(r)}`);
    for (const p of pots) console.log(`AWARDRIDE POT pushed ${p.tick} to ${p.to.join(",")}: the game's pot ${p.game}, stamped "pot" ${p.stamped} (${p.ids.length} pieces); at the dealer's touch his nearest bone to a piece ${p.nearMm.toFixed(1)} mm, to the farthest piece ${p.farMm.toFixed(1)} mm; not at rest in a winner's pile +${LANDED}: ${p.bad.length}${p.bad.length ? " " + p.bad.slice(0, 4).join(" | ") : ""}`);
    console.log(`AWARDRIDE UNDER: stacks drawn leaving from under one still drawn lying: ${[...KINDS].map((k) => `${k} ${under.filter((u) => u.kind === k).length}`).join(", ")}`);
    for (const u of under.slice(0, SAY)) console.log(`AWARDRIDE UNDER ${u.line}`);
    console.log(`AWARDRIDE COUNTS: runs of ticks with the table's count neither the game's of the tick nor of the tick before: ${off.length}; ticks a step late: ${[...SEATS, "the pot"].map((x) => `${x} ${lateTicks[x] ?? 0}`).join(", ")}`);
    if (owedOpen) owedRuns.push({ ...owedOpen, to: -1, ended: "STILL OWED AT THE END OF THE RUN" });
    const nightOver = (world.game as { over?: boolean }).over === true;
    const owedAtEnd = owedAtNightEnd(nightOver, (world.things.owed ?? []).map((r) => ({ n: r.n, kind: String(r.kind), what: String(r.what), stacks: r.stacks, spent: r.spent })), owedStacksOf(world.things));
    console.log(`AWARDRIDE OWED AT THE END: hands the game said ended ${owedEnd.settlements}; ticks the game said a hand started, the ante called or the player's ante paid ${owedEnd.antes}; of them with a row owed that was spent on or before the settlement of the hand before: ${owedEnd.intoAnte.length}${owedEnd.intoAnte.length ? `: ${owedEnd.intoAnte.slice(0, SAY).join(" | ")}` : ""}; the run ends on tick ${world.tick} with the game ${nightOver ? "over" : "NOT over (the ended night is not read on this run)"}; still owed then, of a night that is over: ${owedAtEnd.length}${owedAtEnd.length ? `: ${owedAtEnd.join("; ")}` : ""}; stacks owed on the felt then ${owedStacksOf(world.things)}`);
    // BLOCKED PAYMENTS (the lead's B9348), listed apart: rows owed while the roll of their own spend is in the player's
    // hand after a miss, let go and not lying, stamped anew for the dealer, or its change stamped anew and not lying.
    console.log(`AWARDRIDE BLOCKED PAYMENTS: rows blocked on a tick ${owedEnd.blockedTicks.size}${[...owedEnd.blockedTicks].map(([n, b]) => `: row ${n} from ${b.from} to ${b.to} (${b.ticks} ticks: ${Object.entries(b.how).map(([k, v]) => `${k} ${v}`).join(", ")})`).join("")}; antes of a hand begun with a blocked row ${owedEnd.blockedIntoAnte.length}${owedEnd.blockedIntoAnte.length ? `: ${owedEnd.blockedIntoAnte.join(" | ")}` : ""}; ticks a blocked row's stacks changed with no take said for it ${owedEnd.lockedBroken.length}${owedEnd.lockedBroken.length ? `: ${owedEnd.lockedBroken.slice(0, SAY).join(" | ")}` : ""}`);
    // NO LINGERING AFTER THE RETURN (B9348): a row that was blocked, is blocked no more and is still owed when the read ends.
    const lingering = (world.things.owed ?? []).filter((r) => r.stacks > 0 && owedEnd.blockedTicks.has(r.n) && !blockedPaymentOf(world.things.list as unknown as Piece[], r.spent)).map((r) => `row ${r.n} ${String(r.kind)} "${String(r.what)}" ${r.stacks} stacks spent ${r.spent}: blocked to ${owedEnd.blockedTicks.get(r.n)!.to}, still owed on ${world.tick} (${world.tick - owedEnd.blockedTicks.get(r.n)!.to} ticks on)`);
    console.log(`AWARDRIDE BLOCKED PAYMENTS, AFTER THE RETURN: rows once blocked, blocked no more and still owed at the end of the read ${lingering.length}${lingering.length ? `: ${lingering.join(" | ")}` : ""}; ${[...owedEnd.blockedTicks].map(([n, b]) => { const run = owedRuns.find((o) => o.rows.includes(`row ${n} `) && o.to >= b.to); return `row ${n}: blocked to ${b.to}, ${run ? `its run of owed ticks ends ${run.to} (${run.to - b.to} ticks on): ${run.ended}` : "its run of owed ticks is not ended in the read"}`; }).join("; ")}`);
    const ghosts = ghostAtNightEnd(nightOver, world.things.list as unknown as Piece[]);
    if (process.env.HOLD_LEAVE !== undefined) console.log(`AWARDRIDE HOLD_LEAVE, THE END OF THE READ: tick ${world.tick}; the lamp at 0 from tick ${darkAt}; the night's record ${JSON.stringify((world.things as unknown as { terminal?: unknown }).terminal ?? null)}; things held by a hand ${world.things.list.filter((t) => t && t.heldBy !== null).map((t) => `${t.id} by ${String(t.heldBy)}`).join(", ") || "none"}; hands hold left ${String(world.hands.left.holds)}, right ${String(world.hands.right.holds)}; the game's dollars of You ${String(world.game.view?.seats.You.dollars)}, his money on the felt ${worthOf(moneyOf(world.things, "You"))}`);
    if (process.env.HOLD_LEAVE !== undefined) console.log(`AWARDRIDE HOLD_LEAVE, THE FIRST DARK TICK (B9401): ${darkAt < 0 ? "THE LAMP WAS NOT AT 0 IN THE READ" : `tick ${darkAt}; in a man's hand ${darkFirst!.inMan.join(", ") || "none"}; spent rolls not away ${darkFirst!.spentRolls.join(", ") || "none"}; held by a hand ${darkFirst!.held.join(", ") || "none"}; money of his on a way ${darkFirst!.onWay.join(", ") || "none"}; read ${world.tick - darkAt} ticks past it: ticks any piece of a seat's money or of the pot was not as on that tick ${darkChanged.length}${darkChanged.length ? ` (first ${darkChanged[0]}, last ${darkChanged[darkChanged.length - 1]})` : ""}`}`);
    console.log(`AWARDRIDE GHOSTS AT THE NIGHT'S END: ${nightOver ? `${ghosts.length}${ghosts.length ? `: ${ghosts.join("; ")}` : ""}` : "the game is NOT over at the end of the read (not asked)"}`);
    if (HOLDHAND && process.env.BYHANDS === "1") {
      // THE TWO-HANDED CASE WAS PLAYED (not a pass by a night in which it never came): he folded, the left hand held
      // his roll when the game broke it, still held it when the game said the hand ended and when it said the next
      // one began, and (unless HOLD_NEVER=1) let it go after that.
      const H = holdHand;
      const again = salDid.filter((d) => d.action === "break a roll" && d.since > Math.max(H.laidTick, H.broke));
      console.log(`AWARDRIDE HOLDHAND "${HOLDHAND}": folded on his turn of tick ${H.foldTick}; the left hand held his roll from tick ${H.tookTick}; presses of shop.buy on ticks ${H.presses.join(", ") || "NONE"}; the game broke the roll on tick ${H.broke}; the hand raised it from +${H.lookTick - H.broke}; the hand ended +${H.handEnded - H.broke} (${H.heldAtEnd}); the next ${H.nextAnteKind || "ante NOT REACHED"} +${H.nextAnte - H.broke} (${H.heldAtAnte}); the left hand let it go ${H.laidTick < 0 ? "NEVER in the read" : `+${H.laidTick - H.broke}`}; the dealer's "break a roll" after that: ${again.map((d) => `since +${d.since - H.broke} until +${d.until - H.broke}`).join("; ") || "NONE"}; the read ends on tick ${world.tick} in the phase "${H.phase}"`);
      expect.soft(H.broke, "HOLDHAND: the game broke his roll while his left hand held it").toBeGreaterThan(0);
      expect.soft([H.handEnded > H.broke, H.heldAtEnd], "HOLDHAND: the hand ended after the break with the roll still in his left hand").toEqual([true, `left holds ${H.roll}`]);
      expect.soft([H.nextAnte > H.handEnded, H.heldAtAnte], "HOLDHAND: the next hand began with the roll still in his left hand").toEqual([true, `left holds ${H.roll}`]);
      if (process.env.HOLD_NEVER !== "1") {
        expect.soft(H.phase, "HOLDHAND: he let the roll go after the next hand began").toBe("laid");
        expect.soft(H.laidTick).toBeGreaterThan(H.nextAnte);
        expect.soft(again.length, "HOLDHAND: a fresh \"break a roll\" of the dealer's after he let it go").toBeGreaterThan(0);
        const roll = world.things.list.find((t) => t && t.id === H.roll)!;
        expect.soft([roll.where, moneySpotOf(roll)], "HOLDHAND: the spent roll is away at the end of the read").toEqual(["away", "gone"]);
      }
      // LAID OUT OF THE DEALER'S REACH (LAY_AT; the lead's B9355, B9380, B9504: "bounded proof with positive and
      // negative controls"). Positive: with his reach read (no REACH_OFF) the table marks the roll, it goes to its
      // place in no hand, lies and is stamped anew, in that order, no later than OUT_OF_REACH_MOST_TICKS after the
      // left hand let it go. LAY_REACHED=1: a place given as within his reach (no mark is asked). Negative,
      // REACH_OFF=1: nothing is marked (the run is red by the roll and the change that never come: above and below).
      if (process.env.LAY_AT && process.env.HOLD_NEVER !== "1") {
        const B = H.back;
        const rel = (t: number) => (t < 0 ? "NEVER" : `+${t - H.laidTick}`);
        console.log(`AWARDRIDE HOLDHAND LAY_AT ${process.env.LAY_AT}${process.env.REACH_OFF === "1" ? " REACH_OFF" : ""}: from the tick the left hand let it go (${H.laidTick}): marked out of the dealer's reach ${rel(B.marked)}, left for its place ${rel(B.left)} (rule "${B.rule}"), lay again ${rel(B.lay)}, stamped anew ${rel(B.again)}; on its way ${B.ticks} ticks, in a hand on ${B.inHand} of them, its longest step ${(B.stepMost * 1000).toFixed(1)} mm; the cap ${OUT_OF_REACH_MOST_TICKS} ticks`);
        if (process.env.REACH_OFF === "1") expect.soft([B.marked, B.left], "LAY_AT with REACH_OFF=1 (negative control): no reading of his reach, the table marks nothing and sends nothing back").toEqual([-1, -1]);
        else if (process.env.LAY_REACHED !== "1") {
          expect.soft([B.marked > H.laidTick, B.left > B.marked, B.lay > B.left, B.again > B.lay], "LAY_AT out of his reach: marked after the let go, then left for its place, then lay again, then stamped anew").toEqual([true, true, true, true]);
          expect.soft(B.inHand, "LAY_AT out of his reach: ticks a hand held the roll on its way back").toBe(0);
          expect.soft(B.again < 0 ? Infinity : B.again - H.laidTick, "LAY_AT out of his reach: ticks from the left hand's let go to the roll stamped anew (the hard cap, B9380)").toBeLessThanOrEqual(OUT_OF_REACH_MOST_TICKS);
        }
      }
    }
    if (LATEBUY) {
      const shop = (world as unknown as { shop: { orders: unknown[]; bought: unknown[]; held: unknown[]; serve?: unknown } }).shop;
      const rows = [...late.rows.values()];
      console.log(`AWARDRIDE LATEBUY "${LATEBUY}": ${late.pressed < 0 ? `NOT PRESSED (the round ${LATE_ROUND} of a hand from ${LATE_HAND} on was never held ${LATE_AFTER} ticks; armed and passed ${late.skipped})` : `pressed on tick ${late.pressed}, hand ${late.hand}, round ${late.round} (${LATE_AFTER} ticks after the game said it begun); the player's stacks then, the game ${late.youBefore}, the table ${late.tableBefore}`}`);
      if (late.pressed >= 0) {
        console.log(`AWARDRIDE LATEBUY spent to the house from the press on: ${late.spent.map((x) => `tick ${x.tick} (+${x.tick - late.pressed}) "${x.what}" ${x.stacks} stacks`).join("; ") || "NOTHING"}`);
        console.log(`AWARDRIDE LATEBUY rows owed that were spent from the press on: ${rows.map((r) => `row ${r.n} ${r.kind} "${r.what}" ${r.stacksFirst} stacks spent ${r.spent}, first read ${r.first}, ${r.gone < 0 ? `STILL ${r.stacks} OWED at the end of the read` : `taken by tick ${r.gone} (+${r.gone - r.spent})`}`).join("; ") || "none"}`);
        console.log(`AWARDRIDE LATEBUY the hand: ${late.handEnded < 0 ? "NOT ENDED in the read" : `ended on tick ${late.handEnded} (+${late.handEnded - late.pressed}); owed then: ${late.atHandEnd}`}; the next ante: ${late.nextAnte < 0 ? "NOT REACHED in the read" : `tick ${late.nextAnte} "${late.nextAnteKind}"; rows owed then: ${lateSay(late.atNextAnte)}; stacks owed on the felt ${late.owedAtNextAnte}; the player's stacks, the game ${late.youAtNextAnte}, the table ${late.tableAtNextAnte} (less what is owed ${late.tableAtNextAnte - late.owedAtNextAnte})`}`);
        console.log(`AWARDRIDE LATEBUY the order: bought by the shop's list ${late.boughtAt < 0 ? "NOT in the read" : `on tick ${late.boughtAt} (+${late.boughtAt - late.pressed})`}; at the end of the read (tick ${world.tick}, the game ${nightOver ? "over" : "NOT over"}): bought ${shop.bought.length}, orders that wait ${shop.orders.length}, held ${shop.held.length}, a serve ${shop.serve ? "under way" : "none"}; rows owed ${lateSay(lateRows().filter((r) => r.stacks > 0))}; stacks owed on the felt ${owedStacksOf(world.things)}`);
      }
      // No green by skipping: the order must be pressed, paid once, its hand played out, the next ante and the night's end read.
      expect.soft(late.pressed, "LATEBUY: the tick the order was pressed in a stable late round of a played hand").toBeGreaterThan(0);
      expect.soft(late.spent.filter((x) => x.what === late.spent[0]?.what).length, "LATEBUY: times the game said that price spent to the house (one order, one charge)").toBe(1);
      expect.soft(late.handEnded, "LATEBUY: the tick the hand of the order ended").toBeGreaterThan(late.pressed);
      expect.soft(late.nextAnte, "LATEBUY: the tick of the next ante after that hand").toBeGreaterThan(late.handEnded);
      expect.soft(late.atNextAnte.filter((r) => r.spent <= late.handEnded).map((r) => `row ${r.n} ${r.kind} "${r.what}" ${r.stacks} stacks spent ${r.spent}`), "LATEBUY: rows still owed at the next ante that were spent on or before the hand's end").toEqual([]);
      expect.soft(late.tableAtNextAnte - late.owedAtNextAnte, "LATEBUY: the player's money on the felt less what is owed, at the next ante, is the game's").toBe(late.youAtNextAnte);
      expect.soft(nightOver, "LATEBUY: the night is read to its end (MOST_TICKS too few is no pass)").toBe(true);
      expect.soft(rows.filter((r) => r.gone < 0).map((r) => `row ${r.n} "${r.what}" ${r.stacks} stacks`), "LATEBUY: rows of the order's money still owed at the end of the read").toEqual([]);
      expect.soft([shop.orders.length, shop.held.length, shop.serve ? 1 : 0, late.boughtAt > 0], "LATEBUY: at the end of the read, orders that wait, held, a serve under way, and the order bought").toEqual([0, 0, 0, true]);
    }
    for (const o of owedRuns.slice(0, SAY)) console.log(`AWARDRIDE OWED ticks ${o.from} to ${o.to < 0 ? "the end" : o.to}${o.to < 0 ? "" : ` (${o.to - o.from + 1})`}: at its first tick You table ${o.table}, owed ${o.owed}, game ${o.game}: ${o.rows}; ticks the table less what is owed is not the game's ${o.wrong}; ${o.ended}`);
    console.log(`AWARDRIDE OWED: runs of ticks with money owed and not taken ${owedRuns.length}; ticks in them the table less what is owed is not the game's: ${owedWrong.length}${owedWrong.length ? `: ${owedWrong.slice(0, 6).join("; ")}` : ""}`);
    console.log(`AWARDRIDE COUNTS LESS WHAT IS OWED: runs of ticks with the table's count neither the game's nor the game's and exactly the stacks owed: ${bare.length}${bare.length ? `: ${bare.slice(0, SAY).map((o) => `${o.seat} ${o.from} to ${o.to}: table ${o.table}, owed ${o.owed}, game ${o.game}`).join("; ")}` : ""} (of the ${off.length} runs below; those not here are owed to the stack on every tick)`);
    for (const o of off.slice(0, SAY)) console.log(`AWARDRIDE COUNT OFF ${o.seat} ticks ${o.from} to ${o.to} (${o.to - o.from + 1}): table ${o.table}, game ${o.game}`);

    if (MOUSEBUY) {
      const shop = (world as unknown as { shop: { orders: unknown[]; bought: unknown[]; held: unknown[]; serve?: unknown; card?: { dollars?: number } } }).shop;
      const game = world.game.view as { seats?: Record<string, { stacks?: number }> } | undefined;
      console.log(`AWARDRIDE MOUSEBUY END: tick ${world.tick}; the game's stacks of the player ${String(game?.seats?.You?.stacks)}; the card says $${String(shop.card?.dollars)}; bought ${shop.bought.length}; orders that wait ${shop.orders.length}: ${JSON.stringify(shop.orders).slice(0, 400)}; held ${JSON.stringify(shop.held).slice(0, 200)}; serve ${JSON.stringify(shop.serve ?? null).slice(0, 300)}`);
    }
    // By the mouse's buys alone no pot is pushed (he lays no ante): the run is read for the roll, not for a pot.
    if (!MOUSEBUY) expect(pots.length, "pots pushed").toBeGreaterThan(0);
    // THE AWARD: what is stamped is the pot, whole, and it lies with a winner.
    // A shared pot: each winner's even share, and what cannot be shared stays (the game's rule, game.ts pushPot).
    const whole = (p: { game: number; to: string[] }) => Math.floor(p.game / Math.max(1, p.to.length)) * p.to.length;
    // None of the run's pots is left out: the tail runs until each is judged. One the tail could not reach is said
    // and is red.
    const cutOff = pots.filter((p) => !p.checked && !(TIE.length && p.to.length < 2));
    for (const p of cutOff) console.log(`AWARDRIDE POT pushed ${p.tick} NOT JUDGED: the run and its tail end at tick ${world.tick}`);
    const unrested = all.filter((r) => r.rest < 0);
    for (const r of unrested.slice(0, SAY)) console.log(`AWARDRIDE NOT AT REST when the tail ends (tick ${world.tick}): ${say(r)}`);
    // AN OWNER'S OWN BREAK, PRINTED ONLY (the lead's B9120 and B9135, Dec 16, 2026: "distinguish an owner's own break
    // from a dealer carry ... only if rules + observed table/reach confirm an in-place break, not by seed. Keep strict
    // touch/bone, require ownership, real action, exact exchange and no jump. Do not waive existing dealer carry or
    // change that assertion. Keep diagnostic separate"). Nothing is asked here and no assertion reads it: the rows
    // below are still in the dealer's assertion as they were. An own break is read from the table's own mark alone
    // (`mvOwn`, written by money.ts on the break's tick), never from a seed or a tick.
    const ownRolls = all.filter((r) => r.kind === "roll_in" && r.own);
    for (const r of ownRolls) {
      const o = r.own!;
      const held = (r.grip ?? []).filter((x) => x.part === "rides");
      const mates = all.filter((x) => x !== r && x.own && x.man === r.man && x.own.tick === o.tick);
      const out = mates.filter((x) => x.kind === "change_out" || x.own!.fromHand);
      const lay = mates.filter((x) => !out.includes(x));
      const worth = Math.round(config.game.rollValue / config.game.stackValue);
      const mostOf = (xs: number[]) => (xs.length ? Math.max(...xs).toFixed(1) : "-");
      console.log(`AWARDRIDE OWN BREAK ${r.id} sent ${r.sent} (the table's mark: broken on ${o.tick}): OWNERSHIP the stamp's man ${r.man}, the roll's owner ${String(o.owner)}, the dealer ${r.man === "Sal" ? "YES" : "no"}: ${r.man === o.owner && (r.man !== dealerMan || isDealerOwnPiece(r, dealerMan)) ? "his own" : "NOT HIS OWN"}; ACTION ${r.stampAlone ? "ALONE (he did not begin it)" : `his own, written +${r.stampKnown === undefined ? "-" : r.stampKnown - r.sent}, since +${Number(r.stampSince) - r.sent}`}, steps ${r.steps}; TOUCH +${r.touch - r.sent}, bone at the touch ${r.boneMm.toFixed(1)} mm (${r.boneAt}), let go +${r.letGo - r.sent}, in the grip ${held.length} ticks, bone most ${mostOf(held.map((x) => x.boneMm))} mm (the bar ${BONE_MOST_M * 1000}); IN PLACE: the stamp's from to where the mark says it lay ${(dist(r.from, o.lay) * 1000).toFixed(1)} mm, carried in the grip ${held.length >= 2 ? (dist(held[0]!.at, held.at(-1)!.at) * 1000).toFixed(1) : "-"} mm, its longest drawn step ${r.stepMm.toFixed(1)} mm; EXCHANGE: stacks out of it ${out.length} (change_out ${out.filter((x) => x.kind === "change_out").length}, of his push ${out.filter((x) => x.kind !== "change_out").length}), the roll's worth ${worth}: ${out.length === worth ? "exact" : "NOT EXACT"}; other stacks of the push that lay ${lay.length}; rest: owner ${String(r.restOwner)}, spot ${String(r.restSpot)}`);
      // THE RAW TRACE of the roll (the lead's B9139: "the raw trace for the 53.8 mm nearest point, its neighboring ticks and how it relates to the grip"): each tick his gesture comes to it and each tick it is drawn in his grip.
      const mmOf = (a: readonly number[]) => `(${a.map((q) => (q * 1000).toFixed(1)).join(", ")})`;
      console.log(`AWARDRIDE OWN BREAK TRACE ${r.id}, EVERY TICK FROM 10 BEFORE THE TOUCH TO 6 PAST THE LET GO (tick: part, his nearest bone mm and which, off where it lay mm${""}): ${(r.ownTrace ?? []).filter((x) => x.tick >= r.touch - 10 && x.tick <= r.letGo + 6).map((x) => `+${x.tick - r.sent}: ${x.hidden ? "NOT DRAWN" : x.part}, ${x.boneMm.toFixed(1)} ${x.boneAt}, ${(dist(x.at, o.lay) * 1000).toFixed(1)}`).join("; ") || "-"}`);
      // THE SEPARATION OF THE NEW PIECES on the first tick all of them are drawn: each one's place from where the roll lay, and the nearest two of them (one stack is 6 mm thick: 6 mm apart upward is one lying on the other).
      const firstAll = Math.max(...out.map((x) => (x.ownTrace ?? []).find((y) => !y.hidden)?.tick ?? Infinity));
      const atFirst = out.map((x) => ({ id: x.id, at: (x.ownTrace ?? []).find((y) => y.tick === firstAll)?.at })).filter((x): x is { id: string; at: Vec3 } => !!x.at);
      let nearPair = "-", nearMm = Infinity;
      for (let i = 0; i < atFirst.length; i++) for (let j = i + 1; j < atFirst.length; j++) { const a2 = atFirst[i]!, b2 = atFirst[j]!; const m = dist(a2.at, b2.at) * 1000; if (m < nearMm) { nearMm = m; nearPair = `${a2.id} and ${b2.id}: ${m.toFixed(1)} mm (flat ${(Math.hypot(a2.at[0] - b2.at[0], a2.at[2] - b2.at[2]) * 1000).toFixed(1)}, up ${(Math.abs(a2.at[1] - b2.at[1]) * 1000).toFixed(1)})`; } }
      console.log(`AWARDRIDE OWN BREAK SEPARATION ${r.id}: the roll last drawn +${((r.ownTrace ?? []).filter((x) => !x.hidden).at(-1)?.tick ?? NaN) - r.sent}; all ${out.length} pieces first drawn together +${firstAll - r.sent}${atFirst.length === out.length ? "" : ` (ONLY ${atFirst.length} READ)`}: ${atFirst.map((x) => `${x.id} ${mmOf(x.at)}, ${(dist(x.at, o.lay) * 1000).toFixed(1)} mm from where the roll lay`).join("; ")}; the nearest two ${nearPair}`);
      // THE FOOT, A THIRD PROP, THE PUBLIC ACTION (the lead's B9144: "Verify the foot of the five stacks, no pop through a third prop, matching public action").
      const half = kindOf("stack").size[1] / 2, rollHalf = kindOf("roll").size[1] / 2;
      const foot = Math.min(...atFirst.map((x) => x.at[1])) - half, top = Math.max(...atFirst.map((x) => x.at[1])) + half;
      const lastOf = (x: Row) => (x.ownTrace ?? []).filter((y) => !y.hidden).at(-1);
      console.log(`AWARDRIDE OWN BREAK FOOT ${r.id}: the felt ${(TABLE_AT.feltY * 1000).toFixed(1)} mm; the roll lay from ${((o.lay[1] - rollHalf) * 1000).toFixed(1)} to ${((o.lay[1] + rollHalf) * 1000).toFixed(1)}; the ${atFirst.length} stacks first drawn (+${firstAll - r.sent}) from ${(foot * 1000).toFixed(1)} to ${(top * 1000).toFixed(1)}: their foot ${((foot - (o.lay[1] - rollHalf)) * 1000).toFixed(1)} mm over the roll's foot (what is under it: the UNDER lines), their top ${((o.lay[1] + rollHalf - top) * 1000).toFixed(1)} mm under the roll's top`);
      // WHAT THE STACKS STAND ON (wrist_guide_builder, 1:36 PM MT Dec 16: "The 746 foot was on an edge of the lying paid
      // .1, NOT air", and the THIRD PROP line below does not read a thing of this same break). The other stacks of his
      // push that lay, on the tick the stacks out of the roll are first drawn: where each is against the column, whether
      // the two outlines meet in the flat (things.ts, stacksMeet), and its top against the column's foot.
      const colAt = atFirst[0];
      const colYaw = out[0] ? (out[0].ownTrace ?? []).find((y) => y.tick === firstAll)?.yaw ?? NaN : NaN;
      for (const x of lay) {
        const y = (x.ownTrace ?? []).find((z) => z.tick === firstAll);
        if (!y || !colAt) { console.log(`AWARDRIDE OWN BREAK UNDER ${r.id}: ${x.id} (${x.kind}) NOT READ on +${firstAll - r.sent}`); continue; }
        const meet = stacksMeet(colAt.at[0], colAt.at[2], colYaw, y.at[0], y.at[2], y.yaw);
        console.log(`AWARDRIDE OWN BREAK UNDER ${r.id}: ${x.id} (${x.kind}, of this break, lay; ${y.hidden ? "NOT DRAWN" : y.part}) on +${firstAll - r.sent} at ${mmOf(y.at)} turned ${(y.yaw * 180 / Math.PI).toFixed(1)} deg; the column at (${(colAt.at[0] * 1000).toFixed(1)}, ${(colAt.at[2] * 1000).toFixed(1)}) turned ${(colYaw * 180 / Math.PI).toFixed(1)} deg: middles ${(Math.hypot(y.at[0] - colAt.at[0], y.at[2] - colAt.at[2]) * 1000).toFixed(1)} mm apart in the flat, outlines ${meet ? "MEET" : "do not meet"}; its top ${((y.at[1] + half) * 1000).toFixed(1)} mm, the column's foot ${(foot * 1000).toFixed(1)} mm: ${meet ? (Math.abs(foot - (y.at[1] + half)) < 0.0005 ? "the column stands on it where they meet" : foot < y.at[1] + half ? `THE COLUMN IS ${(((y.at[1] + half) - foot) * 1000).toFixed(1)} mm IN IT` : `${((foot - (y.at[1] + half)) * 1000).toFixed(1)} mm of air between`) : "not under the column"}`);
      }
      if (lay.length === 0) console.log(`AWARDRIDE OWN BREAK UNDER ${r.id}: no other stack of his push lay`);
      // (The same question over the 60 ticks: a stack out of the roll drawn IN another stack of this break that lay, outlines meeting and more than 1 mm deep.)
      const inMate: string[] = [];
      for (const x of out) for (const y of x.ownTrace ?? []) { if (y.hidden) continue; for (const l of lay) { const z = (l.ownTrace ?? []).find((q) => q.tick === y.tick); if (z && !z.hidden && stacksMeet(y.at[0], y.at[2], y.yaw, z.at[0], z.at[2], z.yaw) && Math.abs(y.at[1] - z.at[1]) < 2 * half - 0.001) inMate.push(`${x.id} +${y.tick - r.sent} in ${l.id} ${((2 * half - Math.abs(y.at[1] - z.at[1])) * 1000).toFixed(1)} mm`); } }
      console.log(`AWARDRIDE OWN BREAK IN ITS OWN ${r.id}: ticks a stack out of the roll is drawn in another stack of this break that lay, over the 60 ticks: ${inMate.length}${inMate.length ? `: ${inMate.slice(0, 8).join("; ")}` : ""}`);
      const props = [r, ...out].flatMap((x) => (x.ownTrace ?? []).filter((y) => y.inProp !== "").map((y) => `${x.id} +${y.tick - r.sent} in ${y.inProp}`));
      console.log(`AWARDRIDE OWN BREAK THIRD PROP ${r.id}: ticks the roll or a stack out of it is drawn in another thing on the table that is not of this break, over the 60 ticks from the send: ${props.length}${props.length ? `: ${props.slice(0, 8).join("; ")}` : ""}`);
      // Asked (softly, with the exchange below) of the things that are no stack; a stack is the wrist's builder's to ask.
      for (const x of [r, ...out]) for (const y of x.ownTrace ?? []) for (const g of y.inProp === "" ? [] : y.inProp.split("), ")) if (!g.startsWith("stack.")) ownProps.push(`${x.id} +${y.tick - r.sent} in ${g.split(" ")[0]}`);
      const acts: string[] = [];
      for (const y of r.ownTrace ?? []) if (acts.at(-1)?.split(" from +")[0] !== y.act) acts.push(`${y.act} from +${y.tick - r.sent}`);
      console.log(`AWARDRIDE OWN BREAK PUBLIC ${r.id}: what the game says from 2 ticks before the send to the let go: ${said.filter((h) => h.tick >= r.sent - 2 && h.tick <= r.letGo).map((h) => `${h.kind} ${h.tick - r.sent >= 0 ? "+" : ""}${h.tick - r.sent}`).join(", ") || "nothing"}; the action written on the roll "${String(r.ownAct ?? "-")}"; his action as drawn, by its first tick: ${acts.join(", ") || "-"}; where each stack out of it is last read within 60 ticks: ${out.map((x) => { const l = lastOf(x); return l ? `${x.id} ${l.part} +${l.tick - r.sent} ${(dist(l.at, o.lay) * 1000).toFixed(0)} mm off` : `${x.id} -`; }).join("; ")}`);
      for (const x of out) console.log(`AWARDRIDE OWN BREAK TRACE ${x.id} ${x.kind}, EVERY TICK FROM THE ROLL'S TOUCH TO 8 PAST ITS LET GO (tick: part, his nearest bone mm, off where the roll lay mm): ${(x.ownTrace ?? []).filter((y) => y.tick >= r.touch && y.tick <= r.letGo + 8).map((y) => `+${y.tick - r.sent}: ${y.hidden ? "NOT DRAWN" : y.part}, ${y.boneMm.toFixed(1)}, ${(dist(y.at, o.lay) * 1000).toFixed(1)}`).join("; ") || "-"}`);
      console.log(`AWARDRIDE OWN BREAK TRACE ${r.id}, IN THE GRIP AND AFTER (tick: part, his nearest bone mm, his hold point from it mm, its step mm, drawn at): ${(r.grip ?? []).map((x) => `+${x.tick - r.sent}: ${x.part}, ${x.boneMm.toFixed(1)}, ${x.holdMm.toFixed(1)}, ${x.stepMm.toFixed(1)}, ${mmOf(x.at)}`).join("; ") || "-"}`);
      for (const x of out) console.log(`AWARDRIDE OWN BREAK PIECE ${x.id} ${x.kind} sent ${x.sent}: its stamp's from ${(dist(x.from, o.lay) * 1000).toFixed(1)} mm from where the roll lay; touch +${x.touch - x.sent} (the roll's let go +${r.letGo - r.sent}), bone at the touch ${x.boneMm.toFixed(1)} mm, on its ride most ${x.rideBoneMm.toFixed(1)} mm; longest drawn step ${x.stepMm.toFixed(1)} mm (the bar ${STEPS.stepMostM * 1000}); rest +${x.rest - x.sent} owner ${String(x.restOwner)}, spot ${String(x.restSpot)}`);
    }
    console.log(`AWARDRIDE OWN BREAKS: roll sends with the table's mark of a man's own break ${ownRolls.length} (printed only, and before every assertion of this file so that no other red hides it; still in the dealer's assertion below)`);
    // EVERY ROLL OF A MAN'S THE TABLE TOOK OUT OF HIS MONEY (B9172, the wrist's builder, 1:46 PM MT Dec 16: "Seed 4 and
    // seed 1 ARE roll breaks despite no mvOwn ... Need to count rolls switching spot pile->gone + fresh change even when
    // unsupported"). Printed; one with no mark is the table's old way (the roll alone to his hold point, the stacks
    // made there): OPEN, never a pass, and judged by the men's "no bone" assertion below as it was.
    for (const g of ownGone) console.log(`AWARDRIDE OWN BREAK ${g.marked ? "REGISTERED" : "UNREGISTERED (no hand's move for it: OPEN, not a pass)"} ${g.id} out of ${g.seat}'s money on tick ${g.tick}${g.marked ? `, his stacks lying then ${String(g.lying)}` : ""}; made on that tick ${g.made.length}: ${g.made.join("; ") || "-"}; his stacks that lay, stamped on that tick ${g.stamped.length}: ${g.stamped.join("; ") || "-"}`);
    console.log(`AWARDRIDE OWN BREAKS OF THE MEN: rolls taken out of a man's money ${ownGone.length}; with the table's mark ${ownGone.filter((g) => g.marked).length}; with none ${ownGone.filter((g) => !g.marked).length}${ownGone.some((g) => !g.marked) ? `: ${ownGone.filter((g) => !g.marked).map((g) => `${g.id} tick ${g.tick}`).join(", ")}` : ""}`);
    // THE STATIONARY EXCHANGE, ASKED ON ITS OWN ROUTE (the lead's B9160, Dec 16, 2026: "write the distinct positive
    // stationary exchange test ... keep the existing dealer guard intact on its own route. Four steps at 746 with
    // sustained hand support, physical touch, no overlap and no instant unsupported hover are acceptable for
    // gameplay only; not a visual signoff"; B9144: "matching public action ... exchange"). Asked softly and only of a
    // roll with the table's mark, read from the table's own state (`ownPieces`, `ownSeen`); the dealer's assertions
    // below still read the same rows as they did and are not changed. What is asked here is the TABLE's part (the
    // wrist's builder's tests ask the hand's: the ticks it stands, the corner it stands on, the pad's pressure):
    //   OWNER   the stamp's man is the roll's owner. Sal needs the original stamp and matching debit of his payment;
    //   ACTION  the action written on the roll is the action he is drawn in on every tick the roll is shown from its
    //           writing on, and each piece carries that same action;
    //   EXACT   the stacks out of the roll are as many as the roll is worth, each stamped out of his hand;
    //   ONE     no tick shows the roll and a stack out of it together, and none between the roll's last tick and the
    //           stacks' first shows neither;
    //   STILL   the roll is drawn where it lay on every tick it is shown (it is exchanged in place, not carried);
    //   PLACE   each stack out of it is first shown inside the roll's own height, its middle no farther in the flat
    //           from the roll's than the roll's half diagonal;
    //   STEP    no piece is drawn over 60 mm in a tick;
    //   PROP    no piece is drawn in a thing on the table that is no stack and not of this break (the listing's THIRD
    //           PROP line; stacks are the wrist's builder's);
    //   PAIRS   after its let go no stack of the break is drawn in another of it (below, OWN BREAK PAIRS).
    const ownFaults: string[] = [];
    const ownPairsGrip: string[] = [];
    const ownPairsFree: string[] = [];
    let ownPairsRead = 0, ownPairsOver = 0;
    {
      const worth = Math.round(config.game.rollValue / config.game.stackValue);
      const rollSize = kindOf("roll").size, stackSize = kindOf("stack").size;
      for (const x of ownProps) ownFaults.push(`PROP ${x}`);
      const ticks = [...ownSeen.keys()].sort((a, b) => a - b);
      const breaks = [...new Set([...ownPieces.values()].map((o) => `${o.man}|${o.own}`))];
      for (const b of breaks) {
        const [man, ownS] = b.split("|") as [string, string];
        const own = Number(ownS);
        const mine = [...ownPieces.entries()].filter(([, o]) => o.man === man && o.own === own);
        const rollE = mine.find(([, o]) => o.kind === "roll");
        const outE = mine.filter(([, o]) => o.kind === "stack" && o.fromHand);
        const tag = `${man}'s own break on ${own}`;
        if (!rollE) { ownFaults.push(`${tag}: NO ROLL carries its mark`); continue; }
        const [rollKey, roll] = rollE;
        const seenOf = (key: string) => ticks.map((t) => ({ tick: t, x: ownSeen.get(t)!.find((y) => y.key === key) })).filter((y): y is { tick: number; x: NonNullable<typeof y.x> } => !!y.x);
        const rollSeen = seenOf(rollKey).filter((y) => !y.x.hidden);
        const rollLast = rollSeen.at(-1)?.tick ?? -1;
        const outSeen = outE.map(([key, o]) => ({ o, seen: seenOf(key).filter((y) => !y.x.hidden) }));
        const outFirst = Math.min(...outSeen.map((x) => x.seen[0]?.tick ?? Infinity));
        // OWNER
        if (roll.owner !== null && roll.owner !== man) ownFaults.push(`${tag}: OWNER the stamp's man ${man}, the roll's owner ${String(roll.owner)}`);
        if (man === dealerMan) {
          const stamp = rows.get(`${roll.id}@${own}`);
          if (!stamp || !isDealerOwnPiece(stamp, dealerMan) || stamp.ownAct !== roll.act || roll.moveKind !== "roll_in") {
            ownFaults.push(`${tag}: OWNER not Sal's original roll and payment`);
          }
          const loose = mine.filter(([, o]) => o.kind === "stack" && !o.fromHand);
          const paid = mine.filter(([, o]) => o.kind === "stack" && o.moveKind === roll.act).map(([, o]) => o.id);
          const kept = mine.filter(([, o]) => o.kind === "stack" && o.moveKind === "change_out").map(([, o]) => o.id);
          const payment = ownPayments.get(own);
          const shape = roll.act === "call" ? loose.length === 1 && paid.length === worth + 1 && !kept.length :
            roll.act === "ante" ? !loose.length && paid.length === 1 && kept.length === worth - 1 :
            roll.act === "raise" && loose.length <= 1 && (paid.length === worth - 1 || (loose.length === 1 && paid.length === worth) ||
              // HIS RAISE OF TWO WITH ONE LYING (the lead's B10937, Dec 17, 2026: "the genuine 2 stack payment with one
              // lying, worth 5, one roll plus 1 loose debited and 4 distinct matching returns"): this one shape and no
              // other. Paid 1 or 3, none loose, or 3 of change is a fault as before (distinct and matching: below).
              (worth === 5 && loose.length === 1 && paid.length === 2 && kept.length === 4));
          const traces = all.filter((r) => r.own?.tick === own && r.man === man);
          const tracked = (id: string, kind: string) => traces.filter((r) => r.id === id && r.kind === kind && r.ownAct === roll.act).length === 1;
          if (!shape || !payment || mine.length !== worth + loose.length + 1 || traces.length !== mine.length ||
              new Set([...paid, ...kept]).size !== worth + loose.length || paid.length + kept.length !== worth + loose.length ||
              !loose.every(([, o]) => paid.includes(o.id)) || !paid.every((id) => tracked(id, roll.act)) || !kept.every((id) => tracked(id, "change_out"))) {
            ownFaults.push(`${tag}: PAYMENT ${roll.act} loose ${loose.length}, paid ${paid}, kept ${kept}, stamps ${traces.length}, transfer ${!!payment}`);
          } else {
            const { before, after, fresh, debits } = payment;
            const same = (a: string[], b: string[]) => [...a].sort().join("|") === [...b].sort().join("|");
            const amount = paid.length * config.game.stackValue;
            const spent = [roll.id, ...loose.map(([, o]) => o.id)];
            const delta = [before.game - after.game, before.table - after.table, after.pot - before.pot, after.middle - before.middle];
            if (debits.length !== 1 || debits[0]!.action !== roll.act || debits[0]!.amount !== amount || delta.some((n) => n * config.game.stackValue !== amount) ||
                before.game !== before.table || before.pot !== before.middle ||
                !same([...before.ids, ...kept], [...after.ids, ...spent]) || !same(after.inPot, [...before.inPot, ...paid]) ||
                !same(fresh, outE.map(([, o]) => o.id))) ownFaults.push(`${tag}: PAYMENT ${JSON.stringify(payment)} paid ${paid.join(",")}`);
            console.log(`AWARDRIDE SAL ${roll.act.toUpperCase()} ${own}: debit ${debits.map((d) => d.amount)}, game/felt/pot/felt pot deltas ${delta}, spent ${spent}, paid ${paid}, kept ${kept}, new ${fresh}`);
          }
        }
        if (!roll.id.startsWith(`roll.${man}.`)) ownFaults.push(`${tag}: OWNER ${roll.id} is not a roll of ${man}'s`);
        // ACTION
        const actTicks = rollSeen.filter((y) => roll.act !== "" && y.x.act !== roll.act && y.tick > own + 1);
        if (roll.act === "") ownFaults.push(`${tag}: ACTION none was written on the roll`);
        const wrote = seenOf(rollKey).find((y) => y.x.act === roll.act)?.tick ?? -1;
        const actOff = actTicks.filter((y) => y.tick >= wrote);
        if (actOff.length) ownFaults.push(`${tag}: ACTION "${roll.act}" is written on the roll and he is drawn in "${actOff[0]!.x.act}" on ${actOff.length} ticks it is shown from +${wrote - own} on (first +${actOff[0]!.tick - own})`);
        const otherAct = mine.filter(([, o]) => o.act !== roll.act);
        if (otherAct.length) ownFaults.push(`${tag}: ACTION pieces with another action than the roll's "${roll.act}": ${otherAct.map(([, o]) => `${o.id} "${o.act}"`).join(", ")}`);
        // EXACT
        if (outE.length !== worth) ownFaults.push(`${tag}: EXACT ${outE.length} stacks out of his hand for a roll worth ${worth}`);
        // ONE
        const both = ticks.filter((t) => rollSeen.some((y) => y.tick === t) && outSeen.some((x) => x.seen.some((y) => y.tick === t)));
        if (both.length) ownFaults.push(`${tag}: ONE the roll and a stack out of it are both shown on ${both.length} ticks (first +${both[0]! - own})`);
        const gap = Number.isFinite(outFirst) && rollLast >= 0 ? outFirst - rollLast - 1 : NaN;
        if (!(gap === 0)) ownFaults.push(`${tag}: ONE the roll is last shown +${rollLast - own} and a stack out of it first +${outFirst - own}: ${Number.isFinite(gap) ? `${gap} ticks with neither` : "never both read"}`);
        // STILL
        const moved = rollSeen.filter((y) => dist(y.x.at, roll.lay) > 1e-6);
        if (moved.length) ownFaults.push(`${tag}: STILL the roll is drawn off where it lay on ${moved.length} ticks (most ${(Math.max(...moved.map((y) => dist(y.x.at, roll.lay))) * 1000).toFixed(1)} mm)`);
        // PLACE
        const diag = Math.hypot(rollSize[0], rollSize[2]) / 2;
        for (const x of outSeen) {
          const f = x.seen[0];
          if (!f) { ownFaults.push(`${tag}: PLACE ${x.o.id} is never shown`); continue; }
          const flatMm = Math.hypot(f.x.at[0] - roll.lay[0], f.x.at[2] - roll.lay[2]);
          const lo = f.x.at[1] - stackSize[1] / 2 - (roll.lay[1] - rollSize[1] / 2), hi = roll.lay[1] + rollSize[1] / 2 - (f.x.at[1] + stackSize[1] / 2);
          if (flatMm > diag + 1e-6 || lo < -1e-6 || hi < -1e-6) ownFaults.push(`${tag}: PLACE ${x.o.id} first shown +${f.tick - own} ${(flatMm * 1000).toFixed(1)} mm in the flat from the roll's middle (its half diagonal ${(diag * 1000).toFixed(1)}), its foot ${(lo * 1000).toFixed(1)} mm over the roll's foot, its top ${(hi * 1000).toFixed(1)} mm under the roll's top`);
        }
        // STEP
        for (const [key, o] of mine) {
          const sn = seenOf(key).filter((y) => !y.x.hidden);
          let most = 0, at = -1;
          for (let i2 = 1; i2 < sn.length; i2++) if (sn[i2]!.tick === sn[i2 - 1]!.tick + 1) { const m = dist(sn[i2]!.x.at, sn[i2 - 1]!.x.at); if (m > most) { most = m; at = sn[i2]!.tick; } }
          if (most > STEPS.stepMostM + 0.00005) ownFaults.push(`${tag}: STEP ${o.id} drawn ${(most * 1000).toFixed(1)} mm in the tick to +${at - own}`);
        }
        // PAIRS: two stacks of the break, both shown, their outlines meeting and less than a stack's height apart.
        const stacksOf = mine.filter(([, o]) => o.kind === "stack").map(([key]) => key);
        for (const t of ticks) {
          const row = ownSeen.get(t)!.filter((y) => stacksOf.includes(y.key) && !y.hidden);
          for (let a = 0; a < row.length; a++) for (let c = a + 1; c < row.length; c++) {
            const A = row[a]!, B = row[c]!;
            const deep = stackSize[1] - Math.abs(A.at[1] - B.at[1]);
            ownPairsRead++;
            const meet = stacksMeet(A.at[0], A.at[2], A.yaw, B.at[0], B.at[2], B.yaw);
            if (meet && deep <= 1e-6) ownPairsOver++;
            if (deep <= 1e-6 || !meet) continue;
            const line = `${tag}: ${A.id.replace("stack.", "")}/${B.id.replace("stack.", "")} +${t - own} ${A.part}/${B.part} ${(deep * 1000).toFixed(1)} mm deep`;
            (A.part === "rides" && B.part === "rides" ? ownPairsGrip : ownPairsFree).push(line);
          }
        }
        console.log(`AWARDRIDE OWN BREAK EXCHANGE ${roll.id} (${tag}): owner ${String(roll.owner)}; action written "${roll.act}" from +${wrote - own}; stacks out of his hand ${outE.length} for a roll worth ${worth}; the roll shown to +${rollLast - own}, the stacks from +${outFirst - own}, both on ${both.length} ticks, neither on ${Number.isFinite(gap) ? gap : "-"}; the roll off its place on ${moved.length} ticks; pieces read ${mine.length} over ${OWN_TICKS} ticks`);
      }
      console.log(`AWARDRIDE OWN BREAK PAIRS: stack-pair ticks read ${ownPairsRead} (both shown), of them one over another a stack's height or more apart ${ownPairsOver}; one in another among the stacks of one own break: both riding in his grip ${ownPairsGrip.length} (the hand's, printed)${ownPairsGrip.length ? `: ${ownPairsGrip.slice(0, 6).join("; ")}` : ""}; AFTER A LET GO OR BEFORE A TOUCH ${ownPairsFree.length} (the table's, asked)${ownPairsFree.length ? `: ${ownPairsFree.slice(0, 12).join("; ")}` : ""}`);
      console.log(`AWARDRIDE OWN BREAK EXCHANGES: own breaks with the table's mark judged ${breaks.length}${breaks.length === 0 ? " (NOTHING WAS JUDGED: no reach registered an own break in this run; that is no pass)" : ""}; faults ${ownFaults.length}${ownFaults.length ? `: ${ownFaults.join(" | ")}` : ""}`);
    }
    // NOT HIDDEN (the lead's B9212: "do not hide the two unregistered events"): a roll taken out of a man's money
    // with no hand's move for it is asked softly too. It is the table's old way, and no piece of it is on either
    // route above: it is red here until a giver's owner registers its shape, or the lead rules it otherwise.
    expect.soft(ownGone.filter((g) => !g.marked).map((g) => `${g.id} out of ${g.seat}'s money on tick ${g.tick}: ${g.made.length} stacks made, no hand's move registered for it`), "rolls a man breaks himself that the table has no hand's move for (unregistered: OPEN, B9172, B9212)").toEqual([]);
    expect.soft(ownFaults, "a man's own break with the table's mark that is not the owner's own stationary, exact exchange (B9160)").toEqual([]);
    expect.soft(ownPairsFree, "stacks of one own break drawn in one another after a let go or before a touch (B9172)").toEqual([]);
    expect.soft(cutOff.map((p) => `pushed ${p.tick} to ${p.to.join(",")}`), "pots of the run not judged when its tail ends").toEqual([]);
    if (!TIE.length) expect(unrested.map(say), "stacks of the run not at rest when its tail ends").toEqual([]);
    expect.soft(pots.filter((p) => p.stamped !== whole(p)).map((p) => `${p.tick}: stamped ${p.stamped}, the game's ${p.game} to ${p.to.length}`), "pots whose stamped pieces are not the game's pot (shared: its even shares)").toEqual([]);
    if (TIE.length) expect(shared.map((p) => [...p.to].sort().join("+")), "the pot of the tied hand is shared by the seats tied").toEqual([[...TIE].sort().join("+")]);
    // A STACK THAT COMES BACK AND A SHARED POT'S PIECES: a hand's steps for every one, none from under one that lies.
    const sharedIds = new Set(shared.flatMap((p) => p.ids.map((id) => `${id}@${p.tick}`)));
    const mustHand = all.filter((r) => r.kind === "take_back" || (r.kind === "pot" && [...sharedIds].some((k) => k.startsWith(`${r.id}@`) && Math.abs(Number(k.split("@")[1]) - r.sent) <= 1)));
    expect.soft(mustHand.filter((r) => r.steps !== "hand").map(say), "stacks that come back, and pieces of a shared pot, with no hand's steps").toEqual([]);
    // Steps alone are no hand at the stack: his action must last to the touch, so that the stack is in the grip a tick
    // at least (MEASURED before this line, seed 5, hand 4 made so that stacks come back to Donnie and to Sal on one
    // tick, the men's 89fa03aaa3 joined: "slide stacks back" lasted 24 ticks, the touch was at +46; 4 of 4 stacks had
    // steps and none was ever in the grip). How near the bones are in the grip is printed (GRIP), not asked here yet.
    expect.soft(mustHand.filter((r) => r.steps === "hand" && r.rideTicks === 0).map(say), "stacks that come back, and pieces of a shared pot, whose hand's action ended before its touch").toEqual([]);
    // EACH TO ITS OWN SEAT, BY THE GESTURE TO THAT SEAT (the lead's B8483: "each take_back stamped to its real
    // destination ... must not attach all stacks to the first ... proper recipients"). A stack that comes back with a
    // hand's steps rides the dealer's gesture to the seat it goes to ("take stacks back" to himself, "slide stacks
    // back" with that seat first in its args to another), and comes to rest that seat's.
    const backs = all.filter((r) => r.kind === "take_back" && r.toSeat !== undefined);
    const itsGesture = (r: Row) => (r.toSeat === r.man ? r.act === "take stacks back" : r.act === "slide stacks back" && (JSON.parse(r.actArgs ?? "[]") as unknown[])[0] === r.toSeat);
    for (const r of backs) console.log(`AWARDRIDE TO ${r.id} sent ${r.sent}: goes to ${String(r.toSeat)}; stamped "${String(r.act)}" ${String(r.actArgs)}: ${itsGesture(r) ? "ITS OWN" : "ANOTHER'S"}; at rest +${r.rest - r.sent} owner ${String(r.restOwner)}, spot ${String(r.restSpot)}`);
    expect.soft(backs.filter((r) => r.steps === "hand" && !itsGesture(r)).map((r) => `${r.id} sent ${r.sent} to ${String(r.toSeat)}: "${String(r.act)}" ${String(r.actArgs)}`), "stacks that come back on a gesture that is not to their seat").toEqual([]);
    expect.soft(backs.filter((r) => r.restOwner !== undefined && (r.restOwner !== r.toSeat || r.restSpot === "pot")).map((r) => `${r.id} sent ${r.sent} to ${String(r.toSeat)}: owner ${String(r.restOwner)}, spot ${String(r.restSpot)}`), "stacks that come back and do not rest with the seat they were for").toEqual([]);
    expect.soft(under.filter((u) => u.kind === "pot" || u.kind === "take_back").map((u) => u.line), "stacks of the pot drawn leaving from under one still drawn lying").toEqual([]);
    expect.soft(pots.flatMap((p) => p.bad.map((b) => `${p.tick} ${b}`)), "pieces of a pot not at rest in a winner's pile").toEqual([]);
    // THE COUNTS, every tick.
    // Asked as ever, and still red where it is red. By the mouse's buys it is asked softly, so that the roll's lines
    // below are printed too: MEASURED there (seed 1987), the game takes a price on the tick Sal comes to the order
    // and the table shows it when his hand has taken it, 354 to 655 ticks later (the lead's B8304: "Allow the
    // visible payment to arrive later"); this reading allows one tick.
    // (From B9243 on `bare` is asked, not `off`: see where `bare` is made. Every run of `off` that is not owed to the stack on every tick is in it.)
    (MOUSEBUY ? expect.soft : expect)(bare.map((o) => `${o.seat} ${o.from} to ${o.to}: table ${o.table}, owed ${o.owed}, game ${o.game}`), "ticks with the table's count neither the game's nor the game's and exactly what the table still owes").toEqual([]);
    expect.soft(owedWrong, "ticks with money owed on which the table's count less what is owed is not the game's").toEqual([]);
    expect.soft(owedEnd.intoAnte, "antes of a hand with money still owed that was spent on or before the settlement of the hand before (B9257)").toEqual([]);
    expect.soft(owedAtEnd, "money still owed when the night is over (B9257)").toEqual([]);
    expect.soft(owedEnd.lockedBroken, "ticks a blocked payment's stacks changed with no take said for that row (B9348: it stays locked)").toEqual([]);
    // GIVEN BACK BY THE LEAVE (B9326, B9410; tests/table.owedend.ts): listed apart, and nothing debited or served after it.
    console.log(`AWARDRIDE BLOCKED PAYMENTS, GIVEN BACK BY THE LEAVE: ${owedEnd.givenBack.length}${owedEnd.givenBack.map((g) => `: tick ${g.tick} row ${g.n} "${g.what}" ${g.stacks} stacks owed, its price ${g.dollars} of the ${g.of} dollars player_left gave back`).join("")}; player_left said ${owedEnd.left ? `${owedEnd.left.times} time(s), on ${owedEnd.left.tick}, ${owedEnd.left.back} dollars given back` : "never"}; after the refund: ${owedEnd.afterRefund.length ? owedEnd.afterRefund.slice(0, 6).join("; ") : "no spend to the house, nothing handed over, his dollars never under the refund tick's"}`);
    expect.soft(owedEnd.afterRefund, "a spend, a thing handed over, fewer dollars or a second leave after the refund of a blocked payment at the leave (B9410)").toEqual([]);
    expect.soft(owedEnd.givenBack.length === 0 || (owedEnd.left?.times === 1 && nightOver), "a blocked payment is read as given back only on a night he left once and that is over (B9410)").toBe(true);
    expect.soft(lingering, "rows that were blocked, are blocked no more and are still owed when the read ends (B9348: no lingering after the return)").toEqual([]);
    expect.soft(ghosts, "a spent roll not away, or change still in the dealer's hand, when the night is over (B9348)").toEqual([]);
    // THE FIRST DARK TICK OF A NIGHT HE LEFT (the lead's B9401, B9408: "physical payment at first dark, no money in a
    // hand/path after Leave"; the page stops there). Asked only where the leave is scripted and the night is over.
    if (process.env.HOLD_LEAVE !== undefined && nightOver) {
      expect.soft(darkAt, "HOLD_LEAVE: the lamp is read at 0 within 2,400 ticks of the night's end").toBeGreaterThanOrEqual(0);
      expect.soft(darkFirst, "HOLD_LEAVE, the first dark tick: nothing in a man's hand, no spent roll not away, nothing held by a hand, no money of his on a way (B9401)").toEqual({ inMan: [], spentRolls: [], held: [], onWay: [] });
      expect.soft(darkChanged, "HOLD_LEAVE: ticks after the first dark tick on which a piece of any seat's money or of the pot is not as it was on it: id, kind, owner, spot, where, holder, way, place (B9401, B9410: no change comes back)").toEqual([]);
      expect.soft(worthOf(moneyOf(world.things, "You")) * config.game.stackValue, "HOLD_LEAVE: his money on the table at the end of the read is the game's count").toBe(world.game.view?.seats.You.dollars);
    }
    expect.soft(owedRuns.filter((o) => o.to >= 0 && !o.ended.startsWith("a take said") && !o.ended.startsWith("given back by the leave")).map((o) => `${o.from} to ${o.to}: ${o.rows}; ${o.ended}`), "runs of money owed that end on a tick the table says no take").toEqual([]);
    // THE RIDE: Vince's and Donnie's bones at the stack on the touch tick and on every tick it rides.
    expect.soft(rideFar.filter((r) => r.man !== "Sal").map(say), "stacks Vince and Donnie carry with no bone of a hand at them").toEqual([]);
    expect.soft(longStep.map(say), `stacks drawn over ${STEPS.stepMostM * 1000} mm in a tick`).toEqual([]);
    // A REAL GRIP AND RELEASE for every stack that comes back (B8496, B8498). Asked last and softly: see the head, 4.
    const lacks = (r: Row): string[] => {
      const held = (r.grip ?? []).filter((x) => x.part === "rides");
      const out: string[] = [];
      if (r.steps !== "hand") return ["no hand's steps"];
      if (held.length < 2) out.push(`in the grip ${held.length} tick${held.length === 1 ? "" : "s"}`);
      const far = held.filter((x) => x.boneMm > BONE_MOST_M * 1000 + 0.05);
      if (far.length > 0) out.push(`no bone within ${BONE_MOST_M * 1000} mm on ${far.length} of ${held.length} ticks of the grip (most ${Math.max(...far.map((x) => x.boneMm)).toFixed(1)} mm)`);
      if (held.length >= 2 && dist(held[0]!.at, held.at(-1)!.at) <= 0.003) out.push("not carried in the grip");
      const early = Math.max(0, ...(r.appr ?? []).map((x) => x.movedMm));
      if (early > 3) out.push(`drawn ${early.toFixed(1)} mm off its place before the touch`);
      if (r.cut !== undefined && r.cut < r.letGo) out.push(`his action cut +${r.cut - r.sent} before the let go +${r.letGo - r.sent}`);
      return out;
    };
    const dealerPaid = all.filter((r) => r.own && (r.kind === "call" || r.kind === "ante" || r.kind === "raise") && r.man === dealerMan);
    if (process.env.EXPECT_SAL_OWN_CALLS !== undefined) {
      const expected = Number(process.env.EXPECT_SAL_OWN_CALLS);
      if (!Number.isSafeInteger(expected) || expected < 0) throw new Error("bad EXPECT_SAL_OWN_CALLS");
      const calls = ownRolls.filter((r) => r.man === dealerMan && r.ownAct === "call");
      expect.soft(calls.length, "dealer's own calls with an actual roll").toBe(expected);
      expect.soft(dealerPaid.filter((r) => r.kind === "call").length, "all six paid stacks counted for each own call").toBe(expected * 6);
    }
    const failedPayments: string[] = [];
    for (const r of dealerPaid) {
      const missing = lacks(r);
      if (!r.own!.fromHand && !r.appr?.length) missing.push("no approach to the loose stack");
      if (r.first !== r.own!.tick || r.sent + 1 !== r.first || r.ownAct !== r.kind || r.withdrawn || r.again || r.held) missing.push("not the original payment");
      if (r.giver !== true || r.own!.owner !== null) missing.push("no giver or paid stack still owned");
      if (r.restSpot !== "pot" || r.restOwner !== "null" || r.rest <= r.letGo) missing.push("not at rest in the pot");
      if (missing.length) failedPayments.push(`${r.id}@${r.first}: ${missing.join("; ")}`);
    }
    expect.soft(failedPayments, "Sal's own payment: carry each paid stack and release it into the pot").toEqual([]);
    const keptChange = all.filter((r) => r.man === dealerMan && r.own && r.kind === "change_out");
    expect.soft(keptChange.filter((r) => r.rest <= r.letGo || r.restOwner !== dealerMan || r.restSpot !== "pile")
      .map((r) => r.id + "@" + r.first), "Sal's unspent change must come to rest in his piles").toEqual([]);
    const returned = all.filter((r) => r.kind === "take_back");
    const notWhole = returned.map((r) => ({ r, lacks: lacks(r) })).filter((x) => x.lacks.length > 0);
    console.log(`AWARDRIDE WHOLE: stacks that came back ${returned.length}; with a real grip and release ${returned.length - notWhole.length}; not whole ${notWhole.length}`);
    for (const x of notWhole.slice(0, SAY)) console.log(`AWARDRIDE NOT WHOLE ${x.r.id} sent ${x.r.sent} to ${String(x.r.toSeat)}: ${x.lacks.join("; ")}`);
    // A ROLL THE DEALER BREAKS (the lead's B8694): the roll and every stack of its change with a real grip and release,
    // as a stack that comes back; and the roll is not drawn going on after his hand let it go (it is in his hand).
    const rollRows = all.filter((r) => ROLL_KINDS.has(r.kind));
    const rollLacks = (r: Row): string[] => {
      const out = lacks(r);
      const free = (r.grip ?? []).filter((x) => x.part === "goes");
      if (r.kind === "roll_in" && free.length > 0) out.push(`drawn going on ${free.length} ticks after the let go`);
      return out;
    };
    // THE TWO ROUTES (the lead's B9212, Dec 16, 2026; tests/table.rollroutes.ts): every piece of a roll kind is the
    // dealer's (Sal serving someone else: the stamp's man is the dealer, no mark of an own break) or a man's own
    // (the stamp's man is that man, the table's mark is on it), by whose registered giver was asked, and nothing
    // else. The dealer's route is asked EXACTLY what every piece was asked before (`rollLacks`, unchanged, and the
    // count of each of the game's breaks below); the own route is asked `ownLacks`. A piece in neither is a fault.
    const sayIdsOf = (rs: Row[]) => rs.map((r) => `${r.id.replace("stack.", "").replace("roll.", "roll ")} ${r.kind} ${r.man} sent ${r.sent}`).join("; ") || "-";
    const routes = routesOf(rollRows, String(config.game.dealer), MENS);
    // THE WITHDRAWN SENDINGS (B9243, B9257; tests/table.rollroutes.ts): by the table's own mark only. Each is asked
    // `heldBackLacks`; its later sending is in the dealer's list and is asked `rollLacks` there as every piece is.
    const STACKS_OF_A_ROLL = Math.round(config.game.rollValue / config.game.stackValue);
    const judged = BACK_NO_RETRY ? rollRows.filter((r) => !r.again) : rollRows;
    const heldNotWhole = routes.heldback.map((r) => ({ r, lacks: heldBackLacks(r, judged, String(config.game.dealer), MENS, STACKS_OF_A_ROLL, Math.round(ROLL_WAIT_MOST_SECONDS * config.clock.tickHz), rollLacks) })).filter((x) => x.lacks.length > 0);
    // CLOSED BY THE NIGHT'S SETTLEMENT (the lead's B9410, 5:25 PM MT Dec 16, 2026: "require all six exact IDs explicitly
    // listed and settled exactly once, not merely time passed or general game.over"). A withdrawn piece that has no
    // later sending because the night ended is read apart, NOT as whole, only where: the settlement's record was
    // written on ONE tick and never changed; it lists that break ONCE; the ids it lists for it (the roll and its
    // stacks) are exactly the pieces withdrawn for that break, the roll and its worth in stacks, each once and in no
    // other entry. Two lacks only are then not counted: "no later sending", and the one tick past the limit on which
    // the roll had come to rest (its stamp anew is after the read's scope) where the record's state says it was
    // stamped anew ("again", "written"). Every other lack of such a piece is a fault as before.
    const nightSettled = settledOf();
    const closedByNight = (r: (typeof routes.heldback)[number]): { state: string } | null => {
      const h = r.held;
      if (!h || !nightSettled || settledWrites.length !== 1) return null;
      const entries = nightSettled.change.filter((c) => c.brokeAt === h.broke);
      if (entries.length !== 1) return null;
      const ids = [entries[0]!.roll, ...entries[0]!.stacks];
      const group = routes.heldback.filter((x) => x.held!.broke === h.broke).map((x) => x.id);
      const elsewhere = nightSettled.change.filter((c) => c !== entries[0]).flatMap((c) => [c.roll, ...c.stacks]);
      if (ids.length !== 1 + STACKS_OF_A_ROLL || new Set(ids).size !== ids.length || ids.some((id) => elsewhere.includes(id))) return null;
      if ([...ids].sort().join(",") !== [...group].sort().join(",") || !ids.includes(r.id)) return null;
      return { state: entries[0]!.state };
    };
    const heldClosed: string[] = [];
    for (const x of heldNotWhole) {
      const closed = closedByNight(x.r);
      if (!closed) continue;
      const h = x.r.held!;
      const kept = x.lacks.filter((lack) => !(lack.startsWith("no later sending of it") || ((closed.state === "again" || closed.state === "written") && h.pastFree === 1 && h.pastFreeAt === h.to && /^held back to tick \d+, past its limit \d+, on 1 of \d+ ticks with its roll in no hand of the player's and not falling$/.test(lack))));
      if (kept.length < x.lacks.length) heldClosed.push(`${x.r.id} (break ${h.broke}, "${closed.state}")`);
      x.lacks = kept;
    }
    let heldClosedWhole = 0;
    for (let i = heldNotWhole.length - 1; i >= 0; i--) if (heldNotWhole[i]!.lacks.length === 0) { heldNotWhole.splice(i, 1); heldClosedWhole++; }
    console.log(`AWARDRIDE WITHDRAWN, CLOSED BY THE NIGHT'S SETTLEMENT (not whole; B9410): ${heldClosed.length}${heldClosed.length ? `: ${heldClosed.join(", ")}` : ""}; the settlement's record written on ticks ${settledWrites.join(", ") || "-"}${nightSettled ? `: tick ${nightSettled.tick}, lit ${nightSettled.lit}, rolls ${nightSettled.rolls.join(", ") || "-"}, change ${nightSettled.change.map((c) => `${c.state} break ${c.brokeAt} ${c.roll} + ${c.stacks.join(", ")}`).join(" | ") || "-"}` : ""}`);
    console.log(`AWARDRIDE ROLL ROUTES, WITHDRAWN BY THE TABLE ${routes.heldback.length}: ${sayIdsOf(routes.heldback)}; whole (never carried or sent, kept where the rule has it, one later sending of the dealer's stamped anew for the same break and whole) ${routes.heldback.length - heldNotWhole.length - heldClosedWhole}; closed by the night's settlement with no other lack (NOT whole, read apart) ${heldClosedWhole}; not whole ${heldNotWhole.length}`);
    for (const r of routes.heldback) {
      const h = r.held!;
      const next = rollRows.filter((x) => x.id === r.id && x.sent > r.sent).sort((a, b) => a.sent - b.sent)[0];
      console.log(`AWARDRIDE WITHDRAWN ${r.id} ${r.kind} sent ${r.sent}, of the break ${h.broke}: ${r.kind === "roll_in" ? `the miss +${Number(h.missed) - r.sent}${h.missedMm === undefined ? " (no distance written: his own let go, or no hand came)" : ` at ${h.missedMm.toFixed(1)} mm`}; ticks before it ${h.ticks}, in no hand of the player's ${String(h.unheld)}, on a way ${String(h.onWay)}; whose ${String(h.owner)}` : `held back +${Number(h.from) - r.sent} to +${Number(h.to) - r.sent} (${h.ticks} ticks), its limit +${Number(h.bound) - r.sent} (${Number(h.bound) - h.broke} from the break); out of the dealer's hand ${String(h.out)}, drawn ${String(h.seen)}${typeof h.past === "number" ? `; at or past its limit ${h.past} ticks: its roll in a hand of the player's ${h.pastHeld ?? 0}, let go and not lying yet ${h.pastFall ?? 0}, neither ${h.pastFree ?? 0}${typeof h.pastFreeAt === "number" ? ` (last +${h.pastFreeAt - r.sent})` : ""}${typeof h.outAt === "number" ? `; OUT OF THE DEALER'S REACH: the roll let go +${Number(h.outLetGo) - r.sent}, marked +${h.outAt - r.sent}, of the free ticks marked ${h.pastOut ?? 0}, not marked ${(h.pastFree ?? 0) - (h.pastOut ?? 0)}${typeof h.pastBareAt === "number" ? ` (last +${h.pastBareAt - r.sent})` : ""}; let go to the hold's end ${Number(h.to) + 1 - Number(h.outLetGo)} ticks, the cap ${OUT_OF_REACH_MOST_TICKS}` : ""}` : ""}`}; in a grip or going ${(r.grip ?? []).filter((x) => x.part === "rides" || x.part === "goes").length} ticks; its later sending ${next ? `${next.sent}${next.again ? ` stamped anew for the break ${next.again.broke}${r.kind === "roll_in" ? `, ${next.again.unheld ? "lying in no hand" : "STILL HELD"}` : ""}` : " with NO mark of a new stamp"}` : "NONE"}`);
    }
    for (const x of heldNotWhole.slice(0, SAY)) console.log(`AWARDRIDE WITHDRAWN NOT WHOLE ${x.r.id} ${x.r.kind} sent ${x.r.sent}: ${x.lacks.join("; ")}`);
    const sayIds = (rs: Row[]) => rs.map((r) => `${r.id.replace("stack.", "").replace("roll.", "roll ")} ${r.kind} ${r.man} sent ${r.sent}`).join("; ") || "-";
    console.log(`AWARDRIDE ROLL ROUTES: pieces of a roll kind stamped in the run ${rollRows.length}: ${sayIds(rollRows)}`);
    console.log(`AWARDRIDE ROLL ROUTES, THE DEALER'S ${routes.dealer.length}: ${sayIds(routes.dealer)}`);
    console.log(`AWARDRIDE ROLL ROUTES, A MAN'S OWN ${routes.own.length}: ${sayIds(routes.own)}`);
    console.log(`AWARDRIDE ROLL ROUTES, UNCLASSIFIED ${routes.unclassified.length}: ${sayIds(routes.unclassified)}; in no route ${routes.missing.length}${routes.missing.length ? `: ${routes.missing.join(", ")}` : ""}; twice ${routes.twice.length}${routes.twice.length ? `: ${routes.twice.join(", ")}` : ""}; the dealer's + withdrawn + a man's own + unclassified = ${routes.dealer.length + routes.heldback.length + routes.own.length + routes.unclassified.length} of ${rollRows.length}`);
    const ownNotWhole = routes.own.map((r) => ({ r, lacks: ownLacks(r, BONE_MOST_M * 1000) })).filter((x) => x.lacks.length > 0);
    for (const r of routes.own) {
      const held = (r.grip ?? []).filter((x) => x.part === "rides");
      console.log(`AWARDRIDE OWN ROUTE PIECE ${r.id} ${r.kind} sent ${r.sent}: the stamp's man ${r.man}, a giver registered for him ${r.giver === true ? "yes" : "NO"}; steps ${r.steps}, touch ${r.touch < 0 ? "-" : `+${r.touch - r.sent}`}, let go ${r.letGo < 0 ? "-" : `+${r.letGo - r.sent}`}; in the grip ${held.length} ticks, his bone most ${held.length ? Math.max(...held.map((x) => x.boneMm)).toFixed(1) : "-"} mm, carried ${held.length >= 2 ? (dist(held[0]!.at, held.at(-1)!.at) * 1000).toFixed(1) : "-"} mm; rest owner ${String(r.restOwner)}, spot ${String(r.restSpot)}: ${ownLacks(r, BONE_MOST_M * 1000).join("; ") || "whole"}`);
    }
    console.log(`AWARDRIDE OWN ROUTE WHOLE: pieces of a roll a man breaks himself ${routes.own.length}; with his real grip and release ${routes.own.length - ownNotWhole.length}; not whole ${ownNotWhole.length}`);
    const rollNotWhole = routes.dealer.map((r) => ({ r, lacks: rollLacks(r) })).filter((x) => x.lacks.length > 0);
    for (const r of rollRows) {
      const g = r.grip ?? [];
      const held = g.filter((x) => x.part === "rides");
      const free = g.filter((x) => x.part === "goes");
      const mostOf = (xs: number[]) => (xs.length ? Math.max(...xs).toFixed(1) : "-");
      console.log(`AWARDRIDE ROLL PIECE ${r.id} ${r.kind} sent ${r.sent}: from (${(r.from[0]! * 1000).toFixed(0)}, ${(r.from[2]! * 1000).toFixed(0)}) mm, ${(Math.hypot(r.from[0]! - SEAT_SPOTS.Sal.at[0], r.from[2]! - SEAT_SPOTS.Sal.at[1]) * 1000).toFixed(0)} mm from the dealer's seat; stamp written ${r.stampKnown === undefined ? "-" : `+${r.stampKnown - r.sent}`}${r.stampAlone ? " ALONE (he did not begin the action)" : ` with his action since +${Number(r.stampSince) - r.sent}`}; steps ${r.steps}, touch ${r.touch < 0 ? "-" : `+${r.touch - r.sent}`}, let go ${r.letGo < 0 ? "-" : `+${r.letGo - r.sent}`}, cut ${r.cut === undefined ? "no" : `+${r.cut - r.sent}`}; in the grip ${held.length} ticks, bone most ${mostOf(held.map((x) => x.boneMm))} mm, hold most ${mostOf(held.map((x) => x.holdMm))} mm, carried ${held.length >= 2 ? (dist(held[0]!.at, held.at(-1)!.at) * 1000).toFixed(1) : "-"} mm, longest step in it ${mostOf(held.map((x) => x.stepMm))} mm; going on ${free.length} ticks, longest step ${mostOf(free.map((x) => x.stepMm))} mm; rest +${r.rest - r.sent} owner ${String(r.restOwner)}, spot ${String(r.restSpot)}`);
    }
    console.log(`AWARDRIDE ROLL WHOLE: pieces of a roll the dealer breaks ${routes.dealer.length}; with a real grip and release ${routes.dealer.length - rollNotWhole.length}; not whole ${rollNotWhole.length}`);
    for (const x of rollNotWhole.slice(0, SAY)) console.log(`AWARDRIDE ROLL NOT WHOLE ${x.r.id} ${x.r.kind} sent ${x.r.sent}: ${x.lacks.join("; ")}`);
    const noHand: string[] = [];
    for (const b of broke) {
      const say = [...b.pieces].map(([id, r]) => `${id.replace("stack.", "").replace("roll.", "roll ")} (${r.kind === "roll" ? "to the dealer" : r.spot === "pot" ? "to the pot" : "to his pile"}) in the air +${r.firstAir - b.tick} while he is in "${r.action}", his nearest bone ${r.firstMm.toFixed(0)} mm, on its whole way ${r.leastMm.toFixed(0)} mm at the least`);
      console.log(`AWARDRIDE ROLL BROKEN tick ${b.tick}: ${b.pieces.size} pieces with no stamp of a hand: ${say.join("; ")}`);
      for (const [id, r] of b.pieces) if (!(r.leastMm <= 60)) noHand.push(`${id} of the roll broken on ${b.tick}: ${r.leastMm.toFixed(0)} mm`);
    }
    console.log(`AWARDRIDE ROLLS BROKEN: ${broke.length}; pieces that go with no bone of the dealer's hand within 60 mm of them on their way ${noHand.length}`);
    expect.soft(noHand, "pieces of a broken roll that go with no bone of the dealer's hand within 60 mm on their way").toEqual([]);
    expect.soft(rollNotWhole.map((x) => `${x.r.id} ${x.r.kind} sent ${x.r.sent}: ${x.lacks.join("; ")}`), "pieces of a roll the dealer breaks with no real grip and release").toEqual([]);
    expect.soft(ownNotWhole.map((x) => `${x.r.id} ${x.r.kind} sent ${x.r.sent}: ${x.lacks.join("; ")}`), "pieces of a roll a man breaks himself with no real grip and release of his own hand, or not his in place (B9212)").toEqual([]);
    expect.soft(routes.unclassified.map((r) => `${r.id} ${r.kind} sent ${r.sent}: the stamp's man ${r.man}, own mark ${r.own ? "yes" : "no"}`), "pieces of a roll kind that are neither the dealer's nor a man's own (B9212)").toEqual([]);
    if (process.env.HOLDROLL === "1") {
      console.log(`AWARDRIDE REGRAB: the spent roll first in no hand on tick ${regrab.left}; ticks after it a hand held it or said so ${regrab.held}; rolls the game broke in the run ${regrab.breaks}; tries ${regrab.tries.length}${regrab.tries.map((x) => `\n  ${x}`).join("")}`);
      expect.soft(regrab.held, "ticks a hand held the spent roll, or said it did, after it had left his hand (B8733, B9302)").toBe(0);
      if (process.env.REGRAB === "1") expect.soft([regrab.tries.length, regrab.onTable], "tries of the mouse to take the spent roll up again, and whether it lay on the table in no hand when the pointer went for it (REGRAB=1)").toEqual([1, [true]]);
    }
    expect.soft(heldNotWhole.map((x) => `${x.r.id} ${x.r.kind} sent ${x.r.sent}: ${x.lacks.join("; ")}`), "pieces of a sending the table withdrew that were carried or sent, not kept as the rule has it, or have no one whole later sending of the dealer's for the same break (B9243, B9257)").toEqual([]);
    expect.soft([routes.missing, routes.twice, routes.dealer.length + routes.heldback.length + routes.own.length + routes.unclassified.length], "pieces of a roll kind in no route, in two, and how many the routes hold of all (B9212)").toEqual([[], [], rollRows.length]);
    // Every piece the game's break made is one of those: the roll, and as many stacks as it was worth.
    // (From B9257 on a piece the table withdrew on that break's tick is counted here too: it was stamped for the
    // dealer's hand on the break as every piece is, and `heldBackLacks` asks its one later sending. Printed apart.)
    console.log(`AWARDRIDE ROLLS BROKEN, STAMPED FOR THE DEALER'S HAND ON THE BREAK'S TICK: ${broke.map((b) => `${b.tick}: carried ${routes.dealer.filter((r) => Math.abs(r.sent - b.tick) <= 1).length}, withdrawn ${routes.heldback.filter((r) => Math.abs(r.sent - b.tick) <= 1).length}`).join("; ") || "-"}`);
    expect.soft(broke.map((b) => [...routes.dealer, ...routes.heldback].filter((r) => Math.abs(r.sent - b.tick) <= 1).length), "pieces of each broken roll stamped as the dealer's (the roll and its worth in stacks)").toEqual(broke.map(() => 1 + Math.round(config.game.rollValue / config.game.stackValue)));
    expect.soft(pileOrder.through, "stacks of one pile that come back drawn through one another").toEqual([]);
    expect.soft(pileOrder.turned, "stacks of one pile that come back turned over where they come to lie").toEqual([]);
    expect.soft(pileOrder.ticks, "ticks a stack that comes back is drawn in another of its return").toBe(0);
    expect.soft(notWhole.map((x) => `${x.r.id} sent ${x.r.sent} to ${String(x.r.toSeat)}: ${x.lacks.join("; ")}`), "stacks that come back with no real grip and release").toEqual([]);
    // THE NEXT ORDER after the stacks of one tick have come back: the dealer's gestures for them one after another,
    // none begun before the one before it has ended; what he was doing when they came; the game's next word and the
    // dealer's next action after the last of them, against that gesture's last tick and the last stack's let go.
    const QUIET = new Set(["idle", "look", "sip", "puff"]);
    const overlaps: string[] = [];
    const tooSoon: string[] = [];
    for (const sent of [...new Set(returned.map((r) => r.sent))]) {
      const group = returned.filter((r) => r.sent === sent && r.actSince !== undefined);
      const gestures = [...new Map(group.map((r) => [`${r.act}@${r.actSince}`, { act: `"${String(r.act)}" ${String(r.actArgs)}`, since: r.actSince!, until: r.actUntil!, stacks: group.filter((x) => x.act === r.act && x.actSince === r.actSince).length }])).values()].sort((a, b) => a.since - b.since);
      if (gestures.length === 0) { console.log(`AWARDRIDE NEXT sent ${sent}: no gesture of the dealer's written on its ${returned.filter((r) => r.sent === sent).length} stacks`); continue; }
      const end = Math.max(...gestures.map((g) => g.until));
      const lastLetGo = Math.max(...group.filter((r) => r.letGo >= 0).map((r) => r.letGo), -1);
      const was = salDid.filter((d) => d.since < gestures[0]!.since).at(-1);
      const nextSaid = said.find((e) => e.tick > sent && e.kind !== "stacks_returned");
      const nextShow = said.find((e) => e.tick > sent && e.kind === "showdown_started");
      const nextDid = salDid.find((d) => d.since >= gestures[0]!.since && !gestures.some((g) => g.since === d.since) && !QUIET.has(d.action));
      for (let i = 1; i < gestures.length; i++) if (gestures[i]!.since < gestures[i - 1]!.until) overlaps.push(`sent ${sent}: ${gestures[i]!.act} begins ${gestures[i]!.since}, before ${gestures[i - 1]!.act} ends ${gestures[i - 1]!.until}`);
      if (nextDid && lastLetGo >= 0 && nextDid.since < lastLetGo) tooSoon.push(`sent ${sent}: "${nextDid.action}" begins ${nextDid.since}, before the last stack's let go ${lastLetGo}`);
      console.log(`AWARDRIDE NEXT sent ${sent}: he was in "${was?.action ?? "-"}" (${was?.since ?? "-"} to ${was?.until ?? "-"}); gestures ${gestures.map((g) => `${g.act} +${g.since - sent} to +${g.until - sent} (${g.until - g.since} ticks, ${g.stacks} stack${g.stacks === 1 ? "" : "s"})`).join(", then ")}; the last let go +${lastLetGo - sent}; the game's next word "${nextSaid?.kind ?? "-"}" +${nextSaid ? nextSaid.tick - sent : "-"}, showdown_started +${nextShow ? nextShow.tick - sent : "-"} (${nextShow ? nextShow.tick - end : "-"} ticks after the last gesture's end); his next action that is not idle, a look, a sip or a puff: "${nextDid?.action ?? "-"}" +${nextDid ? nextDid.since - sent : "-"} (${nextDid ? nextDid.since - end : "-"} ticks after the last gesture's end)`);
    }
    expect.soft(overlaps, "the dealer's gestures for stacks that come back on one tick, one begun before the one before it has ended").toEqual([]);
    expect.soft(tooSoon, "the dealer's next action begun before the last returned stack is let go").toEqual([]);
    // THE MONEY IN ALL (B8518): the table's is the game's on the tick before a stack is sent back and on the tick it rests.
    expect.soft(returned.filter((r) => r.rest >= 0 && r.wholeOk !== true).map((r) => `${r.id} sent ${r.sent}: ${r.before} | ${r.after}`), "stacks that come back with the table's money in all not the game's before or after").toEqual([]);
  });
});
