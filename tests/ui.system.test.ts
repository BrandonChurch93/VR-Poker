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
import { PRESS_HELP, captionsForView, faceBox, handNamePlate, playerCardsBox, system } from "../src/ui/system";
import { boxOfPlacement, eyesView, inside, overlaps, rectOfBox, rectOfPlacement, seatView, stillGood, viewRect } from "../src/ui/placer";
import { captionSize } from "../src/ui/cards";
import { helpOnWrist, helpRectForView } from "../src/ui/help";
import { watchPose } from "../src/hands/poses";
import { handsTuning } from "../src/hands/tuning";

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
    // B8456: stays "seated" while farewell/bust lines drain before world.game.over.
    expect(world.ui.screen).toBe("seated");
    world.game.over = true;
    step(world, 3);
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

  it("shows the press-and-hold item the hands say a fingertip rests on, from the tick they say, and only while the help is open", () => {
    const world = fresh();
    const touch = (touching: string | null, touchingSince: number) => (world.hands.more.watch = { up: true, touching, touchingSince, given: false });
    touch("leave", 1);
    step(world, 1);
    expect(world.ui.hold).toBe(null);
    touch(null, 2);
    step(world, 2, () => {}, [PRESS_HELP]);
    touch("leave", 3);
    for (let tick = 3; tick < 20; tick++) step(world, tick);
    expect(world.ui.hold).toEqual({ item: "leave", fromTick: 3 });
    touch("seat", 20);
    step(world, 20);
    expect(world.ui.hold).toEqual({ item: "setSeat", fromTick: 20 });
    // The watch's own button is no press-and-hold item.
    touch("watch", 21);
    step(world, 21);
    expect(world.ui.hold).toBe(null);
    touch(null, 22);
    step(world, 22);
    expect(world.ui.hold).toBe(null);
  });

  it("names the player's hand, as the game names it, only while the help is open", () => {
    const world = fresh();
    const cards = [cardOf(48), cardOf(49), cardOf(20), cardOf(9), cardOf(2)];
    world.game.started = true;
    world.game.view = { nightOver: false, seats: { You: { cards, handName: nameOf(cards) } } } as unknown as World["game"]["view"];
    world.things.list = [48, 49, 20, 9, 2].map(n => card(n, { data: { seat: "You", spot: "fan" } }));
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

  it("remembers an inspected card with Help closed, but not across a keys redeal with the same hand number", () => {
    const w = fresh();
    const numbers = [48, 49, 20, 9, 2];
    const cards = numbers.map(cardOf);
    const view = { nightOver: false, handNumber: 8, nightNumber: 1, seats: { You: { cards, handName: nameOf(cards) } } };
    w.game.started = true;
    w.game.view = view as unknown as World["game"]["view"];
    w.things.list = numbers.map(n => card(n, { data: { seat: "You", spot: "fan", faceUp: false } }));
    step(w, 1);
    expect(w.ui.handName).toBeNull();
    for (const c of w.things.list) {
      c.data.spot = "row";
      c.where = "table";
      c.heldBy = null;
    }
    step(w, 2, () => {}, [PRESS_HELP]);
    expect(w.ui.handName).toBe(nameOf(cards));
    // Even if all five card ids recur after the tie, nobody has seen the new five.
    w.game.happenings = [{ kind: "deal_started", tick: 3, hand: 8 }];
    step(w, 3);
    expect(w.ui.handName).toBeNull();
    w.game.happenings = [];
    for (const c of w.things.list.slice(1)) c.data.faceUp = true;
    step(w, 4);
    expect(w.ui.handName).toBeNull();
    const last = w.things.list[0];
    last.where = "hand";
    last.heldBy = "right";
    last.data.spot = "loose";
    step(w, 5);
    expect(w.ui.handName).toBe(nameOf(cards));
    last.where = "table";
    last.heldBy = null;
    last.data.spot = "row";
    step(w, 6);
    expect(w.ui.handName).toBe(nameOf(cards));
    view.nightNumber++;
    step(w, 7);
    expect(w.ui.handName).toBeNull();
  });

  it("keeps Sal's check instruction off king high and the wrist guide, even when a hanging line needs to move", () => {
    // Look 2110: after cancelling Leave, the guide and the name under the row are both visible.
    const w = fresh();
    const row = [15, 26, 11, 45, 42];
    const cards = row.map(cardOf);
    w.game.started = true;
    w.game.view = { nightOver: false, seats: { You: { cards, handName: nameOf(cards) } } } as unknown as World["game"]["view"];
    // This is a known row: the player read it before putting it down to use the watch.
    w.things.list = row.map(id => card(id, { data: { seat: "You", spot: "fan" } }));
    step(w, 4880);
    w.things.list = row.map((id, i) => card(id, {
      p: [(i - 2) * 0.074, 0.74015, 0.418], heldBy: null, where: "table", asleep: true, data: { spot: "row" },
    }));
    const head: Inputs["head"] = { p: [0, 1.2, 0.9], q: [-0.2133474, 0, 0, 0.9769764] };
    const field = { fovXDegrees: 70.05879, fovYDegrees: 89.99997, minDepthM: 0.167628 };
    const wrist = watchPose(config, head.p);
    w.hands.head = head;
    w.hands.left.wrist = { p: wrist.p, q: wrist.q };
    w.hands.more.watch.up = true;
    const seated = (input: Inputs) => { input.head = head; input.headsetField = field; };
    step(w, 4881, seated, [PRESS_HELP]);
    w.talk.speaking = [says("E2.02", "Sal", 4924, 5225)];
    step(w, 5187, seated);
    expect(w.ui.handName).toBe("king high");
    const name = handNamePlate(w, config)!;
    const view = eyesView(head, config, field);
    const check = () => {
      expect(w.ui.captions.map((c) => c.lineId)).toEqual(["E2.02"]);
      // The live plate is shared between eyes. A separately placed capture view must also be clear.
      const live = w.ui.captions[0].place!;
      for (const x of [-0.032, 0, 0.032]) {
        const eye = { ...view, eye: [x, head.p[1], head.p[2]] as typeof head.p };
        const label = rectOfPlacement(eye, name)!;
        const guide = helpRectForView(w, eye, config)!;
        expect(inside(label, viewRect(eye))).toBe(true);
        expect(guide).not.toBeNull();
        for (const p of [live, captionsForView(w, eye, config)[0].place!]) {
          const r = rectOfPlacement(eye, p)!;
          expect(inside(r, viewRect(eye))).toBe(true);
          expect(overlaps(r, label)).toBe(false);
          expect(overlaps(r, guide)).toBe(false);
        }
      }
    };
    check();
    // A previously clear plate could already be hanging when the player brings his cards under it.
    const blocked = { ...name, sinceTick: 4924, atEdge: false };
    w.ui.captions[0].place = blocked;
    step(w, 5188, seated);
    expect(w.ui.captions[0].place!.sinceTick).toBe(5188);
    check();
    step(w, 5189, seated, [PRESS_HELP]);
    expect(handNamePlate(w, config)).toBeNull();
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

  it("takes the raised watch from the hands, and from the wrist's turn alone when there is no hands state", () => {
    const world = fresh();
    world.hands.more.watch.up = true;
    step(world, 1);
    expect(world.ui.watchUp).toBe(true);
    world.hands.more.watch.up = false;
    step(world, 2);
    expect(world.ui.watchUp).toBe(false);
    // An older world with no hands state: the wrist straight under the eyes, its back up at them; then turned over, away.
    (world.hands as unknown as { more: unknown }).more = undefined;
    const eye = stillInputs(0, config).head.p;
    world.hands.left.wrist = { p: [eye[0], eye[1] - 0.3, eye[2]], q: [0, 0, 0, 1] };
    step(world, 3);
    expect(world.ui.watchUp).toBe(true);
    world.hands.left.wrist = { p: [eye[0], eye[1] - 0.3, eye[2]], q: [1, 0, 0, 0] };
    step(world, 4);
    expect(world.ui.watchUp).toBe(false);
  });

  it("puts the two press-and-hold items on the wrist where the card shows them, far enough apart for a fingertip", () => {
    const on = helpOnWrist(config);
    const { setSeat, leave } = on.spots;
    const apart = Math.hypot(setSeat.at[0] - leave.at[0], setSeat.at[1] - leave.at[1], setSeat.at[2] - leave.at[2]);
    // Twice the reach of a fingertip on the watch (src/hands/tuning.ts), so the two never answer to one touch.
    expect(apart).toBeGreaterThan(2 * handsTuning.watchTouchM);
    for (const spot of [setSeat, leave]) {
      expect(spot.halfRightM).toBeGreaterThan(0.01);
      expect(spot.halfUpM).toBeGreaterThan(0.005);
      // On the card: in its plane, between its lower and upper edge and its two sides.
      const from = [spot.at[0] - on.foot[0], spot.at[1] - on.foot[1], spot.at[2] - on.foot[2]];
      const along = from[0] * on.right[0] + from[1] * on.right[1] + from[2] * on.right[2];
      const above = from[0] * on.up[0] + from[1] * on.up[1] + from[2] * on.up[2];
      const out = from[0] * on.facing[0] + from[1] * on.facing[1] + from[2] * on.facing[2];
      expect(Math.abs(out)).toBeLessThan(1e-9);
      expect(Math.abs(along) + spot.halfRightM).toBeLessThanOrEqual(on.widthM / 2);
      expect(above - spot.halfUpM).toBeGreaterThan(0);
      expect(above + spot.halfUpM).toBeLessThan(on.heightM);
    }
    // "Set my seat again" is separated above "Leave the table" so each single-line label sits clear of the other.
    const above = (at: number[]) => (at[0] - on.foot[0]) * on.up[0] + (at[1] - on.foot[1]) * on.up[1] + (at[2] - on.foot[2]) * on.up[2];
    expect(above(setSeat.at)).toBeGreaterThan(above(leave.at));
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
      expect(stillGood({ view: seatView(inputs.head.p, inputs.head.q), speaker: faces[0], faces, cards: playerCardsBox(world), ...captionSize(rows), textScale: 0.8 }, caption.place!)).toBe(true);
      // One line, one plate (D3): it keeps its place and width across all parts of the line so the face picture never hops.
      expect(caption.place!.sinceTick).toBe(parts[0].startTick);
    }
    // Put end to end, the parts are the line as the script has it.
    expect(shown.join(" ").replace(/\n/g, " ")).toBe(longLine.spoken);
    expect(standInsSeen()).not.toContain("table.words.captions");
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
