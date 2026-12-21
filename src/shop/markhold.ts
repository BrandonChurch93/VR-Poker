// A MARK ON A MAN LASTS THROUGH WHAT HE SAYS ABOUT IT (the lead's mail and the men's builder's measure, Dec 15,
// 2026: the fire ball at Vince on tick 413, his soot off on 891, his line G4.09 "sooty, he has not moved" said on
// ticks 1592 to 1671; the extinguisher: frost off on 711, G4.23 said on 737 to 787. "Ensure the mark actually
// persists while his associated reply is spoken, without unbounded lifetime.")
//
// THE RULE. The game's own state (src/shop/comeback.ts: frostedUntilTick, sootyUntilTick) is not touched: what a
// frosted or sooty man does and for how long is as it was. Only the DRAWN mark (world.shop.marks.<man>.frostUntil
// and sootUntil, which src/scenes/men/marks.ts fades to nothing over the config's length before that tick) is
// held:
//   1. put on, with his line about it not yet said this night: `until` is since + waitTicks + the fade's length,
//      so the mark is whole for waitTicks at the most while he has not answered;
//   2. on the tick his line of that moment is being said (world.talk.speaking, not cut): `until` is the line's end
//      tick + the fade's length: whole through the line, fading after it. One change, not one a tick;
//   3. his line about it already said this night (script/moments.json: "once" a night), or the mark put on again
//      after it: the game's own length, as before.
// The longest a drawn mark can stand: waitTicks + maxLineTicks + the fade's length after it was put on.
//
// THE MOMENTS, STATED by script/moments.json (block G4): the fire reaches Sal G4.m05, Vince G4.m06, Donnie G4.m07;
// the extinguisher hits Sal G4.m14, Vince G4.m15, Donnie G4.m16.
import type { SpokenLine } from "../core/world";
import type { ManName } from "../game/events";

export const MARK_HOLD = {
  /** How long a whole mark waits for his line: 30 s of ticks at 60 a second (the fire's line was measured 1,179 ticks after the fire). */
  waitTicks: 1800,
  /** No line holds the mark longer than this past its start. */
  maxLineTicks: 600,
} as const;

export type MarkKind = "frost" | "soot";

export const MARK_MOMENTS: Readonly<Record<MarkKind, Readonly<Record<ManName, string>>>> = {
  soot: { Sal: "G4.m05", Vince: "G4.m06", Donnie: "G4.m07" },
  frost: { Sal: "G4.m14", Vince: "G4.m15", Donnie: "G4.m16" },
};

/** One man's one mark as the shop keeps it for the drawer. */
export interface MarkHeld {
  /** The game's own end tick when the hold last saw the mark put on; null with none seen. */
  base: number | null;
  /** The tick it was put on. */
  since: number;
  /** The end tick the drawer is given; null with no mark. */
  until: number | null;
  /** "wait": his line has not come; "line": it is being or has been said for this mark; "none": no line is waited for. */
  line: "wait" | "line" | "none";
}

export const newMarkHeld = (): MarkHeld => ({ base: null, since: 0, until: null, line: "none" });

export const clearMarkHeld = (h: MarkHeld): void => {
  h.base = null;
  h.since = 0;
  h.until = null;
  h.line = "none";
};

/**
 * One tick of one man's one mark. `base` is the game's own end tick (null: none, or it has run out), `fadeTicks`
 * the config's length of that mark in ticks, `speaking` world.talk.speaking, `saidThisNight` the moments whose line
 * the shop has seen said this night (this adds the moment when it sees the line). Gives the end tick for the drawer.
 */
export const markHeldStep = (h: MarkHeld, kind: MarkKind, man: ManName, base: number | null, tick: number, fadeTicks: number, speaking: readonly SpokenLine[], saidThisNight: Set<string>, silentApplication = false): number | null => {
  const moment = MARK_MOMENTS[kind][man];
  if (base !== null && base !== h.base) {
    // Put on, or put on again.
    h.base = base;
    h.since = base - fadeTicks;
    // Silence belongs to this application only; it never spends a later line.
    if (silentApplication || saidThisNight.has(moment)) {
      h.line = "none";
      h.until = base;
    } else {
      h.line = "wait";
      h.until = h.since + MARK_HOLD.waitTicks + fadeTicks;
    }
  } else if (base === null && h.base !== null) {
    // The game's own mark is over. Taken off before its time (a new night, a reset): the drawn one goes with it.
    if (tick < h.base) clearMarkHeld(h);
    else h.base = null;
  }
  if (h.until === null) return null;
  if (h.line !== "none") {
    for (let i = 0; i < speaking.length; i++) {
      const l = speaking[i]!;
      if (l.speaker !== man || l.momentId !== moment || l.what !== "line") continue;
      saidThisNight.add(moment);
      const end = l.cutTick !== null ? l.cutTick : Math.min(l.endTick, l.startTick + MARK_HOLD.maxLineTicks);
      h.line = "line";
      h.until = Math.max(end + fadeTicks, h.base ?? 0);
      break;
    }
  }
  if (tick >= h.until) {
    const base0 = h.base;
    clearMarkHeld(h);
    h.base = base0;
    return null;
  }
  return h.until;
};
