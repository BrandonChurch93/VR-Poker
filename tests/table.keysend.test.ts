// THE STAKED KEYS AFTER THE HAND: WON, THEY GO HOME; LOST, THEY LEAVE THE MIDDLE WITH THE DEALER'S HAND
// (the lead's B5466 (1) and B5470 (1), Dec 9, 2026).
// What was there (MEASURED Dec 9 on the line, night.first, the made-up player, the world alone): the table has
// no case for keys_won or keys_lost. WON, seed 5: the keys lay at the pot's middle (0.0, 744.0, 0.0) mm, owner
// none, from keys_won (tick 53,709) to the night's last tick, 47,577 ticks. LOST, seed 3: they lay there, in no
// hand, owner none, from keys_lost (101,517) to the night's end, 653 ticks, while the dealer's "take the keys"
// ran its 72 ticks beside them.
// The bars, written as words before this row (stills/table_builder_twenty: b5402.keys.bars.words.txt, K1 to
// K11, taken as the bars by B5470; b5466.keys-lost.bars.words.txt for the lead's two of B5466). Read here:
//   K1  WON, where: at rest at their home, owner You, the same row as on the tick before keys_staked.
//   K2  WON, when: on a way no later than the tick after keys_won is shown, at rest no more than 42 ticks after
//       that (the lead's B5470 (1)(ii): "42 ticks alone, the stake's way run back to their home, owner You
//       from keys_won").
//   K9  WON, a player's hand is not overruled: keys in a hand on keys_won are sent nowhere, and are his.
//   K3  LOST, where: at rest on the dealer's side of his betting line, at his money, in no hand, the dealer's.
//   K4  LOST, when: off the middle no later than the grab mark's tick of his "take the keys", at rest no later
//       than the action's last tick; and they stay there.
//   K7  the keys' largest step in a tick is not over STEPS.stepMostM, and the last step into rest is not the largest.
//   B5466, as drawn with a giver for the dealer's seat: "no tick with the keys in no hand while his hand closes
//       on them; no step of the keys longer than the hand's own step": they stand till the touch, ride the hold
//       on every tick from the touch to the let go, and no riding step is longer than the hold's own.
// The giver here is made from the puppet's own marks and right hand (marksOf, poseOf: the world's Sal), since
// Sal's scene gives no steps for the keys today. How near his hand is to the keys at the touch is his scene's
// and is printed, not passed.
// "At rest" is the first tick the keys are on the table, in no hand and on no way, as the words' own probe read
// the stake's way (on a way from 98,721, at rest from 98,763: 42 ticks). The row's first form (342a5d59) asked
// a tick with no step as well, which is one tick later than the words' 42.
// THE STAKE'S PLACE (the lead's B5503, Dec 9: "lost keys lie 70 mm nearer the dealer than the pot's middle"; by
// his scene's sum the dealer's palm is 65.6 mm short of the middle). The keys cannot know at the stake that
// they will be lost, and MEASURED on seeds 3 and 5 the place is free at the stake (the pot has 0 pieces; the
// nearest thing 133.5 mm from the keys' disc there) and is not free at keys_lost (three of the pot's 15 pieces
// lie in it). So the row reads it of the staked keys: lying as staked, their middle is no more than
// STAKE_OFF_MOST_M from the point 70 mm from the pot's middle toward the dealer's seat. "The middle" in K4's
// words is read as that place from here. Printed, no bar: the least gap between the staked keys and a pot piece
// at rest; the ticks of the stake's own way (K2's 42 was that way to the middle).
// K5, K6, K8, K10 and K11 are read by tools and the group, not here. No browser, nothing rendered, no man built.
import { afterEach, describe, expect, it } from "vitest";
import type { ManState, Thing, Vec3 } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { CHARACTERS, marksOf } from "../src/scenes/sal/puppet/api";
import { poseOf } from "../src/scenes/sal/puppet/pose";
import { STEPS, forgetNoSteps, registerHandSteps, type StepsGiver } from "../src/scenes/table/handsteps";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { SEATS, placeOf } from "../src/scenes/table/layout";
import { isPastLineOf } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { hold } from "../src/scenes/table/queries";

const DEALER = config.game.dealer as ManName;
/** The keys' own way from their home to the middle, ticks (MEASURED on seeds 3 and 5: 42). */
const WAY_TICKS = 42;
/** The nights with won keys the new row beside K2 is read on (the lead's B5542 (2)): seed 5, read before the row's words; then the night found by the happenings alone. */
const WON_SEEDS = [5, 8];
const EPS_M = 0.000001;
/** B5503: the staked keys lie this far nearer the dealer than the pot's middle; and how far off that point they may lie. */
const NEARER_DEALER_M = 0.07;
const STAKE_OFF_MOST_M = 0.001;
const stakePlace = (): [number, number] => {
  const seat = SEATS[DEALER].at;
  const d = Math.hypot(seat[0], seat[1]);
  return [(seat[0] / d) * NEARER_DEALER_M, (seat[1] / d) * NEARER_DEALER_M];
};
const offStake = (k: Readonly<Thing>) => Math.hypot(k.p[0] - stakePlace()[0], k.p[2] - stakePlace()[1]);
/** The least gap, seen from above, between the keys and a pot piece at rest on the table; Infinity with none. */
const potGap = (list: readonly Thing[], k: Thing): number => {
  let least = Infinity;
  const own = footprintOf(k);
  for (const t of list) {
    if (!t || t === k || t.data?.spot !== "pot" || t.where !== "table" || t.heldBy !== null || t.data.path === true) continue;
    const g = gapBetween(own, footprintOf(t));
    if (g < least) least = g;
  }
  return least;
};
const far = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (p: readonly number[]) => `(${p.map((x) => (x * 1000).toFixed(1)).join(", ")})`;
const keysOf = (list: readonly Thing[]): Thing => list.find((t) => t && t.kind === "keys")!;
const atRest = (k: Readonly<Thing>) => k.where === "table" && k.heldBy === null && k.data.path !== true;
/** The thing's row, without the keys a way leaves on it when it is over. */
const rowOf = (k: Readonly<Thing>) => ({ p: [...k.p], q: [...k.q], where: k.where, heldBy: k.heldBy, owner: k.owner, asleep: k.asleep, spot: k.data.spot ?? null, pile: k.data.pile ?? null, path: k.data.path === true, homeX: k.data.homeX ?? null, homeZ: k.data.homeZ ?? null, homeYaw: k.data.homeYaw ?? null });
const shown = (world: { game: { happenings: readonly unknown[] } }, kind: string) => (world.game.happenings as { kind: string }[]).some((h) => h.kind === kind);

const takeAway: (() => void)[] = [];
afterEach(() => {
  while (takeAway.length) takeAway.pop()!();
  forgetNoSteps();
});

describe("the staked keys after the hand (B5466, B5470)", () => {
  it("WON, night.first, seed 5, the world alone: (K2) the keys are on a way by the tick after keys_won and at rest no more than 42 ticks after that; (K1) at their home, owner You, the same row as on the tick before keys_staked, to the night's end; (K7) no step over 60 mm and the last not the largest", async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: 5, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let before: ReturnType<typeof rowOf> | null = null;
    let staked = -1, won = -1, onWay = -1, rest = -1, largest = 0, last = 0, steps = 0;
    let stakeOnWay = -1, stakeRest = -1, stakeOff = NaN, stakeAt: Vec3 = [0, 0, 0], gapLeast = Infinity;
    let was: Vec3 | null = null;
    for (let i = 0; i < 400_000 && !world.game.over; i++) {
      n.engine.step(1);
      const k = keysOf(world.things.list as Thing[]);
      if (staked < 0 && shown(world, "keys_staked")) staked = world.tick;
      if (staked < 0) before = rowOf(k);
      if (staked >= 0 && won < 0) {
        if (stakeOnWay < 0 && k.data.path === true) stakeOnWay = world.tick;
        if (stakeOnWay >= 0 && stakeRest < 0 && atRest(k)) stakeRest = world.tick;
        if (stakeRest >= 0) gapLeast = Math.min(gapLeast, potGap(world.things.list as Thing[], k));
      }
      if (won < 0 && shown(world, "keys_won")) { won = world.tick; was = [k.p[0], k.p[1], k.p[2]]; stakeAt = [k.p[0], k.p[1], k.p[2]]; stakeOff = offStake(k); continue; }
      if (won >= 0 && was) {
        const step = far(k.p, was);
        if (onWay < 0 && (k.data.path === true || step > EPS_M)) onWay = world.tick;
        if (step > EPS_M) { steps++; last = step; if (step > largest) largest = step; }
        if (onWay >= 0 && rest < 0 && atRest(k)) rest = world.tick;
        was = [k.p[0], k.p[1], k.p[2]];
      }
    }
    const end = rowOf(keysOf(world.things.list as Thing[]));
    console.log(`KEYSEND WON seed 5, THE STAKE: on a way from ${stakeOnWay}, at rest ${stakeRest} (${stakeRest - stakeOnWay} ticks); lying as staked at ${mm(stakeAt)}, ${(stakeOff * 1000).toFixed(2)} mm from the point ${(NEARER_DEALER_M * 1000).toFixed(0)} mm nearer the dealer than the pot's middle; the least gap to a pot piece at rest while staked ${(gapLeast * 1000).toFixed(2)} mm`);
    console.log(`KEYSEND WON seed 5: keys_staked shown ${staked}, keys_won shown ${won}; on a way from ${onWay}; at rest ${rest}; steps ${steps}, the largest ${(largest * 1000).toFixed(2)} mm, the last ${(last * 1000).toFixed(2)} mm; at the night's last tick ${world.tick}: ${mm(end.p)}, owner ${String(end.owner)}, spot ${String(end.spot)}; before the stake ${before ? mm(before.p) : "none"}, owner ${String(before?.owner)}, spot ${String(before?.spot)}`);
    expect(staked, "the keys were staked").toBeGreaterThan(0);
    expect(won, "keys_won was shown").toBeGreaterThan(staked);
    expect(stakeOff, "(B5503) lying as staked, the keys are 70 mm nearer the dealer than the pot's middle").toBeLessThanOrEqual(STAKE_OFF_MOST_M);
    expect(onWay, "(K2) on a way no later than the tick after keys_won is shown").toBeGreaterThan(0);
    expect(onWay, "(K2) on a way no later than the tick after keys_won is shown").toBeLessThanOrEqual(won + 1);
    expect(rest, "(K2) at rest").toBeGreaterThan(0);
    expect(rest, `(K2) at rest no more than ${WAY_TICKS} ticks after that`).toBeLessThanOrEqual(won + 1 + WAY_TICKS);
    expect(end, "(K1) the same row as on the tick before keys_staked").toEqual(before);
    expect(end.owner, "(K1) owner You").toBe("You");
    expect(largest, "(K7) no step over STEPS.stepMostM").toBeLessThanOrEqual(STEPS.stepMostM + EPS_M);
    if (steps > 1) expect(last, "(K7) the last step into rest is not the largest").toBeLessThan(largest);
  }, 120000);

  // THE NEW ROW BESIDE K2 (the lead's B5542 (2), Dec 9, 2026): "on a night the keys are won, the keys come to
  // rest within the ticks of the stake's own way that night." K2's first words (42 ticks) stand above as they
  // were and stay NOT MET by name on seed 5 (46 against 42). Seed 5's 46 against 46 here is a read made BEFORE
  // these words were written. The row counts as met when ONE more night with won keys holds it; that night is
  // found by the game's happenings alone (tool zz_keysnights: nothing of the keys' place, way or rest is read)
  // and its seed is named to the lead before the read; it is the second of WON_SEEDS once it is found.
  // Counted as K2 counts: the keys' ticks from the tick after keys_won is shown to their first tick at rest; the
  // stake's own way from its first tick on a way to its first tick at rest. The night is left once the keys rest.
  it.each(WON_SEEDS)("WON, night.first, seed %i, the world alone: the keys come to rest within the ticks of the stake's own way that night", async (seed) => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let staked = -1, won = -1, onWay = -1, rest = -1, stakeOnWay = -1, stakeRest = -1;
    let was: Vec3 | null = null;
    for (let i = 0; i < 400_000 && !world.game.over && rest < 0; i++) {
      n.engine.step(1);
      const k = keysOf(world.things.list as Thing[]);
      if (staked < 0 && shown(world, "keys_staked")) staked = world.tick;
      if (staked >= 0 && won < 0) {
        if (stakeOnWay < 0 && k.data.path === true) stakeOnWay = world.tick;
        if (stakeOnWay >= 0 && stakeRest < 0 && atRest(k)) stakeRest = world.tick;
      }
      if (won < 0 && shown(world, "keys_won")) { won = world.tick; was = [k.p[0], k.p[1], k.p[2]]; continue; }
      if (won >= 0 && was) {
        const step = far(k.p, was);
        if (onWay < 0 && (k.data.path === true || step > EPS_M)) onWay = world.tick;
        if (onWay >= 0 && rest < 0 && atRest(k)) rest = world.tick;
        was = [k.p[0], k.p[1], k.p[2]];
      }
    }
    const stakeWay = stakeRest - stakeOnWay;
    console.log(`KEYSEND WON seed ${seed}, THE NEW ROW${seed === 5 ? " (a read made before the words)" : ""}: keys_staked shown ${staked}; the stake's own way on a way from ${stakeOnWay}, at rest ${stakeRest}: ${stakeWay} ticks; keys_won shown ${won}; the keys on a way from ${onWay}, at rest ${rest}: ${rest - (won + 1)} ticks after the tick after keys_won, against ${stakeWay}`);
    expect(staked, "the keys were staked").toBeGreaterThan(0);
    expect(stakeOnWay, "the stake's own way began").toBeGreaterThan(0);
    expect(stakeRest, "the stake's own way came to rest").toBeGreaterThan(stakeOnWay);
    expect(won, "keys_won was shown").toBeGreaterThan(staked);
    expect(rest, "the keys came to rest after keys_won").toBeGreaterThan(won);
    expect(rest - (won + 1), "at rest within the ticks of the stake's own way that night").toBeLessThanOrEqual(stakeWay);
  });

  it("WON with the keys in the player's hand, night.first, seed 5: (K9) taken up from the middle 100 ticks after the stake and held, on keys_won they are sent nowhere and are his", async () => {
    await readTheList();
    const n = startNight({ preset: "night.first", seed: 5, mode: "capture", autoplay: true });
    const world = n.engine.world;
    let staked = -1, won = -1, held = false;
    let at: Vec3 = [0, 0, 0];
    for (let i = 0; i < 400_000 && !world.game.over && (won < 0 || world.tick < won + WAY_TICKS + 20); i++) {
      n.engine.step(1);
      const k = keysOf(world.things.list as Thing[]);
      if (staked < 0 && shown(world, "keys_staked")) staked = world.tick;
      if (staked >= 0 && !held && world.tick === staked + 100) {
        held = hold(world.things, k.id, "right", { p: [0, k.p[1] + 0.15, 0.25], q: [0, 0, 0, 1] });
        at = [k.p[0], k.p[1], k.p[2]];
      }
      if (won < 0 && shown(world, "keys_won")) won = world.tick;
    }
    const k = keysOf(world.things.list as Thing[]);
    console.log(`KEYSEND WON HELD seed 5: keys_staked shown ${staked}, taken up ${held} on ${staked + 100} to ${mm(at)}; keys_won shown ${won}; on tick ${world.tick}: where ${k.where}, held by ${String(k.heldBy)}, path ${k.data.path === true}, owner ${String(k.owner)}, at ${mm(k.p)}`);
    expect(held, "the table's hold takes the staked keys (B5470 (1)(i): not refused on the line)").toBe(true);
    expect(won, "keys_won was shown").toBeGreaterThan(staked);
    expect(k.heldBy, "(K9) still in his hand").toBe("right");
    expect(k.data.path === true, "(K9) on no way").toBe(false);
    expect(far(k.p, at), "(K9) not moved by the table").toBeLessThanOrEqual(EPS_M);
    expect(k.owner, "(K9) they are his").toBe("You");
  }, 120000);

  it("LOST, night.first, seed 3, a giver for the dealer made from the puppet's own marks and right hand: (K4) the keys are off the middle no later than the grab mark's tick of his \"take the keys\" and at rest no later than its last tick; (K3) on the dealer's side of his line, at his money, in no hand, the dealer's, to the night's end; (B5466) as drawn they stand till the touch, ride the hold on every tick from the touch to the let go, and no riding step is longer than the hold's own; (K7) no step over 60 mm after the let go and the last not the largest", async () => {
    await readTheList();
    const seed = 3;
    const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = n.engine.world;
    const handAt = (s: Readonly<ManState>, tick: number): Vec3 => {
      const h = poseOf(s as ManState, tick, seed, CHARACTERS[DEALER]).handR;
      return [h[0], h[1], h[2]];
    };
    const giver: StepsGiver = (move) => {
      const sal = world.men[DEALER];
      if (move.thingKind !== "keys" || sal.action !== "take the keys" || sal.actionSince !== move.actionSince) return null;
      const s = structuredClone(sal) as ManState;
      const marks = marksOf(s, DEALER);
      const grab = marks.find((m) => m.mark === "grab")?.tick ?? NaN;
      const letGo = marks.find((m) => m.mark === "release")?.tick ?? NaN;
      return { touch: grab, letGo, holdAt: (tick) => handAt(s, tick) };
    };
    takeAway.push(registerHandSteps(DEALER, giver));
    let lost = -1, since = -1, until = -1, grab = -1, letGo = -1, worldOff = -1, worldRest = -1, drawnOff = -1, rides = 0, between = 0, holdFarAtTouch = NaN;
    let staked = -1, stakeRest = -1, stakeOff = NaN, gapLeast = Infinity;
    let lay: Vec3 = [0, 0, 0], wasWorld: Vec3 = [0, 0, 0], wasDrawn: Vec3 = [0, 0, 0], wasHold: Vec3 | null = null;
    let largestRide = 0, largestAfter = 0, lastAfter = 0, stepsAfter = 0;
    const longer: string[] = [];
    const notRiding: string[] = [];
    const early: string[] = [];
    for (let i = 0; i < 400_000 && !world.game.over; i++) {
      n.engine.step(1);
      const tick = world.tick;
      const k = keysOf(world.things.list as Thing[]);
      if (lost < 0) {
        if (staked < 0 && shown(world, "keys_staked")) staked = tick;
        if (staked >= 0 && stakeRest < 0 && tick > staked + 1 && atRest(k)) stakeRest = tick;
        if (stakeRest >= 0) gapLeast = Math.min(gapLeast, potGap(world.things.list as Thing[], k));
        if (shown(world, "keys_lost")) { lost = tick; lay = [k.p[0], k.p[1], k.p[2]]; wasWorld = lay; wasDrawn = lay; stakeOff = offStake(k); }
        continue;
      }
      const sal = world.men[DEALER];
      if (since < 0 && sal.action === "take the keys") {
        since = sal.actionSince;
        until = sal.actionUntil;
        const marks = marksOf(sal, DEALER);
        grab = marks.find((m) => m.mark === "grab")?.tick ?? -1;
        letGo = marks.find((m) => m.mark === "release")?.tick ?? -1;
      }
      const d = drawnOnMove(world, k, tick);
      const drawn: Vec3 = d ? d.p : [k.p[0], k.p[1], k.p[2]];
      if (worldOff < 0 && far(k.p, lay) > EPS_M) worldOff = tick;
      if (drawnOff < 0 && far(drawn, lay) > EPS_M) drawnOff = tick;
      if (worldOff >= 0 && worldRest < 0 && atRest(k)) worldRest = tick;
      const step = far(drawn, wasDrawn);
      if (grab >= 0 && tick < grab && far(drawn, lay) > EPS_M) early.push(`tick ${tick}: drawn ${(far(drawn, lay) * 1000).toFixed(2)} mm off the middle, ${grab - tick} ticks before the touch`);
      if (grab >= 0 && tick >= grab && tick <= letGo) {
        between++;
        const hold: Vec3 = handAt(sal, tick);
        if (tick === grab) holdFarAtTouch = far(hold, lay);
        if (d?.part === "rides") rides++;
        else notRiding.push(`tick ${tick}: ${d ? d.part : "drawn as the world has it"}`);
        if (tick > grab && wasHold) {
          const holdStep = far(hold, wasHold);
          if (step > largestRide) largestRide = step;
          if (step > holdStep + EPS_M) longer.push(`tick ${tick}: the keys ${(step * 1000).toFixed(3)} mm, the hold ${(holdStep * 1000).toFixed(3)} mm`);
        }
        wasHold = hold;
      }
      if (letGo >= 0 && tick > letGo && step > EPS_M) { stepsAfter++; lastAfter = step; if (step > largestAfter) largestAfter = step; }
      wasDrawn = drawn;
      wasWorld = [k.p[0], k.p[1], k.p[2]];
    }
    const k = keysOf(world.things.list as Thing[]);
    const flat: [number, number] = [k.p[0], k.p[2]];
    const moneyFar = (name: string) => Math.hypot(flat[0] - placeOf(`money.${name}`).at[0], flat[1] - placeOf(`money.${name}`).at[1]);
    const others = ["You", "Sal", "Vince", "Donnie"].filter((name) => name !== DEALER);
    const nearestOther = Math.min(Math.hypot(flat[0], flat[1]), ...others.map(moneyFar));
    console.log(`KEYSEND LOST seed ${seed}, THE STAKE: keys_staked shown ${staked}, at rest ${stakeRest}; lying as staked at ${mm(lay)}, ${(stakeOff * 1000).toFixed(2)} mm from the point ${(NEARER_DEALER_M * 1000).toFixed(0)} mm nearer the dealer than the pot's middle; the least gap to a pot piece at rest while staked ${(gapLeast * 1000).toFixed(2)} mm`);
    console.log(
      `KEYSEND LOST seed ${seed}: keys_lost shown ${lost}; the dealer's "take the keys" ${since} to ${until}, the grab mark ${grab}, the let-go mark ${letGo}; the world's place first off the middle ${worldOff}, at rest ${worldRest}; drawn first off the middle ${drawnOff}; ` +
        `ticks from the touch to the let go ${between}, drawn riding ${rides}; riding steps longer than the hold's own ${longer.length}, the largest riding step ${(largestRide * 1000).toFixed(2)} mm; the hold ${(holdFarAtTouch * 1000).toFixed(1)} mm from the keys at the touch (his scene's; the table's most is ${(STEPS.touchMostM * 1000).toFixed(0)} mm); ` +
        `after the let go ${stepsAfter} steps, the largest ${(largestAfter * 1000).toFixed(2)} mm, the last ${(lastAfter * 1000).toFixed(2)} mm; at the night's last tick ${world.tick}: ${mm(k.p)}, where ${k.where}, held by ${String(k.heldBy)}, owner ${String(k.owner)}, ${(moneyFar(DEALER) * 1000).toFixed(1)} mm from the dealer's money's place, ${(Math.hypot(flat[0], flat[1]) * 1000).toFixed(1)} mm from the middle`,
    );
    expect(lost, "keys_lost was shown").toBeGreaterThan(0);
    expect(stakeOff, "(B5503) lying as staked, the keys are 70 mm nearer the dealer than the pot's middle").toBeLessThanOrEqual(STAKE_OFF_MOST_M);
    expect(grab, "the dealer did \"take the keys\" and it has a grab mark").toBeGreaterThan(lost);
    expect(letGo, "and a let-go mark").toBeGreaterThan(grab);
    expect(worldOff, "(K4) the keys leave the middle").toBeGreaterThan(0);
    expect(worldOff, "(K4) off the middle no later than the grab mark's tick").toBeLessThanOrEqual(grab);
    expect(worldRest, "(K4) at rest").toBeGreaterThan(0);
    expect(worldRest, "(K4) at rest no later than the action's last tick").toBeLessThanOrEqual(until);
    expect(atRest(k), "(K3) at rest on the table, in no hand, to the night's end").toBe(true);
    expect(k.owner, "(K3) the dealer's").toBe(DEALER);
    expect(isPastLineOf(DEALER, flat), "(K3) on the dealer's side of his betting line").toBe(false);
    expect(moneyFar(DEALER), "(K3) at his money: nearer his money's place than the middle or any other seat's money").toBeLessThan(nearestOther);
    expect(early, "(B5466) as drawn the keys stand till the touch").toEqual([]);
    expect(notRiding, "(B5466) no tick with the keys in no hand from the touch to the let go").toEqual([]);
    expect(rides, "(B5466) riding on every tick from the touch to the let go").toBe(letGo - grab + 1);
    expect(longer, "(B5466) no step of the keys longer than the hand's own step").toEqual([]);
    expect(largestAfter, "(K7) no step over STEPS.stepMostM after the let go").toBeLessThanOrEqual(STEPS.stepMostM + EPS_M);
    if (stepsAfter > 1) expect(lastAfter, "(K7) the last step into rest is not the largest").toBeLessThan(largestAfter);
  }, 120000);
});
