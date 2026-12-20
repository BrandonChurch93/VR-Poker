import type { Vec3 } from "../../core/world";

// The body files contain a draw *round*, but the game orders a separate action
// for each seat. A cut keeps the action and variant, not its args. Encode both
// the seat and count there so a still or a blend can repeat the exact stroke.
const seats = {
  Donnie: { clip: 1, leaf: 15, hold: 11 },
  You: { clip: 2, leaf: 15, hold: 11 },
  Vince: { clip: 2, leaf: 24, hold: 11 },
  Sal: { clip: 3, leaf: 35, hold: 10 },
} as const;

const releases = [[] as readonly never[], [14], [12, 17], [10, 14, 18]] as const;
const makeDraw = (seat: keyof typeof seats, count: number) => {
  const { clip, leaf, hold } = seats[seat];
  const name = count === 0 ? "sal.action.check.1" : `sal.action.deal-the-draw.${clip}`;
  return { seat, count, name, leaf, hold, releases: releases[count]! };
};
export type Draw = ReturnType<typeof makeDraw>;
const ways = (places: readonly (keyof typeof seats)[]): readonly Draw[] => [
  ...[1, 2, 3].flatMap((count) => places.map((seat) => makeDraw(seat, count))),
  makeDraw(places[0]!, 0),
];
export const DRAW_TO = ways(["Donnie", "You", "Vince"]);
export const DRAW_SELF = ways(["Sal"]);
export const drawVariant = (draws: readonly Draw[], args: readonly (string | number)[]): number => {
  const n = args.find((arg) => typeof arg === "number");
  if (n === 0) return draws.length - 1;
  const seat = draws === DRAW_SELF ? "Sal" : args[0];
  return Math.max(0, draws.findIndex((d) => d.seat === seat && d.count === n));
};
export const drawOf = (action: string, variant: number): Draw | undefined =>
  action === "deal the draw" ? DRAW_TO[variant] : action === "dealer draws" ? DRAW_SELF[variant] : undefined;

export const DRAW_PICK = 5;
export const DRAW_UP = 8;
/** Both hands meet here. The deck hand takes three beats to lift the packet
 * partway into the throw, leaving a short two-beat peel for the dealing hand.
 * The extra height keeps the bottom of the packet clear of the felt. */
export const drawPacket = (pick: Vec3, release: Vec3): Vec3 => [
  pick[0] + (release[0] - pick[0]) * 0.56,
  pick[1] + (release[1] - pick[1]) * 0.56 + 0.022,
  pick[2] + (release[2] - pick[2]) * 0.56,
];
export interface DrawStroke { route: Draw; beat: number }
export const throwShare = ({ route, beat }: DrawStroke): number => {
  let share = 0;
  for (const r of route.releases) share = Math.max(share, 1 - Math.abs(beat - r) / 2);
  return share;
};
/** From the deck to the named release and back, never through another seat's
 * stroke. The file stands at the deck until leaf - 2, then swings, then
 * settles at leaf. Split that first long swing across the available steps.
 * At most three releases, inside the game's twenty steps, including a return. */
export const drawStep = (d: Draw, step: number): number => {
  if (!d.count || step <= DRAW_PICK) return step;
  if (step < DRAW_UP) return step === 6 ? 7.5 : 8.5;
  if (step === DRAW_UP) return d.hold;
  const halfSwing = d.leaf - 1.54;
  for (const release of d.releases) {
    const delta = step - release;
    if (delta < -1) return d.hold;
    if (delta === -1 || delta === 1) return halfSwing;
    if (delta === 0) return d.leaf;
  }
  return d.hold;
};
