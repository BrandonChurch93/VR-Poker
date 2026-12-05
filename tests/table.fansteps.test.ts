// A CARD GOES BETWEEN A MAN'S ROW AND HIS HAND OVER TICKS, NOT IN ONE (the lead's rulings B528, B753 (2) and
// B785 (4), Dec 5, 2026). One whole night (`night.first`, seed 2, the made-up player playing the player's
// moves; the sound's list read first as the page reads it, `readTheList`: the page's night, B818 4) is stepped
// tick by tick on the rough tier, the headset's; at every tick the three built men and the
// table are drawn, and for every card of a man that no path moves (in his fan, or in his row, where a fan is
// laid down and taken up from) the place the table draws it at (its row of the one instanced mesh `every card`)
// is read against the place it was drawn at on the tick before.
// What is held:
//   - the table's own steps: where the man's left hold itself went 60 mm or less in the tick, no card of his
//     steps 80 mm or more, and the steps over 60 mm of the whole night are TABLE_OVER_MOST, 0 (B832, 3). The one
//     step there was (Sal's fan closing from five cards to two on the tick he lays it down for his own draw,
//     60.2 mm at tick 46164, card.51) is gone: a card on its way down is drawn as the card of the fan it was
//     when it was laid (`fanI` of `fanN`, cards.ts layFanOnItsWay), so the fan does not close up on that tick;
//   - a card that stands (its face more than 26 degrees off lying) is in the hand: its middle within 0.15 m of
//     the man's left hold at an end, as tests/join.oneglass.test.ts holds for the cards of a fan. A CHANGED
//     CLAIM (the lead's B1066 (2), Dec 5, 2026): for a card ON ITS WAY the line is "within 0.25 m of the hold",
//     in both files. Until then it was 0.15 m on a way too, and the card took its whole turn inside 0.13 m of
//     the hold, in the last three ticks of a way of 12: Sal's up to 178 degrees in a tick. With the turn held
//     to 30 degrees a tick and the step to 60 mm the card begins to stand farther out. MEASURED on the six
//     runs (seeds 2, 5, 9, rough and film, the same on both tiers): Sal 194.7, 194.8, 194.8 mm; Vince 130.0,
//     132.4, 132.4; Donnie 77.8, 77.0, 77.0;
//   - THE TURN (the lead's B1037 (2) and B1066, Dec 5, 2026): no card on a way between a man's row and his
//     hand turns more than 30 degrees in one tick (the angle of the card's whole turn between two neighbouring
//     ticks; a step counts if the card was on a way on either). Held here for Sal and Donnie on this night.
//     MEASURED on the code before `qWayTurn` (cards.ts), seed 2: Sal 938 of 6,385 steps over 30, Vince 117 of
//     1,873, Donnie 385 of 2,590, the most 178.0. After: Sal 0, Donnie 0; Vince 28, all in "show his cards"
//     on the tick his body steps (his hand turns over in one step of his clip with his five cards on their
//     way down from it, the most 90.6 degrees), and on seed 5 Donnie's five cards turned face up where they
//     lie in his row at tick 52212, 180.0. Both are the show's, which the lead has ruled its own commit after
//     this one: Vince's count is read and printed here and held with that commit.
//     WHY THE TURN ABOUT THE NORMAL IS CUT WHERE IT IS (cards.ts, `faceTurnOf`): for a card not turned face up
//     it is taken between -90 and 270 degrees (Sal's reads 140 to 200, Vince's and Donnie's -40 to 60: the
//     shorter way would flip for Sal from one tick to the next as his hand moves); for a card the game has
//     turned face up between -300 and 60 (those read -180 to -60, which the first cut splits: 152 steps of
//     Vince's over 30 on seed 2 with one cut for all).
//   - a card not turned face up never shows its face to the seat on its way (B723: FACE_AWAY_DEGREES of
//     src/scenes/men/holds.ts, to every tested place of the seat's box).
//   - and by man (the lead's B1008, Dec 5, 2026; the bar is the holds' builder's, FACE_BACK_DEGREES): no card
//     of Sal's, Vince's or Donnie's not turned face up has its face's normal under 90 degrees to the line to
//     any of the ten tested places at any step of the night, on a way or at an end, and each man's cards are
//     read on a way (over 100 steps each). MEASURED on the code before `qFaceBetween` (cards.ts): Sal 156
//     steps under 90, the least 82.5 (tick 31107, card.40, on its way, to [-0.30, 1.05, 0.55]); Vince 0, 91.9;
//     Donnie 0, 97.0. After: Sal 0, the least 92.5; Vince 0, 91.9; Donnie 0, 97.0.
// A step with the hold itself over 60 mm is the man's own (his hand goes that far in the tick with the cards in
// it): counted and printed, not held here (MEASURED 5: Donnie's left hold going 95 mm or more on the first tick
// of an idle, with his five cards in it).
// Before the way (MEASURED by this test's count on the cards of the fan alone): every laying down and taking up
// was one step of the whole way from the row to the hand, up to about 0.49 m for Sal.
// THE WORLD'S OWN PLACE of the same cards (`t.p`, at the seat's fixed hold, which a reader of the world such as
// kit/notes/pace-against-drawn.probe.ts reads) goes the same way: no step of it over 60 mm on the same night.
// Not in this count: a card laid down and sent on a path on the same tick (a discard, a fold, a gather from
// the hand); it is on a path, and this test reads the cards no path moves. Those are counted as drawn, with
// every other thing, in tests/table.loosesteps.test.ts.
// THE DRAWER KEEPS NOTHING (B818, 3): how far a card is on its way is in the world (`data.fanUp` of the card,
// moved by the table's step), so the cards are drawn at the same places at a tick whether every tick before it
// was drawn or none was. Held by the second test at ticks where a card is in the middle of its way.
// No browser and nothing rendered: the scene's own objects are read, as tests/join.oneglass.test.ts reads them.
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, Stage, World } from "../src/core/world";
import { builtDonnie, builtDonnieState } from "../src/scenes/donnie/built";
import { joinDonnie } from "../src/scenes/donnie/built/man";
import { DONNIE } from "../src/scenes/donnie/character";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { joinFromDisk as joinSalFromDisk, parseGlb } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { FACE_AWAY_DEGREES, FACE_BACK_DEGREES, SEAT_HEAD_PLACES, faceToSeat } from "../src/scenes/men/holds";
import { readTheList } from "../src/sound/testing/listread";
import { FAN_WAY_TICKS, wayFromOf, wayShareOf } from "../src/scenes/table/cards";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string): string => join(repo, "public", "assets", "men", `${man}-body.rough.glb`);
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Man = (typeof MEN)[number];
const SEED = 2;
/** B528: no thing goes further than this in a tick, metres. */
const STEP_MOST_M = 0.06;
/**
 * A card's way between row and hand takes no step of its own on a tick his hold goes further than this,
 * metres (cards.ts, `stepFanWays`: the way stands on the tick his body steps). MEASURED Dec 5, 2026, the
 * list-read night of seed 2: 9,198 ticks of a card on such a way, the way stood on 2,475, and on the ticks
 * it went on his hold went 0.0 mm at the most.
 */
const HOLD_STILL_M = 0.005;
/** No step of the table's own is this long, metres (the lead's bar for the largest step of all is 0.1: B785, 4). */
const TABLE_LARGEST_UNDER_M = 0.08;
/**
 * What is asked (the lead's B832 (3), Dec 5, 2026): 0 steps over 60 mm. It stood at 1 as a holding line for
 * Sal's 60.2 mm at tick 46164 (card.51, "dealer draws") until the cards on their way down kept their place in
 * the fan they were laid from; MEASURED after that: 0, the largest 57.6 mm.
 */
const TABLE_OVER_MOST = 0;
/** The lead's B1037 (2), Dec 5, 2026: no card on a way to or from a man's hand turns more than this in one tick, degrees. */
const TURN_MOST_DEGREES = 30;
/** A card that stands has its middle this near the man's left hold, at the most (tests/join.oneglass.test.ts). */
const IN_HAND_M = 0.15;
/** The same for a card on its way between row and hand (the lead's B1066 (2): a changed claim, see the head of this file). */
const ON_WAY_M = 0.25;
/** The men whose turn on a way is held by this commit; Vince's comes with the show's (see the head of this file). */
const TURN_HELD: readonly Man[] = ["Sal", "Donnie"];

/** The three built men and the table of the rough tier, built into one root as the page builds them. */
const sceneOf = async () => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk("rough") })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince"));
      return joinVince({ config, body: body.scene, animations: body.animations, tier: "rough" });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie"));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], "the three men are built").toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  let every: THREE.InstancedMesh | null = null;
  root.traverse((o) => {
    if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every card") every = o as THREE.InstancedMesh;
  });
  expect(every, "the table's one mesh of cards").not.toBeNull();
  const cards = every! as THREE.InstancedMesh;
  return {
    cards,
    draw(world: World, seed: number) {
      const f: FrameInfo = { tick: world.tick, shutter: 0, next: null, frame: 0, seed, tier: "rough", diagnostic: "none", captions: false };
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

describe("a card of a man goes between his row and his hand over ticks (B528, B785 4)", () => {
  it(`rough, the whole night of seed ${SEED}: by the table no card of a man steps ${TABLE_LARGEST_UNDER_M * 1000} mm or more in a tick, its steps over ${STEP_MOST_M * 1000} mm are ${TABLE_OVER_MOST}, a standing card is in the hand, no face is shown, and no card of ${TURN_HELD.join("'s or ")}'s turns over ${TURN_MOST_DEGREES} degrees in a tick on its way`, async () => {
    expect(FAN_WAY_TICKS).toBeGreaterThanOrEqual(6);
    const read = await readTheList();
    const scene = await sceneOf();
    const cards = scene.cards;
    try {
      const n = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = n.engine.world;
      const m = new THREE.Matrix4();
      const holds: Record<Man, THREE.Object3D> = { Sal: builtSalState().man!.body.holds.L, Vince: builtVinceState().man!.body.holds.L as THREE.Object3D, Donnie: builtDonnieState().man!.body.holds.L as THREE.Object3D };
      const holdAt = (): Record<Man, THREE.Vector3> => ({ Sal: holds.Sal.getWorldPosition(new THREE.Vector3()), Vince: holds.Vince.getWorldPosition(new THREE.Vector3()), Donnie: holds.Donnie.getWorldPosition(new THREE.Vector3()) });
      let before = new Map<string, [number, number, number]>();
      let holdWas: Record<Man, THREE.Vector3> | null = null;
      let worldBefore = new Map<string, [number, number, number]>();
      let worldOver = 0;
      let worldLargest = 0;
      let worldLargestAt = "";
      const tables: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const hands: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const byAction = new Map<string, number>();
      const handTicks = new Set<string>();
      let largest = 0;
      let largestAt = "";
      let tableLargest = 0;
      let tableLargestAt = "";
      let ticks = 0;
      let steps = 0;
      let onWay = 0;
      let far = 0;
      let farAt = "";
      const standsFar: Record<Man, { m: number; at: string }> = { Sal: { m: 0, at: "" }, Vince: { m: 0, at: "" }, Donnie: { m: 0, at: "" } };
      const endsFar: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      let faceLeast = 180;
      let faceAt = "";
      let turns = new Map<string, THREE.Quaternion>();
      let turnMost = 0;
      let waysWas = new Set<string>();
      const turnSteps: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      const turnOver: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      /** Of them, those on a tick the way itself went on (the others are on the tick his body steps, when the way stands). */
      const turnOverWent: Record<Man, number> = { Sal: 0, Vince: 0, Donnie: 0 };
      let turnWentMost = 0;
      let turnWentAt = "";
      let turnAt = "";
      // NO FACE TO THE SEAT, BY MAN (the lead's B1008): of his cards not turned face up, the least angle of the
      // face's normal to the line to any of the ten tested places of the seat's box, in the night and on a way
      // between row and hand alone; the steps read on a way; the steps under FACE_BACK_DEGREES.
      const faces: Record<Man, { least: number; at: string; wayLeast: number; onWay: number; under: number }> = {
        Sal: { least: 180, at: "", wayLeast: 180, onWay: 0, under: 0 },
        Vince: { least: 180, at: "", wayLeast: 180, onWay: 0, under: 0 },
        Donnie: { least: 180, at: "", wayLeast: 180, onWay: 0, under: 0 },
      };
      // THE WAY TAKES NO STEP OF ITS OWN ON THE TICK HIS BODY STEPS (cards.ts, `stepFanWays`): how far along
      // its way each card was a tick ago, and what his hold did on the ticks a way went on.
      let upWas = new Map<string, number>();
      let wayTicks = 0;
      let wayStood = 0;
      let wentWithHold = 0;
      let wentWithHoldMost = 0;
      let wentWithHoldAt = "";
      for (let i = 0; i < 400000 && !world.game.over; i++) {
        n.engine.step(1);
        scene.draw(world, SEED);
        ticks += 1;
        const holdNow = holdAt();
        // His cards that no path moves: in his fan, and in his row (where a fan is laid and taken up from).
        const his = new Map<string, { man: Man; hid: boolean; way: boolean }>();
        for (const t of world.things.list) {
          if (t.kind !== "card" || (t.data.spot !== "fan" && t.data.spot !== "row") || t.data.path || t.where === "away" || !(MEN as readonly string[]).includes(String(t.data.seat))) continue;
          his.set(t.id, { man: t.data.seat as Man, hid: t.data.faceUp !== true, way: typeof t.data.fanUp === "number" });
        }
        const upNow = new Map<string, number>();
        for (const [id, card] of his) {
          const up = world.things.list.find((t) => t.id === id)!.data.fanUp;
          if (typeof up !== "number") continue;
          upNow.set(id, up);
          const was = upWas.get(id);
          if (was === undefined || !holdWas) continue;
          wayTicks += 1;
          if (up === was) {
            wayStood += 1;
            continue;
          }
          const hold = holdNow[card.man].distanceTo(holdWas[card.man]);
          if (hold > HOLD_STILL_M) wentWithHold += 1;
          if (hold > wentWithHoldMost) {
            wentWithHoldMost = hold;
            wentWithHoldAt = `tick ${world.tick}, ${id}, ${card.man} doing "${world.men[card.man].action}"`;
          }
        }
        const upBefore = upWas;
        upWas = upNow;
        // The world's own place of the same cards (`t.p`), which the joiner's probe reads: held as the drawn place is.
        const worldNow = new Map<string, [number, number, number]>();
        for (const t of world.things.list) {
          if (!his.has(t.id)) continue;
          const at: [number, number, number] = [t.p[0], t.p[1], t.p[2]];
          worldNow.set(t.id, at);
          const was = worldBefore.get(t.id);
          if (!was) continue;
          const d = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
          if (d > STEP_MOST_M) worldOver += 1;
          if (d > worldLargest) {
            worldLargest = d;
            worldLargestAt = `tick ${world.tick}, ${t.id}, ${String(t.data.seat)} doing "${world.men[t.data.seat as Man].action}"`;
          }
        }
        worldBefore = worldNow;
        const now = new Map<string, [number, number, number]>();
        const turnsNow = new Map<string, THREE.Quaternion>();
        const waysNow = new Set<string>();
        if (his.size > 0) {
          cards.updateWorldMatrix(true, false);
          const rows = cards.userData.rows as string[];
          for (let r = 0; r < cards.count; r++) {
            const card = his.get(rows[r] ?? "");
            if (!card) continue;
            const man = card.man;
            cards.getMatrixAt(r, m);
            m.premultiply(cards.matrixWorld);
            const e = m.elements;
            const size = Math.hypot(e[4]!, e[5]!, e[6]!);
            if (size <= 0) continue;
            const at: [number, number, number] = [e[12]!, e[13]!, e[14]!];
            now.set(rows[r]!, at);
            // How far it turned in the tick, on its way.
            const turnedTo = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(m));
            const turnedFrom = turns.get(rows[r]!);
            if ((card.way || waysWas.has(rows[r]!)) && turnedFrom) {
              const deg = (turnedFrom.angleTo(turnedTo) * 180) / Math.PI;
              turnSteps[man] += 1;
              if (deg > TURN_MOST_DEGREES) turnOver[man] += 1;
              const went = upNow.get(rows[r]!) !== upBefore.get(rows[r]!);
              if (went && deg > TURN_MOST_DEGREES) turnOverWent[man] += 1;
              if (went && deg > turnWentMost) {
                turnWentMost = deg;
                turnWentAt = `tick ${world.tick}, ${rows[r]}, ${man} doing "${world.men[man].action}"`;
              }
              if (deg > turnMost) {
                turnMost = deg;
                turnAt = `tick ${world.tick}, ${rows[r]}, ${man} doing "${world.men[man].action}"`;
              }
            }
            turnsNow.set(rows[r]!, turnedTo);
            if (card.way) waysNow.add(rows[r]!);
            if (card.way) onWay += 1;
            // A card's own y is its face: a card that lies has it up or down.
            if (Math.abs(e[5]! / size) <= 0.9) {
              const toHold = Math.hypot(at[0] - holdNow[man].x, at[1] - holdNow[man].y, at[2] - holdNow[man].z);
              if (!card.way) endsFar[man] = Math.max(endsFar[man], toHold);
              else if (toHold > standsFar[man].m) standsFar[man] = { m: toHold, at: `tick ${world.tick}, ${rows[r]}, "${world.men[man].action}", ${card.way ? "on its way" : "at an end"}` };
            }
            if (Math.abs(e[5]! / size) <= 0.9 && Math.hypot(at[0] - holdNow[man].x, at[1] - holdNow[man].y, at[2] - holdNow[man].z) > (card.way ? ON_WAY_M : IN_HAND_M)) {
              far += 1;
              farAt ||= `tick ${world.tick}, ${rows[r]}, ${man} doing "${world.men[man].action}"`;
            }
            if (card.hid) {
              const toSeat = faceToSeat(at, [e[4]! / size, e[5]! / size, e[6]! / size]);
              if (toSeat.degrees < faceLeast) {
                faceLeast = toSeat.degrees;
                faceAt = `tick ${world.tick}, ${rows[r]}, ${man} doing "${world.men[man].action}"`;
              }
              const his1 = faces[man];
              if (toSeat.degrees < FACE_BACK_DEGREES) his1.under += 1;
              if (card.way) his1.onWay += 1;
              if (toSeat.degrees < his1.least) {
                his1.least = toSeat.degrees;
                his1.at = `tick ${world.tick}, ${rows[r]}, "${world.men[man].action}", ${card.way ? "on its way" : "at an end"}, to the place [${SEAT_HEAD_PLACES[toSeat.place]!.map((v) => v.toFixed(2)).join(", ")}]`;
              }
              if (card.way && toSeat.degrees < his1.wayLeast) his1.wayLeast = toSeat.degrees;
            }
            const was = before.get(rows[r]!);
            if (!was || !holdWas) continue;
            const d = Math.hypot(at[0] - was[0], at[1] - was[1], at[2] - was[2]);
            const at1 = `tick ${world.tick}, ${rows[r]}, ${man} doing "${world.men[man].action}"`;
            const handsOwn = holdNow[man].distanceTo(holdWas[man]) > STEP_MOST_M;
            steps += 1;
            if (d > STEP_MOST_M) {
              (handsOwn ? hands : tables)[man] += 1;
              if (handsOwn) handTicks.add(`${man} ${world.tick}`);
              const key = `${man}: ${world.men[man].action}${handsOwn ? " (his hold's own step)" : ""}`;
              byAction.set(key, (byAction.get(key) ?? 0) + 1);
            }
            if (d > largest) {
              largest = d;
              largestAt = at1;
            }
            if (!handsOwn && d > tableLargest) {
              tableLargest = d;
              tableLargestAt = at1;
            }
          }
        }
        before = now;
        turns = turnsNow;
        waysWas = waysNow;
        holdWas = holdNow;
      }
      expect(world.game.over, "the night was played to its end").toBe(true);
      const table = tables.Sal + tables.Vince + tables.Donnie;
      const hand = hands.Sal + hands.Vince + hands.Donnie;
      console.log(
        `MEASURED rough, seed ${SEED}, ${read.timed} (${read.said}), ${ticks} ticks, ${steps} steps of the men's cards in fan and row, ${onWay} of them drawn on a way: over ${STEP_MOST_M * 1000} mm by the table ${table} (Sal ${tables.Sal}, Vince ${tables.Vince}, Donnie ${tables.Donnie}), the largest ${(tableLargest * 1000).toFixed(1)} mm at ${tableLargestAt}; with the hold's own step over ${STEP_MOST_M * 1000} mm ${hand} (Sal ${hands.Sal}, Vince ${hands.Vince}, Donnie ${hands.Donnie})${handTicks.size > 0 ? `, at ${[...handTicks].join(", ")}` : ""}; the largest of all ${(largest * 1000).toFixed(1)} mm at ${largestAt}; by action: ${[...byAction.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join("; ") || "none"}; standing cards over ${IN_HAND_M} m from the hold ${far}; the least face angle of a card not face up ${faceLeast.toFixed(1)} degrees at ${faceAt}`,
      );
      expect(onWay, "cards were drawn on a way in this night").toBeGreaterThan(1000);
      expect(tableLargest, `the table's largest step, at ${tableLargestAt}`).toBeLessThan(TABLE_LARGEST_UNDER_M);
      expect(table, "the table's steps over 60 mm").toBeLessThanOrEqual(TABLE_OVER_MOST);
      console.log(`MEASURED the same night, a standing card's middle from the man's left hold, the farthest ON ITS WAY (the bar ${ON_WAY_M * 1000} mm): ${MEN.map((m) => `${m} ${(standsFar[m].m * 1000).toFixed(1)} mm (${standsFar[m].at})`).join("; ")}; AT AN END (the bar ${IN_HAND_M * 1000} mm): ${MEN.map((m) => `${m} ${(endsFar[m] * 1000).toFixed(1)} mm`).join(", ")}; past its bar at ${far} steps`);
      expect(far, `standing cards out of the hand, the first at ${farAt}`).toBe(0);
      console.log(
        `MEASURED the same night, the ways between row and hand: ${wayTicks} ticks of a card on such a way, the way stood on ${wayStood} of them (his body's step); it went on while his hold went over ${HOLD_STILL_M * 1000} mm on ${wentWithHold}; the largest step of his hold on a tick a way went on ${(wentWithHoldMost * 1000).toFixed(1)} mm at ${wentWithHoldAt}`,
      );
      expect(wayStood, "ticks on which a way stood for his body's step").toBeGreaterThan(1000);
      expect(wentWithHold, `a way went on while his hold stepped: the largest ${(wentWithHoldMost * 1000).toFixed(1)} mm at ${wentWithHoldAt}`).toBe(0);
      console.log(`MEASURED the same night, the world's own place of the same cards (t.p): steps over ${STEP_MOST_M * 1000} mm ${worldOver}; the largest ${(worldLargest * 1000).toFixed(1)} mm at ${worldLargestAt}`);
      expect(worldOver, `the world's own steps over 60 mm; the largest at ${worldLargestAt}`).toBe(0);
      expect(faceLeast, `the least face angle, at ${faceAt}`).toBeGreaterThanOrEqual(FACE_AWAY_DEGREES);
      console.log(
        `MEASURED the same night, a card not turned face up against the ten places of the seat's box, by man: ${MEN.map((m) => `${m}: under ${FACE_BACK_DEGREES} degrees at ${faces[m].under} steps, the least ${faces[m].least.toFixed(1)} (${faces[m].at}); on a way between row and hand ${faces[m].onWay} steps, the least there ${faces[m].wayLeast.toFixed(1)}`).join("; ")}`,
      );
      console.log(`MEASURED the same night, a card's turn in one tick on a way to or from a man's hand: over ${TURN_MOST_DEGREES} degrees ${MEN.map((m) => `${m} ${turnOver[m]} of ${turnSteps[m]} steps (${turnOverWent[m]} of them on a tick the way went on)`).join(", ")}; the most ${turnMost.toFixed(1)} degrees at ${turnAt}; the most on a tick the way went on ${turnWentMost.toFixed(1)} at ${turnWentAt}`);
      // Every man, on the ticks the way itself goes on (the way's own turn; what is left of Vince's is on the tick his body steps).
      for (const m of MEN) expect(turnOverWent[m], `${m}: steps of a card turned over ${TURN_MOST_DEGREES} degrees on a tick its way went on; the most ${turnWentMost.toFixed(1)} at ${turnWentAt}`).toBe(0);
      for (const m of TURN_HELD) {
        expect(turnSteps[m], `${m}: steps of a card read on a way`).toBeGreaterThan(1000);
        expect(turnOver[m], `${m}: steps of a card on its way turned over ${TURN_MOST_DEGREES} degrees in one tick; the most of the night ${turnMost.toFixed(1)} at ${turnAt}`).toBe(0);
      }
      for (const m of MEN) {
        expect(faces[m].onWay, `${m}: steps of a card not turned face up read on a way`).toBeGreaterThan(100);
        expect(faces[m].under, `${m}: a card not turned face up with its face turned to a tested place of the seat's box: the least ${faces[m].least.toFixed(1)} degrees, ${faces[m].at}`).toBe(0);
        expect(faces[m].least, `${m}: the least face angle, ${faces[m].at}`).toBeGreaterThanOrEqual(FACE_BACK_DEGREES);
      }
    } finally {
      scene.dispose();
    }
  }, 600000);

  it("the drawer keeps nothing: cards in the middle of a way are drawn at the same places at a tick whether every tick before it was drawn or none", async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const rowsAt = (world: World): Map<string, number[]> => {
        scene.draw(world, SEED);
        const out = new Map<string, number[]>();
        const rows = scene.cards.userData.rows as string[];
        const m = new THREE.Matrix4();
        for (let r = 0; r < scene.cards.count; r++) {
          scene.cards.getMatrixAt(r, m);
          out.set(rows[r]!, [...m.elements]);
        }
        return out;
      };
      const onWayOf = (world: World, man: Man): number => world.things.list.filter((t) => t.kind === "card" && t.data.seat === man && typeof t.data.fanUp === "number" && t.data.fanUp >= 3 && t.data.fanUp <= 9).length;
      // The night drawn at every tick: the first tick at which each man has a card in the middle of its way.
      const drawn = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const found = new Map<Man, { tick: number; rows: Map<string, number[]> }>();
      for (let i = 0; i < 30000 && found.size < MEN.length && !drawn.engine.world.game.over; i++) {
        drawn.engine.step(1);
        const rows = rowsAt(drawn.engine.world);
        for (const man of MEN) if (!found.has(man) && onWayOf(drawn.engine.world, man) > 0) found.set(man, { tick: drawn.engine.world.tick, rows });
      }
      expect([...found.keys()].sort(), "each man had a card in the middle of a way").toEqual([...MEN].sort());
      // The same night stepped with nothing drawn, and drawn at those ticks alone.
      const stepped = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const ticksOf = [...found.entries()].sort((a, b) => a[1].tick - b[1].tick);
      for (const [man, at] of ticksOf) {
        while (stepped.engine.world.tick < at.tick) stepped.engine.step(1);
        const rows = rowsAt(stepped.engine.world);
        expect(onWayOf(stepped.engine.world, man), `${man} at tick ${at.tick}: a card in the middle of its way`).toBeGreaterThan(0);
        expect(rows.size, `tick ${at.tick}: as many cards drawn`).toBe(at.rows.size);
        let most = 0;
        for (const [id, m] of rows) {
          const was = at.rows.get(id);
          expect(was, `tick ${at.tick}: ${id} drawn in both`).toBeDefined();
          for (let k = 0; k < 16; k++) most = Math.max(most, Math.abs(m[k]! - was![k]!));
        }
        console.log(`MEASURED rough, seed ${SEED}, tick ${at.tick} (${man} has a card in the middle of a way): the ${rows.size} cards drawn after no draw before, against drawn at every tick: the largest difference of a matrix's number ${most}`);
        expect(most, `tick ${at.tick}: the same places`).toBe(0);
      }
    } finally {
      scene.dispose();
    }
  }, 300000);

  // A CARD THAT HAS LEFT A HAND TAKES NONE OF THE HAND'S LATER STEPS (the lead's B960 (2)). A card that left a
  // man's fan on a path (a fold, a discard, a gather from the hand) is drawn at its path's place moved by what
  // the built hand is away from the world's hand, as much as is left of its way (cards.ts, `rideWayPose`).
  // That offset is now the hand's as it was on the tick the card left it (`data.fanAt`; draw.ts, `holdLThen`),
  // so it is the same on every tick of the way, however the hand goes meanwhile. MEASURED before, on the
  // list-read night of seed 2 with the holds' 08a649a8 and Sal's c77db17f merged: card.37 stepped 60.5 mm at
  // tick 45264, six ticks out of Vince's fan, 11/17 of his left hold's step of 31.6 mm in it.
  it("a card that has left a hand takes none of the hand's later steps, and is drawn at the same place whether every tick before was drawn or none", async () => {
    await readTheList();
    const scene = await sceneOf();
    try {
      const m = new THREE.Matrix4();
      const placesAt = (world: World): Map<string, number[]> => {
        scene.draw(world, SEED);
        const out = new Map<string, number[]>();
        const rows = scene.cards.userData.rows as string[];
        for (let r = 0; r < scene.cards.count; r++) {
          scene.cards.getMatrixAt(r, m);
          out.set(rows[r]!, [...m.elements]);
        }
        return out;
      };
      const holds: Record<Man, THREE.Object3D> = { Sal: builtSalState().man!.body.holds.L, Vince: builtVinceState().man!.body.holds.L as THREE.Object3D, Donnie: builtDonnieState().man!.body.holds.L as THREE.Object3D };
      const drawn = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      const world: World = drawn.engine.world;
      // Per card and leaving tick: the offset of the built hand that is drawn (what is drawn less the path's
      // place, over the share of the way that is left), and the hold's place, on the tick before.
      const was = new Map<string, { offset: THREE.Vector3; hold: THREE.Vector3 }>();
      const leavings = new Set<string>();
      const men = new Set<string>();
      let read = 0;
      let offsetMost = 0;
      let offsetMostAt = "";
      let holdMost = 0;
      let holdMostAt = "";
      const stills: { tick: number; rows: Map<string, number[]>; id: string }[] = [];
      for (let i = 0; i < 20000 && !world.game.over; i++) {
        drawn.engine.step(1);
        const rows = placesAt(world);
        const now = new Map<string, { offset: THREE.Vector3; hold: THREE.Vector3 }>();
        for (const t of world.things.list) {
          if (t.kind !== "card" || t.where === "away") continue;
          const from = wayFromOf(t);
          if (!from || from.at === null || !(from.seat in holds)) continue;
          const onMove = drawnOnMove(world, t, world.tick);
          if (onMove?.hidden) continue;
          const share = onMove ? (onMove.way ?? 0) : wayShareOf(t);
          const row = rows.get(t.id);
          if (!row || share < 0.2) continue;
          const base = onMove ? onMove.p : t.p;
          const key = `${t.id}|${from.at}`;
          const offset = new THREE.Vector3((row[12]! - base[0]) / share, (row[13]! - base[1]) / share, (row[14]! - base[2]) / share);
          const hold = holds[from.seat as Man].getWorldPosition(new THREE.Vector3());
          now.set(key, { offset, hold });
          const b = was.get(key);
          if (b) {
            read += 1;
            leavings.add(key);
            men.add(from.seat);
            const d = offset.distanceTo(b.offset);
            if (d > offsetMost) {
              offsetMost = d;
              offsetMostAt = `${t.id} at tick ${world.tick}, out of ${from.seat}'s fan since tick ${from.at}`;
            }
            const h = hold.distanceTo(b.hold);
            if (h > holdMost) {
              holdMost = h;
              holdMostAt = `${from.seat}'s left hold at tick ${world.tick}, ${t.id} out of his fan since tick ${from.at}`;
            }
            if (stills.length < 3 && world.tick - from.at >= 6 && h > 0.005 && !stills.some((x) => x.id.endsWith(`|${from.seat}`))) stills.push({ tick: world.tick, rows, id: `${t.id}|${from.seat}` });
          }
        }
        was.clear();
        for (const [k, v] of now) was.set(k, v);
      }
      console.log(
        `MEASURED rough, seed ${SEED}, the first ${world.tick} ticks drawn at every tick: ${leavings.size} cards that left a fan on a path (${[...men].sort().join(", ")}), ${read} ticks of them read: the drawn hand's offset changed ${(offsetMost * 1000).toFixed(3)} mm in a tick at the most (${offsetMostAt}); the man's left hold itself went ${(holdMost * 1000).toFixed(1)} mm in a tick at the most meanwhile (${holdMostAt})`,
      );
      expect(leavings.size, "cards that left a fan on a path").toBeGreaterThan(10);
      expect(holdMost, "the hold itself went in a tick while a card was on its way from it").toBeGreaterThan(0.02);
      expect(offsetMost, `the drawn hand's offset changed in a tick: ${offsetMostAt}`).toBeLessThan(0.0005);
      // The same night stepped with nothing drawn, and drawn at those ticks alone (B818, 3).
      expect(stills.length, "ticks with a card six ticks or more out of a hand whose hold went on that tick").toBeGreaterThan(0);
      const stepped = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true });
      for (const still of stills.sort((a, b) => a.tick - b.tick)) {
        while (stepped.engine.world.tick < still.tick) stepped.engine.step(1);
        const rows = placesAt(stepped.engine.world);
        let most = 0;
        for (const [id, row] of rows) {
          const b = still.rows.get(id);
          expect(b, `tick ${still.tick}: ${id} drawn in both`).toBeDefined();
          for (let k = 0; k < 16; k++) most = Math.max(most, Math.abs(row[k]! - b![k]!));
        }
        console.log(`MEASURED rough, seed ${SEED}, tick ${still.tick} (${still.id.replace("|", ", out of the fan of ")}): the ${rows.size} cards drawn after no draw before, against drawn at every tick: the largest difference of a matrix's number ${most}`);
        expect(most, `tick ${still.tick}: the same places`).toBe(0);
      }
    } finally {
      scene.dispose();
    }
  }, 300000);
});
