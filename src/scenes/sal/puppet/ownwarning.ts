import type { SpokenLine, World } from "../../../core/world";
import type { ManName } from "../../../game/events";
import { SHOP_EVENTS } from "../../../talk/data";

const moments = new Map(SHOP_EVENTS.filter(e => e.temper > 0 && e.moment).map(e => [e.event, e.moment]));

// 001 §5.6. Sal lets the remark sit; Vince holds your eyes the longest;
// Donnie gives you a shorter beat before going back to what he was doing.
const seconds = { Sal: 0.8, Vince: 1, Donnie: 0.6 };
type Turn = { target: string; until: number; variant: number };
type Beat = { event: string; tick: number; end: number; until: number; turn?: Turn };

/** One per puppet. A warning owns no action, line or timer in the game.
 * Only the natural player look can be held; never turn away from a direction
 * to manufacture it. Delayed speech has its incident's stamp, not its start. */
export function ownWarning(me: ManName) {
  const beats = new WeakMap<World, Beat>();
  return {
    reset(w: World) { beats.delete(w); },
    step(w: World, t: number, hz: number, mine: SpokenLine | undefined, toPlayer: boolean, free: boolean) {
      const r = w.shop.ownWarning?.[me];
      const s = w.men[me];
      let beat = beats.get(w);
      if (!r || s.temper !== 2 || w.game.over || w.game.view?.nightOver) {
        if (beat) beats.delete(w);
        return;
      }
      if (!beat || beat.tick !== r.tick || beat.event !== r.event) {
        if (beat) beats.delete(w);
        if (!mine || mine.what !== "line" || mine.setOffTick !== r.tick || mine.momentId !== moments.get(r.event) ||
            !toPlayer || mine.lineId === "H1.14" || mine.cutTick !== null) return;
        beat = { event: r.event, tick: r.tick, end: mine.endTick, until: mine.endTick + Math.round(seconds[me] * hz) };
        beats.set(w, beat);
      }
      // Never reacquire a cancelled or spent hold from a persistent receipt.
      if (!beat.until) return;
      if (t < beat.end && mine?.setOffTick === beat.tick && mine.cutTick === null) return;
      if (t < beat.end || mine || !free || s.lookAt !== "You") {
        beat.until = 0;
        return;
      }
      if (t >= beat.until) {
        beat.until = 0;
        return beat.turn ? beat : undefined;
      }
      return beat;
    },
  };
}
