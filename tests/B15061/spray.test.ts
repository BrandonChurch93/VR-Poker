import { beforeAll, expect, it } from "vitest";
import { config } from "../../src/core/config";
import { markShares } from "../../src/scenes/men/marks";
import { manInStream, streamRead, STREAM } from "../../src/shop/stream";
import { readTheList } from "../../src/sound/testing/listread";
import { cells, men, paidAim } from "./paid-aim";

beforeAll(async () => { await readTheList(); });

it.each(cells)("paid hairspray on $man during $phase through drying and redeal", cell => {
  const { man, phase } = cell;
  let check = "purchase/pickup", tick = -1;
  try {
    const rig = paidAim("hairspray", cell);
    const { w, shop, uid, side, tool } = rig;
    check = "stage/grip";
    tick = rig.advance();
    const can = { kind: tool.kind, ...w.hands.more[side].thing! };
    const line = streamRead(w, can).find(r => r.man === man)!;
    check = "nozzle reach";
    expect(manInStream(w, can)).toBe(man);
    expect(line.inside).toBe(true);
    expect(line.alongM).toBeGreaterThan(0);
    expect(line.alongM).toBeLessThan(STREAM.hairspray.rangeM);
    expect(line.offDeg).toBeLessThan(STREAM.hairspray.halfDeg);
    for (const m of men) expect(w.shop.marks[m].wetUntil).toBeNull();
    const span = Math.round(config.shop.dryOffSeconds * config.clock.tickHz);
    const until = tick + span;
    let dried = -1;
    rig.monitor(() => {
      for (const m of men) {
        const expected = m === man && w.tick < until ? until : null;
        const internal = shop.engine().recovery.men[m].wetUntilTick;
        const projected = w.shop.marks[m].wetUntil;
        const wet = markShares(w, m, w.tick, config).wet;
        if (internal !== expected || projected !== expected || wet !== (expected ? (until - w.tick) / span : 0))
          throw Error(JSON.stringify({ m, now: w.tick, expected, internal, projected, wet }));
      }
      if (w.tick === until) dried = w.tick;
    });
    check = "physical burst and wetness";
    rig.trigger(true);
    expect(w.sound.events.filter(e => e.id === "spray.burst"))
      .toMatchObject([{ tick, source: "thing:" + uid, action: "play" }]);
    expect(markShares(w, man, tick, config).wet).toBe(1);
    rig.trigger(false);
    const hits = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use.hairspray."));
    expect(hits()).toMatchObject([{ event: "use.hairspray.spray." + man.toLowerCase(), dispatchedTick: tick }]);
    check = "recovery/payout/redeal";
    const receipt = rig.finish(tick);
    expect(dried).toBe(until);
    expect(hits()).toHaveLength(1);
    const [hit] = hits();
    expect(hit.givenTick).toBe(tick + 1);
    console.log("spray", JSON.stringify({ ...receipt, alongM: line.alongM, degrees: line.offDeg,
      dispatch: hit.dispatchedTick, given: hit.givenTick, dried }));
  } catch (error) {
    console.error("spray failure", JSON.stringify({ man, phase, check, tick }));
    throw error;
  }
});
