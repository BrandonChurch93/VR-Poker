import type { ShowcaseConfig } from "../../core/config";
import type { HandSide, World } from "../../core/world";
import { getHouseCardLayout } from "../../shop/card";
import { tapPose } from "../../shop/cardhands";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../../shop/touch";
import { isAimed, workedBy } from "../grips";
import { rot } from "../math";
import type { ThingShape } from "../port";
import type { HandPose } from "../poses";
import { REACH } from "../reach";
import { shoulderOf } from "../sleeve";

type Target = "open" | "buy" | "back" | { item: string } | { category: string };
export type CardStep =
  | { do: "tap_card"; hand: HandSide; target: Target }
  /** Seconds fully down, excluding the opening and closing of the index. */
  | { do: "squeeze"; hand: HandSide; seconds?: number };

interface Stroke {
  hand: HandSide;
  ticks: number;
  to: HandPose;
  lift?: number;
  cardLean?: [number, number];
}

// Plan only from the print on this face, never a press. Freeze the contact
// point through withdrawal, even if touching it replaces the whole view.
export const cardStroke = (step: CardStep, world: Readonly<World>, c: ShowcaseConfig, from: HandPose,
  held: ThingShape | null, ticks: (seconds: number) => number): Stroke[] | null => {
  const { hand } = step;
  const actual = world.hands[hand];
  if (step.do === "squeeze") {
    const seconds = step.seconds === undefined ? 0.15 : step.seconds;
    if (!Number.isFinite(seconds) || seconds <= 0 || seconds > 10 || !held ||
        actual.holds !== held.id || !(actual.gripBlend >= 1) ||
        !(workedBy(held) || isAimed(held) || held.kind === "cigar_cutter")) return null;
    // The other three fingers keep their grip. End off the trigger so another
    // squeeze has its own rising edge, and a continuous spray stops.
    const off: HandPose = { p: from.p, q: from.q, pinch: 0, curl: [from.curl[0], 0.08, from.curl[2], from.curl[3], from.curl[4]] };
    const on: HandPose = { ...off, pinch: 1, curl: [from.curl[0], 0.9, from.curl[2], from.curl[3], from.curl[4]] };
    return [{ hand, ticks: ticks(0.12), to: off }, { hand, ticks: ticks(0.12), to: on },
      { hand, ticks: ticks(seconds), to: on }, { hand, ticks: ticks(0.12), to: off }];
  }
  const pose = cardPoseOfWorld(world, c);
  if (held || actual.holds !== null || !pose || pose.heldBy === hand) return null;
  const state = cardStateOfWorld(world, c);
  const target = step.target;
  let u = 0.5, v = 0.5;
  if (target === "open") {
    if (state.open) return null;
  } else {
    if (!state.open || !target) return null;
    const region = getHouseCardLayout(state, c).regions.find(r =>
      typeof target === "string" ? (target === "buy" || target === "back") && r.kind === target :
      typeof target === "object" && ("item" in target ? !("category" in target) && r.kind === "tile" && r.id === target.item :
        "category" in target && r.kind === "tab" && r.id === target.category));
    if (!region) return null;
    const [x, y, x1, y1] = region.uv;
    u = (x + x1) / 2;
    v = (y + y1) / 2;
  }
  const point = cardPointOfUv(pose, u, v), normal = rot(pose.q, [0, 1, 0]);
  const at = (gap: number) => {
    const p = tapPose(hand, point, normal, gap);
    // Relax the last three below the fist threshold in fingers-only mode.
    p.curl = [p.curl[0], p.curl[1], 0.55, 0.55, 0.55];
    return p;
  };
  const over = at(0.05), touch = at(-0.002);
  const [x, y, z] = shoulderOf(hand, c);
  const leanFor = ({ p }: HandPose) => z - p[2] - Math.sqrt(REACH.stretchM ** 2 - (x - p[0]) ** 2 - (y - p[1]) ** 2);
  const lean = Math.max(0, leanFor(over), leanFor(touch));
  if (!Number.isFinite(lean) || lean > REACH.leanMostM) return null;
  return [
    { hand, ticks: ticks(0.55), to: over, lift: 0.02, cardLean: [0, lean] },
    { hand, ticks: ticks(0.14), to: touch, cardLean: [lean, lean] },
    { hand, ticks: ticks(0.1), to: touch, cardLean: [lean, lean] },
    { hand, ticks: ticks(0.25), to: over, cardLean: [lean, lean] },
    { hand, ticks: ticks(0.55), to: { p: from.p, q: from.q, pinch: from.pinch, curl: from.curl }, lift: 0.02, cardLean: [lean, 0] },
  ];
};
