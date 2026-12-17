import { beforeAll, describe, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { SpokenLine, Vec3 } from "../src/core/world";
import { add, dist, rot, sub } from "../src/hands/math";
import { SLEEVE, shoulderOf } from "../src/hands/sleeve";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { getHouseCardLayout } from "../src/shop/card";
import { cardPointOfUv, cardPoseOfWorld, cardStateOfWorld } from "../src/shop/touch";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });
const arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const men = ["Vince", "Donnie", "Sal"] as const;
type Man = typeof men[number];
type Spot = "face" | "crown" | "jacket" | "body";
type Mode = "normal" | "fast" | "serve" | "serve fast" | "no lean" | "focused" | "look" | "cancel";
function tryTouch(man: Man, spot: Spot, mode: Mode = "normal") {
  const n = startNight({ preset: "night.later", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n;
  const w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const m = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead: sub(aim, from) });
  n.setSource(m);
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) engine.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  engine.step(120);
  const seat: Vec3 = [...w.hands.head.p];
  const key = (code: string, down: boolean, shift = false) => m.push(w.tick, { type: "key", code, down, shift });
  const side = man === "Vince" ? "left" : "right";
  if (side === "left") { key("Tab", true); key("Tab", false); engine.step(1); }
  if (mode === "serve" || mode === "serve fast") {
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
  const shoulder = () => add(shoulderOf(side, config), sub(w.hands.head.p, seat));
  const target = (): Vec3 => {
    const h = tablePort.headEggOf!(w, man)!;
    if (spot === "jacket") return w.men.Vince.own!.jacket!;
    if (spot === "body") return add(tablePort.layout(w).menEyes![man], [0, -0.24, 0]);
    return add(h.p, rot(h.q, [0, spot === "crown" ? h.half[1] * 0.75 : 0, 0]));
  };
  const [x, y] = m.screenOf(target())!;
  expect(Math.max(Math.abs(x), Math.abs(y))).toBeLessThanOrEqual(1);
  m.push(w.tick, { type: "move", x, y });
  engine.step(1);
  const before = structuredClone(w.game.view);
  const start = w.sound.events.length;
  if (mode !== "no lean" && !mode.startsWith("serve")) key("KeyE", true);
  if (mode === "look") m.push(w.tick, { type: "down" });
  m.push(w.tick, { type: "key", code: "KeyT", down: true, focused: mode === "focused", shift: mode.endsWith("fast") });
  key("KeyT", false);
  const lines: SpokenLine[] = [];
  let extent = 0;
  for (let i = 0; i < 200; i++) {
    if (i === (mode === "cancel" ? 2 : 110)) key("KeyE", false);
    if (mode === "look" && i === 5) m.push(w.tick, { type: "up" });
    engine.step(1);
    const state = m.save() as { s: Record<typeof side, { line: { bare?: boolean }[] }> };
    if (state.s[side].line[0]?.bare) {
      extent = Math.max(extent, dist(shoulder(), w.hands[side].wrist.p), dist(shoulder(), w.hands.more[side].real.p));
    }
    lines.push(...w.talk.started);
  }
  expect(extent).toBeLessThanOrEqual(arm + 0.000002);
  expect(w.game.view).toEqual({ ...before, tick: w.game.view!.tick });
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  expect([w.hands.left.holds, w.hands.right.holds]).toEqual([null, null]);
  const contacts = () => n.set.shop.dispatchedEvents().filter(d => d.event.startsWith("hands."));
  const events = contacts().map(d => d.event);
  const sounds = w.sound.events.slice(start).map(e => e.id).filter(id => /^(hit\.|hair\.ruffle)/.test(id));
  const firstWindow = lines.map(l => l.lineId);
  if (mode.startsWith("serve")) {
    // These two contacts queue behind Sal's compulsory ante line (kit/11, rule 1).
    // Keep the original 200-tick motion, event, sound and poker window. Listen
    // through the existing delivery wait, not a longer timeout for the gesture.
    const queued = spot === "crown" || mode === "serve fast";
    expect(events).toHaveLength(1);
    const contact = contacts()[0]!;
    const ante = w.talk.speaking.find(l => l.lineId === "A1.11");
    if (queued) {
      expect(firstWindow).toEqual(["A1.11"]);
      expect(ante?.speaker).toBe("Sal");
      expect(ante!.startTick).toBeGreaterThan(contact.raisedTick);
      expect(ante!.endTick).toBeGreaterThan(w.tick);
    } else {
      expect(firstWindow).toContain("H1.07");
    }
    for (let i = 0; i < 900 && !n.set.shop.dispatchedEvents().some(d => d.event === "buy.flare"); i++) {
      engine.step(1);
      lines.push(...w.talk.started);
    }
    const deliveries = n.set.shop.dispatchedEvents().filter(d => d.event === "buy.flare");
    expect(deliveries).toHaveLength(1);
    expect(contacts().map(d => d.event)).toEqual(events);
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    const reply = lines.filter(l => l.speaker === "Sal" && l.setOffTick === contact.raisedTick);
    expect(reply).toHaveLength(1);
    expect(reply[0]!.startTick).toBeLessThan(deliveries[0]!.dispatchedTick);
    if (queued) {
      expect(ante!.cutTick).toBeNull();
      expect(reply[0]!.startTick).toBe(ante!.endTick);
    }
    return { events, lines: reply.map(l => l.lineId), sounds, extent };
  }
  return { events, lines: firstWindow, sounds, extent };
}
describe("empty-hand contact from the seat (kit/13 §6)", () => {
  for (const [man, spot, mode, event, line, sound] of [
    ["Vince", "face", "normal", "hands.pat.vince", "H1.08", "hit.pat"],
    ["Donnie", "face", "normal", "hands.pat.donnie", "H1.09", "hit.pat"],
    ["Vince", "body", "normal", "hands.pat.vince", "H1.08", "hit.pat"],
    ["Donnie", "body", "normal", "hands.pat.donnie", "H1.09", "hit.pat"],
    ["Vince", "crown", "normal", "hands.hair.vince", "H1.14", "hair.ruffle"],
    ["Donnie", "crown", "normal", "hands.hair.donnie", "H1.13", "hair.ruffle"],
    ["Vince", "face", "fast", "hands.slap.vince", "H1.02", "hit.slap"],
    ["Donnie", "face", "fast", "hands.slap.donnie", "H1.03", "hit.slap"],
    ["Vince", "jacket", "normal", "hands.jacket.vince", "C14.07", null],
    ["Sal", "crown", "serve", "hands.head.sal", "C14.01", "hit.head_pat"],
    ["Sal", "face", "serve", "hands.pat.sal", "H1.07", "hit.pat"],
    ["Sal", "face", "serve fast", "hands.slap.sal", "H1.01", "hit.slap"],
  ] as const) it([man, spot, mode].join(" "), () => {
    const result = tryTouch(man, spot, mode);
    expect(result.extent).toBeGreaterThan(0);
    expect(result.events).toEqual([event]);
    expect(result.lines).toContain(line);
    expect(result.sounds).toEqual(sound ? [sound] : []);
  });
  for (const mode of ["no lean", "focused", "look", "cancel"] as const) it(mode, () => {
    const result = tryTouch("Donnie", "face", mode);
    expect(result.events).toEqual([]);
    expect(result.sounds).toEqual([]);
    if (mode !== "cancel") expect(result.extent).toBe(0);
  });
  it("a fast gesture needs a cheek, not a crown", () => {
    const result = tryTouch("Vince", "crown", "fast");
    expect(result.extent).toBe(0);
    expect(result.events).toEqual([]);
    expect(result.sounds).toEqual([]);
  });
  it("Sal is beyond the arm when seated across the table", () => {
    const result = tryTouch("Sal", "crown");
    expect(result.events).toEqual([]);
    expect(result.sounds).toEqual([]);
  });
});
