// One isolated, already-purchased dart; no game, ball, input tape, draw or seed search.
// The order and hand samples are fixtures. Grip, release, free flight, hearing,
// catch, business selection and the read of the drawn hand use production code.
import { test } from "node:test";
import assert from "node:assert/strict";
import { config, clockNumbers } from "../../src/core/config";
import { createRandom, type StreamState } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { releaseHold } from "../../src/hands/release";
import { linePoseAt } from "../../src/scenes/men/lineplay";
import { sayTaken } from "../../src/scenes/table/acts";
import { stepBought } from "../../src/scenes/table/bought";
import { TABLE } from "../../src/scenes/table/layout";
import { hold, release, throwOf } from "../../src/scenes/table/queries";
import { headsOf, letFly, makeThing, MEN_SOLIDS, radiusOf, stepFreeThings } from "../../src/scenes/table/things";
import { system as vince } from "../../src/scenes/vince/index";
import { orderUid } from "../../src/shop/buying";
import { getShopItem } from "../../src/shop/catalog";
import { CATCH } from "../../src/shop/stuck";
import { shopSystem } from "../../src/shop/system";

const clock = clockNumbers(), k = clock.tickHz / clock.puppetStepHz;
const T = 2 * k, pick = T - 1, uid = orderUid(1), cuffs = "shoot his cuffs";
const post = MEN_SOLIDS.find(m => m.name === "Vince")!;
const span = Math.round(CATCH.holdSeconds * clock.tickHz);
const cases = [
  "impact now", "next tick", "last tick", "release now", "receding", "near miss",
  "outside", "spent", "dropped then knocked", "missing head", "jacket", "already started", "stale",
] as const;

for (const name of cases) test(name, () => {
  const w = emptyWorld(config, config.seed), shop = shopSystem();
  const random = createRandom(w.seed), ctx = { config, clock, random };
  vince.init(w, ctx);
  shop.init(w, ctx);
  const paid = shop.engine().buying;
  paid.boughtThisNight.add("darts");
  paid.purchaseHistory.push({ itemId: "darts", uid, priceDollars: getShopItem("darts").price, tick: 0 });
  paid.looseItems.push({ uid, itemId: "darts", spawnedAtTick: 0, inView: true,
    onTable: true, confiscatedByVince: false, broken: false, flags: {} });
  const hand = w.hands.left, more = w.hands.more.left, s = w.men.Vince;
  const dart = makeThing(w.things, "dart", [0, TABLE.feltY, 0],
    { id: uid, owner: "You", data: { bought: uid, item: "darts" } });
  const drop = name === "dropped then knocked", jacket = name === "jacket";
  const active = name === "already started", decision = active ? T - k : T;
  const launch = name === "release now" ? pick : pick - 2;
  const target = name === "impact now" ? pick : name === "next tick" ? T :
    name === "outside" ? T + k : T + k - 1;
  const speed = 6, reach = post.r + radiusOf(dart);
  // Halfway into the target tick at the nominal speed. Only an actual
  // table row below proves timing; no hit is supplied for the positives.
  const from: Vec3 = [post.x + reach + (target - launch + 0.5 - Number(drop)) * speed / clock.tickHz,
    TABLE.feltY + 0.14, post.z + (name === "near miss" ? reach + 0.005 : 0)];
  const velocity: Vec3 = [name === "receding" ? speed : -speed, 0, 0];
  // Choose one action, not a seed. The real weighted pick and subsequent
  // wait still consume the real stream. Compare to exactly two draws.
  const words: StreamState = [jacket ? 0x80000000 : 0x10000000, 100, 211, 22];
  const business = random.stream("vince.business"), variant = random.stream("vince.variant");
  const reference = createRandom(w.seed).stream("vince.business");
  reference.load(words);
  reference.next();
  reference.next();
  business.load(words);
  const before = variant.save();
  s.nextBusinessAt = decision;
  let action = "", since = -1, impact = -1, held = 0, poses = 0;
  const events: string[] = [];
  const positive = ["impact now", "next tick", "last tick", "release now"].includes(name);
  const miss = name === "receding" || name === "near miss";
  const end = positive ? target + span : miss ? T + k + 2 : target;
  for (let tick = 0; tick <= end; tick++) {
    w.tick = tick;
    w.things.happened = [];
    stepBought(w, tick, clock);
    if (tick === launch - 1) {
      assert.ok(w.shop.bought.some(b => b.uid === uid && b.item === "darts"));
      hand.holds = uid;
      hand.tracked = true;
      more.grabbedAt = tick;
      assert.ok(hold(w.things, uid, "left", { p: from, q: [0, 0, 0, 1] }));
      sayTaken(w.things, uid, tick);
      assert.equal(dart.data.takenTick, tick);
    }
    if (tick === launch) {
      more.v = drop ? [0, 0, 0] : velocity;
      const shot = throwOf(undefined, more.v);
      releaseHold(hand, more, tick);
      release(w.things, uid, shot.v, [0, 0, 0], headsOf(w.men), tick);
      w.things.handWas.left.moved = shot.record;
      assert.equal(dart.where, "air");
    }
    if (drop && tick === launch + 1) letFly(dart, velocity);
    stepFreeThings(w.things, clock, tick, headsOf(w.men));
    for (const row of w.things.happened) {
      if (row.id !== uid || (row.what !== "hit" && row.what !== "landed")) continue;
      events.push(tick + ":" + row.on);
      if (row.on === "Vince" && impact < 0) impact = tick;
    }
    // Counterfactual controls only. Spend the real receipt at a different
    // surface without changing the later trajectory, or remove the head
    // after the real table step to detect a fallback to its infinite post.
    if (name === "spent" && tick === launch) {
      w.things.happened.push({ what: "hit", on: "wall", id: uid, at: [...dart.p], speed });
    }
    if (name === "missing head" && tick === pick) delete s.headDrawn;
    const boundary = w.shop as { dartReceipts?: { tick: number }[] };
    if (tick === pick && boundary.dartReceipts) {
      const copy = JSON.parse(JSON.stringify(boundary.dartReceipts));
      assert.deepEqual(copy, boundary.dartReceipts);
      boundary.dartReceipts = copy;
      if (name === "stale") for (const row of copy) row.tick--;
    }
    const inputs = stillInputs(tick, config);
    const shopBefore = structuredClone(w.shop);
    const prior = structuredClone(w.things);
    vince.step(w, inputs, tick, ctx);
    assert.deepEqual(w.things, prior);
    assert.deepEqual(w.shop, shopBefore);
    if (tick === pick) { action = s.action; since = s.actionSince; }
    shop.step(w, inputs, tick, ctx);
    if (w.shop.dartHeld?.some(h => h.id === uid && h.man === "Vince")) {
      held++;
      if ((tick - target - 1) % k === 0) {
        const pose = linePoseAt(w, "Vince", tick, k);
        if (pose?.id === "G3.05" && pose.R.share > 0) poses++;
      }
    }
  }
  const heard = shop.heardByHands().filter(r => r.by === "throw" && r.what === "darts.throw_at_man").map(r => r.tick);
  console.log(JSON.stringify({ name, launch, from, decision, action, since, events, heard, held, poses,
    business: business.save(), variant: variant.save(), before, next: s.nextBusinessAt }));
  assert.equal(impact, miss ? -1 : target);
  assert.deepEqual(heard, miss || drop || name === "spent" ? [] : [target]);
  assert.deepEqual(business.save(), reference.save());
  assert.deepEqual(variant.save(), before);
  if (positive) {
    assert.equal(held, span);
    assert.deepEqual({ action, poses }, { action: "idle", poses: Math.ceil(span / k) });
  } else {
    assert.equal(action, jacket ? "smooth his jacket" : cuffs);
    assert.equal(since, decision);
  }
});
