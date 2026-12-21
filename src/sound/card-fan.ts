import type { SoundEvent, Thing, Vec3, World } from "../core/world";
import type { ManName } from "../game/events";

// A delayed decode or grouped draw may miss the whole lift, or even a
// release and a new deal. Only the original grab can bind a cohort. Keep
// its last verified world centre on the event's identity, outside the log.
type Lift = {
  man: ManName; row: SoundEvent; since: number; until: number; variant: number;
  hand: number | undefined; next: number; raised: boolean;
  cards?: { thing: Thing; id: string }[];
};
const active = new WeakMap<SoundEvent[], Map<ManName, Lift>>();
const centres = new WeakMap<SoundEvent, Vec3>();
export const cardFanPlace = (row: SoundEvent) => centres.get(row);

function follow(w: World, lift: Lift): boolean {
  const man = lift.man, s = w.men[man];
  if (w.tick !== lift.next || w.tick >= lift.until || w.game?.over || !Array.isArray(w.things?.list) ||
      w.game?.view?.handNumber !== lift.hand || s?.action !== "look at his cards" ||
      s.actionSince !== lift.since || s.actionUntil !== lift.until || s.variant !== lift.variant) return false;
  const slots: Thing[] = [];
  let spot: "fan" | "row" | undefined;
  for (const t of w.things.list) {
    if (t?.kind !== "card" || t.data?.seat !== man) continue;
    const d = t.data, i = d.slot;
    if (typeof i !== "number" || !Number.isInteger(i) || i < 0 || i > 4 || slots[i] ||
        (lift.cards && (lift.cards[i].thing !== t || lift.cards[i].id !== t.id)) ||
        t.owner !== man || t.heldBy !== null || d.path || d.faceUp ||
        (spot && spot !== d.spot) || (d.spot !== "fan" && d.spot !== "row") ||
        (d.spot === "fan" ? t.where !== "man" : lift.raised || t.where !== "table" || typeof d.fanUp === "number") ||
        !Array.isArray(t.p) || t.p.length !== 3 || !Number.isFinite(t.p[0]) ||
        !Number.isFinite(t.p[1]) || !Number.isFinite(t.p[2])) return false;
    spot = d.spot;
    slots[i] = t;
  }
  const p: Vec3 = [0,0,0];
  for (let i = 0; i < 5; i++) {
    const card = slots[i];
    if (!card) return false;
    p[0] += card.p[0]; p[1] += card.p[1]; p[2] += card.p[2];
  }
  if (!lift.cards) {
    if (new Set(slots.map(t => t.id)).size !== 5) return false;
    lift.cards = slots.map(thing => ({ thing, id: thing.id }));
  }
  lift.next++;
  lift.raised = spot === "fan";
  centres.set(lift.row, [p[0]/5, p[1]/5, p[2]/5]);
  return true;
}

/** Only the new rows from the men's marks, never the player's own pickup. */
export function stepCardFans(w: World, first: number) {
  if (w.mode !== "live") return;
  const log = w.sound.events;
  let lifts = active.get(log);
  for (let i = first; i < log.length; i++) {
    const row = log[i];
    if (row.id !== "cards.pickup" || row.kind !== "sound" || row.action !== "play" ||
        row.loop || row.key !== null || row.tick !== w.tick) continue;
    const man = row.source === "seat:Sal" ? "Sal" : row.source === "seat:Vince" ? "Vince"
      : row.source === "seat:Donnie" ? "Donnie" : null;
    if (!man) continue;
    const s = w.men[man];
    if (!lifts) active.set(log, lifts = new Map());
    lifts.set(man, { man, row, next: w.tick, since: s.actionSince, until: s.actionUntil,
      variant: s.variant, hand: w.game?.view?.handNumber, raised: false });
  }
  if (lifts) {
    for (const [man, lift] of lifts) if (!follow(w, lift)) lifts.delete(man);
    if (!lifts.size) active.delete(log);
  }
}
