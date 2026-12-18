// THE SHARED WALK of the six files tests/join.oneglass.<tier>.<seed>.test.ts (the lead's B1193 (2), Dec 5,
// 2026: one night a file, every assertion word for word; before, the six nights were the six tests of one
// file, tests/join.oneglass.test.ts, 1,063.91 s alone on a quiet machine). This file is no test file: each of
// the six calls `oneGlassNights` with its one tier and its one seed.
// THE NIGHTS ARE THE PAGE'S (the lead's B1122 and B1130 (4), Dec 5, 2026): the sound's list is read before
// each night as the page reads it (`readTheList`, src/sound/testing/listread.ts), so every line lasts its
// voice file's length and the night's ticks are the page's. Before, the nights were Node's with silent
// lengths (67,059, 93,247 and 138,154 ticks for seeds 2, 5 and 9), which alone meet no bar on a night. What
// the list read was is printed first for each night; the list's commit is the tree's
// (`git log -1 --format=%H -- public/audio/manifest.json`).
// ONE GLASS AT EACH PLACE, THE TABLE'S (the lead's rulings B510 and B621, Dec 5, 2026). Three whole nights
// (seeds 2, 5 and 9, `night.first`, the made-up player playing the player's moves) are stepped tick by tick;
// at every tick the three built men and the table are drawn into a scene of each tier (`rough`, the headset
// tier; `film`), and the glasses drawn at each of the four places (Sal, Vince, Donnie, the player) are
// counted BY MESH NAME:
//   - the table's: the rows of its one instanced mesh `every glass` whose thing is `glass.<place>`;
//   - a man's own: every shown mesh under `<man>.built` that is named, or hangs under a node named, with
//     "glass" or "whiskey" in the name (Vince's `vince.prop.whiskeyGlass`, Donnie's `donnie_prop_glass`): one
//     glass for a named group, however many meshes make it.
// Exactly one at each place at every tick. Before B510's change two were drawn at Vince's place and at
// Donnie's (MEASURED on the join 74500a2d by this test: it fails there).
// ONE FAN IN EACH MAN'S HAND, THE TABLE'S (rulings B505 and B651, 4), counted in the same walk: the table's
// instances are the game's cards, so they are what a man holds. At every tick, for Sal, Vince and Donnie:
//   - a man's own fan: every shown mesh under `<man>.built` that is named, or hangs under a node named, with
//     "card" in the name (Vince's `vince.prop.cards`, Donnie's `donnie_cards`): none is drawn;
//   - the table's fan: the rows of `every card` whose thing is a card of his in the spot "fan". While they
//     stand up (not laid on the felt) the middle of each is in his left hand: no farther from his left hold
//     than FAN_IN_HAND_M; a card ON ITS WAY between row and hand (`data.fanUp` a number) no farther than
//     FAN_ON_WAY_M (the lead's B1066 (2), Dec 5, 2026: a changed claim, 0.25 m in place of 0.15 m for a card
//     on its way; a card at its end in the fan keeps the 0.15 m).
// Before B505's change (MEASURED on 74500a2d by this test: it fails there) each of the two men drew his own
// fan of five all night, beside the table's cards, which stood over the rail away from his hand.
// NO MAN'S CARD SHOWS ITS FACE TO THE SEAT BEFORE THE SHOWDOWN (the lead's rule B723, and the box of B737),
// counted in the same walk: every card of a man that the game has not turned face up (`data.faceUp`; in his
// fan, in his row, on its way), as the table draws it. The angle between its face's normal (the card's own +y)
// and the line from the card to each tested place of the box the player's eye may be in (SEAT_HEAD_BOX in
// src/scenes/men/holds.ts: the eye place, the eight corners, the middle of the forward face) is never under
// FACE_AWAY_DEGREES (60). Before the fan's turn (MEASURED by `npm run men:glassnight` on 56c4781a, rough, to the
// eye place alone) the faces of Vince's fan looked to the side of the seat's eye at every tick he held it, at
// the most 17.7 degrees off edge-on, 72.3 degrees from the line: over this bar, and the colour of the pips could
// be told at 3x; so this bar alone did not fail there, and the turn was made on the lead's rule, not on it.
// So a second bar, which did fail there (89,408 ticks on the three nights): to the eye place itself no such
// card's face is turned at all: the angle to the eye place is never under 90 degrees. And a third (the lead's
// B772): nor to any of the ten places (FACE_BACK_DEGREES, holds.ts). Vince's turned fan stood 88.6 degrees from
// the line to the corner [0.30, 1.05, 0.55] in "call" on the three nights of both tiers (87.1 in "lean back" on
// the bodies of the join's 40d0dba3); his fan's tilt in the hold was mended by 0.09 rad for it (VINCE_FAN,
// holds.ts, where the numbers are).
// No browser and nothing rendered: the scene's own objects are read. Each man is built by his scene's own
// builder (`builtSal`, `builtVince`, `builtDonnie`: his props are attached and switched as in the game) from
// his body file in public/assets/men/ of this tier, read from this machine's disk through the builder's
// `load` (a GLB's loader does not fetch in Node); no head is joined (no head file carries a glass).
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";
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
import { builtState as builtVinceState, builtVince } from "../src/scenes/vince/built";
import { joinVince } from "../src/scenes/vince/built/man";
import { FACE_AWAY_DEGREES, FACE_BACK_DEGREES, faceToSeat, SEAT_HEAD_PLACES } from "../src/scenes/men/holds";
import { type ShownWatch, watchShown } from "../src/scenes/men/shownheld.tool";
import { VINCE } from "../src/scenes/vince/character";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");
const bodyFile = (man: string, tier: Tier): string => join(repo, "public", "assets", "men", `${man}-body.${tier}.glb`);
const PLACES = ["Sal", "Vince", "Donnie", "You"] as const;
type Place = (typeof PLACES)[number];
const MEN = ["Sal", "Vince", "Donnie"] as const;
const OWN_GLASS = /glass|whiskey/i;
const OWN_FAN = /card/i;
/** A card of a fan that stands up has its middle this near the man's left hold, at the most (the fan turns 75 mm under a card's middle). */
const FAN_IN_HAND_M = 0.15;
/**
 * The same for a card of the fan ON ITS WAY between row and hand (the lead's B1066 (2), Dec 5, 2026). It
 * turns no more than 30 degrees in a tick (B1037, 2) on a way of 12 ticks with no step over 60 mm (B528), so
 * it begins to stand farther out than 0.15 m. MEASURED on the six nights by tests/table.fansteps.test.ts:
 * Sal 194.8 mm at the most, Vince 132.4, Donnie 77.8.
 */
const FAN_ON_WAY_M = 0.25;
export const SEEDS = [2, 5, 9] as const;
/** The seat's eye place alone (the first of SEAT_HEAD_PLACES). */
const EYE_PLACE = [SEAT_HEAD_PLACES[0]!];
const TIERS = ["rough", "film"] as const;
type Tier = (typeof TIERS)[number];

interface Scene {
  tier: Tier;
  root: THREE.Group;
  draw(world: Readonly<World>, tick: number, seed: number): void;
  /** Each man's left hold (`body.holds.L`), where his cards are held. */
  holdL: Record<(typeof MEN)[number], THREE.Object3D>;
  dispose(): void;
}

/** The three built men and the table, built into one root as the page builds them on this tier. */
const sceneOf = async (tier: Tier): Promise<Scene> => {
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const noStandIn = (): never => {
    throw new Error("a stand-in was asked for: the built files did not load");
  };
  const sal = await builtSal({ standIn: noStandIn, load: () => joinSalFromDisk(tier) })(SAL, stage, ctx);
  const vince = await builtVince({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("vince", tier));
      return joinVince({ config, body: body.scene, animations: body.animations, tier });
    },
  })(VINCE, stage, ctx);
  const donnie = await builtDonnie({
    standIn: noStandIn,
    load: async () => {
      const body = await parseGlb(bodyFile("donnie", tier));
      return joinDonnie({ config, body: body.scene, animations: body.animations });
    },
  })(DONNIE, stage, ctx);
  expect([builtSalState().drawn, builtVinceState().drawn, builtDonnieState().drawn], `${tier}: the three men are built`).toEqual(["built", "built", "built"]);
  await tableSystem.build!(stage, ctx);
  const frame = (tick: number, seed: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed, tier, diagnostic: "none", captions: false });
  return {
    tier,
    root,
    holdL: { Sal: builtSalState().man!.body.holds.L, Vince: builtVinceState().man!.body.holds.L as THREE.Object3D, Donnie: builtDonnieState().man!.body.holds.L as THREE.Object3D },
    draw(world, tick, seed) {
      const f = frame(tick, seed);
      sal.draw(world, f);
      vince.draw(world, f);
      donnie.draw(world, f);
      tableSystem.draw!(world as World, f);
    },
    dispose() {
      sal.dispose?.();
      vince.dispose?.();
      donnie.dispose?.();
    },
  };
};

interface Count {
  table: number;
  own: number;
  /** The names of the man's own glass groups that are shown. */
  ownNames: string[];
}

/** The glasses drawn at each place now, by mesh name. A node that is not shown hides all under it and is passed over. */
const glassesDrawn = (root: THREE.Object3D): Record<Place, Count> => {
  const out = { Sal: { table: 0, own: 0, ownNames: [] }, Vince: { table: 0, own: 0, ownNames: [] }, Donnie: { table: 0, own: 0, ownNames: [] }, You: { table: 0, own: 0, ownNames: [] } } as Record<Place, Count>;
  const walk = (o: THREE.Object3D, man: (typeof MEN)[number] | null, named: string | null): void => {
    if (!o.visible) return;
    if (man === null) {
      for (const m of MEN) if (o.name === `${m.toLowerCase()}.built`) man = m;
    } else if (named === null && OWN_GLASS.test(o.name)) named = o.name;
    if ((o as THREE.Mesh).isMesh) {
      const every = o as THREE.InstancedMesh;
      if (every.isInstancedMesh && every.name === "every glass") {
        const rows = every.userData.rows as string[];
        for (let i = 0; i < every.count; i++) for (const p of PLACES) if (rows[i] === `glass.${p}`) out[p].table += 1;
      } else if (man !== null && named !== null && !out[man].ownNames.includes(named)) out[man].ownNames.push(named);
    }
    for (const c of o.children) walk(c, man, named);
  };
  for (let top: THREE.Object3D | null = root; top; top = top.parent) if (!top.visible) return out;
  walk(root, null, null);
  for (const m of MEN) out[m].own = out[m].ownNames.length;
  return out;
};

interface FanNow {
  /** The names of the man's own fan groups that are shown. */
  ownNames: string[];
  /** His cards in the spot "fan" that the table draws: those that stand up, those laid on the felt. */
  up: number;
  down: number;
  /** The farthest of his standing cards' middles from his left hold, metres (0 with none): of the cards at their end in the fan, and of those on their way. */
  farM: number;
  wayFarM: number;
  /** The least angle, degrees, between the face of a card of his not turned face up and the line to a tested place of the seat's box (180 with none drawn); that place's number; the card. */
  faceLeast: number;
  facePlace: number;
  faceCard: string;
  /** The least such angle to the eye place alone (180 with none drawn). */
  eyeLeast: number;
  /**
   * His cards the game has shown that his hand still holds for its lay (src/scenes/men/shownheld.tool.ts: the
   * game's own hand_shown of this hand, the event's five, his fan, the exact tick, his "show his cards" to the
   * lay; the lead's B11797 and B11813, Dec 18, 2026). They are counted apart, not as hidden; the bars stand.
   */
  shownHeld: number;
}

const _at = new THREE.Vector3();
const _hold = new THREE.Vector3();
const _m = new THREE.Matrix4();

/** The fans drawn at each man's place now: his own by mesh name, and the table's cards of his fan by their rows. */
const fansDrawn = (scene: Scene, world: Readonly<World>, shown: ShownWatch): Record<(typeof MEN)[number], FanNow> => {
  const out = Object.fromEntries(MEN.map((m) => [m, { ownNames: [], up: 0, down: 0, farM: 0, wayFarM: 0, faceLeast: 180, facePlace: 0, faceCard: "", eyeLeast: 180, shownHeld: 0 }])) as unknown as Record<(typeof MEN)[number], FanNow>;
  const fanOf = new Map<string, (typeof MEN)[number]>();
  /** The cards of a fan that are on their way between row and hand. */
  const onWay = new Set<string>();
  /** Every card of a man that the game has not turned face up and that is in the game (not in the deck, not thrown away). */
  const hidOf = new Map<string, { man: (typeof MEN)[number]; spot: string }>();
  for (const t of world.things.list) {
    if (t.kind !== "card" || !(MEN as readonly string[]).includes(String(t.data.seat))) continue;
    if (t.data.spot === "fan") fanOf.set(t.id, t.data.seat as (typeof MEN)[number]);
    if (t.data.spot === "fan" && typeof t.data.fanUp === "number") onWay.add(t.id);
    if (shown.held(t, world)) out[t.data.seat as (typeof MEN)[number]].shownHeld += 1;
    else if (t.data.faceUp !== true && t.data.spot !== "deck" && t.data.spot !== "discards" && t.where !== "away") hidOf.set(t.id, { man: t.data.seat as (typeof MEN)[number], spot: String(t.data.spot) });
  }
  const walk = (o: THREE.Object3D, man: (typeof MEN)[number] | null, named: string | null): void => {
    if (!o.visible) return;
    if (man === null) {
      for (const m of MEN) if (o.name === `${m.toLowerCase()}.built`) man = m;
    } else if (named === null && OWN_FAN.test(o.name)) named = o.name;
    if ((o as THREE.Mesh).isMesh) {
      const every = o as THREE.InstancedMesh;
      if (every.isInstancedMesh && every.name === "every card" && hidOf.size + fanOf.size > 0) {
        every.updateWorldMatrix(true, false);
        const rows = every.userData.rows as string[];
        for (let i = 0; i < every.count; i++) {
          const hid = hidOf.get(rows[i] ?? "");
          const man = fanOf.get(rows[i] ?? "");
          if (!man && !hid) continue;
          every.getMatrixAt(i, _m);
          _m.premultiply(every.matrixWorld);
          if (hid) {
            // A card's face looks along its own +y (`faceOf`, src/scenes/table/cards.ts). A row drawn at no size is not drawn.
            const e = _m.elements;
            const size = Math.hypot(e[4]!, e[5]!, e[6]!);
            if (size > 0) {
              const toSeat = faceToSeat([e[12]!, e[13]!, e[14]!], [e[4]! / size, e[5]! / size, e[6]! / size]);
              out[hid.man].eyeLeast = Math.min(out[hid.man].eyeLeast, faceToSeat([e[12]!, e[13]!, e[14]!], [e[4]! / size, e[5]! / size, e[6]! / size], EYE_PLACE).degrees);
              if (toSeat.degrees < out[hid.man].faceLeast) {
                out[hid.man].faceLeast = toSeat.degrees;
                out[hid.man].facePlace = toSeat.place;
                out[hid.man].faceCard = `${rows[i]} in the spot "${hid.spot}"`;
              }
            }
          }
          if (!man) continue;
          // A card's own y is its face: a card laid on the felt has it up or down.
          const lying = Math.abs(_m.elements[5]!) > 0.9;
          if (lying) out[man].down += 1;
          else {
            out[man].up += 1;
            _at.setFromMatrixPosition(_m);
            const far = _at.distanceTo(scene.holdL[man].getWorldPosition(_hold));
            if (onWay.has(rows[i]!)) out[man].wayFarM = Math.max(out[man].wayFarM, far);
            else out[man].farM = Math.max(out[man].farM, far);
          }
        }
      } else if (man !== null && named !== null && !out[man].ownNames.includes(named)) out[man].ownNames.push(named);
    }
    for (const c of o.children) walk(c, man, named);
  };
  walk(scene.root, null, null);
  return out;
};

interface FanCount {
  /** Ticks at which his own fan was drawn; of them, those with the table's fan of his standing up too (two fans), with cards of his drawn by the table anywhere, and with no card of his in the game. */
  own: number;
  ownFirst: number | null;
  ownNames: string[];
  twoFans: number;
  ownBesideTableCards: number;
  ownWithNoCards: number;
  /** Ticks at which the table drew cards of his fan standing up; laid down. */
  up: number;
  down: number;
  /** The farthest a standing card's middle was from his left hold, metres (at its end in the fan; on its way), and the ticks one was past FAN_IN_HAND_M or, on its way, past FAN_ON_WAY_M. */
  farM: number;
  wayFarM: number;
  farTicks: number;
  farFirst: number | null;
  /** Ticks at which a card of his, not turned face up by the game, had its face's normal within FACE_AWAY_DEGREES of the line to a tested place of the seat's box; the first; the least angle of the night, and where. */
  faceTicks: number;
  faceFirst: number | null;
  faceLeast: number;
  faceLeastAt: string;
  /** Ticks at which such a card's face was turned to the eye place itself (under 90 degrees to it); the first; the least angle to the eye place. */
  eyeTicks: number;
  eyeFirst: number | null;
  eyeLeast: number;
  /** Ticks at which cards of his were counted apart as shown by the game and still held for his hand's lay; the most of them at one tick. */
  shownTicks: number;
  shownMost: number;
}

interface NightCount {
  fans: Record<(typeof MEN)[number], FanCount>;
  ticks: number;
  /** For each place: the ticks at which the glasses drawn were not exactly one, the first of them, and the most and the fewest drawn. */
  places: Record<Place, { wrong: number; first: number | null; most: number; fewest: number; ownNames: string[] }>;
  /** Ticks at which each man was in his sip. */
  sips: Record<(typeof MEN)[number], number>;
}

const countNight = (scene: Scene, seed: number): NightCount => {
  const n = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = n.engine.world;
  const out: NightCount = {
    ticks: 0,
    places: Object.fromEntries(PLACES.map((p) => [p, { wrong: 0, first: null, most: 0, fewest: Infinity, ownNames: [] }])) as unknown as NightCount["places"],
    sips: { Sal: 0, Vince: 0, Donnie: 0 },
    fans: Object.fromEntries(MEN.map((m) => [m, { own: 0, ownFirst: null, ownNames: [], twoFans: 0, ownBesideTableCards: 0, ownWithNoCards: 0, up: 0, down: 0, farM: 0, wayFarM: 0, farTicks: 0, farFirst: null, faceTicks: 0, faceFirst: null, faceLeast: 180, faceLeastAt: "", eyeTicks: 0, eyeFirst: null, eyeLeast: 180, shownTicks: 0, shownMost: 0 }])) as unknown as NightCount["fans"],
  };
  const shown = watchShown();
  for (let i = 0; i < 400000 && !world.game.over; i++) {
    n.engine.step(1);
    shown.read(world);
    scene.draw(world, world.tick, seed);
    const now = glassesDrawn(scene.root);
    out.ticks += 1;
    for (const m of MEN) if (world.men[m].action === "sip") out.sips[m] += 1;
    const fans = fansDrawn(scene, world, shown);
    for (const m of MEN) {
      const f = fans[m];
      const row = out.fans[m];
      if (f.ownNames.length > 0) {
        row.own += 1;
        row.ownFirst ??= world.tick;
        for (const name of f.ownNames) if (!row.ownNames.includes(name)) row.ownNames.push(name);
        if (f.up > 0) row.twoFans += 1;
        const his = world.things.list.some((t) => t.kind === "card" && t.data.seat === m && t.data.spot !== "deck" && t.data.spot !== "discards" && t.where !== "away");
        if (his) row.ownBesideTableCards += 1;
        else row.ownWithNoCards += 1;
      }
      if (f.up > 0) row.up += 1;
      if (f.down > 0) row.down += 1;
      row.farM = Math.max(row.farM, f.farM);
      row.wayFarM = Math.max(row.wayFarM, f.wayFarM);
      if (f.farM > FAN_IN_HAND_M || f.wayFarM > FAN_ON_WAY_M) {
        row.farTicks += 1;
        row.farFirst ??= world.tick;
      }
      if (f.faceLeast < FACE_AWAY_DEGREES) {
        row.faceTicks += 1;
        row.faceFirst ??= world.tick;
      }
      if (f.eyeLeast < FACE_BACK_DEGREES) {
        row.eyeTicks += 1;
        row.eyeFirst ??= world.tick;
      }
      row.eyeLeast = Math.min(row.eyeLeast, f.eyeLeast);
      if (f.shownHeld > 0) row.shownTicks += 1;
      row.shownMost = Math.max(row.shownMost, f.shownHeld);
      if (f.faceLeast < row.faceLeast) {
        row.faceLeast = f.faceLeast;
        row.faceLeastAt = `tick ${world.tick}, ${f.faceCard}, ${world.men[m].action}, to the place [${SEAT_HEAD_PLACES[f.facePlace]!.map((v) => v.toFixed(2)).join(", ")}]`;
      }
    }
    for (const p of PLACES) {
      const drawn = now[p].table + now[p].own;
      const row = out.places[p];
      row.most = Math.max(row.most, drawn);
      row.fewest = Math.min(row.fewest, drawn);
      for (const name of now[p].ownNames) if (!row.ownNames.includes(name)) row.ownNames.push(name);
      if (drawn !== 1) {
        row.wrong += 1;
        row.first ??= world.tick;
      }
    }
  }
  expect(world.game.over, `night ${seed}: played to its end`).toBe(true);
  return out;
};

/** The tests of the nights of `seeds` on `tiers`: one test a night, as they stood in the one file. */
export const oneGlassNights = (tiers: readonly Tier[] = TIERS, seeds: readonly number[] = SEEDS): void => {
  describe("one glass is drawn at each of the four places, the table's (B510), and one fan in each man's hand, the table's (B505)", () => {
  for (const tier of tiers) {
    // One test a night (the lead's B790, 3: a test near 480 s is split, no assertion lost; with the three nights in
    // one test film took 473.5 s on Dec 5, 2026). Each builds the tier's scene of its own and holds every bar.
    for (const seed of seeds) {
      it(`${tier}, seed ${seed}: at every tick of the whole night, exactly one glass at Sal's, Vince's, Donnie's and the player's place`, async () => {
        const read = await readTheList();
        console.log(`MEASURED ${tier}, night.first seed ${seed}: ${read.said}`);
        expect(read.linesTimed, `${tier} seed ${seed}: lines that last their voice file's length, by the list read`).toBeGreaterThan(0);
        const scene = await sceneOf(tier);
        try {
          const wrong: string[] = [];
          const wrongFans: string[] = [];
          const wrongFaces: string[] = [];
          const night = countNight(scene, seed);
          console.log(
            `MEASURED ${tier}, night.first seed ${seed}: ${night.ticks} ticks (sips: ${MEN.map((m) => `${m} ${night.sips[m]}`).join(", ")}); ` +
              PLACES.map((p) => `${p} ${night.places[p].fewest} to ${night.places[p].most} drawn, not one at ${night.places[p].wrong} ticks${night.places[p].first === null ? "" : ` (first ${night.places[p].first})`}${night.places[p].ownNames.length ? `, own ${night.places[p].ownNames.join(" ")}` : ""}`).join("; "),
          );
          for (const m of MEN) expect(night.sips[m], `${tier} seed ${seed}: ${m} sips in the night`).toBeGreaterThan(0);
          console.log(
            `MEASURED ${tier}, night.first seed ${seed}, fans: ` +
              MEN.map((m) => {
                const f = night.fans[m];
                return `${m}: his own fan drawn at ${f.own} ticks${f.ownNames.length ? ` (${f.ownNames.join(", ")}; with the table's fan standing too ${f.twoFans}, beside cards of his the table draws ${f.ownBesideTableCards}, with no card of his in the game ${f.ownWithNoCards})` : ""}; the table's fan up at ${f.up} ticks, laid down at ${f.down}; its farthest card from his left hold ${(f.farM * 1000).toFixed(1)} mm at its end in the fan and ${(f.wayFarM * 1000).toFixed(1)} mm on its way, past ${FAN_IN_HAND_M * 1000} mm (on its way ${FAN_ON_WAY_M * 1000} mm) at ${f.farTicks} ticks`;
              }).join("; "),
          );
          console.log(
            `MEASURED ${tier}, night.first seed ${seed}, the faces of the men's cards not turned face up, against the ${SEAT_HEAD_PLACES.length} tested places of the seat's box: ` +
              MEN.map((m) => `${m}: within ${FACE_AWAY_DEGREES} degrees at ${night.fans[m].faceTicks} ticks; the least angle ${night.fans[m].faceLeast.toFixed(1)} degrees (${night.fans[m].faceLeastAt}); turned to the eye place itself at ${night.fans[m].eyeTicks} ticks, the least angle to it ${night.fans[m].eyeLeast.toFixed(1)} degrees; counted apart as shown by the game and still held for his hand's lay at ${night.fans[m].shownTicks} ticks (at most ${night.fans[m].shownMost} cards)`).join("; "),
          );
          for (const m of MEN) {
            const f = night.fans[m];
            expect(f.faceLeast, `${tier} seed ${seed}: a card of ${m}'s not turned face up was drawn in the night`).toBeLessThan(180);
            if (f.faceTicks > 0) wrongFaces.push(`${tier} seed ${seed}, ${m}: a card not turned face up with its face within ${FACE_AWAY_DEGREES} degrees of the line to a tested place of the seat's box at ${f.faceTicks} of ${night.ticks} ticks, first at tick ${f.faceFirst}; the least angle ${f.faceLeast.toFixed(1)} degrees (${f.faceLeastAt})`);
            if (f.eyeTicks > 0) wrongFaces.push(`${tier} seed ${seed}, ${m}: a card not turned face up with its face turned to the seat's eye place at ${f.eyeTicks} of ${night.ticks} ticks, first at tick ${f.eyeFirst}; the least angle to it ${f.eyeLeast.toFixed(1)} degrees`);
            if (f.faceLeast < FACE_BACK_DEGREES) wrongFaces.push(`${tier} seed ${seed}, ${m}: a card not turned face up with its face turned to a tested place of the seat's box: the least angle ${f.faceLeast.toFixed(1)} degrees, under ${FACE_BACK_DEGREES} (${f.faceLeastAt})`);
            expect(f.up, `${tier} seed ${seed}: ${m} holds a fan in the night`).toBeGreaterThan(0);
            if (f.own > 0) wrongFans.push(`${tier} seed ${seed}, ${m}: his own fan (${f.ownNames.join(", ")}) drawn at ${f.own} of ${night.ticks} ticks, first at tick ${f.ownFirst}; two fans at ${f.twoFans}`);
            if (f.farTicks > 0) wrongFans.push(`${tier} seed ${seed}, ${m}: the table's fan not in his hand at ${f.farTicks} of ${f.up} ticks, first at tick ${f.farFirst}; farthest ${(f.farM * 1000).toFixed(1)} mm from his left hold at its end in the fan (the bar ${FAN_IN_HAND_M * 1000}), ${(f.wayFarM * 1000).toFixed(1)} mm on its way (the bar ${FAN_ON_WAY_M * 1000})`);
          }
          for (const p of PLACES) {
            const row = night.places[p];
            if (row.wrong > 0) wrong.push(`${tier} seed ${seed}, ${p}: ${row.fewest} to ${row.most} glasses drawn; not one at ${row.wrong} of ${night.ticks} ticks, first at tick ${row.first}${row.ownNames.length ? `; his own: ${row.ownNames.join(", ")}` : ""}`);
          }
          expect(wrong, "places where the glasses drawn were not exactly one").toEqual([]);
          expect(wrongFans, "men whose own fan was drawn, or whose fan of the table's cards was not in his hand").toEqual([]);
          expect(wrongFaces, "men with a card, not turned face up by the game, whose face is turned toward the seat's box").toEqual([]);
        } finally {
          scene.dispose();
        }
      }, 600000);
    }
  }
});
};
