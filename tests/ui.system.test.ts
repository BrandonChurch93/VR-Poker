// The ui system (src/core/CONTRACT.md, sections A and C): the one writer of world.ui. Stepped by
// tick number with no browser and no wall clock.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { SLICE_OWNER, SYSTEM_ORDER, emptyWorld, stillInputs, type Ctx, type Inputs, type SpokenLine, type Thing, type World } from "../src/core/world";
import { standInsSeen } from "../src/core/parts";
import { cardOf, nameOf } from "../src/game/cards";
import { LINES } from "../src/talk/data";
import { captionParts } from "../src/talk/captions";
import { PRESS_HELP, PRESS_HOLD_LEAVE, PRESS_HOLD_SEAT, faceBox, playerCardsBox, system } from "../src/ui/system";
import { boxOfPlacement, overlaps, rectOfBox, seatView, stillGood } from "../src/ui/placer";
import { captionSize } from "../src/ui/cards";

const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
const fresh = (): World => {
  const world = emptyWorld(config, config.seed);
  system.init(world, ctx);
  return world;
};
const step = (world: World, tick: number, change: (inputs: Inputs) => void = () => {}, presses: string[] = []): void => {
  const inputs = stillInputs(tick, config);
  change(inputs);
  world.tick = tick;
  world.hands.presses = presses;
  system.step(world, inputs, tick, ctx);
};
const longLine = LINES.find((row) => row.kind === "line" && row.spoken.length > config.captions.charactersPerLine * config.captions.maxLines + 10)!;
const says = (lineId: string, speaker: SpokenLine["speaker"], startTick: number, endTick: number): SpokenLine => ({ lineId, speaker, what: "line", startTick, endTick, cutTick: null, momentId: null });
const card = (n: number, change: Partial<Thing> = {}): Thing => ({
  id: `card.${n}`,
  kind: "card",
  p: [-0.1 + n * 0.05, config.seat.tableHeightM + 0.2, 0.45],
  q: [0, 0, 0, 1],
  v: [0, 0, 0],
  w: [0, 0, 0],
  asleep: false,
  heldBy: "left",
  where: "hand" as Thing["where"],
  owner: "You",
  data: {},
  ...change,
});

describe("the ui system", () => {
  it("is the system of the ui slot, the last of a tick, and writes only world.ui", () => {
    expect(system.name).toBe("ui");
    expect(system.slot).toBe("ui");
    expect(SYSTEM_ORDER[SYSTEM_ORDER.length - 1]).toBe("ui");
    expect(SLICE_OWNER.ui).toBe("src/ui");
    const world = fresh();
    world.talk.speaking = [says(longLine.id, "Sal", 0, 300)];
    const before = JSON.stringify({ ...world, ui: null });
    step(world, 5, () => {}, [PRESS_HELP]);
    const after = JSON.stringify({ ...world, ui: null, tick: 0, hands: { ...world.hands, presses: [] } });
    expect(after).toBe(before);
    const source = readFileSync("src/ui/system.ts", "utf8");
    expect(source).not.toMatch(/world\.(game|things|hands|men|room|talk|sound|shop)\.[\w.]+\s*(=[^=]|\.push\(|\.splice\()/);
  });

  it("says which screen the page is on", () => {
    const world = fresh();
    step(world, 0);
    expect(world.ui.screen).toBe("page");
    world.game.started = true;
    step(world, 1);
    expect(world.ui.screen).toBe("seated");
    world.game.view = { nightOver: true, seats: { You: { cards: [] } } } as unknown as World["game"]["view"];
    step(world, 2);
    expect(world.ui.screen).toBe("over");
  });

  it("opens the help on one press of the watch and closes it on the next, on the game clock", () => {
    const world = fresh();
    step(world, 10);
    expect(world.ui.helpOpen).toBe(false);
    step(world, 11, () => {}, [PRESS_HELP]);
    expect(world.ui.helpOpen).toBe(true);
    expect(world.ui.helpSince).toBe(11);
    step(world, 12);
    expect(world.ui.helpOpen).toBe(true);
    expect(world.ui.helpSince).toBe(11);
    step(world, 40, () => {}, [PRESS_HELP]);
    expect(world.ui.helpOpen).toBe(false);
    expect(world.ui.helpSince).toBe(40);
  });

  it("keeps the tick a press-and-hold began on while the same item is held, and only while the help is open", () => {
    const world = fresh();
    step(world, 1, () => {}, [PRESS_HOLD_LEAVE]);
    expect(world.ui.hold).toBe(null);
    step(world, 2, () => {}, [PRESS_HELP]);
    for (let tick = 3; tick < 20; tick++) step(world, tick, () => {}, [PRESS_HOLD_LEAVE]);
    expect(world.ui.hold).toEqual({ item: "leave", fromTick: 3 });
    step(world, 20, () => {}, [PRESS_HOLD_SEAT]);
    expect(world.ui.hold).toEqual({ item: "setSeat", fromTick: 20 });
    step(world, 21);
    expect(world.ui.hold).toBe(null);
  });

  it("names the player's hand, as the game names it, only while the help is open", () => {
    const world = fresh();
    const cards = [cardOf(48), cardOf(49), cardOf(20), cardOf(9), cardOf(2)];
    world.game.started = true;
    world.game.view = { nightOver: false, seats: { You: { cards, handName: nameOf(cards) } } } as unknown as World["game"]["view"];
    world.things.list = cards.map((_, n) => card(n));
    step(world, 1);
    expect(world.ui.handName).toBe(null);
    step(world, 2, () => {}, [PRESS_HELP]);
    expect(world.ui.handName).toBe(nameOf(cards));
    expect(nameOf(cards)).toMatch(/pair/);
    world.game.view = { nightOver: false, seats: { You: { cards: [], handName: null } } } as unknown as World["game"]["view"];
    step(world, 3);
    expect(world.ui.handName).toBe(null);
    step(world, 4, () => {}, [PRESS_HELP]);
    expect(world.ui.handName).toBe(null);
  });

  it("shows no caption when the captions are switched off, and keeps the switch it was started with", () => {
    const world = emptyWorld(config, config.seed);
    world.ui.captionsOn = false;
    system.init(world, ctx);
    expect(world.ui.captionsOn).toBe(false);
    world.talk.speaking = [says(longLine.id, "Sal", 0, 300)];
    step(world, 5);
    expect(world.ui.captions).toEqual([]);
    world.ui.captionsOn = true;
    step(world, 6);
    expect(world.ui.captions.length).toBe(1);
  });

  it("sees the watch turned to the eyes", () => {
    const world = fresh();
    step(world, 1);
    // The wrist straight under the eyes: with no turn its back points up at them; turned over, away.
    const eye = stillInputs(0, config).head.p;
    world.hands.left.wrist = { p: [eye[0], eye[1] - 0.3, eye[2]], q: [0, 0, 0, 1] };
    step(world, 2);
    expect(world.ui.watchUp).toBe(true);
    world.hands.left.wrist = { p: [eye[0], eye[1] - 0.3, eye[2]], q: [1, 0, 0, 0] };
    step(world, 3);
    expect(world.ui.watchUp).toBe(false);
  });

  it("shows each part of a spoken line in its turn, in the script's own words, hung clear of the faces and the cards", () => {
    const world = fresh();
    world.game.started = true;
    world.things.list = [0, 1, 2, 3, 4].map((n) => card(n));
    const endTick = 600;
    world.talk.speaking = [says(longLine.id, "Sal", 0, endTick)];
    const parts = captionParts(longLine.id, 0, endTick);
    expect(parts.length).toBeGreaterThan(1);
    const shown: string[] = [];
    for (let tick = 0; tick < endTick; tick++) {
      step(world, tick);
      const part = parts.find((p) => tick >= p.startTick && tick < p.endTick);
      if (!part) {
        expect(world.ui.captions).toEqual([]);
        continue;
      }
      expect(world.ui.captions.length).toBe(1);
      const caption = world.ui.captions[0];
      expect(caption.speaker).toBe("Sal");
      expect(caption.fromTick).toBe(part.startTick);
      expect(caption.toTick).toBe(part.endTick);
      const rows = caption.text.split("\n");
      expect(rows.length).toBeLessThanOrEqual(config.captions.maxLines);
      for (const row of rows) expect(longLine.spoken).toContain(row);
      if (shown[shown.length - 1] !== caption.text) shown.push(caption.text);
      // It hangs somewhere, and that place is good for the view of this tick.
      expect(caption.place).not.toBe(null);
      const inputs = stillInputs(tick, config);
      const faces = (["Sal", "Vince", "Donnie"] as const).map((man) => faceBox(world, man, config));
      expect(stillGood({ view: seatView(inputs.head.p, inputs.head.q), speaker: faces[0], faces, cards: playerCardsBox(world), ...captionSize(rows) }, caption.place!)).toBe(true);
      // And it stays where it hangs while its words and the view do not change.
      expect(caption.place!.sinceTick).toBe(part.startTick);
    }
    // Put end to end, the parts are the line as the script has it.
    expect(shown.join(" ").replace(/\n/g, " ")).toBe(longLine.spoken);
    expect(standInsSeen()).toContain("table.words.captions");
  });

  it("hangs a caption again when the player turns his head so far that it would leave his view", () => {
    const world = fresh();
    world.talk.speaking = [says(longLine.id, "Sal", 0, 600)];
    step(world, 1);
    const first = world.ui.captions[0].place!;
    step(world, 2);
    expect(world.ui.captions[0].place).toEqual(first);
    // He turns to look at Donnie: Sal's caption moves to the edge of view on Sal's side.
    const turned = (inputs: Inputs) => void (inputs.head.q = [0, Math.sin(-Math.PI / 4), 0, Math.cos(-Math.PI / 4)]);
    step(world, 3, turned);
    const second = world.ui.captions[0].place!;
    expect(second.sinceTick).toBe(3);
    expect(second.atEdge).toBe(true);
    expect(second.p).not.toEqual(first.p);
  });

  it("hangs two men's captions clear of each other when they speak at once, and the first keeps its place", () => {
    const longest = (man: string) => LINES.filter((row) => row.kind === "line" && row.speaker === man).sort((x, y) => y.spoken.length - x.spoken.length || (x.id < y.id ? -1 : 1))[0];
    const pairs: [SpokenLine["speaker"], SpokenLine["speaker"]][] = [["Vince", "Donnie"], ["Sal", "Vince"], ["Donnie", "Sal"]];
    for (const [first, second] of pairs) {
      const world = fresh();
      world.things.list = [0, 1, 2, 3, 4].map((n) => card(n));
      world.talk.speaking = [says(longest(first).id, first, 0, 2000)];
      step(world, 1);
      const alone = world.ui.captions[0].place!;
      expect(alone).not.toBeNull();
      world.talk.speaking = [says(longest(first).id, first, 0, 2000), says(longest(second).id, second, 2, 2000)];
      step(world, 2);
      expect(world.ui.captions.length).toBe(2);
      const [a, b] = world.ui.captions.map((caption) => caption.place!);
      expect(a).toEqual(alone);
      expect(b).not.toBeNull();
      const view = seatView(stillInputs(2, config).head.p, stillInputs(2, config).head.q, config);
      const ra = rectOfBox(view, boxOfPlacement(a))!;
      const rb = rectOfBox(view, boxOfPlacement(b))!;
      expect(overlaps(ra, rb)).toBe(false);
    }
  });

  it("shows no caption for a sound or a cue, or once a line is cut off", () => {
    const world = fresh();
    world.talk.speaking = [{ ...says(longLine.id, "Vince", 0, 600), what: "sound" }];
    step(world, 5);
    expect(world.ui.captions).toEqual([]);
    world.talk.speaking = [{ ...says(longLine.id, "Vince", 0, 600), cutTick: 30 }];
    step(world, 29);
    expect(world.ui.captions.length).toBe(1);
    step(world, 30);
    expect(world.ui.captions).toEqual([]);
  });

  it("gives the same world.ui for the same ticks", () => {
    const run = () => {
      const world = fresh();
      world.talk.speaking = [says(longLine.id, "Donnie", 0, 400)];
      for (let tick = 0; tick < 120; tick++) step(world, tick, () => {}, tick === 30 ? [PRESS_HELP] : []);
      return JSON.stringify(world.ui);
    };
    expect(run()).toBe(run());
  });
});
