import type { SoundEvent, World } from "../core/world";
import { dealsCards } from "../core/dealerwork";

// B14728. The log names the beginning of the shop phase, not necessarily
// the first reach of Sal's arm. Keep the latter on the live player alone.
export function liveReach() {
  type Night = Readonly<World>;
  const seen = new WeakSet<SoundEvent>();
  const loading = new WeakSet<SoundEvent>();
  let pending: { row: SoundEvent; uid: string; log: SoundEvent[]; index: number; checkDraw: boolean; first?: number; sent?: SoundEvent } | null = null;

  function active(w: Night, uid: string) {
    const serve = w.shop.serve;
    return !w.game.over && !w.game.view?.nightOver && serve?.phase === "reaching_under" && serve.uid === uid &&
      !w.game.happenings.some(event => event.kind === "player_left");
  }

  function take(row: SoundEvent, w: Night) {
    if (row.id !== "shop.under" || row.source !== "Sal" || row.action !== "play" || row.key !== null) return false;
    if (seen.has(row)) return true;
    // No stepped body: leave the sound of a shop alone on its own clock.
    if (w.mode === "capture" || !w.men.Sal.from.length) return false;
    seen.add(row);
    const serve = w.shop.serve;
    // Never attach a historical row reread on return to a newer order.
    if (serve && serve.since === row.tick + 1 && active(w, serve.uid)) {
      const log = w.sound.events;
      // B14741. nextStepTick is the earliest attempt, not a promise. Only a
      // due draw needs a look at the next step. Null is a known unscheduled
      // input; an absent clock (or no game) tells us nothing about the arm.
      const due = w.game.nextStepTick;
      const original = w.tick <= row.tick + 1;
      const known = original && w.game.started && (due === null || Number.isSafeInteger(due));
      const checkDraw = known && w.game.pending?.what === "draw" && typeof due === "number" && due <= row.tick + 1;
      pending = { row, uid: serve.uid, log, index: log.lastIndexOf(row), checkDraw };
      if (known && !checkDraw) pending.first = row.tick + 1;
    }
    return true;
  }

  function follow(w: Night, displayedTick: number) {
    if (!pending) return;
    if (pending.log !== w.sound.events || pending.log[pending.index] !== pending.row || !active(w, pending.uid)) {
      pending = null;
      return;
    }
    if (pending.first !== undefined) return;
    const sal = w.men.Sal;
    if (sal.action === "serve" && sal.args[0] === pending.uid) {
      pending.first = sal.actionSince;
    } else if (pending.checkDraw && displayedTick > pending.row.tick + 1) {
      pending.checkDraw = false;
      // The game can defer a due draw or the hand can stand pat. Only
      // confirmed dealer work keeps the cue waiting for the matching arm.
      if (!dealsCards(sal) && !sal.inbox.some(r => r.must && dealsCards(r)) && !sal.queue.some(dealsCards))
        pending.first = pending.row.tick + 1;
    }
  }

  return {
    take,
    // The men and shop have both stepped. A grouped draw may miss the
    // entire first stroke (the next action can cut it before sync).
    step(w: Night) {
      const log = w.sound.events;
      for (let i = log.length - 1; i >= 0 && log[i].tick === w.tick; i--) take(log[i], w);
      follow(w, w.tick + 1);
    },
    ready(w: Night) {
      follow(w, w.tick);
      if (!pending || pending.sent || pending.first === undefined) return;
      // The row in the world stays untouched. Measure normal one-shot
      // lateness from the arm on this private copy, not the intervening deal.
      const row = { ...pending.row, tick: pending.first - 1 };
      loading.add(row);
      pending.sent = row;
      return row;
    },
    cancelled(row: SoundEvent, w: Night) {
      // A later purchase can reuse the same uid. follow() has checked the
      // log, order and leave state on every step, even between two draws.
      return loading.has(row) && (pending?.sent !== row || !active(w, pending.uid));
    },
    leave() { pending = null; },
  };
}
