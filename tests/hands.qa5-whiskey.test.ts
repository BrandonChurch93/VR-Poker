// QA #5. Desktop gestures only: even the extra tumbler is ordered by touching the house card.
// A raised glass is a toast; touching another glass sounds but is NOT a toast.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { Vec3 } from "../src/core/world";
import { add, dist, sub } from "../src/hands/math";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { mouseHands, type MouseEvent } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { deckCards } from "../src/scenes/table/cards";
import { CLINK, heldUpTo, UP, vesselGap } from "../src/scenes/table/drinks";
import { mouthOf } from "../src/scenes/table/peanut";
import { mouthPointOf, POUR } from "../src/scenes/table/pour";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const hz = config.clock.tickHz;
const round = (n: number) => +n.toFixed(6);

function seated(label: string) {
  const night = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false, mode: "live" });
  const { engine } = night, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { ahead: sub(aim, from), aspect: 16/9, fovDegrees: eyesFovDegrees(config, 16/9) });
  let samples = 0;
  night.setSource({ name: mouse.name, at(tick, world) {
    const input = mouse.at(tick, world);
    if (input.presses.length) throw Error("Named input at " + tick);
    samples++;
    return input;
  } });
  engine.step(268);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const start = w.tick, fromSample = samples;
  const get = (id: string) => w.things.list.find(t => t.id === id)!;
  const g = get("glass.You"), head = [...w.hands.head.p] as Vec3;
  const poker = () => {
    const { handNumber, phase, stage, round, turn, turnStartedTick, potStacks, betStacks } = w.game.view!;
    return JSON.stringify({ handNumber, phase, stage, round, turn, turnStartedTick, potStacks, betStacks,
      pending: w.game.pending, step: w.game.stepNumber });
  };
  const deck = () => deckCards(w.things).map(t => [t.id, t.data.index, t.data.slot, t.where, t.heldBy, t.p, t.q]);
  const before = poker(), cards = structuredClone(deck());
  expect(cards).toHaveLength(52);
  // Only the order in the last case may debit a seat. Keep checking hand, prompt and turn during the order.
  const seats = () => JSON.stringify(w.game.view!.seats);
  let balances: string | null = seats();
  const sent: unknown[] = [], poses: unknown[] = [], events: string[] = [], lines: string[] = [], contacts: string[] = [];
  let x = 0, y = -0.2, minGap = Infinity;
  // Preserve the peak during setup, separately from the gesture starting at a settled pickup
  // (the same measuring window as hands.mouse-two-glasses-G3). Never reset a measured peak.
  let phase = "pickup";
  const reach: Record<string, { m: number; tick: number; side: string; held: string | null }> = {};
  const rim = () => dist(mouthOf(w), mouthPointOf(g));
  const snap = (why: string) => {
    const wrist = w.hands[g.heldBy ?? "right"].wrist;
    poses.push({ why, tick: w.tick - 1, head: w.hands.head.p.map(round), p: g.p.map(round), q: g.q.map(round),
      wrist: [wrist.p.map(round), wrist.q.map(round)], fill: g.data.fill, rim: round(rim()) });
  };
  const step = (count = 1) => {
    for (let i = 0; i < count; i++) {
      const tick = w.tick, other = get("bought.1");
      const apart = other && vesselGap(g, other);
      engine.step(1);
      if (poker() !== before || (balances !== null && seats() !== balances)) throw Error("Poker changed at " + tick);
      const lean = sub(w.hands.head.p, head);
      for (const side of ["left", "right"] as const) {
        const m = dist(w.hands[side].wrist.p, add(shoulderOf(side, config), lean));
        if (!(m >= 0)) throw Error("Invalid wrist at " + tick);
        if (!reach[phase] || m > reach[phase].m) reach[phase] = { m, tick, side, held: w.hands[side].holds };
      }
      if (other?.heldBy && g.heldBy) minGap = Math.min(minGap, vesselGap(g, other));
      for (const h of w.things.happened) {
        if (h.what !== "activity") continue;
        if (h.cue === "glass.clink") {
          contacts.push([tick, h.id, h.on].join(" "));
          expect(w.sound.events.filter(e => e.tick === tick && e.id === h.cue && !e.silent &&
            e.kind === "sound" && e.action === "play")).toHaveLength(1);
          expect(w.hands.moves).toEqual([]);
          expect(w.game.happenings.some(e => e.kind === "thing_done")).toBe(false);
          if (h.id === g.id && h.on === other?.id) {
            const gap = vesselGap(g, other);
            expect([g.kind, g.heldBy, other.kind, other.heldBy]).toEqual(["glass", "left", "glass", "right"]);
            expect(apart).toBeGreaterThan(CLINK.touchM);
            expect(gap).toBeLessThanOrEqual(CLINK.touchM);
            expect(h.speed).toBeCloseTo((apart - gap) * hz, 5);
            expect(h.speed).toBeGreaterThanOrEqual(CLINK.leastMps);
            snap("clink");
            poses.push({ apart, gap, speed: h.speed, right: other.p.map(round) });
          }
          continue;
        }
        if (h.cue !== "sip" && h.cue !== "glass.up") continue;
        expect([h.id, g.heldBy, w.hands.right.holds]).toEqual([g.id, "right", g.id]);
        if (h.cue === "sip") {
          expect(h.on).toBe("You");
          expect(rim()).toBeLessThanOrEqual(POUR.atMouthM);
          expect(h.speed).toBeGreaterThan(0);
          expect(g.data.sipTick).toBe(tick);
        } else {
          expect(heldUpTo(w, g)).toBe(h.on);
          expect(tick - Number(g.data.upSince)).toBe(Math.round(UP.seconds * hz));
        }
        const man = h.on === "Vince" ? "Vince" : null;
        expect(w.hands.moves).toContainEqual({ do: "thing", name: h.cue, man, happenedTick: tick });
        expect(w.game.happenings).toContainEqual(expect.objectContaining({
          kind: "thing_done", name: h.cue, man, tick, happenedTick: tick }));
        events.push([tick, h.cue, h.on].join(" "));
        snap(h.cue);
      }
      for (const l of w.talk.started) if (/^C[13]\./.test(l.lineId)) {
        expect(l.startTick).toBe(tick);
        expect(l.notLoaded).not.toBe(true);
        expect(w.sound.events.filter(e => e.tick === tick && e.kind === "line" && e.id === l.lineId &&
          !e.silent && e.action === "play")).toHaveLength(1);
        lines.push([l.setOffTick, tick, l.speaker, l.momentId, l.lineId].join(" "));
      }
    }
  };
  const send = (e: MouseEvent) => {
    sent.push([w.tick, e]);
    mouse.push(w.tick, e);
  };
  const key = (code: string, down: boolean) => send({ type: "key", code, down });
  const point = (p: Vec3, ticks: number) => {
    const xy = mouse.screenOf(p);
    if (!xy || xy.some(n => !Number.isFinite(n) || Math.abs(n) > 1)) throw Error("Offscreen at " + w.tick);
    const a = x, b = y;
    sent.push([w.tick, "move", ticks, xy.map(round)]);
    for (let i = 1; i <= ticks; i++) {
      x = a + (xy[0] - a) * i / ticks;
      y = b + (xy[1] - b) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
  };
  const take = (id: string) => {
    send({ type: "down" });
    for (let i = 0; i < 120 && !get(id).heldBy; i++) step();
    expect(get(id).heldBy).not.toBeNull();
  };
  function own() {
    point(g.p, 24); step(10); take(g.id); step(45);
    expect(g.heldBy).toBe("right");
    phase = "gesture";
  }
  function finish() {
    step(300);
    console.log("QA5 mouse", label, JSON.stringify({ start, end: w.tick, samples: samples - fromSample, before,
      sent, poses, events, lines, contacts, reach, minGap: Number.isFinite(minGap) ? minGap : null }));
    expect(samples - fromSample).toBe(w.tick - start);
    expect(reach.gesture.m).toBeLessThanOrEqual(SLEEVE.upperArmM + SLEEVE.forearmM + 1e-6);
    expect(deck()).toEqual(cards);
    expect(minGap).toBeGreaterThanOrEqual(0);
    return { events, lines };
  }
  return { w, g, get, own, take, step, send, key, point, finish, snap, rim, events, lines, contacts,
    ordering: (open: boolean) => { balances = open ? null : seats(); phase = open ? "order" : "takeExtra"; },
    beginClink: () => { phase = "gesture"; } };
}

it("F brings it to the mouth; T actually drinks. Only the first and fourth visits get replies", () => {
  const n = seated("sips");
  n.own();
  for (const [i, ticks] of [36, 37, 38, 39].entries()) {
    const before = Number(n.g.data.fill);
    n.key("KeyF", true); n.step(2); n.key("KeyF", false); n.step(70);
    if (!i) n.snap("F only");
    expect(n.rim()).toBeLessThanOrEqual(POUR.atMouthM);
    expect(n.g.data.fill).toBe(before);
    expect(n.events).toHaveLength(i);
    n.key("KeyT", true); n.step(ticks); n.key("KeyT", false); n.step(65);
    expect(Number(n.g.data.fill)).toBeLessThan(before);
    n.send({ type: "wheel", dy: 100, shift: true }); n.step(75);
    expect(n.w.tick - Number(n.g.data.mouthTick)).toBeGreaterThan(POUR.visitSeconds * hz);
    expect(n.events).toHaveLength(i + 1);
    if (i === 2) expect(n.lines).toEqual(["485 497 Sal C1.m01 C1.01"]);
  }
  expect(n.finish()).toEqual({ events: ["485 sip You", "734 sip You", "984 sip You", "1235 sip You"],
    lines: ["485 497 Sal C1.m01 C1.01", "1235 1287 Vince C1.m02 C1.03"] });
  expect(n.contacts).toEqual([]);
}, 90000);

function raised(target: Vec3, lean: boolean) {
  const n = seated(lean ? "toast " + target[0] : "no lean");
  n.own();
  for (let i = 0; i < 7; i++) { n.send({ type: "wheel", dy: -100 }); n.step(3); }
  n.step(30); n.point(target, 38); n.step(40); n.snap("raised before E");
  if (lean) { n.key("KeyE", true); n.step(65); n.point(target, 36); n.step(60); }
  const result = n.finish();
  expect(n.contacts).toEqual([]);
  expect(n.g.data.fill).toBe(0.5);
  return result;
}
it("raise toward Vince without contact", () => {
  expect(raised([-0.335, 0.74, 0.09], true)).toEqual({ events: ["551 glass.up Vince"],
    lines: ["551 596 Vince C3.m01 C3.06"] });
}, 90000);
it("raise over the middle without contact: one toast and three replies", () => {
  expect(raised([0, 0.74, 0.16], true)).toEqual({ events: ["541 glass.up middle"],
    lines: ["541 553 Sal C3.m02 C3.07", "541 783 Donnie C3.m02 C3.08", "541 896 Vince C3.m02 C3.09"] });
}, 90000);
it("the same lift and pointer without E stay short of the middle", () => {
  expect(raised([0, 0.74, 0.16], false)).toEqual({ events: [], lines: [] });
}, 90000);

it("a deliberate two-tumbler clink plays a sound, not C3", () => {
  const n = seated("two glasses");
  const { w, get, point, key, step, send, take } = n;
  const click = (type: "down" | "up", ticks: number) => { send({ type }); step(ticks); };
  const tap = (code: string) => { key(code, true); step(); key(code, false); step(); };
  // Physical house card (shop.rail-glass-pick), not the named order in hands.mouse-two-glasses-G3.
  const lay: Vec3 = [...get("house_card").p], dollars = w.game.view!.seats.You.dollars;
  point(lay, 20); step(20); click("down", 60); tap("KeyF"); step(60); tap("Tab"); step(10); click("up", 30);
  n.ordering(true);
  for (const name of ["shop.tile:glass", "shop.buy", "shop.back"]) {
    const { regions } = getHouseCardLayout(cardStateOfWorld(w), config);
    const [l, t, r, b] = regions.find(a => a.press === name)!.uv;
    point(cardPointOfUv(cardPoseOfWorld(w)!, (l + r) / 2, (t + b) / 2), 20);
    step(10); click("down", 8); click("up", 90);
  }
  tap("Tab"); step(10); click("down", 30); point([lay[0], 0.745, lay[2]], 40); step(20); click("up", 90);
  for (let i = 0; i < 2200 && !get("bought.1")?.asleep; i++) step();
  step(120);
  const extra = get("bought.1");
  expect(extra.kind).toBe("glass");
  expect(w.game.view!.seats.You.dollars).toBe(dollars - 10);
  n.ordering(false);
  point(extra.p, 24); step(10); key("KeyE", true); step(60); point(extra.p, 18); step(10); point(extra.p, 6); step(10);
  take(extra.id); key("KeyE", false); step(90);
  n.beginClink();
  point([0.16, 0.74, 0.3], 24); step(120); key("Tab", true); step(2); key("Tab", false); step(10);
  key("KeyE", true); step(60); point(n.g.p, 24); step(10); take(n.g.id); step(60);
  const [x, , z] = extra.p;
  point([x - 0.2, 0.74, z], 24); step(60);
  // An earlier bottle sound on the return from pickup is NOT the two-glass contact.
  expect(n.contacts.every(c => c.endsWith("bought.1 whiskey_bottle"))).toBe(true);
  const mark = n.contacts.length;
  point([x - 0.05, 0.74, z], 12); step(120); key("KeyE", false); step(120);
  expect(n.finish()).toEqual({ events: [], lines: [] });
  expect(n.contacts.slice(mark)).toEqual(["2018 glass.You bought.1"]);
}, 90000);
