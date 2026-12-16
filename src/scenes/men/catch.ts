// A hand belongs to the real object, even if its line follows much later.
// Men step before shop. A release may begin and end between two poses.
import type { ManState, Vec3, World } from "../../core/world";
import type { ManName } from "../../game/events";
import { ballHandSide, carryShare, heldBallAt } from "../../shop/ballback";
import { TAKE_ACTION } from "../sal/built/fine";
import { handFree, stroke } from "./gesture";
import type { LinePose, Place } from "./lineplay";

type Motion = NonNullable<ManState["catchMotion"]>;
const recovery = (kind: Motion["kind"]) => kind === "roll" ? 13 : 10;

// Sal collects a price or a fine with his right hand. Choose the spare
// hand once, including on the first draw between the shop and his next
// step. Sitting down must not move an object to the opposite hand.
function dartSide(s: ManState, d: { id: string; since: number }): Motion["side"] {
  const m = s.catchMotion;
  if (m?.kind === "dart" && m.id === d.id && m.since === d.since) return m.side;
  return s.action === TAKE_ACTION ? "L" : "R";
}

export function stepCatch(world: Readonly<World>, man: ManName, tick: number, k: number) {
  const s = world.men[man], last = s.catchMotion;
  if (last?.release && tick >= last.release.tick + k * recovery(last.kind)) delete s.catchMotion;
  const h = world.shop?.ballHeld?.find(row => row.man === man);
  if (h) {
    if (!last || last.id !== h.id || last.since !== h.since) {
      const side = ballHandSide(world, man, h.hand) === "handL" ? "L" : "R";
      s.catchMotion = { id: h.id, kind: man === "Vince" ? "roll" : "throw", side, since: h.since };
    }
    if (h.back && h.backTick != null && s.catchMotion && !s.catchMotion.release) {
      s.catchMotion.kind = h.back.how;
      s.catchMotion.release = { at: [...h.back.p], tick: h.backTick };
    }
    return;
  }
  if (man === "Sal") {
    const d = world.shop?.dartHeld?.find(row => row.man === man);
    if (d && d.awayTick != null && tick <= d.awayTick) {
      const side = dartSide(s, d);
      if (!last || last.id !== d.id || last.since !== d.since || tick === d.awayTick) {
        s.catchMotion = { id: d.id, kind: "dart", since: d.since, side,
          ...(tick === d.awayTick ? { release: { at: [...d.from], tick } } : {}) };
      }
      return;
    }
  }
  // An interrupted order or a reset cannot suppress a later ordinary answer.
  if (last && !last.release) delete s.catchMotion;
}

type CatchWorld = { men: World["men"]; shop?: World["shop"] };
const dartDirection = (side: Motion["side"]): Vec3 =>
  side === "L" ? [-0.94, 0.22, -0.33] : [0.94, -0.08, -0.33];
const handPose = (p: Vec3, man: ManName, side: "L" | "R", roll: boolean, u: number, share: number): Place => {
  const sign = man === "Vince" ? 1 : -1;
  // The pad rests on the near surface, never at the ball's centre. Let the
  // fingers pitch down for the roll so the cuff stays above the felt.
  const at: Vec3 = [p[0] - sign * 0.024, p[1] + (roll ? 0.011 : -0.01), p[2]];
  const along: Vec3 = roll ? [0.94, 0.15 - 0.5 * u, -0.19 + 0.13 * u]
    : [sign * 0.85, 0.16, (side === "L" ? -0.28 : 0.3) + 0.5 * u];
  return { at, along, share, lift: 0.025 };
};

export function catchPoseAt(world: Readonly<CatchWorld>, man: ManName, tick: number, k: number): LinePose | null {
  const s = world.men[man], motion = s.catchMotion;
  const shop = world.shop;
  if (!shop || s.counter || s.dip) return null;
  const row = (id: string, step: number, side: "L" | "R", p: Place): LinePose | null => {
    if (!handFree(s, side) || p.share <= 0) return null;
    return side === "R" ? { id, step, R: p } : { id, step, L: p, R: { ...p, share: 0 } };
  };
  const h = shop.ballHeld?.find(r => r.man === man && r.since < tick);
  const id = man === "Vince" ? "G3.10" : "G3.08";
  if (h) {
    const step = Math.floor((tick - h.since - 1) / k);
    const side = h.carry ? (h.carry.side === "handL" ? "L" : "R")
      : motion?.side ?? (ballHandSide(world as World, man, h.hand) === "handL" ? "L" : "R");
    const roll = (h.back?.how ?? h.carry?.how ?? (man === "Vince" ? "roll" : "throw")) === "roll";
    const p = heldBallAt(h, tick - 1);
    return row(id, step, side, handPose(p, man, side, roll, carryShare(h, tick - 1), stroke((step + 1) / 4)));
  }
  if (man === "Sal") {
    const dart = shop.dartHeld?.find(d => d.man === man && d.since < tick);
    if (dart) {
      const step = Math.floor((tick - dart.since - 1) / k);
      const side = dartSide(s, dart);
      return row("G3.04", step, side, { at: dart.from, along: dartDirection(side), share: stroke((step + 1) / 6), lift: 0.016 });
    }
  }
  if (motion?.release && tick >= motion.release.tick) {
    const { at, tick: start } = motion.release;
    const step = Math.floor((tick - start) / k);
    const share = 1 - stroke(step / recovery(motion.kind));
    if (motion.kind === "dart") return row("G3.04", step, motion.side, { at, along: dartDirection(motion.side), share, lift: 0.014 });
    return row(id, step, motion.side, handPose(at, man, motion.side, motion.kind === "roll", 1, share));
  }
  return null;
}
