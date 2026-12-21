import { beforeAll, expect, it } from "vitest";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { markShares } from "../../src/scenes/men/marks";
import { manInStream, streamRead, STREAM } from "../../src/shop/stream";
import { workingEnd } from "../../src/shop/things";
import { usePieces } from "../../src/shop/uses";
import { readTheList } from "../../src/sound/testing/listread";
import { cells, men, paidAim } from "../B15061/paid-aim";

beforeAll(async () => { await readTheList(); });

// One order and one finger pulse per phase/target, not a three-person sweep.
it.each(cells)("paid extinguisher on $man during $phase through thaw and redeal", cell => {
  const { man, phase } = cell;
  let check = "purchase/pickup", tick = -1;
  try {
    const rig = paidAim("extinguisher", cell);
    const { shop, w, tool, side, uid } = rig;
    const room = shop.engine().recovery;
    const heard = () => shop.heardByHands().filter(e => e.what.startsWith("extinguisher."));
    const hits = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use.extinguisher.blast."));
    const source = "thing:" + uid;
    check = "pin";
    const pin = w.tick;
    expect(w.hands[side].holds).toBe(uid);
    rig.trigger(true);
    rig.trigger(false);
    expect(heard()).toMatchObject([{ tick: pin, what: "extinguisher.pull_pin" }]);
    expect(w.sound.events.filter(e => e.id === "ext.pin")).toMatchObject([{ tick: pin, source }]);
    expect(room.room.extinguisherBlasting).toBe(false);
    expect(w.shop.blast).toBeNull();
    expect(hits()).toEqual([]);
    check = "stage/grip";
    tick = rig.advance();
    expect(w.shop.blast).toBeNull();
    const tank = { kind: tool.kind, ...w.hands.more[side].thing! };
    check = "horn reach";
    const line = streamRead(w, tank).find(r => r.man === man)!;
    expect(manInStream(w, tank)).toBe(man);
    expect(line.inside).toBe(true);
    expect(line.alongM).toBeGreaterThan(0);
    expect(line.alongM).toBeLessThan(STREAM.extinguisher.rangeM);
    expect(line.offDeg).toBeLessThan(STREAM.extinguisher.halfDeg);
    for (const m of men) expect(w.shop.marks[m].frostUntil).toBeNull();

    // The mechanical timer runs from input. The projected mark can linger
    // through a spoken answer, so measure its disappearance independently.
    const until = tick + Math.round(config.shop.frostThawSeconds * config.clock.tickHz);
    let thaw = -1, clear = -1;
    rig.monitor(() => {
      for (const m of men) {
        const actual = room.men[m].frostedUntilTick;
        const expected = m === man && w.tick < until ? until : null;
        const mark = w.shop.marks[m].frostUntil;
        const share = markShares(w, m, w.tick, config).frost;
        if (actual !== expected || (expected !== null && !(share > 0)) ||
            ((m !== man || clear >= 0) && (mark !== null || share !== 0)))
          throw Error(JSON.stringify({ m, now: w.tick, actual, expected, mark, share }));
        if (m === man && clear < 0 && mark === null) clear = w.tick;
      }
      if (w.tick === until) thaw = w.tick;
    });
    check = "discharge";
    rig.trigger(true);
    const since = w.tick;
    expect(since).toBe(tick + 1);
    expect(room.room.extinguisherBlasting).toBe(true);
    expect(w.shop.blastSources).toEqual([{ thing: uid, since, until: null }]);
    const foam: Vec3[] = [];
    usePieces(w, since, (name, x, y, z) => {
      if (name.startsWith("shop.extinguisher.blast.")) foam.push([x, y, z]);
    });
    expect(foam).toEqual([workingEnd(tool)!.at]);
    expect(hits()).toMatchObject([{ event: "use.extinguisher.blast." + man.toLowerCase(), dispatchedTick: tick }]);
    check = "release";
    rig.trigger(false);
    const released = w.tick;
    expect(room.room.extinguisherBlasting).toBe(false);
    expect(w.shop.blastSources).toEqual([{ thing: uid, since, until: released }]);
    expect(w.sound.events.filter(e => e.id === "ext.blast" && e.action !== "set")).toMatchObject([
      { tick, action: "play", source }, { tick: tick + 1, action: "stop", source },
    ]);
    check = "thaw/payout/redeal";
    const receipt = rig.finish(tick);
    expect(receipt.paid).toBeLessThan(pin);
    expect(heard()).toMatchObject([
      { tick: pin, what: "extinguisher.pull_pin" }, { tick, what: "extinguisher.squeeze" },
      { tick: tick + 1, what: "extinguisher.release" },
    ]);
    expect(hits()).toHaveLength(1);
    const [hit] = hits();
    expect(hit.givenTick).toBe(tick + 1);
    expect(thaw).toBe(until);
    expect(clear).toBeGreaterThanOrEqual(thaw);
    expect(w.shop.blast).toBeNull();
    console.log("foam", JSON.stringify({ ...receipt, pin, alongM: line.alongM, degrees: line.offDeg,
      since, released, horn: foam[0], dispatch: hit.dispatchedTick, given: hit.givenTick, thaw, clear }));
  } catch (error) {
    console.error("foam failure", JSON.stringify({ man, phase, check, tick }));
    throw error;
  }
});
