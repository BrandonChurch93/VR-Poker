// The ui system (src/core/CONTRACT.md, sections A and C): the one writer of world.ui. Each tick it
// reads the talk, the hands and the game and writes which captions show and where they hang, whether
// the help is open, the name of the player's hand, and which screen the page is on.
// init and step run with no browser; the drawing is in words3d.ts, loaded only by build.
import type { ManName } from "../game/events";
import { standIn } from "../core/parts";
import type { ShowcaseConfig } from "../core/config";
import type { Caption, Ctx, FrameInfo, Inputs, Stage, System, Vec3, World } from "../core/world";
import { handPoints, headBox, manSolids } from "../scenes/sal/puppet/api";
import { captionParts } from "../talk/captions";
import { LINE } from "../talk/data";
import { captionSize } from "./cards";
import { boxOfPlacement, eyesView, placeCaption, stillGood, stillInView, turn, turnedTo, type Box, type PlacerInput } from "./placer";
import { ui } from "./tuning";

export const PRESS_HELP = "watch.help";
/** The names the hands' watch gives the two press-and-hold items (src/hands/system.ts), and the ui's names for them. */
const HELD: Record<string, "setSeat" | "leave"> = { seat: "setSeat", leave: "leave" };

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];

/**
 * The box no caption may cover: a man's head, his hair and what he has in his mouth, where his pose
 * puts them at the world's tick (the men's own answer, src/scenes/sal/puppet/api.ts). The ui's step
 * asks it of the tick that is drawn, one on from the tick being stepped.
 */
export const faceBox = (world: Readonly<World>, man: ManName, c: ShowcaseConfig): Box => headBox(world, man, c);

/** Boxes around every man's two hands and every man's held card/fan (B401 1d, Fault 5). */
export const menHandsAndFansBoxes = (world: Readonly<World>, c: ShowcaseConfig): Box[] => {
  const boxes: Box[] = [];
  for (const man of MEN) {
    const hp = handPoints(world, man, c);
    for (const s of manSolids(world, man, c)) {
      if (s.part !== "handL" && s.part !== "handR") continue;
      const holds = s.part === "handL" ? hp.holdsLeft : hp.holdsRight;
      const holdingCards = holds === "cards" || holds === "card";
      const r = Math.max(s.radius, holdingCards ? 0.075 : 0.055);
      const topExtra = holdingCards ? 0.07 : 0;
      boxes.push({
        min: [s.a[0] - r, s.a[1] - r, s.a[2] - r],
        max: [s.a[0] + r, s.a[1] + r + topExtra, s.a[2] + r],
      });
    }
  }
  for (const thing of world.things.list) {
    if (thing.kind !== "card" || thing.owner === "You" || thing.where === "away") continue;
    const spot = thing.data.spot;
    if (spot !== "fan" && thing.where !== "hand" && thing.where !== "man") continue;
    const pad = 0.055;
    boxes.push({
      min: [thing.p[0] - pad, thing.p[1] - pad, thing.p[2] - pad],
      max: [thing.p[0] + pad, thing.p[1] + pad, thing.p[2] + pad],
    });
  }
  return boxes;
};

/** The box around the player's cards, wherever they are; null when he has none on the table or in his hands. */
export const playerCardsBox = (world: Readonly<World>): Box | null => {
  let box: Box | null = null;
  for (const thing of world.things.list) {
    if (thing.kind !== "card" || thing.owner !== "You" || thing.where === "away") continue;
    if (!box) box = { min: [...thing.p], max: [...thing.p] };
    for (let i = 0; i < 3; i++) {
      box.min[i] = Math.min(box.min[i], thing.p[i]);
      box.max[i] = Math.max(box.max[i], thing.p[i]);
    }
  }
  if (box) for (let i = 0; i < 3; i++) {
    box.min[i] -= ui.cardPadM;
    box.max[i] += ui.cardPadM;
  }
  return box;
};

/** Is the watch's face turned to the eyes? The watch sits on the back of the left wrist, whose own y axis points out of it. */
const watchIsUp = (world: Readonly<World>, eye: Vec3): boolean => {
  const wrist = world.hands.left.wrist;
  const out = turn([0, 1, 0], wrist.q);
  const to: Vec3 = [eye[0] - wrist.p[0], eye[1] - wrist.p[1], eye[2] - wrist.p[2]];
  const l = Math.hypot(to[0], to[1], to[2]);
  if (l <= 0) return false;
  const cos = (out[0] * to[0] + out[1] * to[1] + out[2] * to[2]) / l;
  return cos >= Math.cos((ui.watch.upWithinDegrees * Math.PI) / 180);
};

/** The rows of a caption, parted from its text. */
export const captionRows = (caption: Pick<Caption, "text">): string[] => caption.text.split("\n");

const init = (world: World, ctx: Ctx): void => {
  // The capture switch (config captions.captureSwitch) may already have been set on the slice; it is kept.
  const on = world.ui ? world.ui.captionsOn : ctx.config.captions.on;
  world.ui = { captionsOn: on, captions: [], helpOpen: false, handName: null, watchUp: false, screen: "page", helpSince: 0, hold: null };
};

const MAX_SLIDE_DEG_PER_TICK = 0.75; // <= 45 deg/s; never jumps (> 1 deg in one tick), B405 item 4

const slidePlacement = (
  eye: Vec3,
  from: NonNullable<Caption["place"]>,
  to: { p: Vec3; q: [number, number, number, number]; widthM: number; heightM: number; atEdge: boolean },
  tick: number,
  maxDeg = MAX_SLIDE_DEG_PER_TICK,
): NonNullable<Caption["place"]> => {
  const ax = from.p[0] - eye[0];
  const ay = from.p[1] - eye[1];
  const az = from.p[2] - eye[2];
  const bx = to.p[0] - eye[0];
  const by = to.p[1] - eye[1];
  const bz = to.p[2] - eye[2];
  const la = Math.hypot(ax, ay, az);
  const lb = Math.hypot(bx, by, bz);
  if (la < 1e-6 || lb < 1e-6) return { ...to, sinceTick: tick };
  const dot = Math.max(-1, Math.min(1, (ax * bx + ay * by + az * bz) / (la * lb)));
  const deg = (Math.acos(dot) * 180) / Math.PI;
  if (deg <= maxDeg) return { ...to, sinceTick: tick };
  const t = maxDeg / deg;
  const p: Vec3 = [
    from.p[0] + (to.p[0] - from.p[0]) * t,
    from.p[1] + (to.p[1] - from.p[1]) * t,
    from.p[2] + (to.p[2] - from.p[2]) * t,
  ];
  const q = turnedTo(p, eye);
  const widthM = from.widthM + (to.widthM - from.widthM) * t;
  const heightM = from.heightM + (to.heightM - from.heightM) * t;
  return { p, q, widthM, heightM, atEdge: to.atEdge, sinceTick: tick };
};

const step = (world: World, inputs: Inputs, tick: number, ctx: Ctx): void => {
  const c = ctx.config;
  const u = world.ui;
  const view = world.game.view;
  u.screen = !world.game.started ? "page" : view && view.nightOver ? "over" : "seated";

  // The watch: one press opens the help, the next closes it.
  const presses = world.hands.presses;
  if (presses.includes(PRESS_HELP)) {
    u.helpOpen = !u.helpOpen;
    u.helpSince = tick;
  }
  // The hands say what a fingertip rests on and since when (world.hands.more.watch); the ui only shows it.
  const watch = world.hands.more ? world.hands.more.watch : null;
  const held = u.helpOpen && watch && watch.touching ? HELD[watch.touching] ?? null : null;
  u.hold = held && watch ? { item: held, fromTick: watch.touchingSince } : null;
  // The hands' own reading of the raised wrist is the one the watch answers to; with no hands state, the wrist's turn alone.
  u.watchUp = watch ? watch.up : watchIsUp(world, inputs.head.p);

  // The name of his hand shows under the fan while the help is open (kit/02-SUBJECT.md, Help). The game names it.
  u.handName = u.helpOpen && view ? view.seats.You.handName : null;

  // Captions: every spoken line being said shows the part of its words that is due now.
  const before = u.captions;
  const now: Caption[] = [];
  if (u.captionsOn && world.talk.speaking.length) {
    standIn("table.words.captions");
    // The view that is drawn: the head of this tick, as the capture aims its camera (Decision B29).
    const eyes = eyesView(inputs.head, c);
    // The men as they are drawn: this step's men, read at the tick the engine moves on to when the step ends
    // (the drawn world is that one). A head that moves this tick is then clear of the caption in the picture.
    const drawn = { ...world, tick: tick + 1 };
    const faces = MEN.map((man) => faceBox(drawn, man, c));
    const obstacles = menHandsAndFansBoxes(drawn, c);
    const cards = playerCardsBox(world);
    // Two men may speak at once: a caption that already hangs keeps its place first, then each new
    // one is hung clear of the faces, the men's hands and held fans, the player's cards and every caption hung before it.
    const due: { caption: Caption; input: PlacerInput }[] = [];
    for (const line of world.talk.speaking) {
      if (line.what !== "line" || (line.cutTick !== null && tick >= line.cutTick)) continue;
      const row = LINE.get(line.lineId);
      if (!row) continue;
      const allParts = captionParts(line.lineId, line.startTick, line.endTick, c);
      const part = allParts.find((p) => tick >= p.startTick && tick < p.endTick);
      if (!part) continue;
      const text = part.rows.map(([from, to]) => row.spoken.slice(from, to)).join("\n");
      // One line, one plate (D3): size the plate to the widest part of the line so width and face-disc position stay fixed across parts.
      let maxW = 0;
      let maxH = 0;
      for (const p of allParts) {
        const s = captionSize(p.rows.map(([from, to]) => row.spoken.slice(from, to)), c);
        if (s.widthCaps > maxW) maxW = s.widthCaps;
        if (s.heightCaps > maxH) maxH = s.heightCaps;
      }
      const input: PlacerInput = {
        view: eyes,
        speaker: faces[MEN.indexOf(line.speaker)],
        faces,
        obstacles,
        cards,
        widthCaps: maxW,
        heightCaps: maxH,
      };
      const old = before.find((b) => b.lineId === line.lineId);
      due.push({ caption: { lineId: line.lineId, speaker: line.speaker, text, fromTick: part.startTick, toTick: part.endTick, place: old?.place ?? null }, input });
    }
    // A caption stays where it hangs in the room. It is hung again only when it would leave the view
    // or come to lie over a face, the cards or another caption, or when its words change.
    const taken: Box[] = [];
    const kept = new Map<Caption, NonNullable<Caption["place"]>>();
    for (const d of due) {
      const old = d.caption.place;
      if (old && stillGood({ ...d.input, taken }, old)) taken.push(boxOfPlacement(old));
      else {
        if (old) kept.set(d.caption, old);
        d.caption.place = null;
      }
    }
    for (const d of due) {
      if (!d.caption.place) {
        // Every caption gets a place (the placer never gives none). When the view has no free place the
        // placer gives the one that covers least; a caption that already hangs in the view then stays where
        // it hangs rather than being hung again every tick.
        const found = placeCaption({ ...d.input, taken }, c);
        const old = kept.get(d.caption);
        if (found.forced && old && stillInView(d.input.view, old)) d.caption.place = old;
        else if (old) d.caption.place = slidePlacement(d.input.view.eye, old, found, tick);
        else d.caption.place = { p: found.p, q: found.q, widthM: found.widthM, heightM: found.heightM, atEdge: found.atEdge, sinceTick: tick };
        taken.push(boxOfPlacement(d.caption.place));
      }
      now.push(d.caption);
    }
  }
  u.captions = now;
};

// The drawing, in a browser only: the file with three.js in it is loaded by build and by nothing else.
let words: { draw(world: Readonly<World>, frame: FrameInfo): void; ready: Promise<void> } | null = null;
const build = async (stage: Stage, ctx: Ctx): Promise<void> => {
  const { buildWords } = await import("./words3d");
  words = buildWords(stage, ctx);
  await words.ready;
};
const draw = (world: Readonly<World>, frame: FrameInfo): void => {
  if (words) words.draw(world, frame);
};

export const system: System = { name: "ui", slot: "ui", init, step, build, draw };
