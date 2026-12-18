// NO CAPTION OVER THE HOUSE CARD IN HIS HAND (the lead's B8370, Dec 16, 2026: "Sal's caption obscures the held house
// card while purchasing ... clear prices and detail, allow reading the words, no reflow or look work"). The plates'
// words, rows and look are untouched; only where a plate hangs while a hand holds the house card.
//
// WHAT WAS WRONG, MEASURED on b36a6909d (px of 1280 x 720 from his eyes, the mouse's own events, seed 1987):
//   1. The box kept clear for a held thing was its LYING size with no turn: 21.7 percent of the read card's picture
//      lay outside every kept box (46.4 at the most), and the placer asked for Sal's 34 lines about buying put 68
//      plates on the card on the card's plays by hand.
//   2. A plate that already hung kept its place whatever came into it. The card taken (Sal: "House card. Anything on
//      it, I got it under the table. No refunds, no receipts, no questions.") and drawn toward him lay under that
//      very plate: 305 of 429 ticks with a plate, 14,144 px shared at the most, 36 percent of the card's picture.
// B8405 (Dec 16, 2026): the same for the worn card of hands held and turned to the eyes (its kept box was its lying
// size too: MEASURED 274 of 461 ticks with a plate's corner on it in the left hand), for the take phase6.menu-in-hand's
// own hands with the opened tile and its price (MEASURED on b36a6909d: 361 of 480 ticks with a plate, 8,680 px at the
// most, 30.7 percent of the card), and for the house card open on the felt.
// By ticks, never by seconds. A headset is UNKNOWN: these are measures of the seat's middle eye, nothing is MET.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { gamePresets } from "../src/capture/presets";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, World } from "../src/core/world";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { KINDS } from "../src/scenes/table/kinds";
import { getHouseCardLayout } from "../src/shop/card";
import { cardHands, presetOfCardPlay, type CardHandStep } from "../src/shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, type CardHow } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";
import { captionParts } from "../src/talk/captions";
import { LINE } from "../src/talk/data";
import { captionSize } from "../src/ui/cards";
import { eyesView, overlaps, placeCaption, plateHiddenByTableOrRail, rectOfBox, rectOfPlacement, stillInView, turn, viewRect, type Box, type Rect, type SeatView } from "../src/ui/placer";
import { captionRows, faceBox, heldHouseCardBox, heldMenuBox, menHandsAndFansBoxes, MENU_REHANG_MIN_TICKS, playerCardsBox, TRIAL_E_TEXT_SCALE, trialEPlayerObstacles } from "../src/ui/system";

const W = 1280;
const H = 720;
const MEN = ["Sal", "Vince", "Donnie"] as const;
type Px = { x0: number; x1: number; y0: number; y1: number };
const pxOf = (r: Rect, b: Rect): Px => ({
  x0: Math.round(((r.x0 - b.x0) / (b.x1 - b.x0)) * W),
  x1: Math.round(((r.x1 - b.x0) / (b.x1 - b.x0)) * W),
  y0: Math.round(((b.y1 - r.y1) / (b.y1 - b.y0)) * H),
  y1: Math.round(((b.y1 - r.y0) / (b.y1 - b.y0)) * H),
});
const shared = (a: Px, b: Px): number => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const rectAbout = (view: SeatView, cs: Vec3[]): Rect | null => {
  const at = (k: number, f: (...n: number[]) => number) => f(...cs.map((c) => c[k]));
  return rectOfBox(view, { min: [at(0, Math.min), at(1, Math.min), at(2, Math.min)], max: [at(0, Math.max), at(1, Math.max), at(2, Math.max)] });
};
type RectOf = (world: Readonly<World>, view: SeatView) => Rect | null;
/** The house card as the shop draws it (`how`), on the view: the box about its printed face's four corners (the shop's own reading). Null when it is not so. */
const houseCardRect = (how: CardHow): RectOf => (world, view) => {
  const pose = cardPoseOfWorld(world);
  if (!pose || pose.how !== how) return null;
  return rectAbout(view, [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => cardPointOfUv(pose, u, v)));
};
/** The card as it stands in his hand. Null when no hand holds it. */
const heldCardRect = houseCardRect("held");
/** The worn card of hands in his hand: the box about the four corners of its face, as it is turned. Null when no hand holds it. */
const heldRankingRect: RectOf = (world, view) => {
  const t = world.things.list.find((x) => x.kind === "ranking_card");
  if (!t || (world.hands.left.holds !== t.id && world.hands.right.holds !== t.id)) return null;
  const [w, , d] = KINDS.ranking_card.size;
  return rectAbout(view, [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => {
    const o = turn([(a * w) / 2, 0, (b * d) / 2], t.q);
    return [t.p[0] + o[0], t.p[1] + o[1], t.p[2] + o[2]] as Vec3;
  }));
};

/** What is read of one tick with the card in a hand, summed over a run. */
const newSums = () => ({
  heldTicks: 0,
  /** Ticks on which any of the card's picture lies outside the box kept for it. */
  cardOutsideKept: 0,
  plateTicks: 0,
  /** Ticks on which a hung plate shares px with the card. */
  overTicks: 0,
  mostSharedPx: 0,
  mostOfCard: 0,
  worst: "",
  outOfView: 0,
  onAFace: 0,
  /** Of them, the plates that hung before the card came to be there (not hung by what is tested here). */
  onAFaceHungBefore: 0,
  /** The first tick the card was there. */
  firstTick: -1,
  hidden: 0,
  minCornerDeg: Infinity,
  mostRows: 0,
  /** How often each line's plate changed its place while the card was held. */
  moves: new Map<string, number>(),
  last: new Map<string, Vec3>(),
});
const readTick = (world: Readonly<World>, s: ReturnType<typeof newSums>, rectOf: RectOf = heldCardRect, keptOf: (world: Readonly<World>) => Box | null = heldMenuBox): void => {
  const view = eyesView(world.hands.head, config);
  const cr = rectOf(world, view);
  if (!cr) return;
  const b = viewRect(view);
  const cp = pxOf(cr, b);
  s.heldTicks++;
  if (s.firstTick < 0) s.firstTick = world.tick;
  const kept = keptOf(world);
  const kr = kept ? rectOfBox(view, kept) : null;
  if (!kr || kr.x0 > cr.x0 || kr.x1 < cr.x1 || kr.y0 > cr.y0 || kr.y1 < cr.y1) s.cardOutsideKept++;
  const drawn = { ...world, tick: world.tick + 1 };
  let any = false;
  let over = false;
  for (const cap of world.ui.captions) {
    if (!cap.place) continue;
    const r = rectOfPlacement(view, cap.place);
    if (!r) continue;
    any = true;
    const rows = captionRows(cap);
    s.mostRows = Math.max(s.mostRows, rows.length);
    const capM = cap.place.heightM / captionSize(rows, config).heightCaps;
    const far = Math.hypot(cap.place.p[0] - view.eye[0], cap.place.p[1] - view.eye[1], cap.place.p[2] - view.eye[2]);
    s.minCornerDeg = Math.min(s.minCornerDeg, (2 * Math.atan(capM / 2 / Math.hypot(far, cap.place.widthM / 2, cap.place.heightM / 2)) * 180) / Math.PI);
    if (!stillInView(view, cap.place)) s.outOfView++;
    if (plateHiddenByTableOrRail(view.eye, cap.place)) s.hidden++;
    for (const m of MEN) {
      const fr = rectOfBox(view, faceBox(drawn, m, config));
      if (fr && overlaps(r, fr)) {
        s.onAFace++;
        if (cap.place.sinceTick < s.firstTick) s.onAFaceHungBefore++;
      }
    }
    const was = s.last.get(cap.lineId);
    if (was && Math.hypot(was[0] - cap.place.p[0], was[1] - cap.place.p[1], was[2] - cap.place.p[2]) > 0.001) s.moves.set(cap.lineId, (s.moves.get(cap.lineId) ?? 0) + 1);
    s.last.set(cap.lineId, [cap.place.p[0], cap.place.p[1], cap.place.p[2]]);
    const p = pxOf(r, b);
    const n = shared(p, cp);
    if (n > 0) {
      over = true;
      const of = n / Math.max(1, (cp.x1 - cp.x0) * (cp.y1 - cp.y0));
      if (n > s.mostSharedPx) {
        s.mostSharedPx = n;
        s.mostOfCard = of;
        s.worst = `tick ${world.tick} ${cap.speaker} ${cap.lineId} "${rows.join(" / ")}" plate x ${p.x0}..${p.x1} y ${p.y0}..${p.y1}, card x ${cp.x0}..${cp.x1} y ${cp.y0}..${cp.y1}`;
      }
    }
  }
  if (any) s.plateTicks++;
  if (over) s.overTicks++;
};
const say = (what: string, s: ReturnType<typeof newSums>): void =>
  console.log(
    `${what}, MEASURED: ${s.heldTicks} ticks with the card there, ${s.cardOutsideKept} with any of its picture outside its kept box; ${s.plateTicks} ticks with a plate, ${s.overTicks} with px shared with the card (most ${s.mostSharedPx} px, ${(s.mostOfCard * 100).toFixed(1)} percent of the card${s.worst ? `: ${s.worst}` : ""}); plates out of view ${s.outOfView}, on a face ${s.onAFace}, behind the table or rail ${s.hidden}; capitals at least ${s.minCornerDeg.toFixed(2)} degrees; rows at most ${s.mostRows}; plates moved while held: ${[...s.moves].map(([k, n]) => `${k} ${n}`).join(", ") || "none"}`,
  );

/** The whole table by the mouse's own events (as tests/hands.mouse-price.test.ts), every tick read. */
const start = (seed: number, rectOf: RectOf = heldCardRect, keptOf: (world: Readonly<World>) => Box | null = heldMenuBox) => {
  const { systems } = makeSystems({ playerByHands: true });
  const engine = createEngine({ seed, systems });
  const world = engine.world;
  const mouse = mouseHands(config, tablePort);
  engine.setSource(mouse);
  for (let i = 0; i < 60 * 120 && world.game.pending?.actor !== "You"; i++) engine.step(1);
  const sums = newSums();
  const step = (n = 1) => {
    for (let i = 0; i < n; i++) {
      engine.step(1);
      readTick(world, sums, rectOf, keptOf);
    }
  };
  let x = 0;
  let y = -0.2;
  const push = (e: MouseEvent) => mouse.push(world.tick, e);
  const move = (to: Vec3, n = 20) => {
    const s = mouse.screenOf(to)!;
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= n; i++) {
      x = x0 + ((s[0] - x0) * i) / n;
      y = y0 + ((s[1] - y0) * i) / n;
      push({ type: "move", x, y });
      step(1);
    }
  };
  const key = (code: string) => {
    push({ type: "key", code, down: true });
    step(1);
    push({ type: "key", code, down: false });
    step(1);
  };
  const card = world.things.list.find((t) => t.kind === "house_card")!;
  const click = (press: string): void => {
    const region = getHouseCardLayout(cardStateOfWorld(world), config).regions.find((r) => r.press === press)!;
    expect(region, press).toBeDefined();
    const [u0, v0, u1, v1] = region.uv;
    move(cardPointOfUv(cardPoseOfWorld(world)!, (u0 + u1) / 2, (v0 + v1) / 2));
    step(10);
    push({ type: "down" });
    for (let i = 0; i < 98; i++) {
      if (i === 8) push({ type: "up" });
      step(1);
    }
  };
  return { engine, world, mouse, card, sums, step, push, move, key, click };
};

describe("B8370: no caption over the house card in his hand", () => {
  it("the box kept for the held card is the card as it stands: with no turn the lying box's own numbers, stood on its edge 77.5 mm up and down", () => {
    const sz = KINDS.house_card.size;
    const p: Vec3 = [0.1, 0.9, 0.3];
    const lying = { min: [p[0] - (sz[0] / 2 + 0.015), p[1] - 0.02, p[2] - (sz[2] / 2 + 0.015)], max: [p[0] + (sz[0] / 2 + 0.015), p[1] + 0.02, p[2] + (sz[2] / 2 + 0.015)] };
    expect(heldHouseCardBox({ kind: "house_card", p, q: [0, 0, 0, 1] })).toEqual(lying);
    expect(heldHouseCardBox({ kind: "house_card", p })).toEqual(lying);
    expect(heldHouseCardBox({ kind: "house_card", p, q: [0, 0, 0, 0] })).toEqual(lying);
    expect(heldHouseCardBox({ kind: "house_card", p, q: [NaN, 0, 0, 1] })).toEqual(lying);
    // a quarter turn about the card's long side: its short side stands upright
    const up = heldHouseCardBox({ kind: "house_card", p, q: [Math.SQRT1_2, 0, 0, Math.SQRT1_2] });
    expect(up.max[1] - p[1]).toBeCloseTo(sz[2] / 2 + 0.015, 9);
    expect(up.max[0] - p[0]).toBeCloseTo(sz[0] / 2 + 0.015, 9);
    expect(up.max[2] - p[2]).toBeCloseTo(0.02, 9);
    // no hand holds a thing: no box
    const { systems } = makeSystems({ playerByHands: true });
    expect(heldMenuBox(createEngine({ seed: 2, systems }).world)).toBeNull();
  });

  it("taken by the mouse and drawn toward him while Sal says his line about it: the plate that hung there is hung once more, clear of the card, in view and off every face", async () => {
    await readTheList();
    const t = start(1987);
    const { world, card, sums } = t;
    const feltY = card.p[1];
    for (const n of [18, 9, 6]) {
      t.move(card.p, n);
      t.step(12);
    }
    t.push({ type: "down" });
    for (let i = 0; i < 300 && world.hands.left.holds !== card.id && world.hands.right.holds !== card.id; i++) t.step(1);
    t.step(40);
    for (const z of [0.48, 0.52]) {
      t.move([0.02, feltY, z], 48);
      t.step(150);
    }
    say("the card taken and drawn toward him (seed 1987)", sums);
    expect(sums.heldTicks).toBeGreaterThan(400);
    expect(sums.plateTicks).toBeGreaterThan(300);
    expect(sums.cardOutsideKept).toBe(0);
    expect(sums.overTicks).toBe(0);
    expect(sums.outOfView).toBe(0);
    expect(sums.onAFace).toBe(0);
    expect(sums.hidden).toBe(0);
    expect(sums.minCornerDeg).toBeGreaterThanOrEqual(1.0);
    expect(sums.mostRows).toBeLessThanOrEqual(2);
    // Sal's line about the card was the one in the way, and it moved no more than once
    expect(sums.moves.get("G1.01") ?? 0).toBeLessThanOrEqual(1);
    expect(MENU_REHANG_MIN_TICKS).toBe(30);
  }, 120_000);

  it("read in the hand and bought from by the mouse (press, F, Tab, let go; a tag, a thing, Buy, Back, twice): the card bought from, every plate clear of it and readable", async () => {
    await readTheList();
    const t = start(1987);
    const { world, card, sums } = t;
    t.move(card.p);
    t.step(20);
    t.push({ type: "down" });
    t.step(60);
    t.key("KeyF");
    t.step(60);
    const holder = world.hands.left.holds === card.id ? "left" : "right";
    if (t.mouse.active() === holder) t.key("Tab");
    t.step(10);
    t.push({ type: "up" });
    t.step(30);
    const dollars = world.shop!.card!.dollars as number;
    for (const [tag, thing] of [["Buy it again", "lighter"], ["Bad ideas", "extinguisher"]]) {
      t.click(`shop.category:${tag}`);
      t.click(`shop.tile:${thing}`);
      t.click("shop.buy");
      t.step(240);
      t.click("shop.back");
      t.step(120);
    }
    say("the card read in the hand and bought from twice (seed 1987)", sums);
    expect(world.shop!.card!.dollars as number).toBe(dollars - 50);
    expect(world.hands[holder].holds).toBe(card.id);
    expect(sums.heldTicks).toBeGreaterThan(1500);
    expect(sums.plateTicks).toBeGreaterThan(600);
    expect(sums.cardOutsideKept).toBe(0);
    expect(sums.overTicks).toBe(0);
    expect(sums.outOfView).toBe(0);
    expect(sums.onAFace).toBe(0);
    expect(sums.hidden).toBe(0);
    expect(sums.minCornerDeg).toBeGreaterThanOrEqual(1.0);
    expect(sums.mostRows).toBeLessThanOrEqual(2);
  }, 240_000);

  it("the placer asked for each of Sal's lines about buying on the card's two plays by hand, every fourth tick the card is held: no plate on the card, none forced", async () => {
    await readTheList();
    const lines = [...LINE.values()]
      .filter((l) => l.speaker === "Sal" && l.part === "G" && l.kind === "line")
      .map((l) => {
        const rows = captionParts(l.id, 0, 600, config, null)[0].rows.map(([a, b]) => l.spoken.slice(a, b));
        return { id: l.id, ...captionSize(rows, config) };
      });
    expect(lines.length).toBeGreaterThanOrEqual(30);
    for (const play of ["in-hand", "held"]) {
      const preset = presetOfCardPlay(play);
      const night = startNight({ preset });
      const w = night.engine.world;
      let asks = 0;
      let over = 0;
      let forced = 0;
      let ticks = 0;
      let outside = 0;
      for (let i = 0; i < gamePresets[preset].seconds * config.clock.tickHz; i++) {
        night.engine.step(1);
        const view = eyesView(w.hands.head, config);
        const cr = heldCardRect(w, view);
        if (!cr) continue;
        const kept = heldMenuBox(w);
        const kr = kept ? rectOfBox(view, kept) : null;
        if (!kr || kr.x0 > cr.x0 || kr.x1 < cr.x1 || kr.y0 > cr.y0 || kr.y1 < cr.y1) outside++;
        if (w.tick % 4) continue;
        ticks++;
        const b = viewRect(view);
        const cp = pxOf(cr, b);
        const drawn = { ...w, tick: w.tick + 1 };
        const { cardsHandObstacles, reachObstacles, restObstacles } = trialEPlayerObstacles(w, config);
        const faces = MEN.map((m) => faceBox(drawn, m, config));
        for (const l of lines) {
          const placed = placeCaption(
            { view, speaker: faces[0], faces, cardsHandObstacles, reachObstacles, obstacles: menHandsAndFansBoxes(drawn, config), tableObstacles: [], softObstacles: restObstacles, cards: playerCardsBox(w), textScale: TRIAL_E_TEXT_SCALE, widthCaps: l.widthCaps, heightCaps: l.heightCaps },
            config,
          );
          asks++;
          if (placed.forced) forced++;
          const r = rectOfPlacement(view, placed);
          if (r && shared(pxOf(r, b), cp) > 0) over++;
        }
      }
      console.log(`the card's play "${play}", MEASURED: ${ticks} ticks asked, ${asks} plates of ${lines.length} lines, ${over} on the card, ${forced} forced; ${outside} ticks with any of the card's picture outside its kept box`);
      expect(ticks).toBeGreaterThan(90);
      expect(over).toBe(0);
      expect(forced).toBe(0);
      expect(outside).toBe(0);
    }
  }, 240_000);
});

describe("B8405: no caption over the worn card of hands in his hand, the opened tile and its price, or the house card open on the felt", () => {
  it("the worn card of hands taken by the mouse and turned to the eyes (F), in the right hand and in the left: the box kept for it is the card as it stands, no plate on it", async () => {
    await readTheList();
    const rankingBox = (world: Readonly<World>) => heldMenuBox(world, "ranking_card");
    for (const other of [false, true]) {
      const t = start(1987, heldRankingRect, rankingBox);
      const { world, sums } = t;
      const card = world.things.list.find((x) => x.kind === "ranking_card")!;
      if (other) {
        t.key("Tab");
        t.step(10);
      }
      t.move(card.p);
      t.step(20);
      t.push({ type: "down" });
      t.step(60);
      t.key("KeyF");
      t.step(40);
      const holder = world.hands.left.holds === card.id ? "left" : world.hands.right.holds === card.id ? "right" : null;
      t.step(1500);
      say(`the worn card of hands read in the ${holder} hand (seed 1987)`, sums);
      expect(holder).toBe(other ? "left" : "right");
      expect(world.hands[holder!].holds).toBe(card.id);
      // no house card is held: its own box is not made
      expect(heldMenuBox(world)).toBeNull();
      expect(sums.heldTicks).toBeGreaterThan(1500);
      expect(sums.plateTicks).toBeGreaterThan(400);
      expect(sums.cardOutsideKept).toBe(0);
      expect(sums.overTicks).toBe(0);
      expect(sums.outOfView).toBe(0);
      expect(sums.onAFace).toBe(0);
      expect(sums.hidden).toBe(0);
      expect(sums.minCornerDeg).toBeGreaterThanOrEqual(1.0);
      expect(sums.mostRows).toBeLessThanOrEqual(2);
    }
  }, 240_000);

  it("the take phase6.menu-in-hand's own hands (tools/phase6takes.mjs: night.later, seed 1987; the left hand takes the card, the right index taps Bad ideas, the flare, Buy and Back): no plate on the card, with its tags shown or a tile opened with its price", async () => {
    await readTheList();
    // The steps of PHASE6_SHOTS["menu-in-hand"], word for word.
    const steps: CardHandStep[] = [
      { do: "wait", seconds: 0.4 },
      { do: "take", hand: "left" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.category:Bad ideas" },
      { do: "wait", seconds: 0.4 },
      { do: "tap", press: "shop.tile:flare" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.buy" },
      { do: "wait", seconds: 0.5 },
      { do: "tap", press: "shop.back" },
      { do: "rest", hand: "right" },
      { do: "wait", seconds: 0.4 },
      { do: "put" },
    ];
    const night = startNight({ preset: "night.later", seed: 1987, mode: "capture" });
    const w = night.engine.world;
    night.setSource(cardHands(steps, tablePort, config, night.startTick));
    const dollars = w.shop!.card!.dollars as number;
    const sums = newSums();
    const opened = newSums();
    for (let i = 0; i < 24 * config.clock.tickHz; i++) {
      night.engine.step(1);
      readTick(w, sums);
      if ((w.shop!.card as { view?: string }).view === "detail") readTick(w, opened);
    }
    say("the take phase6.menu-in-hand's own hands (seed 1987)", sums);
    say("of them, with a tile opened and its price shown", opened);
    expect(w.shop!.card!.dollars as number).toBeLessThan(dollars);
    expect(sums.heldTicks).toBeGreaterThan(500);
    expect(sums.plateTicks).toBeGreaterThan(400);
    expect(opened.plateTicks).toBeGreaterThan(100);
    // MEASURED on 17397da40, with and without B8405's change: Donnie's E3.04 ("Pal! Saved your seat."), hung at tick 16 of
    // the take, lies on his own face from tick 24 to 88, 16 of them with the card in the hand (from 73). With B8442's move
    // off a face (tests/ui.caption-face-turn.test.ts) 2 of them are left (ticks 87 and 88). Not hung by what is tested
    // here, and not this test's to pass or fail: counted apart and said.
    console.log(`the take phase6.menu-in-hand's own hands, MEASURED: ${sums.onAFace} ticks with a plate on a face, ${sums.onAFaceHungBefore} of them a plate that hung before the card was taken`);
    for (const s of [sums, opened]) {
      expect(s.cardOutsideKept).toBe(0);
      expect(s.overTicks).toBe(0);
      expect(s.outOfView).toBe(0);
      expect(s.onAFace - s.onAFaceHungBefore).toBe(0);
      expect(s.hidden).toBe(0);
      expect(s.minCornerDeg).toBeGreaterThanOrEqual(1.0);
    }
  }, 240_000);

  it("the house card tapped where it lies and open on the felt (the card's play where-it-lies): no plate the ui hung is on it, and the placer asked for each of Sal's lines about buying from each man's face puts none on it and forces none", async () => {
    await readTheList();
    const lines = [...LINE.values()]
      .filter((l) => l.speaker === "Sal" && l.part === "G" && l.kind === "line")
      .map((l) => {
        const rows = captionParts(l.id, 0, 600, config, null)[0].rows.map(([a, b]) => l.spoken.slice(a, b));
        return { id: l.id, ...captionSize(rows, config) };
      });
    const openRect = houseCardRect("open on the felt");
    const preset = presetOfCardPlay("where-it-lies");
    const night = startNight({ preset });
    const w = night.engine.world;
    const sums = newSums();
    // The introductory G1.01 can finish before the lighter even arrives.
    // Require the actual reply and its last visible words during this take.
    const replies: { start: number; end: number }[] = [];
    let lastReplyPlate = -1;
    let asks = 0;
    let over = 0;
    let forced = 0;
    for (let i = 0; i < gamePresets[preset].seconds * config.clock.tickHz; i++) {
      night.engine.step(1);
      // no box is kept for a card that lies: `cardOutsideKept` is not asked of it
      readTick(w, sums, openRect, () => null);
      const view = eyesView(w.hands.head, config);
      const cr = openRect(w, view);
      for (const l of w.talk.started) {
        if (l.lineId === "G2.01") replies.push({ start: l.startTick, end: l.endTick });
      }
      if (cr && w.ui.captions.some(c => c.lineId === "G2.01" && c.place && rectOfPlacement(view, c.place))) {
        lastReplyPlate = w.tick;
      }
      if (!cr || w.tick % 4) continue;
      const b = viewRect(view);
      const cp = pxOf(cr, b);
      const drawn = { ...w, tick: w.tick + 1 };
      const { cardsHandObstacles, reachObstacles, restObstacles } = trialEPlayerObstacles(w, config);
      const faces = MEN.map((m) => faceBox(drawn, m, config));
      for (const speaker of faces) {
        for (const l of lines) {
          const placed = placeCaption(
            { view, speaker, faces, cardsHandObstacles, reachObstacles, obstacles: menHandsAndFansBoxes(drawn, config), tableObstacles: [], softObstacles: restObstacles, cards: playerCardsBox(w), textScale: TRIAL_E_TEXT_SCALE, widthCaps: l.widthCaps, heightCaps: l.heightCaps },
            config,
          );
          asks++;
          if (placed.forced) forced++;
          const r = rectOfPlacement(view, placed);
          if (r && shared(pxOf(r, b), cp) > 0) over++;
        }
      }
    }
    say("the house card open on the felt (the card's play where-it-lies)", sums);
    expect(w.shop.bought.map(b => b.item)).toEqual(["lighter"]);
    expect(replies).toHaveLength(1);
    expect(replies[0]!.start).toBeGreaterThanOrEqual(w.shop.bought[0]!.tick - 1);
    // The engine's clock has advanced one tick past the UI's last drawing.
    expect(lastReplyPlate).toBe(replies[0]!.end);
    expect(w.tick).toBeGreaterThan(lastReplyPlate);
    console.log(`the house card open on the felt, MEASURED: ${asks} plates asked of ${lines.length} lines from 3 faces, ${over} on the card, ${forced} forced`);
    expect(sums.heldTicks).toBeGreaterThan(600);
    expect(sums.plateTicks).toBeGreaterThan(500);
    expect(sums.overTicks).toBe(0);
    expect(sums.outOfView).toBe(0);
    // the same plate of Donnie's as in the take above, hung before the card was opened: counted apart
    console.log(`the house card open on the felt, MEASURED: ${sums.onAFace} ticks with a plate on a face, ${sums.onAFaceHungBefore} of them a plate that hung before the card was opened`);
    expect(sums.onAFace - sums.onAFaceHungBefore).toBe(0);
    expect(asks).toBeGreaterThan(10000);
    expect(over).toBe(0);
    expect(forced).toBe(0);
  }, 240_000);
});
