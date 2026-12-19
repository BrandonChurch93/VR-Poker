// Where the help card is on the left wrist, and where its two press-and-hold items are: one place
// for the drawing (words3d.ts) and for whoever reads a fingertip on them (src/hands), so what is
// pressed is what is seen. No three.js and no browser in this file.
import { config, type ShowcaseConfig } from "../core/config";
import type { Vec3, World } from "../core/world";
import { add, clamp01, qAxis, qMul } from "../hands/math";
import { capPxFor, helpCard } from "./cards";
import { capMetresFor, quatOfAxes, rectOfPlacement, turn, type Rect, type SeatView } from "./placer";
import { ui } from "./tuning";

export interface HelpOnWrist {
  /** The open card's size in metres. */
  widthM: number;
  heightM: number;
  /** In the left wrist's own frame: the middle of the card's lower edge (it stays at the watch), and the card's own right, up and facing. */
  foot: Vec3;
  right: Vec3;
  up: Vec3;
  facing: Vec3;
  /** The middle of each press-and-hold item, in the left wrist's own frame, and half its size along the card's right and up. */
  spots: Record<"setSeat" | "leave", { at: Vec3; halfRightM: number; halfUpM: number }>;
}

// Capture focus can use the default config between two calls from a live game.
// Do not rebuild the lettering on every tick or retain games that have ended.
const layouts = new WeakMap<ShowcaseConfig, { capPx: number; degrees: number; value: HelpOnWrist }>();

/**
 * The open help card on the left wrist. Its words run along the forearm toward the fingers (the
 * wrist's -z), it stands up from the watch across the wrist (the wrist's -x) and it faces out of the
 * back of the wrist (the wrist's +y), as a watch is read.
 */
export const helpOnWrist = (c: ShowcaseConfig = config): HelpOnWrist => {
  const capPx = capPxFor("rough", c);
  const degrees = c.captions.textHeightDegrees;
  const kept = layouts.get(c);
  if (kept && kept.capPx === capPx && kept.degrees === degrees) return kept.value;
  const card = helpCard({ capPx, hold: null });
  const capM = capMetresFor(card.widthCaps, card.heightCaps, ui.help.readingDistanceM, degrees);
  const widthM = card.widthCaps * capM;
  const heightM = card.heightCaps * capM;
  const foot: Vec3 = [ui.watch.cardOffsetM[0], ui.watch.cardOffsetM[1], ui.watch.cardOffsetM[2]];
  const right: Vec3 = [0, 0, -1];
  const up: Vec3 = [-1, 0, 0];
  const facing: Vec3 = [0, 1, 0];
  const spotOf = (id: "setSeat" | "leave") => {
    const s = card.spots[id];
    const along = ((s.x0 + s.x1) / 2 - 0.5) * widthM;
    const above = (1 - (s.y0 + s.y1) / 2) * heightM;
    const at: Vec3 = [foot[0] + right[0] * along + up[0] * above, foot[1] + right[1] * along + up[1] * above, foot[2] + right[2] * along + up[2] * above];
    return { at, halfRightM: ((s.x1 - s.x0) * widthM) / 2, halfUpM: ((s.y1 - s.y0) * heightM) / 2 };
  };
  const value: HelpOnWrist = { widthM, heightM, foot, right, up, facing, spots: { setSeat: spotOf("setSeat"), leave: spotOf("leave") } };
  layouts.set(c, { capPx, degrees, value });
  return value;
};

export const helpFoldTicks = (c: ShowcaseConfig) => Math.max(1, Math.round(ui.watch.foldSeconds * c.clock.tickHz));

/** The actual sheet at the drawn tick, including the closing tail and the fold toward the elbow.
 * Drawing and caption clearance must use the same pose, even on a copied capture world. */
export const helpSheetAt = (world: Readonly<World>, c: ShowcaseConfig, tick = world.tick) => {
  const u = world.ui;
  if (!u.helpOpen && !u.helpSince) return null;
  const since = clamp01((tick - u.helpSince) / helpFoldTicks(c));
  const open = u.helpOpen ? since : 1 - since;
  if (open <= 0) return null;
  const fold = u.helpFold;
  const elapsed = clamp01((tick - (fold?.foldSince ?? 0)) / Math.max(1, Math.round(0.25 * c.clock.tickHz)));
  const amount = fold?.foldedDown ? elapsed : fold?.foldSince ? 1 - elapsed : 0;
  const down = amount * amount * (3 - 2 * amount);
  const on = helpOnWrist(c);
  const wrist = world.hands.left.wrist;
  const standing = qMul(wrist.q, quatOfAxes(on.right, on.up, on.facing));
  const q = qMul(standing, qAxis([0, 0, 1], -down * ((86 * Math.PI) / 180)));
  const heightM = on.heightM * open * (1 - 0.78 * down);
  // Keep the lower edge at the tab; slide 36 mm toward the elbow when flat to clear the bezel.
  // Preview: run the sheet along its lower edge while the desktop reader's
  // right hand holds the fan. The watch tab never leaves the lower edge.
  // A free index finger always gets the ordinary unshifted guide.
  const read = world.hands.right?.holds === "fan.You" && !world.hands.more?.bodyWithHead
    ? clamp01((world.hands.head.p[0] + 0.07 - wrist.p[0]) / 0.094) : 0;
  const slide = (1 - down) * read * read * (3 - 2 * read) * on.widthM * 0.48;
  const foot = add(wrist.p, turn([on.foot[0] - 0.012 * down, on.foot[1], on.foot[2] + 0.036 * down + slide], wrist.q));
  return { p: add(foot, turn([0, heightM / 2, 0], q)), q, widthM: on.widthM, heightM, standing };
};

export const helpRectForView = (world: Readonly<World>, view: SeatView, c: ShowcaseConfig, tick = world.tick): Rect | null => {
  const sheet = helpSheetAt(world, c, tick);
  return sheet ? rectOfPlacement(view, sheet) : null;
};
