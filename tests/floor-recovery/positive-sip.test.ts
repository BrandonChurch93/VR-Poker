import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { clipSteps } from "../../src/scenes/donnie/built/played";
import { DONNIE } from "../../src/scenes/donnie/character";
import { makeManSystem } from "../../src/scenes/sal/puppet/system";
import { system } from "../../src/scenes/table";
import { MAN_SIP_L, stepDrinks } from "../../src/scenes/table/drinks";
import { stepLiquids } from "../../src/scenes/table/glass";
import { litresOf, lostByLean, mouthPointOf, stepPours } from "../../src/scenes/table/pour";
import { thingById } from "../../src/scenes/table/things";

const clock = clockNumbers(), k = clock.tickHz / clock.puppetStepHz;

// Force only the choice, not its start, variant, duration or next pick.
function seat(fill: number, hold = false) {
  const w = emptyWorld(config, 1987), ctx = { config, clock, random: createRandom(1987) };
  system.init(w, ctx);
  const actor = makeManSystem({ ...DONNIE, business: [{ action: "sip", weight: 1 }] }, {
    clipSteps,
    businessMayBegin: (_action, _state, t) => !hold || t > k,
    businessHeldUntil: () => 3 * k,
  });
  actor.init(w, ctx);
  const s = w.men.Donnie, g = thingById(w.things, "glass.Donnie")!;
  g.data.fill = fill;
  s.nextBusinessAt = k;
  const advance = (until: number) => {
    for (; w.tick < until; w.tick++) {
      stepDrinks(w, w.tick, clock.tickHz);
      actor.step(w, stillInputs(w.tick, config), w.tick, ctx);
    }
  };
  const schedule = () => [s.nextBusinessAt, s.lastVariant.sip,
    ctx.random.stream("donnie.business").save(), ctx.random.stream("donnie.variant").save()];
  advance(k);
  return { w, s, g, advance, schedule };
}

it.each([0, -1, NaN, Infinity])("skips fill %s without moving the next pick or variant stream", fill => {
  const full = seat(0.5), empty = seat(fill);
  expect(full.s.action).toBe("sip");
  expect(empty.schedule()).toEqual(full.schedule());
  expect(empty.s.action).toBe("idle");
});

it("uses the fill at release, not when the held sip was picked", () => {
  const full = seat(0.5, true), drained = seat(0.5, true);
  expect(drained.s.heldBusiness?.action).toBe("sip");
  drained.g.data.fill = 0;
  for (const player of [full, drained]) player.advance(2 * k);
  expect(full.s.action).toBe("sip");
  expect(drained.s.heldBusiness).toBeUndefined();
  expect(drained.schedule()).toEqual(full.schedule());
  expect(drained.s.action).toBe("idle");
});

it("finishes a fractional last sip, skips the next and drinks again after a bottle pour", () => {
  const { w, s, g, advance } = seat(MAN_SIP_L / litresOf("glass") / 2);
  expect(s.action).toBe("sip");
  const end = s.actionUntil, next = s.nextBusinessAt;
  advance(end - k);
  expect(g.data.fill).toBe(0);
  expect(g.data.manSip).toBe(k);
  expect(s.action).toBe("sip");
  advance(Math.ceil(next / k) * k);
  expect(s.action).toBe("idle");
  const b = thingById(w.things, "whiskey_bottle")!;
  b.q = [1, 0, 0, 0];
  const mouth = mouthPointOf(b);
  b.p = b.p.map((x, j) => x - mouth[j] + g.p[j] + (j === 1 ? 0.16 : 0)) as Vec3;
  const pick = Math.ceil(s.nextBusinessAt / k) * k;
  for (let i = 0; i < 40; i++) {
    stepLiquids(w.things, lostByLean);
    stepPours(w.things, w.tick, clock.tickHz);
    advance(w.tick + 1);
  }
  const poured = Number(g.data.fill);
  expect(poured * litresOf("glass")).toBeGreaterThan(MAN_SIP_L);
  advance(pick);
  expect(s.action).toBe("sip");
  expect(s.actionSince).toBe(pick);
  advance(s.actionUntil);
  expect((poured - Number(g.data.fill)) * litresOf("glass")).toBeCloseTo(MAN_SIP_L, 8);
});
