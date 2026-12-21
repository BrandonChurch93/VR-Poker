// The script sometimes asks a speaker to look somewhere other than his listener. These are
// directions, not a change to the person a line is addressed to (or the memory of that person).
import type { Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import type { Frame } from "../sal/puppet/pose";
import { capPointOf } from "../table/beer";
import { gestureAt } from "./gesture";
import { alreadyAnswered, directsEyes } from "./physicals";
import { config } from "../../core/config";

type Focus = ManName | "You" | "cards" | "study-glass" | "peanut" | "your-hand" | "your-chair" | "mustache" | "show-left" | "show-right" | "beer-cap";

/** On the row's clock, including the lead into its first word. A cut or a new row ends the cue.
 * The timings are fractions of the recorded row, so silent runs retain the same sequence.
 * Negative elapsed time is a real lead and always selects the first beat. */
export function lineLookOf(id: string, elapsed: number, duration: number): Focus | null {
  const u = elapsed / Math.max(1, duration);
  switch (id) {
    // Donnie reads Vince during the silence before "no?" and backs off to his own hand.
    case "A12.09": return u < 0.22 ? "cards" : u < 0.64 ? "Vince" : "cards";
    case "A13.04": return "cards";
    // "Thanks, pal" is private. The boast that follows is for the two other men.
    case "C2.12": return u < 0.40 ? "You" : u < 0.71 ? "Sal" : "Vince";
    case "C4.04": return "You";
    // The silence is at the front of these takes. The warning itself is for you.
    case "C5.05": return u < 0.29 ? "study-glass" : "You";
    case "C6.07": return u < 0.55 ? "peanut" : "You";
    case "C6.09": return "You";
    case "C6.10": return "cards";
    case "C6.20": return "study-glass";
    case "C8.04": return "Donnie";
    case "D1.12": return u < 0.41 ? "mustache" : "Donnie";
    // Tip down toward the chair on "sit right there", then lift to its new occupant.
    case "D1.19": return u < 0.38 ? "Sal" : u < 0.60 || u >= 0.84 ? "You" : "your-chair";
    case "D1.20": return u < 0.28 ? "Vince" : "Donnie";
    case "G3.14": return u < 0.29 ? "You" : u < 0.66 ? "show-left" : "show-right";
    case "G4.03": return u < 0.12 ? "You" : "show-left";
    case "G5.06": return "show-right";
    case "H1.08": return u < 0.36 ? "your-hand" : "You";
    case "H1.14": return "cards";
    default: return null;
  }
}

// The table counts consecutive ticks of the OTHER empty hand closing on
// the cap. Don't start a second four-second timer or stare at an open beer.
const stuckCap = (w: Readonly<World>) => w.things.list.find(t =>
  t?.kind === "beer_bottle" && (t.heldBy === "left" || t.heldBy === "right") &&
  t.where !== "away" && t.data?.sealed === true && !t.data.broken &&
  typeof t.data.capTicks === "number" && t.data.capTicks > 0 &&
  typeof t.data.struggledTick !== "number" && !t.data.openerTicks);

/** Some looks begin with a physical change, even if somebody else has the floor. */
export function reactionLook(world: Readonly<World>, me: ManName, tick: number, k = config.clock.tickHz / config.clock.puppetStepHz): Focus | null {
  const s = world.men[me];
  // Donnie keeps the fan raised. The turn that carries his left hand
  // belongs to the grab, not to the later (possibly absent) warning.
  if (s.gesture?.event === "hands.grab.cards.donnie" && !s.gesture.done) return "You";
  if (s.gesture?.event && !s.gesture.done && directsEyes(s.gesture.id)) {
    // The words can be missing, cut short, or several seconds late. The
    // look still follows the object on the clock that first received it.
    const act = gestureAt(s, tick, k);
    if (act) return lineLookOf(act.id, act.step, act.rise + act.hold + act.fall);
    if (s.gesture.id === "H1.14") return "cards";
  }
  if (me === "Vince" && world.things.peanutActs?.some(a => a.man === me)) return "cards";
  if (me === "Vince" && stuckCap(world)) return "beer-cap";
  const lamp = world.room.lamp;
  if (me === "Sal" && lamp.on && lamp.pulls === 2 && tick >= lamp.changedAt && tick < lamp.changedAt + 120) return "Donnie";
  return null;
}

/** The voice might catch up after the reply has finished. Don't have
 * Vince look down a second time to find a hand that has long since left. */
export function spokenLook(s: World["men"][ManName], id: string, elapsed: number, duration: number, cue?: number): Focus | null {
  if (directsEyes(id) && alreadyAnswered(s, id, cue)) {
    if (id === "H1.14") return "cards";
    return id === "H1.08" ? "You" : null;
  }
  return lineLookOf(id, elapsed, duration);
}

/** The silent half of the look before Sal answers Donnie. Don't take a speaking man's eyes. */
export function answeringLook(world: Readonly<World>, me: ManName, tick: number, lead: number): Focus | null {
  if (me !== "Vince") return null;
  const exchange = (line: World["talk"]["speaking"][number]): boolean =>
    line.lineId === "D1.20" && line.speaker === "Sal" && line.cutTick === null &&
    tick >= line.startTick - lead && tick < line.endTick &&
    lineLookOf(line.lineId, tick - line.startTick, line.endTick - line.startTick) === me;
  return world.talk.coming.some(exchange) || world.talk.speaking.some(exchange) ? "Sal" : null;
}

const present = (p: Vec3 | undefined): p is Vec3 =>
  !!p && p.every(Number.isFinite) && (p[0] !== 0 || p[1] !== 0 || p[2] !== 0);

/** Resolve a direction when a look begins. Use the live positions and keep the resulting point
 * for the turn, like the other targets: restarting the ease on every wobble pins the head still. */
export function linePointOf(target: string, me: ManName, world: Readonly<World>, head: Vec3, fr: Frame): Vec3 | null {
  const distance = (p: Vec3): number => Math.hypot(p[0] - head[0], p[1] - head[1], p[2] - head[2]);
  switch (target) {
    case "beer-cap": {
      const bottle = stuckCap(world);
      return bottle ? capPointOf(bottle) : null;
    }
    case "study-glass": {
      const glass = world.things.list.find(t => t.id === "glass." + me && t.where !== "away");
      return present(glass?.p) ? [glass.p[0], glass.p[1] + 0.045, glass.p[2]] : null;
    }
    case "peanut": {
      const g = world.men[me].gesture;
      if (g?.id === "C6.07" && g.thing) {
        const nut = world.things.list.find(t => t.id === g.thing && t.kind === "peanut" && t.where !== "away");
        return present(nut?.p) ? nut.p : null;
      }
      // A line-only performance has no hit record. Keep its old blocking.
      let nearest: Vec3 | null = null;
      for (const t of world.things.list) {
        if (t.kind !== "peanut" || t.where === "away" || !present(t.p)) continue;
        if (!nearest || distance(t.p) < distance(nearest)) nearest = t.p;
      }
      return nearest;
    }
    case "your-hand": {
      const g = world.men[me].gesture;
      if (g?.id === "H1.08" && g.event === "hands.pat.vince" && g.pat) {
        const hand = world.hands[g.pat.side];
        return hand?.tracked && present(hand.wrist.p) ? hand.wrist.p : g.pat.at;
      }
      // Spoken-only takes and older poses don't identify a patting hand.
      const { left, right } = world.hands;
      const wrists = [left, right].filter(h => present(h.wrist.p));
      const tracked = wrists.filter(h => h.tracked);
      const [a, b] = tracked.length ? tracked : wrists;
      return a ? (b && distance(b.wrist.p) < distance(a.wrist.p) ? b : a).wrist.p : null;
    }
    case "mustache": {
      const mouth = world.men.Donnie.headDrawn?.mouth;
      return present(mouth) ? [mouth[0], mouth[1] + 0.018, mouth[2]] : null;
    }
    case "show-left":
    case "show-right": {
      // Offer a cheek to the camera, spray or clippers. The turn is relative to the player,
      // not to the world axes: Vince and Donnie face opposite ways across the table.
      const side = target === "show-left" ? -1 : 1;
      const player = world.hands.head.p;
      const x = (present(player) ? player[0] : 0) - head[0];
      const z = (present(player) ? player[2] : fr.tableR + 0.30) - head[2];
      const length = Math.max(0.01, Math.hypot(x, z));
      return [head[0] + (0.72 * x + side * 0.69 * z) / length, head[1] + 0.045,
        head[2] + (0.72 * z - side * 0.69 * x) / length];
    }
    default: return null;
  }
}
