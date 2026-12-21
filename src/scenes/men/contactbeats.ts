// A touch can precede its words, or have no words at all. Use the shop's
// stamp for these right-hand strokes. No prop changes owner in this layer.
import type { Vec3 } from "../../core/world";
import type { ManName } from "../../game/events";
import type { Place } from "./lineplay";

type Beat = readonly [event: string, rise: number, hold: number, recover: number];
const beats: Readonly<Record<string, Beat>> = {
  "H1.03": ["hands.slap.donnie", 15, 11, 14],
  "H1.09": ["hands.pat.donnie", 10, 9, 10],
  "H1.12": ["hands.drink.donnie", 15, 13, 15],
  "C9.04": ["use.lighter.flame.vince", 12, 9, 12],
  "heat.donnie": ["use.lighter.flame.donnie", 13, 10, 13],
  "spray.vince": ["use.hairspray.spray.vince", 15, 10, 15],
  "pop.vince": ["use.firecrackers.single.vince", 15, 7, 15],
  "pop.donnie": ["use.firecrackers.single.donnie", 15, 12, 15],
  "bounce.vince": ["use.ball.hit.vince", 10, 8, 10],
  "bounce.donnie": ["use.ball.hit.donnie", 10, 10, 10],
  "change.vince": ["use.quarters.hit.vince", 10, 9, 10],
  "cards.vince": ["hands.cards.vince", 11, 10, 11],
  "cards.donnie": ["hands.cards.donnie", 13, 11, 13],
  "brush.vince": ["hands.throw.vince", 10, 8, 10],
  "brush.donnie": ["hands.throw.donnie", 12, 11, 12],
  "away.vince": ["hands.cutter.vince", 12, 8, 12],
  "away.donnie": ["hands.cutter.donnie", 12, 8, 12],
  "H2.04": ["temper.vince.2", 12, 9, 12],
  "H2.06": ["temper.donnie.2", 13, 14, 13],
};
export const contactIds = Object.fromEntries(Object.entries(beats).map(([id, [event]]) => [event, id]));
export const contactSpans: Record<string, readonly [number, number, number]> = Object.fromEntries(
  Object.entries(beats).map(([id, [, up, hold, down]]) => [id, [up, hold, down] as const]));

type HeadPlace = (offset: Vec3, along: Vec3, lift: number) => Place;
export function contactPlace(id: string, man: ManName, head: Vec3, jacket: Vec3 | undefined,
  onHead: HeadPlace, beat: number, share: number, bookedHold?: number): Place | null {
  if (!Object.hasOwn(beats, id)) return null;
  const [event, , hold] = beats[id]!;
  if (!event.split(".").includes(man.toLowerCase())) return null;
  const v = man === "Vince" ? 1 : -1;
  const u = beat / (bookedHold ?? hold), pass = (1 - Math.cos(Math.PI * u)) / 2;
  const arc = Math.sin(Math.PI * u);
  // The head turns independently of the jacket. Follow the lapel itself
  // for a brush or acknowledgement, and the rotating head for a face wipe.
  const seat = (at: Vec3, along: Vec3, lift = 0.035): Place => ({ at, along, lift, share });
  const palm = (forward: number, down: number, side: number, toward: number, up: number, across: number) =>
    seat([head[0] + v * forward, head[1] - down, head[2] + v * side], [v * toward, up, v * across]);
  const lapel = (forward: number, up: number, side: number): Place | null => jacket &&
    jacket.every(Number.isFinite) ? seat([jacket[0] + v * forward, jacket[1] + up, jacket[2] + v * side],
      [-v * 0.43, 0.5, -v * 0.78], 0.039) : null;
  switch (id) {
    case "H1.03": // He checks the sore cheek, rubbing it once and hesitating.
      return onHead([-0.097, -0.052 + 0.039 * arc, 0.087 - 0.018 * pass], [0.34, 0.89, -0.34], 0.049);
    case "H1.09": // "Thanks, pal." A small answering pat over his heart.
      return lapel(0.028 + 0.026 * arc * arc, -0.026, 0.024);
    case "H1.12": // Wipe outward, across the wet brow and down the cheek.
      return onHead([0.032 - 0.145 * pass, 0.035 - 0.077 * pass * pass,
        0.151 - 0.069 * pass * pass], [0.73 - 0.37 * pass, 0.61, -0.23], 0.052);
    case "C9.04": // A flat refusal, not Sal's lean toward the cigar.
      return palm(0.225, 0.102, 0.182 + 0.073 * pass, 0.18, 1, 0.16);
    case "heat.donnie":
      // A shorter sweep below the chin, not the full face arc sped up.
      if (bookedHold != null && bookedHold < hold)
        return seat([head[0] - 0.214, head[1] - 0.119 - 0.034 * pass, head[2] - 0.12 - 0.066 * arc],
          [-0.12, 0.89, 0.35], 0.022);
      return palm(0.224, 0.039 + 0.054 * pass, 0.112 + 0.099 * arc, 0.12, 0.89, -0.35);
    case "spray.vince":
      return onHead([-0.078 + 0.088 * pass, 0.066, 0.149], [0.87, 0.41, -0.19], 0.041);
    case "pop.vince":
      return onHead([-0.128, -0.011, 0.012], [0.29, 0.95, -0.16], 0.046);
    case "pop.donnie":
      return onHead([-0.125 - 0.023 * arc, -0.016 + 0.033 * pass, 0.019], [0.33, 0.94, -0.2], 0.041);
    // A missed catch must never conjure a second ball or a held coin.
    case "bounce.vince": return lapel(0.027, 0.037 - 0.075 * pass, 0.018);
    case "bounce.donnie": return lapel(0.041 + 0.012 * arc, -0.079 + 0.055 * arc, 0.095);
    case "change.vince": return lapel(0.057 + 0.051 * pass, -0.035 - 0.072 * pass, 0.018 + 0.097 * pass);
    case "cards.vince": return palm(0.24, 0.151 + 0.052 * pass, 0.055 + 0.133 * pass, 0.29, 0.54, -0.65);
    case "cards.donnie": return palm(0.185, 0.041 + 0.11 * pass, 0.123 + 0.064 * pass, 0.22, 0.94, -0.28);
    case "brush.vince": return lapel(0.036, 0.021 - 0.042 * pass, 0.075 - 0.082 * pass);
    case "brush.donnie": return palm(0.22 + 0.048 * arc, 0.122, 0.128 + 0.09 * pass, 0.23, 0.73, -0.57);
    case "away.vince": return palm(0.201 + 0.091 * pass, 0.062, 0.177 + 0.064 * pass, 0.08, 1, 0.22);
    case "away.donnie": return lapel(0.096 - 0.057 * pass, 0.015, 0.037 + 0.053 * pass);
    case "H2.04": return palm(0.201, 0.051, 0.202 - 0.046 * pass, 0.16, 0.94, -0.14);
    case "H2.06": return palm(0.194 + 0.041 * arc, 0.098 - 0.04 * arc, 0.161 + 0.031 * Math.sin(4 * Math.PI * u), 0.17, 0.94, -0.11);
    default: return null;
  }
}
