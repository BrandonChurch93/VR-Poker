/**
 * Table & Props Pass 11 — Dynamic Hand-Lifecycle Table Audit:
 * Audits TableSystem dynamic state transitions across a full 5-hand poker lifecycle
 * (ante -> deal -> draw/discard -> bet/call/raise -> showdown -> pot pull -> reset/next hand)
 * on both `film` and `rough` tiers:
 *   1. Dealt/held/folded/discarded cards: finiteness, felt seating, rail clearance,
 *      card-back vs face-up orientation, and zero leaked meshes across multiple hands.
 *   2. Pot & player chip stacks / bills: finiteness, vertical seating on felt,
 *      rail clearance, and clean pot accumulation / reset between hands.
 *   3. Whiskey glasses & liquid meshes (Sal, Donnie, Vince, You): zero floating/sinking
 *      at rest, upright leveling, spill/empty/hide visibility, and clean GPU disposal.
 *   4. Real-engine 5-hand night integration (`startNight`).
 *   5. Two-run bit-exact determinism across a 5-hand sequence on both `film` and `rough`.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import { emptyWorld, stillInputs, type Ctx, type FrameInfo, type Stage, type Thing, type World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card, GameEvent, SeatName } from "../src/game/events";
import type { TableView } from "../src/game/events";
import { startNight } from "../src/capture/worldtake";
import {
  CARD_COUNT,
  LINE,
  SEAT_NAMES,
  TABLE,
  cardsAt,
  cardsOf,
  eyesOf,
  faceOf,
  groundAt,
  handOf,
  holdsLiquid,
  kindOf,
  layAt,
  liquidOf,
  makeThing,
  moneyOf,
  potOf,
  qAxis,
  qLying,
  qMul,
  qTurn,
  spotOf,
  stacksWorth,
  stepLiquids,
  supportOf,
  system,
  thingById,
  tiltOf,
  undersideOf,
  unit,
} from "../src/scenes/table";
import { buildTable, disposeTable, whiskeyFitOf } from "../src/scenes/table/draw";
import { aModelForEveryKind } from "./table.helpers";

const TIERS: readonly Stage["tier"][] = ["film", "rough"];
const GLASS_IDS = ["glass.Sal", "glass.Donnie", "glass.Vince", "glass.You"] as const;
const FRAME: FrameInfo = { diagnostic: "none" } as FrameInfo;
const clock = clockNumbers();

const makeStage = (tier: Stage["tier"]): Stage => ({
  root: new THREE.Group(),
  scene: new THREE.Scene(),
  camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30),
  tier,
  standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o),
});

const allMeshes = (root: THREE.Object3D): THREE.Mesh[] => {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) out.push(o as THREE.Mesh);
  });
  return out;
};

const instancedByName = (root: THREE.Object3D, name: string): THREE.InstancedMesh | undefined =>
  allMeshes(root).find((m) => (m as THREE.InstancedMesh).isInstancedMesh && m.name === name) as THREE.InstancedMesh | undefined;

/** Max radial distance from table center (0, 0) of a thing's rotated horizontal footprint. */
const maxFootprintRadius = (t: Thing): number => {
  const k = kindOf(t.kind);
  if (k.shape === "disc" && t.kind !== "roll" && t.kind !== "keys") {
    return Math.hypot(t.p[0], t.p[2]) + Math.max(k.size[0], k.size[2]) / 2;
  }
  const hx = k.size[0] / 2;
  const hz = k.size[2] / 2;
  let maxR = 0;
  for (const dx of [-hx, hx]) {
    for (const dz of [-hz, hz]) {
      const [rx, , rz] = qTurn(t.q, [dx, 0, dz]);
      maxR = Math.max(maxR, Math.hypot(t.p[0] + rx, t.p[2] + rz));
    }
  }
  return maxR;
};

/** Checks that every thing in the world has finite transforms and valid resting invariants. */
const assertWorldInvariants = (world: World, label: string): void => {
  const list = world.things.list;
  const violations: string[] = [];
  if (cardsOf(world.things).length !== CARD_COUNT) {
    violations.push(`${label}: expected ${CARD_COUNT} cards, got ${cardsOf(world.things).length}`);
  }

  for (const t of list) {
    const nums = [...t.p, ...t.q, ...t.v, ...t.w];
    for (let i = 0; i < nums.length; i++) {
      if (!Number.isFinite(nums[i])) {
        violations.push(`${label}: non-finite transform on ${t.id}`);
        break;
      }
    }
    const qNorm = Math.hypot(t.q[0], t.q[1], t.q[2], t.q[3]);
    if (Math.abs(qNorm - 1) >= 1e-4) {
      violations.push(`${label}: non-unit quaternion (${qNorm}) on ${t.id}`);
    }

    if (t.where === "table" && !t.data.path && t.heldBy === null) {
      const g = groundAt(t.p[0], t.p[2]);
      if (t.kind === "card") {
        if (undersideOf(t) < TABLE.feltY - 1e-6) {
          violations.push(`${label}: card ${t.id} sank below felt (${undersideOf(t)} < ${TABLE.feltY})`);
        }
        if (g.name === "felt") {
          const r = maxFootprintRadius(t);
          if (r > TABLE.feltRadius + 1e-6) {
            violations.push(`${label}: card ${t.id} (${spotOf(t)}) clips rail (${r.toFixed(4)} > ${TABLE.feltRadius})`);
          }
        }
        if (t.asleep) {
          const sup = supportOf(list, t);
          if (Math.abs(undersideOf(t) - sup) >= 1e-4) {
            violations.push(`${label}: card ${t.id} vertical seating diff=${(undersideOf(t) - sup).toFixed(5)}`);
          }
          const upY = faceOf(t)[1];
          if (t.data.faceUp === true && upY <= 0.99) violations.push(`${label}: face-up card ${t.id} upY=${upY}`);
          else if (t.data.faceUp !== true && upY >= -0.99) violations.push(`${label}: face-down card ${t.id} upY=${upY}`);
        }
      } else if (t.kind === "stack" || t.kind === "bill" || t.kind === "roll") {
        if (undersideOf(t) < TABLE.feltY - 1e-6) {
          violations.push(`${label}: ${t.id} sank below felt (${undersideOf(t)} < ${TABLE.feltY})`);
        }
        if (g.name === "felt") {
          const r = maxFootprintRadius(t);
          if (r > TABLE.feltRadius + 1e-6) {
            violations.push(`${label}: ${t.id} (${t.kind}) clips rail (${r.toFixed(4)} > ${TABLE.feltRadius})`);
          }
        }
        if (t.asleep) {
          const sup = supportOf(list, t);
          if (Math.abs(undersideOf(t) - sup) >= 1e-4) {
            violations.push(`${label}: ${t.id} vertical seating diff=${(undersideOf(t) - sup).toFixed(5)}`);
          }
        }
      } else if (t.kind === "glass") {
        const sup = supportOf(list, t);
        if (Math.abs(undersideOf(t) - sup) >= 1e-5) {
          violations.push(`${label}: glass ${t.id} vertical seating diff=${(undersideOf(t) - sup).toFixed(5)}`);
        }
        const r = maxFootprintRadius(t);
        if (r > TABLE.feltRadius + 1e-6) {
          violations.push(`${label}: glass ${t.id} clips rail (${r.toFixed(4)} > ${TABLE.feltRadius})`);
        }
        if (tiltOf(t) >= 1e-5) {
          violations.push(`${label}: glass ${t.id} tilted (${tiltOf(t)})`);
        }
      }
    }
  }
  expect(violations, label).toEqual([]);
};

/** Checks that all drawn InstancedMeshes have finite matrices and match active world things. */
const assertDrawInvariants = (world: World, root: THREE.Object3D, label: string): void => {
  const meshes = allMeshes(root);
  const violations: string[] = [];
  for (const m of meshes) {
    if ((m as THREE.InstancedMesh).isInstancedMesh) {
      const im = m as THREE.InstancedMesh;
      const rows = (im.userData.rows as string[] | undefined) ?? [];
      if (rows.length !== im.count) {
        violations.push(`${label}: ${im.name} rows (${rows.length}) !== count (${im.count})`);
      }
      const placeFn = im.userData.place as ((row: number) => number[]) | undefined;
      for (let r = 0; r < im.count; r++) {
        const mat = placeFn ? placeFn(r) : Array.from(im.instanceMatrix.array.slice(r * 16, r * 16 + 16));
        for (let k = 0; k < 16; k++) {
          if (!Number.isFinite(mat[k])) {
            violations.push(`${label}: ${im.name}[${r}][${k}] non-finite`);
            break;
          }
        }
      }
      if (im.name === "every card") {
        if (im.count !== CARD_COUNT) violations.push(`${label}: expected ${CARD_COUNT} drawn cards, got ${im.count}`);
        const cardIndices = im.userData.cardIndices as number[];
        if (new Set(cardIndices).size !== CARD_COUNT) {
          violations.push(`${label}: expected ${CARD_COUNT} distinct card indices, got ${new Set(cardIndices).size}`);
        }
      }
      if (im.name === "every roll") {
        const activeRolls = world.things.list.filter((t) => t.kind === "roll" && t.where !== "away").length;
        if (im.count !== activeRolls) violations.push(`${label}: active rolls (${activeRolls}) !== drawn (${im.count})`);
      }
    } else if (m.visible) {
      const nums = [...m.position.toArray(), ...m.quaternion.toArray(), ...m.scale.toArray()];
      for (let i = 0; i < nums.length; i++) {
        if (!Number.isFinite(nums[i])) {
          violations.push(`${label}: mesh ${m.name} non-finite transform`);
          break;
        }
      }
    }
  }
  expect(violations, label).toEqual([]);
};

/** Minimal TableView helper for scripted TableSystem lifecycle stepping. */
const makeView = (seatHands: Record<SeatName, Card[]>): TableView => ({
  order: [...SEAT_NAMES],
  seats: Object.fromEntries(
    SEAT_NAMES.map((seat) => [seat, { cards: seatHands[seat].map((c) => ({ ...c })) }]),
  ),
} as unknown as TableView);

/** Builds a deterministic shuffled deck for a given hand index. */
const deckForHand = (seed: number, handIdx: number): Card[] => {
  const deck = freshDeck();
  const stream = createRandom(seed + handIdx * 97).stream(`hand.${handIdx}`);
  for (let i = deck.length - 1; i > 0; i--) {
    const j = stream.int(i + 1);
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
};

interface HandScript {
  foldSeat: SeatName | null;
  swaps: Partial<Record<SeatName, number>>;
  bets: { seat: SeatName; move: "bet" | "call" | "raise"; stacks: number }[];
  breakPlayerRoll?: boolean;
  topUpMan?: "Sal" | "Vince" | "Donnie";
  winners: SeatName[];
}

const FIVE_HAND_SCRIPTS: readonly HandScript[] = [
  // Hand 1: Donnie folds pre-draw; Sal/Vince/You draw & bet; Vince wins single pot
  {
    foldSeat: "Donnie",
    swaps: { You: 2, Vince: 1, Sal: 3 },
    bets: [
      { seat: "Vince", move: "bet", stacks: 2 },
      { seat: "Sal", move: "raise", stacks: 3 },
      { seat: "You", move: "call", stacks: 3 },
      { seat: "Vince", move: "call", stacks: 1 },
    ],
    winners: ["Vince"],
  },
  // Hand 2: Vince folds; You breaks roll; Sal tops up; split pot between Sal & You
  {
    foldSeat: "Vince",
    swaps: { Donnie: 3, You: 1, Sal: 2 },
    bets: [
      { seat: "Donnie", move: "bet", stacks: 2 },
      { seat: "You", move: "raise", stacks: 4 },
      { seat: "Sal", move: "call", stacks: 4 },
      { seat: "Donnie", move: "call", stacks: 2 },
    ],
    breakPlayerRoll: true,
    topUpMan: "Sal",
    winners: ["Sal", "You"],
  },
  // Hand 3: Sal folds; Donnie/You/Vince go to showdown; You wins pot
  {
    foldSeat: "Sal",
    swaps: { Donnie: 2, You: 3, Vince: 2 },
    bets: [
      { seat: "Donnie", move: "bet", stacks: 3 },
      { seat: "You", move: "call", stacks: 3 },
      { seat: "Vince", move: "call", stacks: 3 },
    ],
    winners: ["You"],
  },
  // Hand 4: No folds; all 4 seats draw, raise, showdown; Donnie wins pot
  {
    foldSeat: null,
    swaps: { Donnie: 1, You: 2, Vince: 2, Sal: 1 },
    bets: [
      { seat: "Donnie", move: "bet", stacks: 2 },
      { seat: "You", move: "call", stacks: 2 },
      { seat: "Vince", move: "raise", stacks: 4 },
      { seat: "Sal", move: "call", stacks: 4 },
      { seat: "Donnie", move: "call", stacks: 2 },
      { seat: "You", move: "call", stacks: 2 },
    ],
    winners: ["Donnie"],
  },
  // Hand 5: You folds; Donnie/Vince/Sal showdown; Sal wins pot
  {
    foldSeat: "You",
    swaps: { Donnie: 2, Vince: 3, Sal: 1 },
    bets: [
      { seat: "Donnie", move: "bet", stacks: 2 },
      { seat: "Vince", move: "call", stacks: 2 },
      { seat: "Sal", move: "raise", stacks: 3 },
      { seat: "Donnie", move: "call", stacks: 1 },
      { seat: "Vince", move: "call", stacks: 1 },
    ],
    winners: ["Sal"],
  },
];

/** Runs the scripted 5-hand lifecycle on a given tier and returns per-hand snapshots + audit state. */
const runFiveHandLifecycle = async (tier: Stage["tier"], seed: number, auditEachPhase: boolean) => {
  const world = emptyWorld(config, seed);
  const ctx: Ctx = { config, random: createRandom(seed), clock };
  system.init(world, ctx);

  // Add loose bills on felt so bill physics & rendering are also audited across hands.
  for (let i = 0; i < 3; i++) {
    const bill = makeThing(world.things, "bill", [0, TABLE.feltY, 0], { id: `bill.audit.${i}` });
    layAt(world.things, bill, -0.04 + i * 0.04, 0.05, qLying(i * 0.3));
  }

  const stage = makeStage(tier);
  await buildTable(stage, ctx);
  const inputs = stillInputs(0, config);
  let tick = 0;

  const stepTicks = (count: number, eventsAtFirst: GameEvent[] = [], label = "") => {
    for (let i = 0; i < count; i++) {
      world.tick = tick;
      world.game.happenings = i === 0 ? eventsAtFirst : [];
      system.step(world, inputs, tick, ctx);
      if (i === 0 || i === count - 1 || i % 20 === 0) {
        system.draw!(world, FRAME);
        if (auditEachPhase) {
          assertWorldInvariants(world, `${tier} ${label} t=${tick}`);
          assertDrawInvariants(world, stage.root, `${tier} ${label} t=${tick}`);
        }
      }
      tick++;
    }
  };

  // Initial draw & baseline mesh count.
  system.draw!(world, FRAME);
  const baselineMeshCount = allMeshes(stage.root).length;
  const handSnapshots: string[] = [];

  for (let h = 0; h < FIVE_HAND_SCRIPTS.length; h++) {
    const script = FIVE_HAND_SCRIPTS[h];
    const handNum = h + 1;
    const deck = deckForHand(seed, handNum);
    let cursor = 0;
    const seatHands: Record<SeatName, Card[]> = {
      Donnie: [],
      You: [],
      Vince: [],
      Sal: [],
    };
    for (let slot = 0; slot < 5; slot++) {
      for (const seat of SEAT_NAMES) seatHands[seat].push(deck[cursor++]);
    }
    world.game.view = makeView(seatHands);

    // 1. Ante phase: all 4 seats pay anteStacks.
    const potBeforeAnte = potOf(world.things).reduce((s, t) => s + stacksWorth(t), 0);
    const anteEvents: GameEvent[] = SEAT_NAMES.map((seat) => ({
      kind: "ante_paid",
      tick,
      hand: handNum,
      seat,
      stacks: config.game.anteStacks,
      dollars: config.game.anteStacks * config.game.stackValue,
      allIn: false,
    }));
    stepTicks(90, anteEvents, `H${handNum}:ante`);
    const potAfterAnte = potOf(world.things).reduce((s, t) => s + stacksWorth(t), 0);
    if (auditEachPhase) {
      expect(potAfterAnte, `H${handNum} pot after ante`).toBe(potBeforeAnte + SEAT_NAMES.length * config.game.anteStacks);
    }

    // 2. Deal phase: deal_started -> deal_done -> cards fly & land face down in rows.
    stepTicks(2, [{ kind: "deal_started", tick, hand: handNum }], `H${handNum}:deal_start`);
    stepTicks(
      260,
      [{ kind: "deal_done", tick, hand: handNum, seatsDealt: [...SEAT_NAMES] }],
      `H${handNum}:deal_done`,
    );
    if (auditEachPhase) {
      for (const seat of SEAT_NAMES) {
        const row = cardsAt(world.things, "row", seat);
        expect(row.length, `H${handNum} ${seat} dealt 5 cards`).toBe(5);
        for (const c of row) {
          expect(c.data.faceUp, `H${handNum} ${seat} card face down after deal`).toBe(false);
          expect(faceOf(c)[1], `H${handNum} ${seat} card normal -Y`).toBeLessThan(-0.99);
        }
      }
    }

    // 3. Turn pickup: men pick up their rows as fans facing their eyes.
    const turnEvents: GameEvent[] = (["Donnie", "Vince", "Sal"] as const).map((seat) => ({
      kind: "turn_started",
      tick,
      hand: handNum,
      seat,
      round: "before_draw",
    } as GameEvent));
    stepTicks(10, turnEvents, `H${handNum}:turn_pickup`);
    if (auditEachPhase) {
      for (const man of ["Donnie", "Vince", "Sal"] as const) {
        const fan = cardsAt(world.things, "fan", man);
        expect(fan.length, `H${handNum} ${man} holds 5-card fan`).toBe(5);
        const eyes = eyesOf(man);
        for (const c of fan) {
          const f = faceOf(c);
          const toEyes = unit([eyes[0] - c.p[0], eyes[1] - c.p[1], eyes[2] - c.p[2]]);
          expect(f[0] * toEyes[0] + f[1] * toEyes[1] + f[2] * toEyes[2], `H${handNum} ${man} fan faces holder`).toBeGreaterThan(0.2);
        }
      }
    }

    // 4. Fold (if scripted): folded seat discards all 5 cards face down to discards.
    const activeSeats = SEAT_NAMES.filter((s) => s !== script.foldSeat);
    if (script.foldSeat) {
      stepTicks(
        90,
        [
          {
            kind: "move",
            tick,
            hand: handNum,
            seat: script.foldSeat,
            move: "fold",
            stacks: 0,
            dollars: 0,
            stacksSlidBack: 0,
          } as GameEvent,
        ],
        `H${handNum}:fold`,
      );
      if (auditEachPhase) {
        expect(handOf(world.things, script.foldSeat).length, `H${handNum} folded ${script.foldSeat} has 0 cards`).toBe(0);
        const disc = cardsAt(world.things, "discards");
        expect(disc.length, `H${handNum} discards after fold`).toBeGreaterThanOrEqual(5);
        for (const c of disc) {
          expect(c.data.faceUp, `H${handNum} discarded card face down`).toBe(false);
          expect(faceOf(c)[1], `H${handNum} discarded card normal -Y`).toBeLessThan(-0.99);
        }
      }
    }

    // 5. Optional roll break & man top-up (exercises bringStacks + roll away + instanced mesh growth).
    if (script.breakPlayerRoll) {
      stepTicks(90, [{ kind: "roll_broken", tick, hand: handNum } as GameEvent], `H${handNum}:roll_broken`);
    }
    if (script.topUpMan) {
      stepTicks(
        90,
        [
          {
            kind: "man_tops_up",
            tick,
            hand: handNum,
            man: script.topUpMan,
            dollars: 3 * config.game.stackValue,
          } as GameEvent,
        ],
        `H${handNum}:top_up`,
      );
    }

    // 6. Draw / discard phase: active seats swap 1-3 cards.
    for (const seat of activeSeats) {
      const swapCount = script.swaps[seat] ?? 0;
      if (swapCount <= 0) continue;
      const kept = seatHands[seat].slice(swapCount);
      const drawn: Card[] = [];
      for (let i = 0; i < swapCount; i++) drawn.push(deck[cursor++]);
      seatHands[seat] = [...drawn, ...kept];
      world.game.view = makeView(seatHands);
      stepTicks(
        110,
        [{ kind: "cards_swapped", tick, hand: handNum, seat, count: swapCount } as GameEvent],
        `H${handNum}:swap_${seat}`,
      );
      if (auditEachPhase) {
        expect(handOf(world.things, seat).length, `H${handNum} ${seat} holds 5 cards after swap`).toBe(5);
      }
    }

    // 7. Betting round (bet / call / raise): pot accumulates exact stacks.
    const potBeforeBets = potOf(world.things).reduce((s, t) => s + stacksWorth(t), 0);
    let expectedAdded = 0;
    for (const b of script.bets) {
      expectedAdded += b.stacks;
      stepTicks(
        60,
        [
          {
            kind: "move",
            tick,
            hand: handNum,
            seat: b.seat,
            move: b.move,
            stacks: b.stacks,
            dollars: b.stacks * config.game.stackValue,
            stacksSlidBack: 0,
          } as GameEvent,
        ],
        `H${handNum}:${b.move}_${b.seat}`,
      );
    }
    const potAfterBets = potOf(world.things).reduce((s, t) => s + stacksWorth(t), 0);
    if (auditEachPhase) {
      expect(potAfterBets, `H${handNum} pot accumulated bets`).toBe(potBeforeBets + expectedAdded);
      for (const pt of potOf(world.things)) {
        expect(Math.hypot(pt.p[0], pt.p[2]), `H${handNum} pot stack inside pot disc`).toBeLessThanOrEqual(LINE.potDiscRadius);
      }
    }

    // 8. Showdown (`hand_shown`): active seats lay cards face up in their rows.
    const showEvents: GameEvent[] = activeSeats.map((seat) => ({
      kind: "hand_shown",
      tick,
      hand: handNum,
      seat,
    } as GameEvent));
    stepTicks(20, showEvents, `H${handNum}:showdown`);
    if (auditEachPhase) {
      for (const seat of activeSeats) {
        const shown = cardsAt(world.things, "row", seat);
        expect(shown.length, `H${handNum} ${seat} shows 5 cards`).toBe(5);
        for (const c of shown) {
          expect(c.data.faceUp, `H${handNum} ${seat} showdown card face up`).toBe(true);
          expect(faceOf(c)[1], `H${handNum} ${seat} showdown card normal +Y`).toBeGreaterThan(0.99);
        }
      }
    }

    // 9. Pot pull (`pot_pushed`): winner(s) receive stacks; single-winner pot empties to 0.
    const winnerBefore = Object.fromEntries(
      script.winners.map((w) => [w, moneyOf(world.things, w).reduce((s, t) => s + stacksWorth(t), 0)]),
    );
    const share = Math.floor(potAfterBets / script.winners.length);
    const expectedRemainder = potAfterBets - share * script.winners.length;
    stepTicks(
      140,
      [{ kind: "pot_pushed", tick, hand: handNum, to: script.winners } as GameEvent],
      `H${handNum}:pot_pushed`,
    );
    if (auditEachPhase) {
      const potAfterPush = potOf(world.things).reduce((s, t) => s + stacksWorth(t), 0);
      expect(potAfterPush, `H${handNum} pot after push`).toBe(expectedRemainder);
      for (const w of script.winners) {
        const after = moneyOf(world.things, w).reduce((s, t) => s + stacksWorth(t), 0);
        expect(after, `H${handNum} winner ${w} gained share`).toBe(winnerBefore[w] + share);
      }
    }

    // 10. Reset / next hand (`hand_ended`): all 52 cards gather back face down into the deck.
    stepTicks(160, [{ kind: "hand_ended", tick, hand: handNum } as GameEvent], `H${handNum}:hand_ended`);
    if (auditEachPhase) {
      const deckNow = cardsAt(world.things, "deck");
      expect(deckNow.length, `H${handNum} all 52 cards back in deck`).toBe(CARD_COUNT);
      for (const c of deckNow) {
        expect(c.data.faceUp, `H${handNum} deck card face down`).toBe(false);
        expect(faceOf(c)[1], `H${handNum} deck card normal -Y`).toBeLessThan(-0.99);
      }
      // Zero leaked meshes across hands: total mesh count under stage.root stays constant.
      expect(allMeshes(stage.root).length, `H${handNum} no leaked meshes`).toBe(baselineMeshCount);
    }

    // Capture deterministic snapshot at end of hand (world state + drawn instanced matrices).
    const drawnSnapshot = allMeshes(stage.root)
      .filter((m): m is THREE.InstancedMesh => (m as THREE.InstancedMesh).isInstancedMesh)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((im) => {
        const placeFn = im.userData.place as (row: number) => number[];
        return {
          name: im.name,
          count: im.count,
          rows: [...(im.userData.rows as string[])],
          places: Array.from({ length: im.count }, (_, r) => placeFn(r)),
        };
      });
    handSnapshots.push(
      JSON.stringify({
        hand: handNum,
        tick,
        things: world.things.list.map((t) => ({
          id: t.id,
          kind: t.kind,
          p: t.p,
          q: t.q,
          v: t.v,
          w: t.w,
          where: t.where,
          asleep: t.asleep,
          owner: t.owner,
          data: t.data,
        })),
        drawn: drawnSnapshot,
      }),
    );
  }

  disposeTable();
  expect(stage.root.children).toHaveLength(0);
  return { handSnapshots, totalTicks: tick, baselineMeshCount };
};

describe("TableSystem dynamic hand-lifecycle audit (Pass 11)", () => {
  afterEach(() => {
    disposeTable();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  for (const tier of TIERS) {
    it(`[${tier}] 5-hand lifecycle (ante -> deal -> draw -> bet/raise/fold -> showdown -> pot pull -> reset): cards, stacks, bills, and mesh stability`, async () => {
      const result = await runFiveHandLifecycle(tier, config.seed, true);
      expect(result.handSnapshots).toHaveLength(5);
      expect(result.totalTicks).toBeGreaterThan(2500);
    });

    it(`[${tier}] whiskey glasses & liquid meshes (Sal, Donnie, Vince, You): seating, upright leveling, spill/empty/visibility, and disposal`, async () => {
      const disposedGeoms = new Set<THREE.BufferGeometry>();
      const disposedMats = new Set<THREE.Material>();
      const disposedInstanced = new Set<THREE.InstancedMesh>();
      const origG = THREE.BufferGeometry.prototype.dispose;
      const origM = THREE.Material.prototype.dispose;
      const origI = THREE.InstancedMesh.prototype.dispose;
      vi.spyOn(THREE.BufferGeometry.prototype, "dispose").mockImplementation(function (this: THREE.BufferGeometry) {
        disposedGeoms.add(this);
        return origG.call(this);
      });
      vi.spyOn(THREE.Material.prototype, "dispose").mockImplementation(function (this: THREE.Material) {
        disposedMats.add(this);
        return origM.call(this);
      });
      vi.spyOn(THREE.InstancedMesh.prototype, "dispose").mockImplementation(function (this: THREE.InstancedMesh) {
        disposedInstanced.add(this);
        return origI.call(this);
      });

      const world = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      system.init(world, ctx);
      const stage = makeStage(tier);
      await buildTable(stage, ctx);
      system.draw!(world, FRAME);

      const glassMesh = instancedByName(stage.root, "every glass")!;
      const liquidMesh = instancedByName(stage.root, "every liquid")!;
      expect(glassMesh, `${tier}: every glass mesh`).toBeTruthy();
      expect(liquidMesh, `${tier}: every liquid mesh`).toBeTruthy();
      expect(glassMesh.count).toBe(4);
      expect(liquidMesh.count).toBe(5); // 4 glasses + whiskey_bottle

      const placeOf = (im: THREE.InstancedMesh, rowId: string) => {
        const rows = im.userData.rows as string[];
        const idx = rows.indexOf(rowId);
        expect(idx, `${tier}: ${rowId} drawn in ${im.name}`).toBeGreaterThanOrEqual(0);
        return (im.userData.place as (r: number) => number[])(idx);
      };

      // 1. At-rest audit for all 4 whiskey glasses & their liquid meshes.
      for (const id of GLASS_IDS) {
        const g = thingById(world.things, id)!;
        expect(g, `${tier}: ${id} exists`).toBeTruthy();
        expect(holdsLiquid(g)).toBe(true);
        // Zero floating/sinking at rest.
        expect(Math.abs(undersideOf(g) - TABLE.feltY), `${tier}: ${id} flush on felt`).toBeLessThan(1e-6);
        // Zero rail clipping.
        expect(maxFootprintRadius(g), `${tier}: ${id} clears rail`).toBeLessThanOrEqual(TABLE.feltRadius);
        // Upright leveling.
        expect(tiltOf(g), `${tier}: ${id} upright`).toBeLessThan(1e-6);
        const liq = liquidOf(g);
        expect(liq.up).toEqual([0, 1, 0]);
        expect(liq.fill).toBeGreaterThan(0);

        const mat = placeOf(liquidMesh, `${id} liquid`);
        for (const n of mat) expect(Number.isFinite(n)).toBe(true);
        // Matrix is pure scale + translation (UPRIGHT quaternion -> zero off-diagonal rotation terms).
        expect(Math.abs(mat[1])).toBeLessThan(1e-9);
        expect(Math.abs(mat[2])).toBeLessThan(1e-9);
        expect(Math.abs(mat[4])).toBeLessThan(1e-9);
        expect(Math.abs(mat[6])).toBeLessThan(1e-9);
        expect(Math.abs(mat[8])).toBeLessThan(1e-9);
        expect(Math.abs(mat[9])).toBeLessThan(1e-9);
        // Liquid cylinder sits strictly between felt and glass rim.
        const liqHeight = mat[5];
        const liqCenterY = mat[13];
        const liqBottom = liqCenterY - liqHeight / 2;
        const liqTop = liqCenterY + liqHeight / 2;
        expect(liqBottom, `${tier}: ${id} liquid bottom >= feltY`).toBeGreaterThanOrEqual(TABLE.feltY - 1e-6);
        expect(liqTop, `${tier}: ${id} liquid top <= rim`).toBeLessThanOrEqual(TABLE.feltY + kindOf("glass").size[1] + 1e-6);
      }

      // 2. Tilt & spill keeps liquid upright and finite, then emptying removes liquid row cleanly.
      const salGlass = thingById(world.things, "glass.Sal")!;
      const fillBefore = Number(salGlass.data.fill);
      salGlass.q = qMul(qLying(0), qAxis([1, 0, 0], 1.15)); // ~66 deg tilt -> spills part of whiskey
      stepLiquids(world.things);
      expect(Number(salGlass.data.fill)).toBeLessThan(fillBefore);
      expect(Number(salGlass.data.fill)).toBeGreaterThan(0);
      system.draw!(world, FRAME);
      const tiltedMat = placeOf(liquidMesh, "glass.Sal liquid");
      for (const n of tiltedMat) expect(Number.isFinite(n)).toBe(true);
      // Liquid top still stays level with room (off-diagonal rotation terms remain 0).
      expect(Math.abs(tiltedMat[1])).toBeLessThan(1e-9);
      expect(Math.abs(tiltedMat[6])).toBeLessThan(1e-9);

      // Emptying removes liquid row while keeping glass visible.
      salGlass.data.fill = 0;
      system.draw!(world, FRAME);
      expect(glassMesh.count).toBe(4);
      expect(liquidMesh.count).toBe(4);
      expect((liquidMesh.userData.rows as string[]).includes("glass.Sal liquid")).toBe(false);

      // Hiding a glass (`where = "away"`) hides both glass and liquid cleanly.
      const youGlass = thingById(world.things, "glass.You")!;
      youGlass.where = "away";
      system.draw!(world, FRAME);
      expect(glassMesh.count).toBe(3);
      expect(liquidMesh.count).toBe(3);
      expect((glassMesh.userData.rows as string[]).includes("glass.You")).toBe(false);
      expect((liquidMesh.userData.rows as string[]).includes("glass.You liquid")).toBe(false);

      // Restoring brings both back without duplicate rows.
      youGlass.where = "table";
      salGlass.q = qLying(0);
      salGlass.data.fill = 0.5;
      system.draw!(world, FRAME);
      expect(glassMesh.count).toBe(4);
      expect(liquidMesh.count).toBe(5);

      // 3. Clean disposal of glass & liquid GPU resources.
      const gGeom = glassMesh.geometry;
      const lGeom = liquidMesh.geometry;
      const gMat = glassMesh.material as THREE.Material;
      const lMat = liquidMesh.material as THREE.Material;
      disposeTable();
      expect(stage.root.children).toHaveLength(0);
      expect(disposedInstanced.has(glassMesh)).toBe(true);
      expect(disposedInstanced.has(liquidMesh)).toBe(true);
      expect(disposedGeoms.has(gGeom)).toBe(true);
      expect(disposedGeoms.has(lGeom)).toBe(true);
      expect(disposedMats.has(gMat)).toBe(true);
      expect(disposedMats.has(lMat)).toBe(true);
    });

    it(`[${tier}] GLB-backed whiskey glass & liquid renderOrder/baseLift and disposal`, async () => {
      const tableScene = new THREE.Group();
      tableScene.add(new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial()));
      const propsScene = new THREE.Group();
      const glassSrc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.039, 0.039, 0.085, 12),
        new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.25 }),
      );
      glassSrc.name = "table.thing.whiskey-glass";
      const liqSrc = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1, 1, 12),
        new THREE.MeshStandardMaterial({ transparent: true, opacity: 0.72 }),
      );
      liqSrc.name = "table.thing.liquid";
      propsScene.add(glassSrc, liqSrc);
      // A whole file: a built part with no model is an error now, not a plain shape (B441, 3).
      aModelForEveryKind(propsScene);

      vi.stubGlobal("window", {});
      vi.spyOn(GLTFLoader.prototype, "loadAsync").mockImplementation(async (url: string) => {
        if (url.includes("table_props.")) return { scene: propsScene } as never;
        return { scene: tableScene } as never;
      });

      const world = emptyWorld(config, config.seed);
      const ctx: Ctx = { config, random: createRandom(config.seed), clock };
      system.init(world, ctx);
      const stage = makeStage(tier);
      await buildTable(stage, ctx);
      system.draw!(world, FRAME);

      const glassMesh = instancedByName(stage.root, "every glass")!;
      const liquidMesh = instancedByName(stage.root, "every liquid")!;
      // Liquid renders inside clear glass (renderOrder 1 < 2). Before the lead's B598 (1) the column began on the
      // glass's inner floor (+0.0155 m) and a clear band showed under it; now it begins `bottom` over the foot
      // (3 mm) and what is under the inner floor (still +0.0155 m: `floor`) is painted as the thick base.
      expect(liquidMesh.renderOrder).toBe(1);
      expect(glassMesh.renderOrder).toBe(2);
      const glassFit = whiskeyFitOf("glass")!;
      expect(glassFit.bottom).toBe(0.003);
      expect(glassFit.bottom + glassFit.floor).toBeCloseTo(0.0155, 9);
      for (const id of GLASS_IDS) {
        const rows = liquidMesh.userData.rows as string[];
        const idx = rows.indexOf(`${id} liquid`);
        expect(idx).toBeGreaterThanOrEqual(0);
        const mat = (liquidMesh.userData.place as (r: number) => number[])(idx);
        const bottom = mat[13] - mat[5] / 2;
        expect(Math.abs(bottom - (TABLE.feltY + glassFit.bottom))).toBeLessThan(1e-5);
      }

      disposeTable();
      expect(stage.root.children).toHaveLength(0);
    });

    it(`[${tier}] two-run bit-exact determinism across a 5-hand sequence`, async () => {
      const run1 = await runFiveHandLifecycle(tier, config.seed, false);
      const run2 = await runFiveHandLifecycle(tier, config.seed, false);
      expect(run1.totalTicks).toBe(run2.totalTicks);
      expect(run1.handSnapshots).toHaveLength(5);
      for (let h = 0; h < 5; h++) {
        expect(run1.handSnapshots[h], `[${tier}] hand ${h + 1} bit-exact match`).toBe(run2.handSnapshots[h]);
      }
    });
  }

  it("real engine 5-hand night (`startNight`, seed 2): zero transform/seating/rail/mesh anomalies on film & rough", async () => {
    for (const tier of TIERS) {
      const night = startNight({ preset: "night.first", seed: 2, autoplay: true });
      const world = night.engine.world;
      const ctx: Ctx = { config, random: createRandom(2), clock };
      const stage = makeStage(tier);
      await buildTable(stage, ctx);
      system.draw!(world, FRAME);
      const baselineMeshes = allMeshes(stage.root).length;

      let handsEnded = 0;
      let ticks = 0;
      while (handsEnded < 5 && ticks < 100000 && !world.game.over) {
        night.engine.step();
        ticks++;
        let boundary = false;
        for (const e of world.game.happenings as GameEvent[]) {
          if (e.kind === "hand_ended") {
            handsEnded++;
            boundary = true;
          } else if (e.kind === "deal_done" || e.kind === "hand_shown" || e.kind === "pot_pushed") {
            boundary = true;
          }
        }
        if (boundary || ticks % 250 === 0) {
          system.draw!(world, FRAME);
          assertWorldInvariants(world, `night:${tier} t=${world.tick}`);
          assertDrawInvariants(world, stage.root, `night:${tier} t=${world.tick}`);
          expect(allMeshes(stage.root).length, `night:${tier} t=${world.tick} mesh count`).toBe(baselineMeshes);
        }
      }
      expect(handsEnded, `[${tier}] completed 5 real hands`).toBe(5);
      disposeTable();
      expect(stage.root.children).toHaveLength(0);
    }
  }, 120000);
});
