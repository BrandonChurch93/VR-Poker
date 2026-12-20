// QA5 C14 and QA12 §6. Same native gesture twice, releasing E early versus after contact.
// Use the mouse-contact order route for Sal: no pose, radius, reaction or turn injection.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { scriptedSource, type ScriptRow } from "../src/core/inputs";
import type { HandInput, SpokenLine, Vec3, World } from "../src/core/world";
import { add, dist, qConj, rot, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";
import { scriptFor } from "../src/hands/player-script";
import { scriptedHands } from "../src/hands/sources/scripted";
import { CROWN_OVER_EYES_M, HEAD_MARGIN_M, HAND_LENGTH_M } from "../src/shop/hears";

beforeAll(async () => { await readTheList(); });
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;

// Compile the whole gesture against the current room BEFORE stepping it. The existing
// solver supplies coordinates, not a recording: no future actor positions or hits
// are known. Only the physical fields survive; the solver never drives this stroke.
function contactRows(m: ReturnType<typeof mouseHands>, w: Readonly<World>, release: number) {
  const physical = ({ tracked, wrist, pinch, curl, joints }: HandInput) => ({ tracked, wrist, pinch, curl, joints });
  const rows: ScriptRow[] = [];
  m.push(w.tick + release, { type: "key", code: "KeyE", down: false });
  for (let tick = w.tick; tick < w.tick + 200; tick++) {
    const { head, hands } = m.at(tick, w);
    rows.push(structuredClone({ tick, head, left: physical(hands.left), right: physical(hands.right) }));
  }
  return scriptedSource(rows, config);
}

for (const driver of ["mouse", "ScriptRow"] as const)
for (const [man, event, answer, sound] of [
  ["Sal", "hands.head.sal", "C14.01", "hit.head_pat"],
  ["Vince", "hands.jacket.vince", "C14.07", null],
  ["Donnie", "hands.pat.donnie", "H1.09", "hit.pat"],
] as const) for (const cancel of [true, false]) it(driver + " " + man + (cancel ? " abort before landing" : " land once and withdraw"), () => {
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n;
  const w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  const hands = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  n.setSource(man === "Sal" ? m : hands);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  if (man === "Sal") engine.step(120);
  if (man !== "Sal") {
    hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
    for (let i = 0; i < 3000 && !(w.game.pending?.actor === "You" && w.game.pending.what === "turn"); i++) engine.step(1);
    expect(w.game.pending).toEqual({ actor: "You", what: "turn" });
    expect(w.game.view!.seats.You.cards).toHaveLength(5);
    n.setSource(m);
    engine.step(60);
  }
  const seat: Vec3 = [...w.hands.head.p];
  const key = (code: string, down: boolean, shift = false) => m.push(w.tick, { type: "key", code, down, shift });
  const side = man === "Vince" ? "left" : "right";
  if (side === "left") { key("Tab", true); key("Tab", false); engine.step(1); }
  if (man === "Sal") {
    // Bring Sal to the near side with a real order. No shop action, contact or pose injection.
    const move = (p: Vec3) => {
      const [x, y] = m.screenOf(p)!;
      expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
      m.push(w.tick, { type: "move", x, y });
      engine.step(28);
    };
    const button = (down: boolean, ticks: number) => {
      m.push(w.tick, { type: down ? "down" : "up" });
      engine.step(ticks);
    };
    const tap = (code: string) => { key(code, true); engine.step(1); key(code, false); engine.step(1); };
    const card = w.things.list.find(t => t.kind === "house_card")!;
    move(card.p);
    button(true, 60); tap("KeyF"); engine.step(60);
    expect(w.hands[m.active()].holds).toBe(card.id);
    tap("Tab"); button(false, 30);
    for (const press of ["shop.category:Bad ideas", "shop.tile:flare", "shop.buy"]) {
      const [a, b, x, y] = getHouseCardLayout(cardStateOfWorld(w), config).regions.find(r => r.press === press)!.uv;
      move(cardPointOfUv(cardPoseOfWorld(w)!, (a + x) / 2, (b + y) / 2));
      button(true, 8); button(false, 90);
    }
    tap("Tab"); button(true, 4); button(false, 70);
    expect(w.hands.left.holds).toBeNull();
    expect(w.hands.right.holds).toBeNull();
    if (m.active() !== side) tap("Tab");
    // Look up, lean and wait for him to come close while serving.
    m.push(w.tick, { type: "move", x: 0, y: 0.57 }); button(true, 3);
    m.push(w.tick, { type: "move", x: 0, y: 0.99 }); button(false, 4);
    m.push(w.tick, { type: "move", x: 0, y: 0.32 }); key("KeyE", true);
    // He may come closest while taking payment, before the item arrives.
    for (let i = 0; i < 900 && tablePort.headEggOf!(w, man)!.p[2] < -0.27; i++) engine.step(1);
    expect(tablePort.headEggOf!(w, man)!.p[2]).toBeGreaterThanOrEqual(-0.27);
  }
  const head = tablePort.headEggOf!(w, man)!;
  const target = man === "Sal" ? add(head.p, rot(head.q, [0, head.half[1] * 0.75, 0]))
    : man === "Vince" ? w.men.Vince.own!.jacket! : add(tablePort.layout(w).menEyes!.Donnie, [0, -0.24, 0]);
  const [x, y] = m.screenOf(target)!;
  expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
  const before = structuredClone(w.game.view!);
  const pending = structuredClone(w.game.pending);
  const quiet = { Sal: 0, Vince: 0, Donnie: 0 };
  const contacts = () => n.set.shop.dispatchedEvents().filter(d => /^(hands|temper)\./.test(d.event));
  const start = w.sound.events.length;
  m.push(w.tick, { type: "move", x, y });
  engine.step(1);
  expect(w.shop.temper).toEqual(quiet);
  expect(contacts()).toEqual([]);
  if (man !== "Sal") key("KeyE", true);
  key("KeyT", true); key("KeyT", false);
  const release = cancel ? 2 : 110;
  if (driver === "ScriptRow") n.setSource(contactRows(m, w, release));
  const lines: SpokenLine[] = [];
  let landed = 0, changed = 0, extent = 0, motion = 0, part = "";
  const origin = [...w.hands.more[side].real.p] as Vec3;
  for (let i = 0; i < 1100; i++) {
    if (driver === "mouse" && i === release) key("KeyE", false);
    engine.step(1);
    if (driver === "ScriptRow") {
      const { hands, presses } = engine.lastInputs!;
      if (presses.length || [hands.left, hands.right].some(h => !h.tracked || h.holds !== undefined || h.joints?.length !== 175))
        throw Error("expected only scripted joints and head");
    }
    const { real, blockedBy } = w.hands.more[side];
    const egg = tablePort.headEggOf!(w, man)!;
    const d = rot(qConj(egg.q), sub(real.p, egg.p));
    const near = Math.hypot(...d.map((v, j) => v / (egg.half[j]! + HEAD_MARGIN_M))) <= 1;
    const block = blockedBy?.man === man;
    const on = man === "Sal" ? (near || block) && d[1] >= CROWN_OVER_EYES_M
      : man === "Vince" ? dist(real.p, w.men.Vince.own!.jacket!) <= HAND_LENGTH_M : block;
    if (on && !landed) { landed = w.tick; part = blockedBy?.part ?? (near ? "crown" : "lapel"); }
    if (w.shop.temper[man] && !changed) changed = w.tick;
    if (i < release) {
      const shoulder = add(shoulderOf(side, config), sub(w.hands.head.p, seat));
      extent = Math.max(extent, dist(shoulder, real.p), dist(shoulder, w.hands[side].wrist.p));
      motion = Math.max(motion, dist(origin, real.p));
    }
    lines.push(...w.talk.started);
    if (w.game.happenings.some(e => e.kind === "move" || e.kind === "ante_paid" || e.kind === "money_spent"))
      throw Error("poker or payment during gesture");
    if (i >= 199 && (man !== "Sal" || n.set.shop.dispatchedEvents().some(d => d.event === "buy.flare"))) break;
  }
  const hits = contacts();
  const reply = lines.filter(l => l.lineId === answer);
  const sounds = w.sound.events.slice(start).map(e => e.id).filter(id => /^(hit\.|hair\.ruffle)/.test(id));
  console.log("LAND", JSON.stringify({ driver, man, cancel, motion, extent, landed, part, changed, temper: w.shop.temper,
    hits: hits.map(h => [h.event, h.raisedTick]), reply: reply.map(l => [l.lineId, l.setOffTick, l.startTick]), sounds,
    cards: before.seats.You.cards.length, stake: before.seats.You.dollars, pending }));
  expect(motion).toBeGreaterThan(0);
  expect(extent).toBeLessThanOrEqual(arm + 0.000002);
  expect(w.game.view).toEqual({ ...before, tick: w.game.view!.tick });
  expect(w.game.pending).toEqual(pending);
  expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  expect(w.shop.temper).toEqual(cancel ? quiet : { ...quiet, [man]: 1 });
  expect(hits.map(h => h.event)).toEqual(cancel ? [] : [event]);
  expect(sounds).toEqual(!cancel && sound ? [sound] : []);
  if (cancel) {
    expect([landed, changed, reply.length]).toEqual([0, 0, 0]);
  } else {
    expect(landed).toBeGreaterThan(0);
    expect(landed).toBeLessThanOrEqual(changed);
    expect(changed).toBeGreaterThan(0);
    expect(reply).toHaveLength(1);
    expect(reply[0]!.speaker).toBe(man);
    expect(reply[0]!.setOffTick).toBe(hits[0]!.raisedTick);
    expect(reply[0]!.startTick).toBeGreaterThanOrEqual(hits[0]!.raisedTick);
  }
}, 30000);
