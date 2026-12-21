import type { FrameInfo, SoundEvent, Thing, Vec3, World } from "../core/world";
import type { ManName } from "../game/events";

// A delayed decode or grouped draw may miss the whole lift, or even a
// release and a new deal. Only the original grab can bind a cohort. Keep
// its last verified world centre on the event's identity, outside the log.
type Lift = {
  things: World["things"]; index: number;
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
    lifts.set(man, { man, row, index: i, things: w.things, next: w.tick, since: s.actionSince, until: s.actionUntil,
      variant: s.variant, hand: w.game?.view?.handNumber, raised: false });
  }
  if (lifts) {
    for (const [man, lift] of lifts) if (!follow(w, lift)) lifts.delete(man);
    if (!lifts.size) active.delete(log);
  }
}

// A single drawSystems pass: the table writes instance origins in room
// space, then live sound reads them. No simulation reader or mesh reference.
// A caption view may shallow-copy the world, but both draws see that copy.
type Sample = { lift: Lift; seen: number; sum: Vec3 };
const frames = new WeakMap<Readonly<World>, {
  frame: FrameInfo; tick: number; shutter: number; tier: FrameInfo["tier"]; samples: Map<ManName, Sample>;
}>();
const liveFrame = (w: Readonly<World>, f: FrameInfo) =>
  w.mode === "live" && f?.frame === -1 && f.next === null && f.tick === w.tick && f.seed === w.seed &&
  f.shutter >= 0 && f.shutter <= 1;

export function drawCardFans(w: Readonly<World>, frame: FrameInfo) {
  frames.delete(w);
  if (!liveFrame(w, frame)) return;
  const lifts = active.get(w.sound?.events);
  if (!lifts) return;
  const samples = new Map<ManName, Sample>();
  for (const [man, lift] of lifts) {
    // The engine advances once after stepCardFans, before drawing.
    const s = w.men?.[man];
    if (lift.next === w.tick && lift.things === w.things && lift.cards && w.sound.events[lift.index] === lift.row &&
        !w.game?.over && w.game?.view?.handNumber === lift.hand && s?.action === "look at his cards" &&
        s.actionSince === lift.since && s.actionUntil === lift.until && s.variant === lift.variant)
      samples.set(man, { lift, seen: 0, sum: [0,0,0] });
  }
  if (!samples.size) return;
  frames.set(w, { frame, tick: w.tick, shutter: frame.shutter, tier: frame.tier, samples });
  return (t: Thing, p: Vec3) => {
    const man = t.data?.seat as ManName;
    const sample = samples.get(man);
    if (!sample) return;
    const i = t.data.slot;
    const card = typeof i === "number" ? sample.lift.cards?.[i] : undefined;
    if (typeof i !== "number" || !card || card.thing !== t || card.id !== t.id || (sample.seen & (1 << i)) ||
        t.owner !== man || t.heldBy !== null || t.data.path || t.data.faceUp ||
        t.data.spot !== (sample.lift.raised ? "fan" : "row") || t.where !== (sample.lift.raised ? "man" : "table") ||
        !p.every(Number.isFinite)) {
      samples.delete(man);
      return;
    }
    sample.seen |= 1 << i;
    sample.sum[0] += p[0]; sample.sum[1] += p[1]; sample.sum[2] += p[2];
  };
}

export function takeDrawnFans(w: Readonly<World>, frame: FrameInfo) {
  const drawn = frames.get(w);
  if (!drawn) return;
  frames.delete(w);
  if (drawn.frame !== frame || drawn.tick !== w.tick || drawn.shutter !== frame.shutter ||
      drawn.tier !== frame.tier || !liveFrame(w, frame)) return;
  const out = new Map<SoundEvent, Vec3>();
  for (const [man, { lift, seen, sum }] of drawn.samples) {
    if (seen !== 31 || active.get(w.sound.events)?.get(man) !== lift ||
        lift.next !== w.tick || w.sound.events[lift.index] !== lift.row) continue;
    out.set(lift.row, [sum[0]/5, sum[1]/5, sum[2]/5]);
  }
  return out;
}
