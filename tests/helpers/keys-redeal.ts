import { expect } from "vitest";
import type { Quat, ThingHappening, Vec3, World } from "../../src/core/world";
import { placeOf } from "../../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";

const deck = placeOf("deck").at;
const atDeck = (p: Vec3) => Math.hypot(p[0] - deck[0], p[2] - deck[1]) < 0.03;
const distance = (p: Vec3, q: Vec3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
const degrees = (a: Quat, b: Quat) => {
  const dot = Math.abs(a[0]*b[0] + a[1]*b[1] + a[2]*b[2] + a[3]*b[3]);
  return 360 / Math.PI * Math.acos(Math.min(1, dot));
};

// The game says deal_done before the cards actually leave the deck. Observe the
// first trip to each row and the preceding pose, not just the game's event list.
// The mouse bench has no puppets. With Sal seated the visible sweep can finish
// later than the table's logical one, and it is the visible one that must wait.
export const watchRedeal = (mode: "held" | "laid") => {
  const prev = new Map<string, {
    p: Vec3; q: Quat; spot: unknown; moving: boolean; held: boolean; seat: unknown; slot: unknown;
  }>();
  const swept = new Set<string>();
  const dealt = new Map<string, ThingHappening>();
  let stake = 0, matches = 0, ties = 0, tie = -1, shuffle = -1, deal = -1, next = -1;
  let start = -1, finish = -1, touch = -1, release = -1, firstMove = -1, settled = -1;
  let step = 0, turn = 0;
  const tick = (w: World) => {
    const now = w.tick;
    for (const h of w.game.happenings) {
      if (h.kind === "keys_staked") stake++;
      if (h.kind === "keys_matched") matches++;
      if (h.kind === "keys_hand_tied") {
        ties++;
        tie = now;
        const before = [...prev.values()];
        expect(before.filter(b => b.held)).toHaveLength(mode === "held" ? 5 : 0);
        expect(before.filter(b => b.seat === "You" && b.spot === "row" && !b.moving && !b.held)).toHaveLength(mode === "laid" ? 5 : 0);
        expect(before.filter(b => b.spot !== "deck")).toHaveLength(26);
      }
      if (tie >= 0 && next < 0) {
        if (h.kind === "shuffle_started") shuffle = now;
        if (h.kind === "deal_done") deal = now;
        if (h.kind === "hand_ended" || h.kind === "ante_paid" || h.kind === "hand_started")
          throw Error("The tied hand restarted or paid another ante at " + now);
      }
    }
    if (!stake || next >= 0) return;
    const cards = w.things.list.filter(c => c.kind === "card");
    if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52) throw Error("Incomplete deck at " + now);
    if (tie >= 0 && shuffle < 0 && w.men.Sal.action === "gather the cards") {
      start = w.men.Sal.actionSince;
      finish = w.men.Sal.actionUntil;
    }
    // "dealt" exists for exactly the tick that writes the path. mvKind can still
    // say "deal" hundreds of ticks later, when Sal puts his fan down to lean back.
    const issues = deal < 0 ? [] : w.things.happened.filter(h => h.what === "dealt");
    let matched = 0;
    let allIn = true;
    for (const c of cards) {
      const b = prev.get(c.id);
      const drawn = mode === "laid" && tie >= 0 ? drawnOnMove(w, c, now) : null;
      const { p, q } = drawn && !drawn.hidden ? drawn : c;
      const { spot, path, mvKind, mvSeat, mvAlone } = c.data;
      if (tie >= 0 && !b) throw Error("New card at the tie: " + c.id);
      if (tie >= 0 && b) {
        if (spot !== "deck" || path || c.heldBy !== null || !atDeck(p)) allIn = false;
        if (shuffle < 0) {
          const delta = distance(p, b.p);
          step = Math.max(step, delta);
          turn = Math.max(turn, degrees(q, b.q));
          if (delta > 0.00005 && firstMove < 0) firstMove = now;
          if (mode === "laid" && mvKind === "gather") {
            const on = stepsOnMove(w.things.list, c);
            if (mvSeat !== "Sal" || mvAlone || on?.alone) throw Error("Unaccompanied sweep at " + now);
            if (on) {
              swept.add(c.id);
              touch = on.steps.touch;
              release = on.steps.letGo;
            }
          }
        }
        if (deal >= 0 && spot === "row" && b.spot !== "row") {
          const event = issues.find(h => h.id === c.id);
          const prior = dealt.get(c.id);
          if (prior) {
            // A previously dealt fan may return to its own row, never as a second deal.
            if (event || b.spot !== "fan" || b.moving || path || b.seat !== prior.seat ||
                b.slot !== prior.slot || c.data.seat !== prior.seat || c.data.slot !== prior.slot)
              throw Error("Unexpected return to a row: " + c.id + " at " + now);
          } else {
            if (b.spot !== "deck" || b.moving || b.held || !atDeck(b.p) || !path)
              throw Error("Not dealt from the deck: " + c.id + " at " + now);
            if (!event || event.draw !== false || event.seat !== c.data.seat || event.slot !== c.data.slot)
              throw Error("Missing or wrong redeal event: " + c.id + " at " + now);
            dealt.set(c.id, event);
            matched++;
          }
        }
      }
      prev.set(c.id, { p: [...p], q: [...q], spot, moving: !!path, held: c.heldBy !== null, seat: c.data.seat, slot: c.data.slot });
    }
    if (matched !== issues.length) throw Error("Unmatched or duplicate deal at " + now);
    if (tie < 0) return;
    if (allIn && settled < 0) settled = now;
    if (now === shuffle || now === deal) expect(allIn, "deck at shuffle and before redeal").toBe(true);
    if (deal >= 0 && w.game.pending?.actor === "You" && ["turn", "draw"].includes(w.game.pending.what)) next = now;
  };
  const check = () => {
    expect([stake, matches, ties]).toEqual([1, 3, 1]);
    expect(tie).toBeGreaterThan(0);
    expect(firstMove).toBeGreaterThan(tie);
    expect(settled).toBeGreaterThan(firstMove);
    expect(shuffle).toBeGreaterThan(settled);
    expect(deal).toBeGreaterThan(shuffle);
    expect(next).toBeGreaterThan(deal);
    expect(dealt.size).toBe(20);
    for (const seat of ["You", "Vince", "Sal", "Donnie"]) {
      expect([...dealt.values()].filter(h => h.seat === seat).map(h => h.slot).sort()).toEqual([0, 1, 2, 3, 4]);
    }
    expect(step).toBeLessThanOrEqual(0.05 + 1e-8);
    expect(turn).toBeLessThanOrEqual(15 + 1e-5);
    if (mode === "laid") {
      expect(swept.size).toBe(26);
      expect(start).toBeGreaterThanOrEqual(tie);
      expect(touch).toBeGreaterThan(start);
      expect(firstMove).toBeGreaterThanOrEqual(touch);
      expect(release).toBeGreaterThan(touch);
      expect(settled).toBeGreaterThan(release);
      expect(finish).toBeGreaterThan(release);
      expect(shuffle).toBeGreaterThanOrEqual(finish);
    }
    return tie;
  };
  return { tick, check, waiting: () => tie >= 0 && next < 0 ? tie : -1 };
};
