// Joined engine, actual payout gap and paid darts. The drop positions,
// pickup receipts and pending mouse inputs are fixtures, not a reach film.
import { expect, it } from "vitest";
import { sessionInputs } from "../../src/capture/headset";
import { desktopEyesInput } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource, readHeadsetFrame, type HeadsetFrame } from "../../src/core/headset";
import { stillInputs, type Quat, type Thing } from "../../src/core/world";
import { isBrokenVessel } from "../../src/scenes/table/brokendraw";
import { halfOf, letFly } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

it("waits for observed clearance and respects each pending dart reach at payout", async () => {
  await readTheList();
  const night = startNight({ preset: "night.later", autoplay: true, byHands: false,
    script: [{ tick: 30, presses: ["shop.buy:darts"] }] });
  const e = night.engine, w = e.world;
  const stock = (id: string) => w.things.list.find(t => t.id === id)!;
  const bottle = stock("whiskey_bottle"), lighter = stock("lighter");
  const rest = stillInputs(0, config), [x, y, z] = rest.head.p;
  const away: Quat = [0, 1, 0, 0], toward: Quat = [0, 0, 0, 1];
  const read = (q: Quat | null) => readHeadsetFrame({
    getViewerPose: () => q && ({ transform: { position: { x, y, z },
      orientation: { x: q[0], y: q[1], z: q[2], w: q[3] } } }),
  }, [], {});
  let frame: HeadsetFrame | null = read(away);
  const session = sessionInputs(headsetSource(() => frame, rest), () => frame);
  const paid: number[] = [];
  let ended = false;
  const step = () => {
    e.step(1);
    for (const h of w.game.happenings) {
      if (h.kind === "money_spent" && h.what === "darts") paid.push(h.dollars);
      if (h.kind === "hand_ended") ended = true;
    }
  };
  while (w.tick < 120) step();
  // Drop the stock bottle off the felt. The solver owns the impact,
  // break, final rest, spill and three-second wait.
  bottle.p = [1.65, 1.05, -0.5];
  letFly(bottle, [0, -1, 0]);
  night.setSource(session);
  while (!ended && !w.game.over && w.tick < 15000) step();
  expect(ended).toBe(true);
  expect(paid).toEqual([20]);
  expect(w.game.view?.handNumber).toBeGreaterThan(0);
  expect(w.game.view?.stage).toBe("none");
  expect(bottle.where).toBe("shards");
  expect(w.tick - Number(bottle.data.brokeTick)).toBeGreaterThan(3 * config.clock.tickHz);
  const darts = w.things.list.filter(t => t.kind === "dart" && typeof t.data.bought === "string");
  expect(darts.map(d => d.where)).toEqual(["table", "table", "table"]);
  const [left, right, spare] = darts;
  const floor = (t: Thing, px: number, taken = true) => {
    t.p = [px, halfOf(t), -0.4];
    t.where = "floor";
    t.data.on = "floor";
    if (taken) t.data.takenTick = w.tick - 1;
    expect(t.asleep && t.heldBy === null).toBe(true);
  };
  floor(spare, 1.9, false);
  const trace: unknown[] = [];
  const check = (name: string) => {
    expect(w.game.view?.stage).toBe("none");
    step();
    trace.push([name, w.tick - 1, bottle.where, lighter.where, ...darts.map(d => d.where)]);
  };
  const keep = (name: string) => {
    check(name);
    expect.soft([bottle.where, isBrokenVessel(bottle), spare.where], name).toEqual(["shards", true, "floor"]);
  };
  frame = read(null);
  keep("missing");
  expect(e.lastInputs?.xrViewerGap).toBe(true);
  expect(e.lastInputs?.head.q).toEqual(away);
  expect(w.hands.head.q).toEqual(away);
  frame = read([0, 2, 0, 0]);
  keep("repaired");
  expect(e.lastInputs?.xrViewerGap).toBe(true);
  frame = { ...read(away), viewerGapSerial: 1 };
  keep("missed callback");
  expect(e.lastInputs?.xrViewerGap).toBe(true);
  floor(lighter, -1.7);
  session.endSession(e.lastInputs);
  frame = null;
  keep("handover");
  expect(e.lastInputs?.xrHandoverAt).toBe(w.tick - 1);
  expect.soft(lighter.where, "unobserved stock lighter").toBe("floor");
  // Replay the live fade's frozen input shape (capture/api.ts); the
  // sample tick is new but its handover marker still names the old tick.
  const frozen = e.lastInputs!;
  night.setSource({ name: "mouse", at: tick => ({
    ...desktopEyesInput(frozen, tick, 1280, 720, false), tick, presses: [],
  }) });
  keep("fade replay");
  expect(e.lastInputs?.xrHandoverAt).toBe(w.tick - 2);
  expect.soft(lighter.where).toBe("floor");
  night.setSource(session);
  frame = read(toward);
  keep("looking");
  expect(e.lastInputs?.xrViewerGap).toBeUndefined();
  expect.soft(lighter.where).toBe("floor");
  frame = read(away);
  check("observed away");
  expect(e.lastInputs?.xrViewerGap).toBeUndefined();
  expect.soft([bottle.where, isBrokenVessel(bottle), lighter.where]).toEqual(["away", false, "away"]);
  floor(left, -1.3);
  floor(right, 1.3);
  const pending = (l: boolean, r: boolean) => {
    night.setSource({ name: "mouse", at(tick) {
      const input = stillInputs(tick, config);
      input.head.q = away;
      if (l) input.hands.left.pendingPickup = left.id;
      if (r) input.hands.right.pendingPickup = right.id;
      return input;
    } });
    check("pending " + Number(l) + Number(r));
  };
  // No pickup stamps yet on the spare; the two claims begin before
  // their first out-of-view sample.
  pending(true, true);
  expect.soft(darts.map(d => d.where)).toEqual(["floor", "floor", "floor"]);
  pending(false, true);
  expect.soft(darts.map(d => d.where)).toEqual(["away", "floor", "floor"]);
  pending(false, false);
  expect(darts.map(d => d.where)).toEqual(["away", "away", "floor"]);
  expect(paid).toEqual([20]);
  console.log("B15299", JSON.stringify({ paid, broke: bottle.data.brokeTick, trace }));
});
