// THE ACTION TABLE of the three stand-in men (kit/14-FACES.md, section 4; kit/02-SUBJECT.md).
// An action is a short run of clear poses: where each hand goes, how the trunk leans, what the face
// marks do. It is played pose to pose, like a puppet: a pose is held, changed quickly, settled, held.
// STAND-INS, every one: only what a man does, to what, and how long it takes are real. The lengths are
// shares of the game's own pace (src/game/gaps.ts), so each action ends inside the time the game gives it.
import { madeUpPlayer, paceSeconds as P } from "../../../game/gaps";
import { DRAW_SELF, DRAW_TO, drawVariant } from "../draw";
import { HEAD_ON_TABLE } from "../../../faces/head-on-table";
import type { Character } from "./character";
// The seconds of the performances of a man's built body, by action and variant: a committed table that
// `npm run sal:played` writes from the body's record (never the built file at run time; the lead, B191).
import builtSeconds from "../built/seconds.json";

/** A place a hand goes to, by name (src/scenes/sal/puppet/rig.ts, pointOf), nudged in his own frame: up, to his right, forward. Metres. */
export interface Reach {
  to: string;
  up?: number;
  right?: number;
  fwd?: number;
}
/** One pose of an action. `at` is the share of the action's length at which the pose is reached. What a key leaves out stays as it was. */
export interface Key {
  at: number;
  /** Seconds the change into this pose takes. Left out: the plain time, times his tempo. */
  move?: number;
  R?: Reach;
  L?: Reach;
  /** Radians: lean toward the table, to his right, a turn of the shoulders, a nod down, a tilt of the head. shrug 0 to 1. */
  lean?: number;
  side?: number;
  twist?: number;
  nod?: number;
  tilt?: number;
  shrug?: number;
  /** Face marks, 0 to 1. */
  open?: number;
  smile?: number;
  brow?: number;
  puff?: number;
  /** What the hand holds from this pose on: a kind of thing, or null. */
  holdR?: string | null;
  holdL?: string | null;
  /** Something the table and the sound want to know the tick of: "release", "grab", "knock", "show", "card:<seat>". */
  mark?: string;
}

export type ActionKind = "game" | "react" | "business" | "rest";
/** Whose action it is (the character's unit) and which of its variants was picked. */
export interface Drawn {
  unit: string;
  variant: number;
}
type Lengths = Readonly<Record<string, Readonly<Record<string, readonly (number | null)[]>>>>;
export interface PerformanceTable {
  drawn?: Lengths;
  drawnByArgs?: Lengths;
}

/** An argument-picked row (seat and card count, pot winner, reaction) is stored at the same
 * index in drawnByArgs. A trial table replaces both lists; it never borrows from the real one. */
export const drawnSeconds = (unit: string, action: string, variant: number, table: PerformanceTable = builtSeconds): number | null =>
  table.drawn?.[unit]?.[action]?.[variant] ?? table.drawnByArgs?.[unit]?.[action]?.[variant] ?? null;
/**
 * THE THINGS DONE TO A MAN THAT HIS BODY ANSWERS WITH A MOVE OF ITS OWN (the names of script/shop_events.json;
 * the body's `<unit>.answer.<name>.1`). The place in this list is the variant of the action "answer": a place
 * is never taken out or moved, new names go at the end (a kept take holds the number).
 */
export const ANSWER_EVENTS: readonly string[] = [
  "use.darts.hit.sal",
  "use.ball.head.sal",
  "use.ball.hit.sal",
  "use.quarters.hit.sal",
  "use.camera.shot.sal",
  "use.hairspray.spray.sal",
  "use.hairspray.fire.sal",
  "use.firecrackers.single.sal",
  "use.extinguisher.blast.sal",
  "use.clippers.sides.sal",
  "use.clippers.bald.sal",
  "use.clippers.newhair.sal",
  "use.clippers.skin.sal",
  "use.tonic.grow.sal",
  "use.tonic.nothing.sal",
  "hands.slap.sal",
  "hands.pat.sal",
  "hands.drink.sal",
  "hands.hair.sal",
  "hands.head.sal",
  "hands.peanut.sal",
  "hands.cards.sal",
  "hands.throw.sal",
  "hands.cutter.sal",
  "hands.grab.cigar.sal",
  "hands.grab.glass.sal",
  "hands.grab.cards.sal",
  "hands.grab.money.sal",
  "temper.sal.2",
  "use.lighter.flame.sal",
  "hands.fist.sal",
  // Money the player threw that reached him (the lead's B8596, Dec 16, 2026: "ensure Sal's cash hit gives a
  // specific directed reaction and changes no ownership"). The stack is his by the game's spend and the table's
  // own catch (table/cashkept.ts) as before; this starts his body's own answer to it and moves no thing.
  "hands.cash.sal",
];
/** The answers the body holds that are not started, each with what it waits for. */
export const ANSWER_WAITS: Readonly<Record<string, string>> = {
  "temper.sal.3": "the performance is a stand-in by the lead's B108 (the reach stops at the edge of what he can reach from his chair); it takes the fine drawn in his hand",
};
/** The variant of "answer" for a thing done, or -1 where no answer is started for it. */
export const answerVariant = (event: string): number => ANSWER_EVENTS.indexOf(event);
/** The man a thing is done to, by its name (`hands.slap.sal`, `temper.sal.2`): his unit, or null. */
const unitOfEvent = (event: string): string | null => event.split(".").find((part) => part === "sal" || part === "vince" || part === "donnie") ?? null;
/** The seconds of the answer to a thing done: those of the performance of the man it is done to; null where he has none. By the name alone: the game's pace, not a pick, sets a reaction's length. */
export const answerSeconds = (event: string): number | null => {
  const v = answerVariant(event), unit = unitOfEvent(event);
  return v < 0 || unit === null ? null : drawnSeconds(unit, "answer", v);
};
/**
 * True where the action asked is the answer he is at already, to the same thing: a tool held on a man raises its
 * name again every 1.5 s or later (src/shop/temper.ts), and an answer is 76 to 160 ticks. The first is played
 * whole and the one that comes while it plays is not started. Another thing's answer cuts it as before.
 */
export const sameAnswerGoing = (action: string, variant: number, asked: string, args: readonly (string | number)[]): boolean =>
  action === "answer" && asked === "answer" && answerVariant(String(args[0])) === variant;
/** True where the man named has an answer of his own to the thing done to him, by the seconds of his built body. */
export const answers = (man: string, event: string): boolean => unitOfEvent(event) === man.toLowerCase() && answerSeconds(event) !== null;

/**
 * Sal's lines whose act is a performance of its own in his body file (`sal.act.<line>.1`) and no action of the
 * table: each has an action of its own, "act <line>", a reaction as long as that performance, started by the
 * line (src/scenes/sal/parts.ts, ACTS) when he is free. The acts that are an action of the table (a laugh, a
 * lean in, a puff) stay as they were.
 */
export const ACT_LINES: readonly string[] = ["E2.01", "A11.07", "C2.09", "C6.02", "C11.01", "C11.04", "C11.05", "D1.58", "G4.08", "G4.22", "G5.04", "G5.15", "C8.02", "H1.10"];
/** The action that is the act of one of ACT_LINES. */
export const actActionOf = (line: string): string => `act ${line}`;

export interface ActionDef {
  /** game: the game's own happening, it cuts whatever he is doing. react: only when he is free. business: his idle business. */
  kind: ActionKind;
  /**
   * How long it takes, in seconds, for these arguments. `drawn` says whose action it is and which variant
   * was picked: an action he picks on his own (kind "business") then takes the seconds of the performance
   * that is drawn for it, where his built body has one (drawnSeconds). Left out: the stand-in's seconds,
   * as before. An action of the game, a reaction and the rest never read it: the game's pace sets those.
   */
  seconds(args: readonly (string | number)[], drawn?: Drawn): number;
  /** How many performances there are. */
  variants: number;
  /**
   * Where given, the performance is not a way the puppet draws: it is this, by the action's arguments (whom the
   * pot goes to; the thing done to him). No stream is read for it, so no other draw of the night moves (Dec 15,
   * 2026). The number is kept where a variant is kept (the man's `variant`), under `byArgs`. `last`: the number
   * this action was last started as in this night (the man's `lastVariant`), left out where it never was.
   */
  variantOf?(args: readonly (string | number)[], last?: number): number;
  /**
   * How many performances `variantOf` picks among. They are NOT variants: `variants` counts the ways the puppet
   * draws among for one and the same order, and stays 1. The same order twice running (the same man wins two
   * pots; the same thing is done to him twice) is drawn the same way twice: the file holds one for each.
   */
  byArgs?: number;
  keys(variant: number, args: readonly (string | number)[], ch: Character): Key[];
  /** Where he looks while he does it: a look target, or "arg0" for the seat named first in the arguments. */
  look?: string;
  /**
   * A reaction that rides his rest (system.ts, `ridesForTest`): begun only where nothing of his is going, it
   * cuts nothing and holds nothing back, and the look it came with is a look, as before. It names no look of
   * its own and its stand-in has no keys: the stand-in rests.
   */
  inRest?: boolean;
}

/** The plain time a change of pose takes, seconds. A stand-in number of the acting, held here once. */
export const PLAIN_MOVE = 0.2;

/**
 * The seconds a run of actions of the game takes when the game asks one man for several on one tick (he
 * tops up and calls; Sal folds the last hand and the pot is his to push): the seconds of the last of them,
 * because the game's pace runs on from the last thing it asked and gives no more time for the ones before.
 * The run is squeezed to fit, each action by its share.
 */
export const runMostSeconds = (seconds: readonly number[]): number => seconds[seconds.length - 1] ?? 0;

/**
 * A PUSH SQUEEZED INTO A RUN IS DRAWN AS A VARIANT THAT CAN BE DRAWN IN ITS TICKS (the lead's ruling B752,
 * Dec 5, 2026). The pose is drawn on puppet steps; a release's mark stands on the tick its key is reached. In
 * few ticks the toss's lift and drop fall between two drawn steps: on the tick of the release the drawn hand
 * is still over his money (MEASURED: Donnie's raise, the toss, squeezed with a top up to 28 ticks: his hand
 * 0.2908 m from the table's middle on the tick of the release, the line's ring 0.16 m).
 * For each push and each variant (0 the straight push, 1 the toss, 2 the slide): the least ticks at which
 * the hand is inside the line's ring on the tick of every release, and at every length above it up to the
 * action's own. MEASURED over the three men by tests/men.squeeze.test.ts, which reads them again from the
 * pose itself; the largest of the three men is written.
 */
export const PUSH_LEAST_TICKS: Readonly<Record<string, readonly number[]>> = {
  ante: [24, 15, 8],
  "push a bet": [24, 15, 8],
  call: [24, 15, 8],
  raise: [23, 47, 22],
};

/**
 * The variant a push is drawn as when the run gives it `ticks`: the picked one where its releases can be
 * drawn in them, else the next variant after it that can; the picked one where none can. No stream is read.
 */
export const pushVariantFor = (action: string, picked: number, ticks: number): number => {
  const least = PUSH_LEAST_TICKS[action];
  if (!least || least[picked] === undefined || ticks >= least[picked]) return picked;
  for (let i = 1; i < least.length; i++) {
    const v = (picked + i) % least.length;
    if (ticks >= least[v]) return v;
  }
  return picked;
};

/**
 * "push the pot" by whom it goes to. The dealer is Sal (config.game.dealer), at -z, facing +z: the man on his
 * left is Donnie (+x) and the man on his right is Vince (-x) (pose.ts, frameOf). Anybody else: variant 0.
 */
const POT_VARIANT_BY_SEAT: Readonly<Record<string, number>> = { Donnie: 1, Vince: 2 };

/**
 * "call the ante" by the hand it opens (the event's `hand`, 1 for the night's first): the file's three in turn,
 * 1, 2, 3, 1, ... so no two hands running open the same way. No argument (a start with no event): number 1.
 */
export const ANTE_WAYS = 3;
const anteWayOf = (args: readonly (string | number)[]): number => {
  const hand = args[0];
  if (typeof hand !== "number" || !Number.isFinite(hand)) return 0;
  return (((Math.trunc(hand) - 1) % ANTE_WAYS) + ANTE_WAYS) % ANTE_WAYS;
};

/**
 * THE DEALER'S BODY TURNS TO THE SEAT WHOSE TURN BEGINS (respond.ts, turn_started; Dec 15, 2026). Two reactions,
 * begun only in his rest (`inRest`): to the player at each turn of his, and to a man when the bet is his to open
 * (no bet stands before him). The arguments are the seat, the hand's number and the round, as the event has them;
 * the performance is picked by them and nothing is drawn.
 *   The player: the file's three in turn (he leans in; he sits back; he leans in and taps the table), the one
 *   after the one he last did (the puppet's `lastVariant`), so no two of them running are the same.
 *   A man: the file has one turned to his left (Donnie, +x) and two to his right (Vince, -x): Donnie number 1,
 *   Vince number 2 (his chest turns) before the draw and number 3 (he leans on his right forearm) after it on the
 *   odd hands, the other way round on the even ones. Any other seat: number 1.
 * STATED: Donnie's is one performance, drawn the same every time; Vince's two can come the same twice running
 * (a round of his skipped, or a second turn of his in one round).
 */
export const TURN_TO_PLAYER = "turn to the player";
export const TURN_TO_MAN = "turn to a man";
export const TURN_PLAYER_WAYS = 3;
export const TURN_MAN_WAYS = 3;
/** The rounds of one night counted from 0: two a hand, the one before the draw first. */
const roundOf = (args: readonly (string | number)[]): number => {
  const hand = args.find((a) => typeof a === "number");
  const n = typeof hand === "number" && Number.isFinite(hand) ? Math.max(0, Math.trunc(hand) - 1) : 0;
  return 2 * n + (args.includes("after_draw") ? 1 : 0);
};
const turnPlayerWayOf = (_args: readonly (string | number)[], last?: number): number =>
  typeof last === "number" && Number.isFinite(last) ? (((Math.trunc(last) + 1) % TURN_PLAYER_WAYS) + TURN_PLAYER_WAYS) % TURN_PLAYER_WAYS : 0;
const turnManWayOf = (args: readonly (string | number)[]): number => (args[0] === "Vince" ? 1 + (roundOf(args) % 2) : 0);

function low(v: number | readonly [number, number]): number {
  return typeof v === "number" ? v : v[0];
}
const R = (to: string, up = 0, right = 0, fwd = 0): Reach => ({ to, up, right, fwd });
const fixed = (seconds: number) => () => seconds;
const laughOpen = (ch: Character) => Math.min(1, Math.max(0.12, (ch.gesture - 0.5) * 2));

/** Stacks pushed past his line: the ante, a bet, a call, the match against the keys. Three performances. */
const push = (v: number, g: number, twice = false): Key[] => {
  const one = (a: number, b: number, mark: string): Key[] => {
    const s = (x: number) => a + (b - a) * x;
    if (v === 1)
      // a toss: lifted and dropped
      return [
        { at: s(0.3), R: R("money", 0.03), holdR: "stack", mark: "grab" },
        { at: s(0.55), R: R("money", 0.13) },
        { at: s(0.8), R: R("line", 0.1), holdR: null, mark, lean: 0.04 * g },
      ];
    if (v === 2)
      // a slow slide with a lean and a look down
      return [
        { at: s(0.25), R: R("money", 0.02), holdR: "stack", mark: "grab", lean: 0.08 * g },
        { at: s(0.7), R: R("line", 0.02), lean: 0.18 * g, nod: 0.12, holdR: null, mark },
        { at: s(0.88), R: R("line", 0.07), lean: 0.1 * g },
      ];
    // a straight push
    return [
      { at: s(0.3), R: R("money", 0.03), holdR: "stack", mark: "grab" },
      { at: s(0.68), R: R("line", 0.03), lean: 0.1 * g, holdR: null, mark },
    ];
  };
  return twice ? [...one(0, 0.5, "release"), ...one(0.46, 0.96, "release")] : one(0, 1, "release");
};

/** The cards Sal deals in one action: card j goes to seats[j % seats.length]. */
const dealKeys = (v: number, seats: readonly string[], cards: number, from: number, to: number, g: number): Key[] => {
  const keys: Key[] = [];
  const each = (to - from) / Math.max(1, cards);
  const up = v === 1 ? 0.12 : v === 2 ? 0.03 : 0.07;
  for (let j = 0; j < cards; j++) {
    const seat = seats[j % seats.length];
    const a = from + each * j;
    keys.push({ at: a + each * 0.4, move: 0.07, R: R("deckhand", 0.02), holdR: "card", mark: "grab" });
    keys.push({ at: a + each * 0.95, move: 0.09, R: R(`toss:${seat}`, up), holdR: null, mark: `card:${seat}`, lean: v === 2 ? 0.1 * g : 0.04 * g });
  }
  return keys;
};

const seatsOf = (args: readonly (string | number)[]): string[] => args.filter((a): a is string => typeof a === "string");
const countOf = (args: readonly (string | number)[], fallback = 1): number => {
  const n = args.find((a): a is number => typeof a === "number");
  return n === undefined ? fallback : n;
};

const STAND_IN_ACTIONS: Readonly<Record<string, ActionDef>> = {
  // ---- at rest ----
  idle: { kind: "rest", seconds: fixed(0.3), variants: 1, keys: () => [] },

  // ---- the dealer (config key game.dealer) ----
  "call the ante": {
    kind: "game",
    seconds: fixed(P.manAnte * 0.9),
    // One way; three performances in turn by the hand it opens (the built dealer's: pats the felt, raps his
    // knuckles, his finger goes round the table). The number comes with the event; nothing is drawn.
    variants: 1,
    byArgs: ANTE_WAYS,
    variantOf: anteWayOf,
    look: "You",
    keys: (_v, _a, ch) => [{ at: 0.55, move: 0.12, R: R("knock", 0.01), lean: 0.06 * ch.gesture, mark: "knock" }],
  },
  shuffle: {
    kind: "game",
    seconds: fixed(P.shuffle * 0.95),
    variants: 3,
    look: "deck",
    keys: (v, _a, ch) => {
      const g = ch.gesture;
      const keys: Key[] = [{ at: 0.07, R: R("deck", 0.04, 0.05), L: R("deck", 0.04, -0.05), holdL: "deck", lean: 0.1 * g, mark: "grab" }];
      const n = v === 0 ? 3 : v === 1 ? 5 : 2;
      for (let i = 0; i < n; i++) {
        const a = 0.12 + (0.7 * i) / n;
        const b = a + 0.35 / n;
        // v0 riffles, v1 overhand strips, v2 two long cuts
        keys.push({ at: a + 0.12 / n, R: R("deck", v === 1 ? 0.16 : 0.1, 0.09), L: R("deck", v === 1 ? 0.07 : 0.1, -0.09), holdR: "deck" });
        keys.push({ at: b, R: R("deck", 0.05, 0.03), L: R("deck", 0.05, -0.03), mark: "riffle" });
      }
      keys.push({ at: 0.88, R: R("deck", 0.03, 0.04), L: R("deck", 0.03, -0.04), holdR: null, holdL: null, mark: "release" });
      keys.push({ at: 0.94, R: R("deck", 0.06, 0.04), nod: 0.05 });
      return keys;
    },
  },
  deal: {
    kind: "game",
    seconds: fixed(P.deal * 0.96),
    variants: 3,
    look: "deck",
    keys: (v, args, ch) => {
      const seats = seatsOf(args);
      return [{ at: 0.05, L: R("deckhand", 0, -0.07), R: R("deckhand", 0.02), holdL: "deck", mark: "grab" }, ...dealKeys(v, seats, seats.length * 5, 0.06, 0.94, ch.gesture), { at: 0.985, L: R("deck", 0.03), holdL: null, mark: "release" }];
    },
  },
  "take a fold": {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.9),
    variants: 1,
    look: "arg0",
    keys: (_v, args) => [
      { at: 0.4, R: R(`seat:${seatsOf(args)[0] ?? "You"}`, 0.02), holdR: "cards", mark: "grab" },
      { at: 0.8, R: R("discards", 0.03), holdR: null, mark: "release" },
    ],
  },
  "deal the draw": {
    kind: "game",
    // The last draw of a hand that Sal is out of is followed by the betting, not by another draw: the shorter of the two waits.
    seconds: fixed(Math.min(low(P.manDraw), low(P.beforeBetting)) * 0.9),
    variants: 1,
    byArgs: DRAW_TO.length,
    variantOf: (args) => drawVariant(DRAW_TO, args),
    look: "arg0",
    keys: (v, args, ch) => {
      const seat = seatsOf(args)[0] ?? "You";
      const n = countOf(args, 0);
      if (n === 0) return [{ at: 0.4, R: R(`seat:${seat}`, 0.14), nod: 0.08 }];
      return [
        { at: 0.18, R: R(`seat:${seat}`, 0.02), holdR: "cards", mark: "grab" },
        { at: 0.36, R: R("discards", 0.03), holdR: null, mark: "release" },
        { at: 0.44, L: R("deckhand", 0, -0.07), holdL: "deck" },
        ...dealKeys(v, [seat], n, 0.45, 0.9, ch.gesture),
        { at: 0.97, L: R("deck", 0.03), holdL: null },
      ];
    },
  },
  "dealer draws": {
    kind: "game",
    seconds: fixed(P.beforeBetting * 0.9),
    variants: 1,
    byArgs: DRAW_SELF.length,
    variantOf: (args) => drawVariant(DRAW_SELF, args),
    look: "cards",
    keys: (v, args, ch) => {
      const n = countOf(args, 0);
      if (n === 0) return [{ at: 0.45, R: R("cards", 0.01, 0.1), mark: "knock" }];
      return [
        { at: 0.2, R: R("fan", 0, 0.05), holdR: "cards", mark: "grab" },
        { at: 0.38, R: R("discards", 0.03), holdR: null, mark: "release" },
        ...dealKeys(v, [ch.name], n, 0.42, 0.86, ch.gesture),
        { at: 0.95, R: R("cards", 0.02), nod: 0.2 },
      ];
    },
  },
  "call for the cards": {
    kind: "game",
    seconds: fixed(madeUpPlayer.show[0] * 0.9),
    variants: 1,
    look: "You",
    keys: (_v, _a, ch) => [
      { at: 0.4, R: R("pot", 0.16), brow: 0.6, lean: 0.05 * ch.gesture },
      { at: 0.7, R: R("pot", 0.13, 0.16) },
    ],
  },
  "read a hand": {
    kind: "game",
    seconds: fixed(madeUpPlayer.show[0] * 0.9),
    variants: 1,
    look: "arg0",
    keys: (_v, args) => [{ at: 0.45, R: R(`seat:${seatsOf(args)[0] ?? "You"}`, 0.13), nod: 0.12, brow: 0.3 }],
  },
  "push the pot": {
    kind: "game",
    seconds: fixed(P.potPush * 0.92),
    // One way; three performances by whom the pot goes to (the built dealer's: to the player and to himself,
    // both hands; to the man on his left; to the man on his right). Of several winners, the first.
    variants: 1,
    byArgs: 3,
    variantOf: (args) => POT_VARIANT_BY_SEAT[String(seatsOf(args)[0] ?? "")] ?? 0,
    look: "pot",
    keys: (_v, args) => {
      const to = seatsOf(args);
      const keys: Key[] = [{ at: 0.18, R: R("pot", 0.03, 0.08), L: R("pot", 0.03, -0.08), holdR: "stack", holdL: "stack", mark: "grab" }];
      const each = 0.6 / Math.max(1, to.length);
      to.forEach((seat, i) => {
        keys.push({ at: 0.2 + each * (i + 0.8), move: 0.3, R: R(`pile:${seat}`, 0.03, 0.06), L: R(`pile:${seat}`, 0.03, -0.06), mark: `pot:${seat}` });
        if (i < to.length - 1) keys.push({ at: 0.2 + each * (i + 1), R: R("pot", 0.03, 0.08), L: R("pot", 0.03, -0.08) });
      });
      keys.push({ at: 0.88, holdR: null, holdL: null, lean: -0.06 });
      return keys;
    },
  },
  "gather the cards": {
    kind: "game",
    seconds: fixed(P.gatherCards * 0.9),
    variants: 1,
    look: "table",
    keys: (_v, args, ch) => {
      const seats = seatsOf(args).filter((s) => s !== ch.name);
      const keys: Key[] = [];
      const each = 0.6 / Math.max(1, seats.length);
      seats.forEach((seat, i) => keys.push({ at: 0.08 + each * (i + 0.85), R: R(`seat:${seat}`, 0.02), holdR: "cards", mark: "grab" }));
      keys.push({ at: 0.8, R: R("discards", 0.03), L: R("deck", 0.03, -0.04), mark: "release" });
      keys.push({ at: 0.93, R: R("deck", 0.03, 0.04), L: R("deck", 0.03, -0.04), holdR: null });
      return keys;
    },
  },
  "slide stacks back": {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.9),
    // One way; two performances by what goes back (the built dealer's): the player's extra, marked in the args
    // (respond.ts; number 0, as it was), and money the pot gives back to a man (number 1: his one right hand
    // carries it, built/back.ts). No stream is read for it.
    variants: 1,
    byArgs: 2,
    variantOf: (args) => (args[1] === "extra" ? 0 : 1),
    look: "arg0",
    keys: (_v, args) => [
      { at: 0.35, R: R("pot", 0.03), holdR: "stack", mark: "grab" },
      { at: 0.75, R: R(`pile:${seatsOf(args)[0] ?? "You"}`, 0.03), holdR: null, mark: "release" },
    ],
  },
  "break a roll": {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.9),
    variants: 1,
    look: "You",
    keys: () => [
      { at: 0.3, R: R("pile:You", 0.04), holdR: "roll", mark: "grab" },
      { at: 0.55, R: R("money", 0.05), holdR: "stack" },
      { at: 0.82, R: R("pile:You", 0.04), holdR: null, mark: "release" },
    ],
  },
  "offer the keys hand": {
    kind: "react",
    seconds: fixed(1.2),
    variants: 1,
    look: "You",
    keys: (_v, _a, ch) => [{ at: 0.35, R: R("seat:You", 0.16), brow: 0.6, lean: 0.08 * ch.gesture }, { at: 0.8, R: R("seat:You", 0.14, 0.05) }],
  },
  "take the keys": {
    kind: "react",
    seconds: fixed(1.2),
    variants: 1,
    look: "pot",
    keys: () => [
      { at: 0.4, R: R("pot", 0.03), holdR: "keys", mark: "grab" },
      { at: 0.8, R: R("money", 0.05, 0.1), holdR: null, mark: "release" },
    ],
  },
  "take the money": {
    kind: "react",
    seconds: fixed(0.9),
    variants: 1,
    look: "You",
    keys: () => [
      { at: 0.4, R: R("seat:You", 0.04), holdR: "stack", mark: "grab" },
      { at: 0.8, R: R("money", 0.04), holdR: null, mark: "release" },
    ],
  },
  nudge: {
    kind: "react",
    seconds: fixed(0.8),
    variants: 1,
    look: "You",
    keys: () => [
      { at: 0.3, move: 0.1, R: R("pot", 0.01, 0, -0.05), mark: "knock", brow: 0.5 },
      { at: 0.5, move: 0.1, R: R("pot", 0.06, 0, -0.05) },
      { at: 0.7, move: 0.1, R: R("pot", 0.01, 0, -0.05), mark: "knock" },
    ],
  },
  "wave it back": {
    kind: "react",
    seconds: fixed(0.8),
    variants: 1,
    look: "You",
    keys: () => [
      { at: 0.3, R: R("pot", 0.18), tilt: 0.1 },
      { at: 0.55, R: R("pot", 0.18, 0.12), tilt: -0.1 },
      { at: 0.8, R: R("pot", 0.18, -0.04), tilt: 0.06 },
    ],
  },

  // ---- every man ----
  ante: { kind: "game", seconds: fixed(P.beforeShuffle * 0.9), variants: 3, look: "pot", keys: (v, _a, ch) => push(v, ch.gesture) },
  "push a bet": { kind: "game", seconds: fixed(low(P.manMove) * 0.9), variants: 3, look: "pot", keys: (v, _a, ch) => push(v, ch.gesture) },
  call: { kind: "game", seconds: fixed(low(P.manMove) * 0.9), variants: 3, look: "pot", keys: (v, _a, ch) => push(v, ch.gesture) },
  raise: { kind: "game", seconds: fixed(low(P.manMove) * 0.95), variants: 3, look: "pot", keys: (v, _a, ch) => push(v, ch.gesture, true) },
  "match the keys": { kind: "game", seconds: fixed(P.manMatchesKeys * 0.6), variants: 1, look: "pot", keys: (v, _a, ch) => push(v, ch.gesture) },
  "top up": {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.9),
    variants: 1,
    look: "table",
    keys: () => [
      { at: 0.25, R: R("jacket"), holdR: "roll", mark: "grab" },
      { at: 0.55, R: R("money", 0.05), holdR: "stack", mark: "release" },
      { at: 0.85, R: R("line", 0.03), holdR: null, mark: "release" },
    ],
  },
  "take stacks back": {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.9),
    variants: 1,
    look: "pot",
    keys: () => [
      { at: 0.35, R: R("line", 0.03), holdR: "stack", mark: "grab" },
      { at: 0.75, R: R("money", 0.03), holdR: null, mark: "release" },
    ],
  },
  "look at his cards": {
    kind: "game",
    seconds: fixed(P.beforeBetting * 0.9),
    variants: 3,
    look: "cards",
    keys: (v, _a, ch) => {
      const g = ch.gesture;
      if (v === 1)
        // a peek at the corners first, then up
        return [
          { at: 0.25, L: R("cards", 0.01), R: R("cards", 0.02, 0.07), lean: 0.2 * g, nod: 0.4, mark: "grab" },
          { at: 0.55, L: R("cards", 0.05), nod: 0.45, holdL: "cards" },
          { at: 0.85, L: R("fan"), lean: 0.04 * g, nod: 0.25 },
        ];
      if (v === 2)
        // swept up with one hand and fanned close to the chest, leaning back
        return [
          { at: 0.2, R: R("cards", 0.01), holdR: "cards", mark: "grab" },
          { at: 0.5, R: R("fanUp", 0, 0.08), L: R("fanUp"), lean: -0.12 * g, nod: 0.22, holdL: "cards", holdR: null },
          { at: 0.85, L: R("fan", 0.04), brow: 0.3 },
        ];
      return [
        { at: 0.2, L: R("cards", 0.01), R: R("cards", 0.01, 0.07), mark: "grab" },
        { at: 0.5, L: R("fanUp"), R: R("fanUp", 0, 0.1), nod: 0.3, holdL: "cards" },
        { at: 0.85, L: R("fanUp", -0.03) },
      ];
    },
  },
  knock: {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.7),
    variants: 3,
    look: "pot",
    keys: (v) => {
      if (v === 1) return [{ at: 0.35, R: R("cards", 0.09, 0.12) }, { at: 0.55, move: 0.08, R: R("cards", 0.01, 0.12), nod: 0.1, mark: "knock" }];
      if (v === 2)
        return [
          { at: 0.3, move: 0.1, R: R("restR", -0.02, 0, 0.05), mark: "knock" },
          { at: 0.5, move: 0.1, R: R("restR", 0.04, 0, 0.05) },
          { at: 0.7, move: 0.1, R: R("restR", -0.02, 0, 0.05), mark: "knock" },
        ];
      return [
        { at: 0.25, R: R("cards", 0.08, 0.12) },
        { at: 0.42, move: 0.08, R: R("cards", 0.01, 0.12), mark: "knock" },
        { at: 0.6, move: 0.08, R: R("cards", 0.06, 0.12) },
        { at: 0.78, move: 0.08, R: R("cards", 0.01, 0.12), mark: "knock" },
      ];
    },
  },
  fold: {
    kind: "game",
    seconds: fixed(low(P.manMove) * 0.85),
    variants: 3,
    look: "discards",
    keys: (v, _a, ch) => {
      const g = ch.gesture;
      if (v === 1)
        // laid face down and slid forward with one hand
        return [
          { at: 0.3, L: R("cards", 0.02), holdL: "cards" },
          { at: 0.65, L: R("line", 0.02), lean: 0.1 * g, holdL: null, mark: "release" },
          { at: 0.85, lean: -0.08 * g },
        ];
      if (v === 2)
        // dropped, with a shrug
        return [
          { at: 0.3, L: R("fan", 0.06), shrug: 0.8, tilt: 0.12 },
          { at: 0.55, L: R("line", 0.07, -0.08), holdL: null, mark: "release", shrug: 0.3, lean: 0.08 * g },
          { at: 0.8, lean: -0.14 * g, shrug: 0 },
        ];
      // tossed at the discards
      return [
        { at: 0.3, R: R("fan", 0.02, 0.06), holdR: "cards", holdL: null, mark: "grab" },
        { at: 0.6, move: 0.12, R: R("toss:discards", 0.08), holdR: null, mark: "release", lean: 0.06 * g },
        { at: 0.82, lean: -0.1 * g },
      ];
    },
  },
  "ask for cards": {
    kind: "game",
    seconds: fixed(low(P.manDraw) * 0.45),
    variants: 3,
    look: "cards",
    keys: (v, args, ch) => {
      const n = countOf(args, 1);
      const g = ch.gesture;
      // Keeping all five: a tap on his cards.
      if (n === 0) return [{ at: 0.4, move: 0.1, R: R("fan", 0.02, 0.04), mark: "knock" }, { at: 0.7, R: R("restR", 0.08), tilt: 0.1 * (v - 1) }];
      if (v === 1)
        return [
          { at: 0.3, R: R("fan", 0.02, 0.05), holdR: "cards", mark: "grab", nod: 0.2 },
          { at: 0.6, move: 0.12, R: R("toss:discards", 0.06), holdR: null, mark: "release" },
          { at: 0.85, R: R("line", 0.1), brow: 0.4 },
        ];
      if (v === 2)
        return [
          { at: 0.25, R: R("fan", 0.02, 0.05), holdR: "cards", mark: "grab" },
          { at: 0.5, R: R("cards", 0.02, 0.1), holdR: null, mark: "release", lean: 0.08 * g },
          { at: 0.75, R: R("cards", 0.02, 0.1, 0.1), lean: 0.14 * g },
        ];
      return [
        { at: 0.3, R: R("fan", 0.02, 0.05), holdR: "cards", mark: "grab", nod: 0.2 },
        { at: 0.62, R: R("line", 0.02), holdR: null, mark: "release", lean: 0.1 * g },
        { at: 0.85, R: R("line", 0.08) },
      ];
    },
  },
  "show his cards": {
    kind: "game",
    seconds: fixed(P.manShows * 0.6),
    variants: 3,
    look: "cards",
    keys: (v, _a, ch) => {
      const g = ch.gesture;
      if (v === 1)
        return [
          { at: 0.25, L: R("fanUp", 0.03), nod: 0.2 },
          { at: 0.55, move: 0.1, L: R("cards", 0.03), holdL: null, mark: "show", lean: 0.12 * g },
          { at: 0.8, R: R("cards", 0.03, 0.12), lean: 0.05 * g, brow: 0.4 },
        ];
      if (v === 2)
        return [
          { at: 0.3, L: R("cards", 0.02), holdL: null, mark: "show" },
          { at: 0.6, R: R("cards", 0.02, 0.14), L: R("cards", 0.02, -0.1), lean: 0.1 * g },
          { at: 0.85, lean: -0.12 * g },
        ];
      return [
        { at: 0.3, L: R("fanUp") },
        { at: 0.62, L: R("cards", 0.02), R: R("cards", 0.02, 0.12), lean: 0.1 * g, holdL: null, mark: "show" },
        { at: 0.85, lean: -0.05 * g },
      ];
    },
  },
  "pull in the pot": {
    kind: "game",
    seconds: fixed(P.gatherCards * 0.9),
    variants: 3,
    look: "pot",
    keys: (v, _a, ch) => {
      const g = ch.gesture;
      if (v === 1)
        // one arm, two rakes
        return [
          { at: 0.2, R: R("line", 0.03), holdR: "stack", mark: "grab", lean: 0.14 * g },
          { at: 0.42, R: R("money", 0.03), holdR: null, mark: "release" },
          { at: 0.62, R: R("line", 0.03, -0.08), holdR: "stack", mark: "grab" },
          { at: 0.85, R: R("money", 0.03, -0.05), holdR: null, mark: "release", smile: 0.6 },
        ];
      if (v === 2)
        // arms wide, then a lean back
        return [
          { at: 0.25, R: R("line", 0.03, 0.16), L: R("line", 0.03, -0.16), lean: 0.2 * g, holdR: "stack", holdL: "stack", mark: "grab" },
          { at: 0.6, R: R("money", 0.03, 0.05), L: R("money", 0.03, -0.1), holdR: null, holdL: null, mark: "release" },
          { at: 0.85, lean: -0.16 * g, smile: 0.8 },
        ];
      return [
        { at: 0.28, R: R("line", 0.03, 0.08), L: R("line", 0.03, -0.08), lean: 0.16 * g, holdR: "stack", holdL: "stack", mark: "grab" },
        { at: 0.7, move: 0.3, R: R("money", 0.03, 0.04), L: R("money", 0.03, -0.08), holdR: null, holdL: null, mark: "release", smile: 0.5 },
      ];
    },
  },

  // ---- answers: only when he is free ----
  laugh: {
    kind: "react",
    seconds: fixed(1.6),
    variants: 3,
    keys: (v, _a, ch) => {
      const g = ch.gesture;
      const o = laughOpen(ch);
      if (v === 1)
        // forward, a slap on the felt
        return [
          { at: 0.2, lean: 0.2 * g, open: 0.9 * o, smile: 1, nod: 0.15 },
          { at: 0.35, move: 0.1, R: R("cards", 0.01, 0.12), mark: "knock", open: 0.4 * o, shrug: 0.6 * o },
          { at: 0.5, open: 0.9 * o, shrug: 0.1 },
          { at: 0.65, open: 0.3 * o, shrug: 0.6 * o },
          { at: 0.8, open: 0.7 * o, lean: 0.08 * g, shrug: 0 },
          { at: 0.92, open: 0.1 * o, smile: 0.6 },
        ];
      if (v === 2)
        // a chuckle with a shake of the head
        return [
          { at: 0.2, tilt: 0.14 * g, open: 0.5 * o, smile: 0.9, shrug: 0.5 * o },
          { at: 0.4, tilt: -0.14 * g, open: 0.2 * o, shrug: 0 },
          { at: 0.6, tilt: 0.1 * g, open: 0.5 * o, shrug: 0.5 * o },
          { at: 0.8, tilt: 0, open: 0.15 * o, smile: 0.6, shrug: 0 },
        ];
      // thrown back, the whole body
      return [
        { at: 0.15, lean: -0.2 * g, nod: -0.25, open: 0.9 * o, smile: 1, shrug: 0.7 * o },
        { at: 0.3, open: 0.4 * o, shrug: 0.1 },
        { at: 0.45, open: 0.9 * o, shrug: 0.7 * o },
        { at: 0.6, open: 0.4 * o, shrug: 0.1 },
        { at: 0.75, open: 0.8 * o, lean: -0.1 * g, shrug: 0.6 * o },
        { at: 0.9, open: 0.15 * o, smile: 0.6, shrug: 0 },
      ];
    },
  },
  "lean back": {
    kind: "react",
    seconds: fixed(1.5),
    variants: 3,
    keys: (v, a, ch) => {
      const g = ch.gesture;
      if (a[0] === "pleased") return [{ at: 0.25, lean: -0.08 * g, nod: 0.08, smile: 0.7 }, { at: 0.85, lean: -0.05 * g, smile: 0.55 }];
      // The head on the table (../../../faces/head-on-table.ts): forward and down, held, home by the end. No hand
      // is told a place and no number of the face is said: the face of it is the face player's own act (F1.41).
      if (a[0] === HEAD_ON_TABLE.arg) return [{ at: HEAD_ON_TABLE.downBy / HEAD_ON_TABLE.homeBy, lean: 0.3 * g, nod: 0.5 }, { at: HEAD_ON_TABLE.heldTo / HEAD_ON_TABLE.homeBy, lean: 0.3 * g, nod: 0.5 }];
      if (v === 1) return [{ at: 0.3, lean: -0.2 * g, R: R("chest", 0, -0.04), L: R("chest", -0.03, 0.04), nod: -0.05 }, { at: 0.85, lean: -0.16 * g }];
      if (v === 2) return [{ at: 0.3, lean: -0.18 * g, side: 0.1 * g, R: R("restR", 0.02, 0.18, -0.22), tilt: 0.08 }, { at: 0.85, side: 0.06 * g }];
      return [{ at: 0.3, lean: -0.22 * g, R: R("restR", 0, 0, -0.1), nod: -0.1 }, { at: 0.85, lean: -0.18 * g }];
    },
  },
  // His answer to a thing the player does to him (respond.ts, thing_done): the variant is the thing's place in
  // ANSWER_EVENTS, by the argument, and the seconds are those of his body's own answer. The keys are the
  // stand-in's: a start back with the shoulders up, the same for every thing.
  answer: {
    kind: "react",
    seconds: (a) => answerSeconds(String(a[0])) ?? 1,
    variants: 1,
    byArgs: ANSWER_EVENTS.length,
    variantOf: (a) => Math.max(0, answerVariant(String(a[0]))),
    look: "You",
    keys: (_v, _a, ch) => [{ at: 0.15, move: 0.12, lean: -0.14 * ch.gesture, shrug: 0.6, brow: 0.6 }, { at: 0.8, lean: -0.06 * ch.gesture, shrug: 0.2 }],
  },
  // The dealer's turn to the seat whose turn begins (respond.ts, turn_started): the seconds are those of his
  // body's own performance; the stand-in rests. He rides his rest (system.ts, `ridesForTest`); nothing is drawn.
  [TURN_TO_PLAYER]: {
    kind: "react",
    seconds: (_a, drawn) => drawnSeconds("sal", TURN_TO_PLAYER, drawn ? drawn.variant : 0) ?? 1.2,
    variants: 1,
    byArgs: TURN_PLAYER_WAYS,
    variantOf: turnPlayerWayOf,
    inRest: true,
    keys: () => [],
  },
  [TURN_TO_MAN]: {
    kind: "react",
    seconds: (a) => drawnSeconds("sal", TURN_TO_MAN, turnManWayOf(a)) ?? 1.2,
    variants: 1,
    byArgs: TURN_MAN_WAYS,
    variantOf: turnManWayOf,
    inRest: true,
    keys: () => [],
  },
  "lean in": { kind: "react", seconds: fixed(1), variants: 1, look: "You", keys: (_v, _a, ch) => [{ at: 0.3, lean: 0.25 * ch.gesture, nod: -0.05, brow: 0.5 }, { at: 0.8, lean: 0.2 * ch.gesture }] },
  nod: { kind: "react", seconds: fixed(0.8), variants: 1, keys: () => [{ at: 0.4, move: 0.15, nod: 0.22 }, { at: 0.75, nod: 0.04 }] },
  "good night": {
    kind: "react",
    seconds: fixed(P.goodNight * 0.5),
    variants: 1,
    look: "You",
    keys: (_v, _a, ch) => [
      { at: 0.25, lean: -0.15 * ch.gesture, R: R("chest", 0.2, 0.2, 0.1), smile: 0.4 },
      { at: 0.45, R: R("chest", 0.2, 0.28, 0.1) },
      { at: 0.65, R: R("chest", 0.2, 0.2, 0.1) },
    ],
  },

  // ---- idle business ----
  sip: {
    kind: "business",
    seconds: fixed(2.2),
    variants: 3,
    keys: (v) => {
      if (v === 1)
        // a swirl first
        return [
          { at: 0.15, R: R("glass", 0.04), holdR: "glass", mark: "grab" },
          { at: 0.28, R: R("glass", 0.1, 0.03) },
          { at: 0.38, R: R("glass", 0.1, -0.03) },
          { at: 0.55, R: R("mouth", -0.02), nod: -0.18 },
          { at: 0.8, R: R("glass", 0.04), nod: 0, mark: "release", holdR: null },
        ];
      if (v === 2)
        // knocked back
        return [
          { at: 0.2, R: R("glass", 0.04), holdR: "glass", mark: "grab" },
          { at: 0.42, move: 0.14, R: R("mouth", 0), nod: -0.35 },
          { at: 0.62, R: R("glass", 0.04), nod: 0.05, mark: "release", holdR: null, open: 0.3 },
          { at: 0.8, open: 0 },
        ];
      return [
        { at: 0.2, R: R("glass", 0.04), holdR: "glass", mark: "grab" },
        { at: 0.45, R: R("mouth", -0.02), nod: -0.2 },
        { at: 0.62, nod: -0.24 },
        { at: 0.85, R: R("glass", 0.04), nod: 0, mark: "release", holdR: null },
      ];
    },
  },
  "puff his cigar": {
    kind: "business",
    seconds: fixed(2),
    variants: 3,
    keys: (v) => {
      // v1: no hands, the cigar stays in his teeth
      if (v === 1) return [{ at: 0.25, puff: 1, nod: -0.06 }, { at: 0.5, puff: 0.2, open: 0.25 }, { at: 0.7, puff: 0.8 }, { at: 0.9, puff: 0, open: 0 }];
      if (v === 2)
        // taken out and the ash knocked off to the side
        return [
          { at: 0.2, R: R("mouth", -0.02, 0.03), puff: 1 },
          { at: 0.4, R: R("restR", 0.06, 0.2, -0.05), holdR: "cigar", puff: 0, open: 0.3 },
          { at: 0.55, move: 0.08, R: R("restR", 0.02, 0.2, -0.05), mark: "knock", open: 0 },
          { at: 0.8, R: R("mouth", -0.02, 0.03), holdR: null },
        ];
      return [
        { at: 0.2, R: R("mouth", -0.02, 0.03), puff: 1 },
        { at: 0.42, R: R("chest", 0.05, 0.22, 0.1), holdR: "cigar", puff: 0, open: 0.35, nod: -0.1 },
        { at: 0.62, open: 0.1 },
        { at: 0.82, R: R("mouth", -0.02, 0.03), holdR: null, open: 0 },
      ];
    },
  },
  "square the deck": {
    kind: "business",
    seconds: fixed(1.2),
    variants: 1,
    look: "deck",
    keys: () => [
      { at: 0.3, R: R("deck", 0.03, 0.04), L: R("deck", 0.03, -0.04) },
      { at: 0.5, move: 0.1, R: R("deck", 0.05, 0.03), L: R("deck", 0.05, -0.03) },
      { at: 0.7, move: 0.1, R: R("deck", 0.02, 0.04), L: R("deck", 0.02, -0.04), mark: "knock" },
    ],
  },
  "shoot his cuffs": {
    kind: "business",
    seconds: fixed(1.6),
    variants: 1,
    keys: () => [
      { at: 0.25, R: R("handL", 0.03, 0, -0.06) },
      { at: 0.4, move: 0.1, R: R("handL", 0.03, 0, -0.1) },
      { at: 0.65, R: R("restR"), L: R("restR", 0.03, 0, -0.06) },
      { at: 0.8, move: 0.1, L: R("restR", 0.03, 0, -0.1) },
    ],
  },
  "smooth his jacket": {
    kind: "business",
    seconds: fixed(1.6),
    variants: 1,
    keys: () => [{ at: 0.3, R: R("jacket", 0.06) }, { at: 0.65, move: 0.35, R: R("jacket", -0.1) }],
  },
  "fix his hair": {
    kind: "business",
    seconds: fixed(1.4),
    variants: 3,
    keys: (v) => {
      if (v === 1) return [{ at: 0.3, R: R("hair", 0, 0.05), L: R("hair", 0, -0.05), nod: 0.1 }, { at: 0.65, R: R("hair", -0.02, 0.07, -0.1), L: R("hair", -0.02, -0.07, -0.1), nod: -0.05 }];
      if (v === 2) return [{ at: 0.3, R: R("hair", 0, 0.06), tilt: -0.15 }, { at: 0.5, move: 0.1, R: R("hair", 0.02, 0.1, -0.08), tilt: 0.12 }];
      return [{ at: 0.3, R: R("hair") }, { at: 0.65, move: 0.3, R: R("hair", -0.02, 0, -0.1) }];
    },
  },
  "play with his chain": {
    kind: "business",
    seconds: fixed(1.6),
    variants: 1,
    keys: () => [{ at: 0.25, R: R("chain") }, { at: 0.45, R: R("chain", 0, 0.04) }, { at: 0.62, R: R("chain", 0, -0.02) }, { at: 0.8, R: R("chain", 0.02, 0.04) }],
  },
  "drum the rail": {
    kind: "business",
    seconds: fixed(1.2),
    variants: 1,
    keys: () => {
      const keys: Key[] = [];
      for (let i = 0; i < 6; i++) keys.push({ at: 0.12 + i * 0.13, move: 0.07, R: R("restR", i % 2 ? 0.04 : 0), L: R("restL", i % 2 ? 0 : 0.04), mark: "knock" });
      return keys;
    },
  },
  "eat a peanut": {
    kind: "business",
    seconds: fixed(1.8),
    variants: 1,
    keys: () => [
      { at: 0.2, R: R("pocket"), holdR: "peanut", mark: "grab" },
      { at: 0.45, R: R("mouth", -0.02), open: 0.6 },
      { at: 0.55, holdR: null, open: 0.1 },
      { at: 0.68, open: 0.4 },
      { at: 0.8, open: 0.05 },
      { at: 0.9, open: 0.3 },
    ],
  },
  serve: {
    kind: "react",
    seconds: fixed(4.0),
    variants: 1,
    look: "You",
    keys: (_v, _a, ch) => [
      { at: 0.1, L: R("line", 0.06), lean: 0.06 * ch.gesture },
      { at: 0.4, L: R("restL", -0.18, -0.06, -0.04), lean: 0.08 * ch.gesture },
      { at: 0.78, L: R("pot", 0.04), lean: 0.16 * ch.gesture },
      { at: 1, L: R("restL"), lean: 0 },
    ],
  },
};
/**
 * The action table. An action he picks on his own takes the seconds of the performance drawn for it, when the
 * caller says whose it is and which variant (ActionDef.seconds); every other action is the row above unchanged.
 */
/** The acts of ACT_LINES: the seconds are those of the act's performance; the keys are the stand-in's, a small lean in. */
const ACT_ACTIONS: Readonly<Record<string, ActionDef>> = Object.fromEntries(
  ACT_LINES.map((line): [string, ActionDef] => [
    actActionOf(line),
    { kind: "react", seconds: () => drawnSeconds("sal", actActionOf(line), 0) ?? 1, variants: 1, keys: (_v, _a, ch) => [{ at: 0.3, lean: 0.12 * ch.gesture, brow: 0.3 }, { at: 0.8, lean: 0.06 * ch.gesture }] },
  ]),
);
export const ACTIONS: Readonly<Record<string, ActionDef>> = Object.fromEntries(
  Object.entries({ ...STAND_IN_ACTIONS, ...ACT_ACTIONS }).map(([name, def]): [string, ActionDef] => [
    name,
    def.kind !== "business" ? def : { ...def, seconds: (args, drawn) => (drawn ? drawnSeconds(drawn.unit, name, drawn.variant) : null) ?? def.seconds(args) },
  ]),
);

/** The frequent actions of config key acting.frequentActions that are a turn of the head, not a run of poses. */
export const LOOK_ACTIONS: readonly string[] = ["look at the player", "look at another man"];
/** How many ways he has of turning to look at somebody: eyes then head; head and shoulders; eyes first, the head late. */
export const LOOK_VARIANTS = 3;

export const actionOf = (name: string): ActionDef => {
  const def = Object.prototype.hasOwnProperty.call(ACTIONS, name) ? ACTIONS[name] : undefined;
  if (!def) throw new Error(`men: no action "${name}" in the action table`);
  return def;
};

/** Safe lookup for runtime state that may contain an unknown or corrupted action name: falls back to `idle`. */
export const safeActionOf = (name: string): ActionDef =>
  Object.prototype.hasOwnProperty.call(ACTIONS, name) ? ACTIONS[name]! : ACTIONS.idle!;
