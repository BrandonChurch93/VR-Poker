/**
 * THE RADIUS OF A MAN'S HEAD'S BALL, metres: one table for the hands and for the table (the lead's B2867: "a radius
 * read from the built head"; B2921 (2): the table's solid at head height is this same ball).
 *
 * The ball's middle is world.men.<man>.head itself, with no offset (src/hands/table-port.ts, solids()).
 *
 *   Sal: half the width of his built head (src/scenes/sal/built/places.json, head.halfSize[0], 0.1724): a ball of
 *     that radius round world.men.Sal.head reaches the top of the built head's box within 2 mm as he sits at rest
 *     (the box's top 1.4619, the head's middle 1.2866 plus 0.1724 = 1.4590; MEASURED Dec 7, 2026).
 *   Vince, Donnie: no file of this tree gives their built heads' size. A STAND-IN: the men's own head radius
 *     (src/scenes/sal/puppet/pose.ts, sizesOf(...).head, the ball of manSolids: 0.2142 and 0.2001), until the
 *     built heads' numbers are given.
 *
 * This file imports those three sources and nothing of the hands' port, so the table can read it.
 */
import { DONNIE } from "../scenes/donnie/character";
import salPlaces from "../scenes/sal/built/places.json";
import { sizesOf } from "../scenes/sal/puppet/pose";
import { VINCE } from "../scenes/vince/character";

export const HEAD_BALL_MEN = ["Sal", "Vince", "Donnie"] as const;
export type HeadBallMan = (typeof HEAD_BALL_MEN)[number];

export const HEAD_BALL_R: Readonly<Record<HeadBallMan, number>> = Object.freeze({
  Sal: salPlaces.head.halfSize[0]!,
  Vince: sizesOf(VINCE).head,
  Donnie: sizesOf(DONNIE).head,
});

/** Which of the three radii are stand-ins today (the row's own print says so). */
export const HEAD_BALL_STAND_IN: Readonly<Record<HeadBallMan, boolean>> = Object.freeze({ Sal: false, Vince: true, Donnie: true });

export const headBallRadiusOf = (name: HeadBallMan): number => HEAD_BALL_R[name];
