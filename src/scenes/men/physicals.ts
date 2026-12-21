// A shop direction belongs to the thing, even if the talk is occupied.
// An old take or a pure performance with no shop stamp keeps its line cue.
import type { ManState, ShopSlice } from "../../core/world";
import { patContact } from "../../core/pat-contact";
import type { ManName, ThingDone } from "../../game/events";
import { contactIds } from "./contactbeats";

declare module "../../core/world" {
  interface ManState {
    /** Passive receipt, not a hand reservation. Saved for seeks. */
    clipperCue?: { event: string; id: "G5.03" | "G5.07"; cue: number; hand: number; end?: number };
  }
}

const physical: Readonly<Record<string, string>> = {
  ...contactIds,
  "use.camera.shot.vince": "G3.15",
  "use.camera.shot.donnie": "G3.16",
  "use.hairspray.spray.donnie": "G4.03",
  "use.hairspray.fire.donnie": "G4.10",
  "use.extinguisher.blast.donnie": "G4.24",
  "use.clippers.mullet.donnie": "G5.03",
  "use.clippers.mustache.donnie": "G5.05",
  "use.clippers.hair.vince": "G5.06",
  // Cheeks have no script row or line. Do not invent one for either man.
  "use.clippers.skin.donnie": "cheek.donnie",
  "use.clippers.skin.vince": "cheek.vince",
  "use.tonic.grow.donnie": "G5.11",
  "use.tonic.grow.vince": "G5.12",
  "use.tonic.nothing.donnie": "G5.16",
  "use.tonic.nothing.vince": "G5.17",
  "hands.pat.vince": "H1.08",
  "hands.hair.donnie": "H1.13",
  "hands.hair.vince": "H1.14",
  "hands.grab.chain.donnie": "H1.17",
  "hands.grab.cards.vince": "B8.01",
  "hands.grab.cards.donnie": "B8.06",
  "hands.grab.money.vince": "B9.07",
  "hands.grab.money.donnie": "B9.11",
  "hands.grab.glass.vince": "glass.vince",
  "hands.grab.glass.donnie": "glass.donnie",
  "hands.jacket.vince": "C14.07",
  "hands.grab.toothpick.vince": "toothpick.vince",
};

export function directionFor(event: unknown): string | undefined {
  return typeof event === "string" && Object.hasOwn(physical, event) ? physical[event] : undefined;
}

// These are head turns, not hands over the face. Vince also keeps his
// eyes off the player throughout the hair stroke, including its approach.
export const peanutLook = (id: string) => id === "C6.07" || id === "C6.09";
export const eyesOnly = (id: string) => peanutLook(id) || id === "G4.03" || id === "G5.06" || id === "H1.08";
export const directsEyes = (id: string) => eyesOnly(id) || id === "H1.14";

/** A different lean towards his cards may play the same line much later.
 * Only swallow the matching cue, including a newer touch before the line. */
export function alreadyAnswered(s: Readonly<ManState>, id: string, cue?: number) {
  const r = s.replies;
  return cue != null && !!r && (r.seen[id] === cue ||
    !!r.previous?.some(a => a.id === id && a.cue === cue));
}

// A receipt is not itself an instruction to move a hand. Sal has whole-body
// performances of his own, and Donnie can already be giving a touch back.
function remember(s: ManState, id: string, cue: number) {
  if (!Number.isFinite(cue)) return;
  const r: NonNullable<ManState["replies"]> = s.replies ??= { seen: {}, waiting: [] };
  if ((r.seen[id] ?? -1) >= cue) return;
  if (r.seen[id] != null) {
    const previous = r.previous ??= [];
    previous.push({ id, cue: r.seen[id]! });
    if (previous.length > 32) previous.shift();
  }
  r.seen[id] = cue;
  return r;
}

/** Vince takes the count from the very same accepted impacts as his catch.
 * A new hit supersedes a waiting glance, never a bet, grab or guard. */
export function notePeanut(s: ManState, e: ThingDone, hit: ShopSlice["peanutHit"], tick: number, k: number): boolean {
  if (!hit || e.man !== "Vince" || e.name !== "hands.peanut.vince" || e.happenedTick !== hit.tick) return false;
  if (s.replies) delete s.replies.late;
  const id = hit.count === 1 ? "C6.07" : hit.count === 2 ? "C6.09" : "C6.10";
  const r = remember(s, id, hit.tick);
  if (!r) return true;
  if (s.gesture?.event === e.name) delete s.gesture;
  r.waiting = r.waiting.filter(row => row.event !== e.name);
  // His third is already in the table's hands. He doesn't look up for it.
  if (hit.count < 3) r.waiting.push({ id, event: e.name, thing: hit.thing, cue: hit.tick, until: tick + 36 * k });
  return true;
}

export function notePhysical(s: ManState, man: ManName, e: ThingDone, tick: number, k: number, returning = false) {
  if (e.man !== man) return;
  if (s.clipperCue && (e.name !== s.clipperCue.event || e.happenedTick !== s.clipperCue.cue)) delete s.clipperCue;
  const cut = man === "Donnie" && e.name === "use.clippers.mullet.donnie" ? "G5.03" :
    man === "Sal" && e.name === "use.clippers.sides.sal" ? "G5.07" : null;
  if (cut && !returning && e.hand > 0 && e.happenedTick != null && e.tick === e.happenedTick + 1 && !s.clipperCue)
    s.clipperCue = { event: e.name, id: cut, cue: e.happenedTick, hand: e.hand };
  if (s.replies?.late && (s.replies.late.event !== e.name || s.replies.late.cue !== e.happenedTick)) delete s.replies.late;
  if (man === "Sal") {
    // The answer is drawn by Sal's normal action path. His words can come
    // much later. A direct game event has its own tick in place of a shop stamp.
    const id = e.name === "use.lighter.flame.sal" ? "C9.03" : e.name === "hands.fist.sal" ? "H1.04" : null;
    if (id) remember(s, id, e.happenedTick ?? e.tick);
    return;
  }
  const cue = e.happenedTick, id = directionFor(e.name);
  if (cue == null || !id || !(e.name.endsWith("." + man.toLowerCase()) || e.name === "temper." + man.toLowerCase() + ".2")) return;
  const pat = id === "H1.08" ? patContact(e) : undefined;
  // A scripted sibling with the same stamp can have queued the one
  // direction first. Complete its receipt without starting a second look.
  if (pat && s.replies?.seen[id] === cue) {
    const same = s.replies.waiting.find(row => row.id === id && row.cue === cue);
    if (same && !same.pat) same.pat = pat;
  }
  const r = remember(s, id, cue);
  if (!r || returning) return;
  // Repeated passes of the same tool during one stroke extend neither
  // its hold nor its recovery. A different touch waits its own turn.
  if (s.gesture?.event === e.name && !s.gesture.done) {
    if (s.gesture.since == null) s.gesture.until = tick + 96 * k;
    return;
  }
  const already = r.waiting.find(row => row.event === e.name);
  if (already) {
    already.cue = cue;
    already.until = tick + 96 * k;
    if (pat) already.pat = pat;
    else if (already.pat) delete already.pat;
  } else r.waiting.push({ id, event: e.name, cue, until: tick + 96 * k, ...(pat ? { pat } : {}) });
  if (man === "Vince" && e.hand > 0 && (id === "G3.15" || id === "G5.17")) {
    r.late = { event: e.name, id, cue, hand: e.hand, expired: false };
  }
}

// No random idle business halfway through a known reaction. Poker and
// actions that transfer a real object still have priority over this.
export const hasPhysical = (s: ManState) =>
  !!(s.gesture?.event && !s.gesture.done) || !!s.replies?.waiting.length;

/** The shop runs after the men. An event can already have claimed a hand
 * but still be waiting for a pose, or for the end of a poker move. */
export const handReplyPending = (s: Readonly<ManState>) =>
  !!(s.gesture?.event && !s.gesture.done && !eyesOnly(s.gesture.id)) ||
  !!s.replies?.waiting.some(g => !eyesOnly(g.id));
