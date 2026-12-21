// B15466: one already-lit wick at a man and one first discharge on the
// SAME headset sample. A lighter contact isn't a fresh ignition. Kit 13 §5.
// Controller samples through release. Only the subsequent ante uses A.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { stillInputs, type HandSide, type Pose, type Vec3 } from "../../src/core/world";
import { add, dist, len, lerp3, norm, qMul, qSlerp, rot, scale, sub } from "../../src/hands/math";
import { carryPose, graspPose, restPose } from "../../src/hands/poses";
import { pokerKeys } from "../../src/hands/shortcuts";
import { HAND } from "../../src/hands/skeleton";
import { shoulderOf, SLEEVE } from "../../src/hands/sleeve";
import { controllerHand, GRIP_TO_WRIST } from "../../src/hands/sources/controllers";
import { tablePort } from "../../src/hands/table-port";
import { getHouseCardLayout } from "../../src/shop/card";
import { tapPose } from "../../src/shop/cardhands";
import { HEAD_REACH_M, manAt } from "../../src/shop/hears";
import { heldLitLighterOf } from "../../src/shop/things";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld, indexTipOf } from "../../src/shop/touch";
import { isSounding } from "../../src/sound/log";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const sides = ["left", "right"] as const;
const zero: Vec3 = [0, 0, 0];
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

it.each(sides)("paid horn in %s: an already-burning wick cannot survive a simultaneous discharge", horn => {
  const wick = horn === "left" ? "right" : "left";
  const man = wick === "right" ? "Donnie" : "Vince";
  const n = startNight({ mode: "live", preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const w = n.engine.world, shop = n.set.shop, first = stillInputs(0, config);
  const pose: Record<HandSide, Pose> = { left: restPose("left", config), right: restPose("right", config) };
  const squeeze = { left: 0, right: 0 }, trigger = { left: 0, right: 0 };
  let lean = zero;
  const pad = (s: HandSide) => {
    const { p, q } = pose[s];
    return { grip: { p: sub(p, rot(q, GRIP_TO_WRIST)), q }, joints: null, squeeze: squeeze[s], trigger: trigger[s] };
  };
  const xr = headsetSource(() => ({
    head: { ...first.head, p: add(first.head.p, lean) }, left: pad("left"), right: pad("right"),
  }), first);
  n.setSource(xr);
  const taps: string[] = [], paid: number[] = [], antes: number[] = [];
  const peak = { input: 0, wrist: 0, lean: 0 };
  const holds = () => sides.map(s => w.hands[s].holds);
  const thing = (id: string) => w.things.list.find(t => t.id === id)!;
  const owned = new Map<HandSide, string>();
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      n.engine.step(1);
      if (w.hands.autoplay || w.hands.presses.some(p => p.startsWith("shop."))) throw Error("unexpected shortcut");
      for (const p of shop.cardTouch().presses) if (!p.startsWith("shop.hover")) taps.push(p);
      for (const e of w.game.happenings) {
        if (e.kind === "money_spent") paid.push(e.dollars);
        if (e.kind === "ante_paid" && e.seat === "You") antes.push(e.stacks);
        if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      }
      peak.lean = Math.max(peak.lean, len(lean));
      for (const s of sides) {
        const shoulder = add(shoulderOf(s, config), lean), h = w.hands[s], id = owned.get(s);
        peak.input = Math.max(peak.input, dist(pose[s].p, shoulder));
        peak.wrist = Math.max(peak.wrist, dist(h.wrist.p, shoulder));
        if (!h.tracked || (id && (h.holds !== id || h.gripBlend !== 1 ||
            thing(id).heldBy !== s || thing(id).where !== "hand"))) {
          throw Error(JSON.stringify({ tick: w.tick, s, id, holds: holds(), blend: h.gripBlend }));
        }
      }
    }
  };
  const wait = (done: () => boolean) => {
    for (let i = 0; !done() && i < 3000; i++) step();
    expect(done(), JSON.stringify({ tick: w.tick, taps, paid, pending: w.game.pending })).toBe(true);
  };
  const move = (s: HandSide, goal: Pose, ticks: number, body = lean) => {
    const from = pose[s], base = lean;
    for (let i = 1; i <= ticks; i++) {
      const t = i / ticks;
      pose[s] = { p: lerp3(from.p, goal.p, t), q: qSlerp(from.q, goal.q, t) };
      lean = lerp3(base, body, t);
      step();
    }
  };
  // Move the head with the reaching wrist. Allow for the vertical approach
  // as well as the take, without borrowing the sleeve's shoulder extension.
  const reach = (s: HandSide, p: Vec3, lift = 0) => {
    const [x, y, z] = sub(p, shoulderOf(s, config)), horizontal: Vec3 = [x, 0, z];
    const dy = Math.max(Math.abs(y), Math.abs(y + lift));
    const span = Math.sqrt(Math.max(0, (arm - .025) ** 2 - dy ** 2));
    return scale(norm(horizontal), Math.max(0, len(horizontal) - span));
  };
  const tap = (press: string) => {
    const face = cardPoseOfWorld(w)!;
    const [u,v,a,b] = press === "shop.card.pick" ? [0,0,1,1] :
      getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
    const p = cardPointOfUv(face, (u+a)/2, (v+b)/2);
    const q = qMul(face.q, tapPose("left", p, [0,1,0], 0).q);
    const curl = controllerHand("left", pad("left"), first.hands.left).curl;
    const tip = indexTipOf("left", { p: zero, q }, 0, curl);
    const at = (h: number) => ({ p: sub(add(p, rot(face.q, [0,HAND.tipRadius+h,0])), tip), q });
    move("left", at(.065), 36, [0,0,-.2]); step(10);
    move("left", at(-.003), 12); step(5);
    expect(taps.at(-1), taps.join(",")).toBe(press);
    move("left", at(.065), 16); step(12);
  };
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "ante");
  const opening = w.game.view!.seats.You.dollars;
  for (const key of ["shop.card.pick","shop.category:Bad ideas","shop.tile:extinguisher","shop.buy","shop.back"]) tap(key);
  move("left", restPose("left", config), 40, zero);
  wait(() => w.shop.bought.some(b => b.item === "extinguisher" && thing(b.uid)?.asleep));
  const tank = w.shop.bought.find(b => b.item === "extinguisher")!.uid;
  expect(paid).toEqual([40]);
  expect(w.game.view!.seats.You.dollars).toBe(opening - 40);
  const lighter = "lighter";
  const take = (side: HandSide, id: string, lift: number) => {
    const grab = graspPose(side, config, tablePort.shape(w, id)!);
    const over = { p: add(grab.p, [0,lift,0]), q: grab.q };
    const body = reach(side, grab.p, lift);
    const here = pose[side].p;
    move(side, { p: [here[0],over.p[1],here[2]], q: grab.q }, 36);
    move(side, over, 50, body); move(side, grab, 24); step(5);
    squeeze[side] = 1; step(45);
    console.log("take", JSON.stringify({ tick:w.tick, side, id, grab, body, holds:holds(), peak, p:thing(id).p }));
    expect(w.hands[side].holds).toBe(id);
    expect(w.hands[side].gripBlend).toBe(1);
    owned.set(side, id);
    move(side, over, 24);
    move(side, { p: [side === "left" ? -.34 : .34, id === tank ? 1.27 : 1.08, .64], q: grab.q }, 54, zero);
    step(12);
  };
  take(horn, tank, .15);
  take(wick, lighter, .14);
  const home = pose[wick];
  const head = () => w.men[man].headDrawn!.p;
  const goal = add(head(), scale(norm(sub(shoulderOf(wick, config), head())), .31));
  const carry = carryPose(wick, config, tablePort.shape(w, lighter)!, goal);
  move(wick, carry, 60, reach(wick, carry.p)); step(12);
  const actions = () => shop.heardByHands().filter(e => /^(lighter|extinguisher)\./.test(e.what));
  const cues = () => w.sound.events.filter(e => /^(lighter|ext)\./.test(e.id) && e.action !== "set")
    .map(e => [e.tick, e.id, e.action, e.source] as const);
  const state = () => ({
    tick: w.tick, holds: holds(), lit: w.shop.lighterLit, owner: w.shop.lighterThing ?? null,
    flame: heldLitLighterOf(w)?.id ?? null, lid: thing(lighter).data.open === true,
    loop: isSounding(w, "lighter.flame"), live: shop.engine().extinguisherBlasting,
    blast: w.shop.blast && { ...w.shop.blast }, d: dist(head(), thing(lighter).p),
  });
  const pull = (s: HandSide, value: number, ticks: number) => { trigger[s] = value; step(ticks); };
  expect(actions()).toEqual([]);
  pull(horn, 1, 4); pull(horn, 0, 8);
  expect(actions().map(a => a.what)).toEqual(["extinguisher.pull_pin"]);
  expect(w.shop.blast).toBeNull();
  expect(manAt(w, thing(lighter).p)).toBe(man);
  const flick = w.tick;
  pull(wick, 1, 4); pull(wick, 0, 8);
  const ready = state();
  console.log("ready", JSON.stringify({ horn, tank, wick, man, taps, paid, peak, ready, flick, actions: actions(), cues: cues() }));
  expect(actions().map(a => a.what)).toEqual(["extinguisher.pull_pin","lighter.flick"]);
  expect(ready).toMatchObject({ lit:true, owner:lighter, flame:lighter, lid:true, loop:true, live:false });
  expect(ready.d).toBeLessThanOrEqual(HEAD_REACH_M);
  expect(trigger).toEqual({ left:0, right:0 });
  expect(squeeze).toEqual({ left:1, right:1 });
  const input = w.tick;
  trigger.left = trigger.right = 1;
  step(); const firstBlast = state();
  step(); const next = state();
  step(4); pull(wick, 0, 8);
  const held = state();
  const pair = actions().filter(a => a.tick === input).map(a => a.what);
  const contact = shop.dispatchedEvents().filter(e => e.event.startsWith("use.lighter.flame."));
  console.log("pair", JSON.stringify({ horn, input, pair, firstBlast, next, held, contact, peak, cues:cues() }));
  expect(pair.slice().sort()).toEqual(["extinguisher.squeeze","lighter.flame_at_man"]);
  expect(contact.map(e => e.event)).toEqual(["use.lighter.flame." + man.toLowerCase()]);
  for (const row of [firstBlast, next, held]) {
    expect(row.blast).toEqual({ since: input + 1, until: null });
    expect(row.live).toBe(true);
    expect.soft(row).toMatchObject({ lit:false, owner:null, flame:null, lid:false, loop:false });
  }
  // Move clear of all heads before trying a real flick in the continuing
  // blast, then again after release. Neither is the contact above.
  move(wick, home, 60, zero); step(12);
  expect(manAt(w, thing(lighter).p)).toBeNull();
  pull(wick, 1, 4); pull(wick, 0, 8); const miss = state();
  pull(horn, 0, 12); const released = state();
  pull(wick, 1, 4); pull(wick, 0, 8); const relit = state();
  const work = actions().map(a => a.what);
  const sounds = cues();
  console.log("recovery", JSON.stringify({ horn, miss, released, relit, work, sounds, peak }));
  expect.soft(miss).toMatchObject({ live:true, lit:false, owner:null, loop:false });
  expect.soft(released).toMatchObject({ live:false, lit:false, owner:null });
  expect.soft(relit).toMatchObject({ live:false, lit:true, owner:lighter, flame:lighter, loop:true });
  expect(work.filter(a => a.startsWith("extinguisher.") && a !== "extinguisher.sweep"))
    .toEqual(["extinguisher.pull_pin","extinguisher.squeeze","extinguisher.release"]);
  expect.soft(work.filter(a => a.startsWith("lighter.")))
    .toEqual(["lighter.flick","lighter.flame_at_man","lighter.flick","lighter.flick"]);
  const count = (id: string, action = "play") => sounds.filter(e => e[1] === id && e[2] === action).length;
  expect(["ext.pin","ext.start","ext.blast","ext.end"].map(id => count(id))).toEqual([1,1,1,1]);
  expect(count("ext.blast","stop")).toBe(1);
  expect.soft(["lighter.miss","lighter.strike","lighter.open","lighter.flame","lighter.close"].map(id => count(id)))
    .toEqual([1,2,2,2,0]);
  expect.soft(count("lighter.flame","stop")).toBe(1);
  expect.soft(sounds.filter(([t,id]) => t === input && id === "lighter.open")).toEqual([]);
  expect(peak.input).toBeLessThanOrEqual(arm);
  expect(peak.wrist).toBeLessThanOrEqual(arm);
  expect(peak.lean).toBeLessThan(.45);
  expect(antes).toEqual([]);
  owned.clear();
  squeeze.left = squeeze.right = 0; step(90);
  expect(holds()).toEqual([null,null]);
  expect(state()).toMatchObject({ lit:false, owner:null, live:false, loop:false });
  // Continuation only: one normal desktop A after both controller releases.
  const key = pokerKeys().press(w,"a");
  expect(key).toBeTruthy();
  const at = w.tick;
  n.setSource({ name:"keys", at(t, world) {
    return { ...xr.at(t, world), presses: t === at ? [key!] : [] };
  } });
  wait(() => w.game.pending?.actor === "You" && w.game.pending.what === "turn");
  console.log("after release: A", JSON.stringify({ horn, at, turn:w.tick, pending:w.game.pending, paid, antes,
    dollars:w.game.view!.seats.You.dollars, pot:w.game.view!.potStacks, holds:holds() }));
  expect(antes).toEqual([config.game.anteStacks]);
  expect(paid).toEqual([40]);
  expect(w.game.view!.seats.You.dollars).toBe(opening - 40 - config.game.anteStacks * config.game.stackValue);
  expect(w.shop.blast).toBeNull();
});
