import type { SoundEvent, World } from "../core/world";

// B14728. The log names the beginning of the shop phase, not necessarily
// the first reach of Sal's arm. Keep the latter on the live player alone.
export function liveReach() {
  type Night = Readonly<World>;
  const seen = new WeakSet<SoundEvent>();
  const loading = new WeakMap<SoundEvent, string>();
  let pending: { row: SoundEvent; uid: string; log: SoundEvent[]; index: number; first?: number } | null = null;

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
      pending = { row, uid: serve.uid, log, index: log.lastIndexOf(row) };
    }
    return true;
  }

  function follow(w: Night) {
    if (!pending) return;
    if (pending.log !== w.sound.events || pending.log[pending.index] !== pending.row || !active(w, pending.uid)) {
      pending = null;
      return;
    }
    const sal = w.men.Sal;
    if (sal.action === "serve" && sal.args[0] === pending.uid) pending.first ??= sal.actionSince;
  }

  return {
    take,
    // The men and shop have both stepped. A grouped draw may miss the
    // entire first stroke (the next action can cut it before sync).
    step(w: Night) {
      const log = w.sound.events;
      for (let i = log.length - 1; i >= 0 && log[i].tick === w.tick; i--) take(log[i], w);
      follow(w);
    },
    ready(w: Night) {
      follow(w);
      if (!pending || pending.first === undefined) return;
      // The row in the world stays untouched. Measure normal one-shot
      // lateness from the arm on this private copy, not the intervening deal.
      const row = { ...pending.row, tick: pending.first - 1 };
      loading.set(row, pending.uid);
      pending = null;
      return row;
    },
    cancelled(row: SoundEvent, w: Night) {
      const uid = loading.get(row);
      return uid !== undefined && !active(w, uid);
    },
    leave() { pending = null; },
  };
}
