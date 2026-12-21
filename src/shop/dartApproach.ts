// A reach, never a catch request. A fresh table step can disprove the
// prediction right up to impact. The draw needs only the recorded shop row.
import type { ClockNumbers } from "../core/tick";
import type { Thing, Vec3, World } from "../core/world";
import { cashPoseAt } from "../scenes/men/cashplay";
import { gestureFree } from "../scenes/men/gesture";
import { returningGlass } from "../scenes/men/return-hand";
import { hasKind, kindOf } from "../scenes/table/kinds";
import { TABLE } from "../scenes/table/layout";
import { halfOf, headsOf, isFree, radiusOf, stepFreeThings } from "../scenes/table/things";
import { orderUidOfThing, type LooseShopItem } from "./buying";
import { dartLaunch, FLIGHT_SECONDS } from "./hears";
import { stuckDartsOf, type StickMemory } from "./stuck";

export interface DartApproach {
  id: string;
  taken: number;
  launch: number;
  since: number;
  tick: number;
  hit: number;
  at: Vec3;
  phase: "incoming" | "asked" | "held" | "return";
  share: number;
  changed: number;
}
type WithReach = World["shop"] & { dartApproach?: DartApproach };
export const dartReach = (shop: World["shop"]) => (shop as WithReach).dartApproach;
export function clearDartReach(shop: WithReach) {
  delete shop.dartApproach;
}

const finite = (p: Vec3) => p?.length === 3 && p.every(Number.isFinite);
const same = (p: Vec3, q: Vec3) => finite(p) && p.every((v,i) => Math.abs(v-q[i]) < 1e-6);
const available = (w: Readonly<World>, tick: number, k: number) => {
  const s = w.men.Vince;
  return s.action === "idle" && gestureFree(s, tick) && !s.counter && !s.dip && !s.homing &&
    !s.catchMotion && !s.handback && !s.replacingPick && !(s.gesture && !s.gesture.done) &&
    !s.inbox.some(a => a.action) && !s.replies?.waiting.length && !returningGlass(w,"Vince") &&
    !cashPoseAt(w,"Vince",tick,k) && !w.things.peanutActs?.some(a => a.man === "Vince") &&
    !w.shop.ballHeld?.some(b => b.man === "Vince") &&
    !stuckDartsOf(w).some(d => d.by === "Vince" && d.fromTick != null && tick < d.fromTick + 14*k);
};

// One private dart only. Use the actual fixed substeps, posts, drawn
// heads, room solids, speed limits and rebound remainder of the hit tick.
// Reject a swept interval near another free object instead of depending on
// a forecast of that object's motion or letting the solver move it.
function forecast(w: Readonly<World>, t: Thing, tick: number, clock: ClockNumbers, limit: number) {
  const d = structuredClone(t);
  const scratch = { ...w.things, list: [d], happened: [] as World["things"]["happened"] };
  const heads = headsOf(w.men);
  const others = w.things.list.filter(o => o !== t && hasKind(o.kind) && isFree(o));
  for (let dt=1; dt<=limit; dt++) {
    const before: Vec3 = [...d.p];
    stepFreeThings(scratch, clock, tick + dt, heads);
    if (!finite(d.p) || d.where !== "air") return;
    for (const o of others) {
      const kind = kindOf(o.kind);
      const r = radiusOf(d) + (kind.flat ? Math.hypot(kind.size[0],kind.size[2])/2 : radiusOf(o));
      const h = halfOf(o) + halfOf(d);
      if (o.p.every((v,i) => v >= Math.min(before[i],d.p[i]) - (i===1 ? h : r) &&
          v <= Math.max(before[i],d.p[i]) + (i===1 ? h : r))) return;
    }
    const contacts = scratch.happened.filter(e => e.what === "hit" || e.what === "landed");
    if (!contacts.length) continue;
    if (contacts.some(e => e.what !== "hit" || e.on !== "Vince")) return;
    // Only the near, right-handed jacket pocket. Don't reach across his
    // cards, down through the rail, behind him or up into his face.
    const [x,y,z] = d.p;
    if (x < -.75 || x > -TABLE.radius || y < TABLE.feltY + TABLE.railRise + .03 ||
        y > 1.10 || z < .04 || z > .22) return;
    return { hit: tick + dt, at: d.p };
  }
}

// Men run after physics but before shop. Recheck the actual piece here:
// a deflection on the very step of a pick must not cost him his cuffs.
export function incomingAtPick(w: Readonly<World>, tick: number, clock: ClockNumbers) {
  const a = dartReach(w.shop);
  const k = clock.tickHz/clock.puppetStepHz;
  if (!a || a.tick !== tick-1 || a.phase === "return" || !finite(a.at) ||
      a.since < a.launch || a.hit > a.since+4*k || a.hit <= a.since+2*k ||
      !available(w,tick,k)) return false;
  const t = w.things.list.find(o => o.id === a.id);
  if (!t || t.kind !== "dart" || t.data.takenTick !== a.taken || t.heldBy !== null ||
      t.data.bought !== orderUidOfThing(t.id) || t.owner !== "You" ||
      !w.shop.bought.some(b => b.uid === t.data.bought && b.item === "darts" && b.tick <= a.taken) ||
      w.hands.left.holds === t.id || w.hands.right.holds === t.id) return false;
  if (a.phase === "held") return t.where === "away" &&
    !!w.shop.dartHeld?.some(d => d.id === a.id && d.man === "Vince" && d.since === a.hit+1 && tick < (d.throwTick ?? 0));
  if (a.phase === "asked") return tick === a.hit+1 && t.where === "away" && same(t.p,a.at);
  if (a.phase !== "incoming" || tick > a.hit || t.where !== "air" ||
      t.asleep || !isFree(t) || !finite(t.v) || !finite(t.p)) return false;
  const rows = w.things.happened.filter(e => e.id === t.id && (e.what === "hit" || e.what === "landed"));
  if (rows.length) return tick === a.hit && rows.every(e => e.what === "hit" && e.on === "Vince") && same(t.p,a.at);
  const f = forecast(w,t,tick,clock,a.hit-tick);
  return f?.hit === a.hit && same(f.at,a.at);
}

export function stepDartReach(w: World, tick: number, clock: ClockNumbers, flights: ReadonlyMap<string, number>,
  loose: readonly LooseShopItem[], darts: StickMemory, reserved: boolean) {
  const shop: WithReach = w.shop, old = shop.dartApproach;
  if (!old && (!flights.size || !w.things.list.some(t => t.kind === "dart" && t.where === "air"))) return;
  const k = clock.tickHz/clock.puppetStepHz;
  if (old && old.tick !== tick-1) return clearDartReach(shop);
  if (old && (old.phase === "held" || old.phase === "asked")) {
    const held = darts.held.find(d => d.id === old.id && d.man === "Vince" && d.since === old.hit+1);
    if (held && same(held.from,old.at)) {
      shop.dartApproach = { ...old, phase:"held", tick, share:1 };
      return;
    }
    if (old.phase === "held") return clearDartReach(shop);
  }
  if (!available(w,tick,k)) return clearDartReach(shop);
  if (old?.phase === "incoming" && tick === old.hit &&
      darts.catching.some(d => d.id === old.id && d.man === "Vince") &&
      w.things.list.some(t => t.id === old.id && t.data.takenTick === old.taken && same(t.p,old.at))) {
    shop.dartApproach = { ...old, phase:"asked", tick };
    return;
  }
  if (!reserved && flights.size && (!old || old.phase === "incoming")) {
    const flying = w.things.list.filter(t => t.kind === "dart" && dartLaunch(t,flights) !== undefined);
    const t = flying.length === 1 ? flying[0] : undefined;
    const launch = t && dartLaunch(t,flights);
    const taken = t?.data.takenTick;
    if (t && t.where === "air" && isFree(t) && !t.asleep && t.owner === "You" && finite(t.p) && finite(t.v) &&
        typeof taken === "number" && Number.isSafeInteger(taken) && taken >= 0 &&
        launch !== undefined && taken < launch && launch <= tick && tick-launch <= FLIGHT_SECONDS*clock.tickHz &&
        !darts.refused.has(t.id) &&
        t.data.bought === orderUidOfThing(t.id) && shop.bought.some(b => b.uid === t.data.bought && b.item === "darts" && b.tick <= taken) &&
        loose.some(l => l.uid === t.id && l.itemId === "darts" && !l.confiscatedByVince && !l.broken) &&
        (!old || (old.id === t.id && old.launch === launch && old.taken === taken))) {
      const f = forecast(w,t,tick,clock,4*k);
      if (f && f.hit-launch <= FLIGHT_SECONDS*clock.tickHz &&
          (old ? f.hit === old.hit && same(f.at,old.at) : f.hit-tick > 2*k)) {
        const since = old?.since ?? tick;
        const steps = Math.ceil((f.hit-since)/k);
        const step = Math.min(steps,1+Math.floor((tick-since)/k));
        shop.dartApproach = { id:t.id, taken, launch, since, tick, ...f, phase:"incoming",
          share:step/(steps+1), changed:since+(step-1)*k };
        return;
      }
    }
  }
  // No promise on a miss, diversion or refusal. Give back one pose at a
  // time without following the departing object or blocking a new action.
  if (old) {
    const advance = tick-old.changed >= k;
    const share = old.share - (advance ? 1/(Math.ceil((old.hit-old.since)/k)+1) : 0);
    if (share > 1e-6) shop.dartApproach = { ...old, tick, phase:"return", share, changed:advance ? tick : old.changed };
    else clearDartReach(shop);
  }
}
