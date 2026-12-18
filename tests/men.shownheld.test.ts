/**
 * THE CARDS THE GAME HAS SHOWN, STILL IN SAL'S HAND: the observer alone (src/scenes/men/shownheld.tool.ts; the
 * lead's B11797 and B11813, Dec 18, 2026). No night is played here: made-up things, a made-up Sal and made-up
 * happenings of the game, one condition wrong at a time. The measures that use it (tests/join.oneglass.walk.ts,
 * src/scenes/men/glassnight.tool.ts) count a card apart from the hidden ones only where `held` is true; every row
 * below but the first is a card that must NOT be counted apart.
 */
import { describe, expect, test } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { notShownHeld, type ShownCard, type ShownMan, shownNumbers, watchShown } from "../src/scenes/men/shownheld.tool";
import { FAN_WAY_TICKS, SAL_SHOW } from "../src/scenes/table/cards";

/** As the tree has them today: 4 ticks a puppet step, the lay on step 16, the way down 12 ticks: the last tick in his fan is his action's +52. */
const N = () => ({ ticksPerStep: 4, layStep: 16 as number | null, wayTicks: 12 });
const SHOWN = 8008;
const LAST = SHOWN + 16 * 4 - 12;
const FIVE = [{ rank: 10, suit: "h" }, { rank: 6, suit: "h" }, { rank: 7, suit: "c" }, { rank: 2, suit: "s" }, { rank: 7, suit: "d" }];
const card = (data: Record<string, unknown> = {}, over: Partial<ShownCard> = {}): ShownCard => ({ kind: "card", where: "man", heldBy: null, ...over, data: { seat: "Sal", spot: "fan", rank: 7, suit: "c", faceUp: false, showFrom: SHOWN, ...data } });
const sal = (over: Partial<ShownMan> = {}): ShownMan => ({ action: "show his cards", actionSince: SHOWN, actionUntil: SHOWN + 72, ...over });
const at = (tick: number, man: ShownMan = sal()) => ({ tick, men: { Sal: man } });
const told = (tick: number, happenings: unknown[]) => ({ tick, game: { happenings } });
/** Hand 1 begun, Sal's hand shown on tick SHOWN. */
const shownNight = () => {
  const w = watchShown(N);
  w.read(told(100, [{ kind: "hand_started", hand: 1 }]));
  w.read(told(SHOWN, [{ kind: "hand_shown", seat: "Sal", hand: 1, handKind: "pair", name: "pair of sevens", cards: FIVE }]));
  return w;
};

describe("a card the game has shown, still in Sal's hand, is counted apart only where every condition holds", () => {
  test("the five of the event, in his fan, from his action's first tick to the last tick before the lay", () => {
    const w = shownNight();
    for (const c of FIVE) for (const tick of [SHOWN, SHOWN + 1, SHOWN + 42, LAST]) expect(w.why(card({ rank: c.rank, suit: c.suit }), at(tick)), `${c.rank}${c.suit} at ${tick}`).toBeNull();
    expect(w.held(card(), at(SHOWN + 45))).toBe(true);
    // He may begin within the puppet step after the show (MEASURED +0, +2, +3 in night.first seed 2): the lay goes with his action.
    expect(w.held(card(), at(SHOWN + 3 + 52, sal({ actionSince: SHOWN + 3, actionUntil: SHOWN + 75 })))).toBe(true);
    expect(w.shown()).toEqual({ tick: SHOWN, hand: 1, cards: FIVE });
    expect(w.hand()).toBe(1);
  });

  test("before the show: no hand_shown of the game's for him in this hand, whatever his action and the card's mark say", () => {
    const w = watchShown(N);
    w.read(told(100, [{ kind: "hand_started", hand: 1 }]));
    expect(w.why(card(), at(SHOWN + 45))).toBe("the game has not shown his hand in this hand");
    // Another man's show, and the player's, are not his.
    w.read(told(SHOWN, [{ kind: "hand_shown", seat: "Vince", hand: 1, cards: FIVE }, { kind: "hand_shown", seat: "You", hand: 1, cards: FIVE }]));
    expect(w.held(card(), at(SHOWN + 45))).toBe(false);
    expect(w.shown()).toBeNull();
  });

  test("the next hand: a hand_started forgets the show, and a show that names another hand is not this hand's", () => {
    const w = shownNight();
    w.read(told(9000, [{ kind: "hand_started", hand: 2 }]));
    expect(w.why(card(), at(SHOWN + 45))).toBe("the game has not shown his hand in this hand");
    expect(w.hand()).toBe(2);
    w.read(told(9500, [{ kind: "hand_shown", seat: "Sal", hand: 1, cards: FIVE }]));
    expect(w.why(card({ showFrom: 9500 }), at(9545, sal({ actionSince: 9500, actionUntil: 9572 })))).toBe("the show is of another hand");
  });

  test("a partial, duplicate or invalid five cannot exclude even one matching card", () => {
    const sparse = FIVE.slice();
    Reflect.deleteProperty(sparse, "0");
    for (const cards of [undefined, sparse, FIVE.slice(1), [...FIVE, FIVE[0]], [FIVE[1], ...FIVE.slice(1)],
                         [null, ...FIVE.slice(1)], [{ rank: 15, suit: "c" }, ...FIVE.slice(1)],
                         [{ rank: 2, suit: "x" }, ...FIVE.slice(1)]]) {
      const w = shownNight();
      w.read(told(SHOWN, [{ kind: "hand_shown", seat: "Sal", hand: 1, cards }]));
      expect(w.held(card(), at(SHOWN + 45))).toBe(false);
    }
    const w = watchShown(N);
    w.read(told(SHOWN, [{ kind: "hand_shown", seat: "Sal", hand: 0, cards: FIVE }]));
    expect(w.held(card(), at(SHOWN + 45))).toBe(false);
  });

  test("an expired or later action cannot revive a stale show mark", () => {
    const w = shownNight();
    for (const man of [sal({ actionUntil: SHOWN + 45 }), sal({ actionSince: SHOWN + 5 }),
                       sal({ actionSince: NaN }), sal({ actionUntil: NaN })])
      expect(w.held(card(), at(SHOWN + 45, man))).toBe(false);
    expect(w.held(card(), at(SHOWN + 45, sal({ actionSince: SHOWN + 4 })))).toBe(true);
  });

  test("the wrong owner, the wrong card, the wrong kind of thing", () => {
    const w = shownNight();
    for (const seat of ["Vince", "Donnie", "You", ""]) expect(w.why(card({ seat }), at(SHOWN + 45)), seat).toBe("not Sal's");
    expect(w.why(card({ rank: 9, suit: "c" }), at(SHOWN + 45))).toBe("not a card of the hand the game showed");
    expect(w.why(card({ rank: 7, suit: "s" }), at(SHOWN + 45))).toBe("not a card of the hand the game showed");
    expect(w.why(card({}, { kind: "stack" }), at(SHOWN + 45))).toBe("not a card");
  });

  test("the wrong time: a mark that is not the show's tick, a tick before his action or after the lay, an action begun before the show", () => {
    const w = shownNight();
    for (const showFrom of [SHOWN - 1, SHOWN + 1, undefined, null, Number.NaN, String(SHOWN)]) expect(w.why(card({ showFrom }), at(SHOWN + 45)), String(showFrom)).toBe("not marked with the tick of that show");
    expect(w.why(card(), at(LAST + 1))).toBe("not a tick from his action's first to the lay");
    expect(w.why(card(), at(SHOWN + 2, sal({ actionSince: SHOWN + 3 })))).toBe("not a tick from his action's first to the lay");
    expect(w.why(card(), at(SHOWN + 45, sal({ actionSince: SHOWN - 1 })))).toBe("his action began before the show");
    // No step named for the lay: the table lays them on the tick after hand_shown and nothing is held.
    expect(notShownHeld(card(), sal(), SHOWN + 1, w.shown(), 1, { ticksPerStep: 4, layStep: null, wayTicks: 12 })).toBe("no step is named for the lay");
  });

  test("his action alone excuses nothing, and another action excuses nothing", () => {
    const w = shownNight();
    for (const action of ["idle", "pull in the pot", "look at his cards", "gather the cards", ""]) expect(w.why(card(), at(SHOWN + 45, sal({ action }))), action).toBe("he does not play \"show his cards\"");
    // "show his cards" with no show of the game's: see the row before the show. With the show but no mark:
    expect(w.held(card({ showFrom: undefined }), at(SHOWN + 45))).toBe(false);
  });

  test("after the lay, in a hand, on a path, off the man: not in his fan and held for the lay", () => {
    const w = shownNight();
    expect(w.why(card({ spot: "row", faceUp: true }, { where: "table" }), at(SHOWN + 60))).toBe("not in his fan");
    expect(w.why(card({ spot: "row" }), at(SHOWN + 45))).toBe("not in his fan");
    for (const spot of ["deck", "discards", "muck", ""]) expect(w.held(card({ spot }), at(SHOWN + 45)), spot).toBe(false);
    // On its way down the table has it at the table, and its mark is gone (fanShow is not showFrom).
    expect(w.why(card({ fanUp: 3, fanShow: SHOWN }, { where: "table" }), at(SHOWN + 45))).toBe("not at the man");
    expect(w.why(card({ fanUp: 3, fanShow: SHOWN, showFrom: undefined }), at(SHOWN + 45))).toBe("not marked with the tick of that show");
    for (const where of ["table", "away", "hand", "air"]) expect(w.why(card({}, { where }), at(SHOWN + 45)), where).toBe("not at the man");
    for (const heldBy of ["L", "R"]) expect(w.why(card({}, { heldBy }), at(SHOWN + 45)), heldBy).toBe("in a hand of the player's");
    expect(w.why(card({ path: { from: [0, 0], to: [1, 1] } }), at(SHOWN + 45))).toBe("on a path");
  });

  test("the numbers it reads are the tree's own: the puppet step, the step of the lay, the way's ticks", () => {
    const clock = clockNumbers(config);
    expect(shownNumbers()).toEqual({ ticksPerStep: Math.max(1, Math.round(clock.tickHz / clock.puppetStepHz)), layStep: SAL_SHOW.layStep, wayTicks: FAN_WAY_TICKS });
  });
});
