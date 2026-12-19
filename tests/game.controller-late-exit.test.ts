import { expect, it } from "vitest";
import { tableLine } from "../src/capture/pagewords";
import { config } from "../src/core/config";
import { cardsOf, placeOf } from "../src/scenes/table";
import { dealCounts, DEAL_ID } from "../src/sound/deal";
import { swapExitControllers } from "./swap-exit-controllers";

// Published world ticks. One replacement, already scheduled at 3137. The last
// stationary sample is 3149, not 3148 (pathT0). Card.33 hits felt at 3173.
const [x, z] = placeOf("deck").at;
it.each([3137, 3138, 3149, 3150, 3151, 3166, 3175, 3181, 3191])(
  "physical watch exit %i: cancel only the unlaunched delayed draw and its sound", exit => {
    const keep = exit >= 3150;
    let left = 0, queue = 0, stalePath = 0, staleSeat = 0, departed = 0, settled = 0;
    let checked = 0, pendingTicks = 0, start = 0, end = 0, stuck = 0;
    const sounds: number[] = [], refunds: number[] = [];
    const replay = swapExitControllers(true, w => {
      const t = w.tick, cards = cardsOf(w.things);
      if (cards.length !== 52 || new Set(cards.map(c => c.id)).size !== 52) throw Error("deck at " + t);
      checked++;
      if (t < 3135) return;
      const c = cards.find(c => c.id === "card.33")!, d = dealCounts(w);
      if (t === 3135) {
        expect(w.things.waitingSwap).toMatchObject({ since: 2913, dealt: null });
        expect(d).toMatchObject({ sounds: 21, waiting: 0 });
      }
      if (t === 3137 && exit > t) expect(c.data).toMatchObject({ path: true, pathT0: 3148, pathFly: 24, pathSlide: 17 });
      if (t === exit) expect(w.hands.presses).toContain("watch.leave");
      for (const e of w.game.happenings) if (e.kind === "player_left") {
        left = t;
        refunds.push(e.givenBack ?? 0, e.dollars);
      }
      if (c.p[0] !== x || c.p[2] !== z) departed ||= t;
      if (departed && c.asleep && !c.data.path && c.where === "table") settled ||= t;
      if (left && w.things.waitingSwap) queue ||= t;
      if (left && !keep) {
        if (c.data.path) stalePath ||= t;
        if (c.data.spot !== "deck" || c.data.seat || c.owner) staleSeat ||= t;
      }
      if (left && d.waiting) { pendingTicks += d.waiting; start ||= t; end = t; }
      if (t === exit || t === 3999) {
        const note = tableLine(w, config.game.stackValue);
        expect(note).toContain(", over | ");
        expect(/\b(?:10|[2-9JQKA])[cdhs]\b/.test(note), note).toBe(keep && settled !== 0);
      }
      if (t === 3999) {
        stuck = d.waiting + Number(!!c.data.path);
        for (const s of w.sound.events) if (s.id === DEAL_ID && s.action === "play" && s.tick >= 3135) sounds.push(s.tick + 1);
      }
    }, { dwell: exit - 3136, stop: 3999 });
    const result = {queue, stalePath, staleSeat, departed, settled, pendingTicks, start, end, sounds, stuck};

    expect(checked).toBe(3999);
    expect(replay.skipped).toEqual([]);
    expect(replay.prefix).toBe("c946ce91b35202b650be06dd745284b4cb155fbfd50746dc90aa932c349fdf0e");
    expect(left).toBe(exit);
    expect(refunds).toEqual([10,190]);
    const pending = keep && exit < 3179;
    expect(result).toEqual({
      queue: 0, stalePath: 0, staleSeat: 0, departed: keep ? 3150 : 0, settled: keep ? 3190 : 0,
      pendingTicks: pending ? 3179 - exit : 0, start: pending ? exit : 0, end: pending ? 3178 : 0,
      sounds: keep ? [3179] : [], stuck: 0,
    });
  }, 90_000,
);
