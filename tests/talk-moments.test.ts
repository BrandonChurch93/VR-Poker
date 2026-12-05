// Every moment of script/moments.json can be set off by some happening the engine understands,
// no line is ever said by a man who is not its speaker, and every event can come in every state
// of the night without breaking a rule (kit/11-TALK.md, section 4, rule 14).
import { describe, expect, test } from "vitest";
import { createBench, type Bench } from "../src/talk/bench";
import { brokenRules } from "../src/talk/check";
import { LINE, MOMENT, MOMENTS, SHOP_EVENTS } from "../src/talk/data";
import { firstNightMemory, TABLE_KINDS, type Happening, type TalkMemory } from "../src/talk/facts";
import { playPaperNight } from "../src/talk/paper-night";

/** Moments the engine cannot set off yet, by name, each with the reason. Empty: it can set off all of them. */
const CANNOT_YET: Record<string, string> = {};

const seen = new Set<string>();
const speakerWrong: string[] = [];
const unknownLine: string[] = [];
const take = (said: Bench["said"]) => {
  for (const s of said) {
    if (s.what === "stop") continue;
    seen.add(s.moment);
    if (s.what === "act" || !s.lineId) continue;
    const row = LINE.get(s.lineId);
    if (!row) unknownLine.push(s.lineId);
    else if (row.speaker !== s.speaker) speakerWrong.push(`${s.lineId} by ${s.speaker}`);
    // The moment a line is said for is the moment that holds it, or the moment it stands in for.
    if (!MOMENT.has(s.moment)) unknownLine.push(`${s.lineId} for ${s.moment}`);
  }
};

// 1. Whole nights on paper: most moments come up by themselves.
let memory: TalkMemory = firstNightMemory();
for (let seed = 1; seed <= 24; seed++) {
  const n = playPaperNight({ seed, hands: 20, memory, foolingPerMinute: seed % 3 === 0 ? 0.5 : 4, ending: (["bust", "leaves", "keeps_keys"] as const)[seed % 3] });
  memory = n.memory;
  take(n.said);
}
const byChance = seen.size;

// 2. The ones a paper night seldom reaches, each set off on purpose.
const directed: Record<string, () => Bench[]> = {
  "A3.m06": () => {
    const b = createBench();
    b.dealHand(1);
    b.tell("turn.start", { who: "You", toCall: 60, firstFacingBet: true });
    return [b];
  },
  "A3.m04": () => {
    const b = createBench();
    b.dealHand(1);
    b.tell("turn.start", { who: "You", toCall: 40, firstFacingBet: true });
    return [b];
  },
  "E8.m01 and E8.m03": () =>
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].map((seed) => {
      const b = createBench({ seed });
      b.dealHand(13);
      b.table.kind = { Sal: "nothing" };
      b.table.bluffing = { Sal: true };
      b.tell("turn.start", { who: "Sal", toCall: 0 });
      b.tell("move", { who: "Sal", move: "bet" });
      b.run(15);
      return b;
    }),
  "B4.m01 and B4.m02": () => {
    const b = createBench();
    for (let hand = 1; hand <= 8; hand++) {
      b.dealHand(hand);
      b.tell("turn.start", { who: "You", toCall: 10, firstFacingBet: true });
      b.run(1);
      b.table.stillIn = ["Donnie", "Vince", "Sal"];
      b.tell("move", { who: "You", move: "fold" });
      b.settle();
      b.endHand({ winners: ["Sal"] });
    }
    return [b];
  },
  "B13.m01": () => {
    const b = createBench();
    b.dealHand(1);
    b.endHand({ winners: ["You"] });
    b.tell("player.shows", { handKind: "nothing" });
    return [b];
  },
  "C1.m02": () => {
    const b = createBench();
    for (let i = 0; i < 4; i++) {
      b.tell("sip");
      b.run(5);
    }
    return [b];
  },
  "B12.m03": () => {
    const b = createBench();
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(5);
    b.tell("keys.in");
    b.settle();
    b.dealHand(1, { keysHand: true });
    b.endHand({ winners: ["You"] });
    b.tell("keys.won");
    return [b];
  },
  "E8.m04": () =>
    [1, 2, 3, 4, 5, 6].map((seed) => {
      const b = createBench({ seed });
      b.dealHand(13);
      b.endHand({ winners: ["Vince"], by: "fold" });
      b.dealHand(14);
      b.run(10);
      return b;
    }),
  "A11.m01": () =>
    [1, 2, 3, 4, 5, 6, 7, 8].map((seed) => {
      const b = createBench({ seed });
      b.dealHand(1);
      b.table.bluffing = { Donnie: true };
      b.table.stillIn = ["Donnie"];
      b.endHand({ winners: ["Donnie"], by: "fold", winnerBluffing: true });
      return b;
    }),
  // Said, not drawn (kit/addenda/014, the manager's call M69): a siren that passes in the middle of the night
  // sets it off. The span is the shipped file's (public/audio/manifest.json: 0.73 to 10.19 s of 12.00 s).
  "D1.m15": () => {
    const b = createBench({ soundingSpan: (id) => (id === "street.siren_pass" ? { start: 0.73, end: 10.19, seconds: 12 } : null) });
    b.dealHand(5);
    b.settle();
    b.tell("siren.pass");
    b.run(25);
    return [b];
  },
  "B12.m05": () => {
    const b = createBench();
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(30);
    return [b];
  },
  // During a story the teller is out of the player's view for game.stareSeconds. Until the lead's ruling B369
  // (Dec 4, 2026) this came up by chance in one of the twenty-four paper nights (seed 19, once). Those nights
  // hold events of the shop, whose answers now go ahead, so they are other nights and it no longer comes up in
  // them. Set off here on purpose, in nights with no event of the shop: once for Donnie's line and once for Sal's.
  "D3.m05": () =>
    [1, 3].map((seed) => {
      const b = createBench({ seed });
      const teller = () => b.said.map((s) => (s.what === "line" ? MOMENT.get(s.moment)?.teller : undefined)).find((t) => t === "Sal" || t === "Donnie");
      for (let hand = 1; hand <= 24 && !teller(); hand++) {
        b.dealHand(hand);
        b.tell("turn.start", { who: "You", toCall: 0 });
        for (let i = 0; i < 20 && !teller(); i++) b.run(0.5);
        if (!teller()) b.endHand({ winners: ["Vince"] });
      }
      b.tell("teller.out_of_view", { man: teller() });
      return b;
    }),
  "every event of shop_events.json, one at a time": () =>
    SHOP_EVENTS.map((e) => {
      const b = createBench();
      b.tell(e.event as Happening["kind"]);
      return b;
    }),
};
for (const make of Object.values(directed))
  for (const b of make()) {
    b.run(2);
    b.settle();
    b.run(20);
    take(b.said);
  }

describe("every moment can be set off", () => {
  const missing = MOMENTS.filter((m) => !seen.has(m.id)).map((m) => m.id);
  test(`the engine set off ${seen.size} of the ${MOMENTS.length} moments (${byChance} in twenty-four paper nights, the rest by a case made for them)`, () => {
    // Changed with the lead's ruling B369 (accepted B394): D3.m05 is set off by the case made for it above, since the shop's answers go ahead in the paper nights and it no longer comes up there by chance.
    expect(missing.sort()).toEqual(Object.keys(CANNOT_YET).sort());
    expect(seen.size + Object.keys(CANNOT_YET).length).toBe(MOMENTS.length);
  });
  test("every moment that cannot be set off yet is listed by name with its reason", () => {
    for (const [id, reason] of Object.entries(CANNOT_YET)) {
      expect(MOMENT.has(id), id).toBe(true);
      expect(reason.length, id).toBeGreaterThan(10);
    }
  });
  test("every line id that was said is a row of lines.json", () => {
    expect(unknownLine).toEqual([]);
  });
  test("no line was said by a man who is not its speaker", () => {
    expect(speakerWrong).toEqual([]);
  });
});

// ---- every event in every state --------------------------------------------------------------
const STATES: Record<string, (b: Bench) => void> = {
  "before the night has started": () => {},
  "the night has started and no hand has": (b) => {
    b.tell("night.start", { nightNumber: 2, lastNightBust: false });
    b.run(1);
  },
  "the first night's house rules are being said": (b) => {
    b.tell("night.start", { nightNumber: 1, lastNightBust: false });
    b.tell("hand.start", { hand: 1 });
    b.run(3);
  },
  "the ante is due": (b) => {
    STATES["the night has started and no hand has"](b);
    b.tell("hand.start", { hand: 1 });
    b.run(1);
  },
  "Sal is shuffling": (b) => {
    STATES["the ante is due"](b);
    b.tell("ante.paid");
    b.tell("shuffle.start");
    b.run(0.5);
  },
  "a man's turn before the draw": (b) => {
    STATES["Sal is shuffling"](b);
    b.tell("deal.done");
    b.tell("round.start", { round: "before_draw", playerIn: true });
    b.tell("turn.start", { who: "Donnie", toCall: 0 });
    b.run(0.5);
  },
  "the bet is on the player for the first time": (b) => {
    STATES["a man's turn before the draw"](b);
    b.tell("move", { who: "Donnie", move: "bet" });
    b.tell("turn.start", { who: "You", toCall: 10, firstFacingBet: true });
    b.run(0.5);
  },
  "the draw, on the player's turn": (b) => {
    STATES["a man's turn before the draw"](b);
    b.tell("draw.start");
    b.tell("draw.turn", { who: "You" });
    b.run(0.5);
  },
  "the second betting round": (b) => {
    STATES["the draw, on the player's turn"](b);
    b.tell("draw.swap", { who: "You", count: 1 });
    b.tell("round.start", { round: "after_draw", playerIn: true });
    b.tell("turn.start", { who: "Vince", toCall: 0 });
    b.run(0.5);
  },
  "the showdown": (b) => {
    STATES["the second betting round"](b);
    b.tell("showdown.start");
    b.tell("hand.shown", { who: "Donnie", handKind: "pair" });
    b.run(0.3);
  },
  "the pot has just ended": (b) => {
    STATES["the showdown"](b);
    b.tell("pot.end", { winners: ["Donnie"], pot: 120, by: "showdown", putIn: { Sal: 30, Vince: 30, Donnie: 30, You: 30 }, losers: ["You", "Vince"], tie: null, lastBetBy: "Donnie", called: true, calledBy: ["You"] });
    b.run(0.3);
  },
  "between two hands": (b) => {
    STATES["the pot has just ended"](b);
    b.run(4);
    b.tell("pot.pushed");
    b.run(1);
  },
  "a man is in the middle of a line of level 3 or 4": (b) => {
    STATES["between two hands"](b);
    for (let i = 0; i < 1200 && !b.talk.saying().some((v) => v.level >= 3); i++) b.run(0.05);
    b.run(0.3);
  },
  "the keys have been offered": (b) => {
    STATES["between two hands"](b);
    b.tell("player.broke");
    b.tell("keys.offer");
    b.run(2);
  },
  "the night has ended": (b) => {
    STATES["between two hands"](b);
    b.tell("player.leaves", { money: 150 });
    b.tell("night.end");
    b.run(1);
  },
};
const FIELDS: Partial<Happening> = {
  who: "You",
  man: "Vince",
  nightNumber: 2,
  lastNightBust: false,
  hand: 3,
  round: "after_draw",
  playerIn: true,
  toCall: 10,
  firstFacingBet: true,
  move: "raise",
  raised: "Donnie",
  count: 2,
  handKind: "pair",
  winners: ["Vince"],
  pot: 80,
  by: "showdown",
  putIn: { Sal: 20, Vince: 20, Donnie: 20, You: 20 },
  losers: ["You"],
  tie: null,
  lastBetBy: "Sal",
  called: true,
  calledBy: ["You"],
  money: 100,
  seenBy: ["Vince"],
};
const EVERY_KIND = [...TABLE_KINDS, ...SHOP_EVENTS.map((e) => e.event)] as Happening["kind"][];

describe("every event in every state (rule 14)", () => {
  test("the list of events is whole: every name of the talk's own and all 125 shop events", () => {
    expect(new Set(EVERY_KIND).size).toBe(TABLE_KINDS.length + 125);
  });
  for (const [name, reach] of Object.entries(STATES)) {
    test(`${name}: each of the ${EVERY_KIND.length} events, with its fields and bare, breaks nothing`, () => {
      let said = 0;
      for (const kind of EVERY_KIND)
        for (const fields of [FIELDS, {}]) {
          const b = createBench({ startNight: false, seed: 3, memory: name.includes("first night") ? firstNightMemory() : undefined });
          reach(b);
          b.tell(kind, fields);
          b.run(6);
          b.settle();
          b.run(3);
          expect(brokenRules(b.said, b.happenings), `${kind} while ${name}`).toEqual([]);
          said += b.said.length;
        }
      expect(said).toBeGreaterThan(0);
    });
  }
  test("the state with a level 3 or 4 line in the middle really has one", () => {
    const b = createBench({ startNight: false, seed: 3 });
    STATES["a man is in the middle of a line of level 3 or 4"](b);
    expect(b.talk.saying().some((v) => v.level >= 3)).toBe(true);
  });
});
