// Play from the ante with mouse hands. Measure the original cards at the
// accepted swap, before the table starts the discard and deals replacements.
import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf } from "../../src/scenes/table/money";
import { placeDrawSlide } from "../../src/sound/draw-slide";
import { soundOfHappening } from "../../src/sound/system";
import { placeOf } from "../../src/sound/places";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

function play(mode: "live" | "capture", later = false) {
  const n = startNight({ mode, preset: later ? "night.later" : "night.first", seed: later ? 1987 : 2,
    byHands: true, autoplay: false });
  const { engine } = n, w = engine.world, { aim, from } = gameViews["room.v1"], aspect = 16 / 9;
  const m = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource(m);
  const step = (count: number) => engine.step(count);
  const wait = (what: string) => {
    for (let i = 0; i < 5000 && !(w.game.pending?.actor === "You" && w.game.pending.what === what); ++i) step(1);
    expect(w.game.pending).toMatchObject({ actor: "You", what });
    if (later) step(120);
  };
  let x = 0, y = -.2;
  const move = (u: number, v: number) => {
    const steps = later ? 28 : 1;
    for (let i = 1; i <= steps; i++) {
      m.push(w.tick, { type: "move", x: x + (u - x) * i / steps, y: y + (v - y) * i / steps });
      if (later) step(1);
    }
    x = u; y = v;
    if (later) step(18);
  };
  const point = (p: Vec3) => move(...m.screenOf(p)!);
  const button = (type: "down" | "up") => m.push(w.tick, { type });
  const key = (code: string, shift = false) => {
    for (const down of [true, false]) {
      m.push(w.tick, { type: "key", code, down, shift });
      if (!later && down) step(1);
    }
  };
  const take = (p: Vec3) => {
    point(p); if (!later) step(32);
    button("down"); step(later ? 90 : 110);
  };
  const felt = (u: number, z: number) => point([u, config.seat.tableHeightM, z]);
  wait("ante");
  const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack")
    .sort((a, b) => b.p[1] - a.p[1] || (later ? 0 : b.p[0] - a.p[0]))[0];
  take(stack.p); felt(later ? -.04 : 0, later ? .09 : .1);
  if (!later) step(135);
  button("up"); wait("turn");
  move(later ? -.1 : 0, later ? .95 : .94); button("down"); step(2);
  move(later ? -.1 : 0, later ? .74 : .71); if (!later) step(35);
  button("up"); step(later ? 15 : 20);
  if (later) felt(.1, .3);
  key(later ? "KeyK" : "Space"); wait("draw");
  const slides = () => w.sound.events.filter(s => s.id === "cards.slide" && s.source === "seat:You" && s.action === "play");
  return { n, w, step, point, take, key, button, felt, slides };
}

function trade(mode: "live" | "capture", slots: number[]) {
  const { n, w, step, take, button, key, felt, point, slides } = play(mode);
  const ids = tablePort.playerCards(w).sort((a, b) => a.place - b.place).map(c => c.id);
  const card = (slot: number) => w.things.list.find(t => t.id === ids[slot])!;
  key("Tab"); step(10); key("Tab"); step(10);
  take(card(2).p); key("KeyF"); step(70); key("Tab"); step(6); button("up"); step(12);
  take(card(4).p); expect(w.hands.right.holds).toBe(ids[4]);
  button("up"); step(125);
  expect(tablePort.playerCards(w).every(c => c.inFan && c.heldBy === "left")).toBe(true);
  expect(slides()).toEqual([]);
  for (const [i, slot] of slots.entries()) {
    take(card(slot).p); expect(w.hands.right.holds).toBe(ids[slot]);
    felt(i === 1 ? .105 : .07, .085); step(60); button("up");
    if (i + 1 < slots.length) { point(card(slots[i + 1]).p); step(55); }
  }
  felt(.25, .38);
  for (let i = 0; i < 600; i++) {
    step(1);
    const event = w.game.happenings.find(e => e.kind === "cards_swapped" && e.seat === "You" && e.count === slots.length);
    if (event?.kind !== "cards_swapped") continue;
    const loose = slots.map(card);
    const centre = [0, 1, 2].map(axis => loose.reduce((sum, c) => sum + c.p[axis], 0) / slots.length);
    const rows = slides();
    console.log(mode, slots, w.tick - 1, loose.map(c => c.id), centre, rows[0].at, rows[0].take, rows[0].gain);
    expect(rows).toHaveLength(1);
    expect(rows[0].tick).toBe(w.tick - 1);
    expect(w.hands.moves).toEqual([{ do: "cards_past_line", cards: [...slots].sort() }]);
    expect(centre).not.toEqual(placeOf("seat:You", w, config));
    // The engine has advanced its clock. Reconstruct its sound-slot inputs
    // without touching the night; doubtful origins must keep the original row.
    const atSwap = { ...w, tick: event.tick }, inputs = n.engine.lastInputs!, sound = soundOfHappening(event)!;
    expect(placeDrawSlide(atSwap, inputs, event, sound)).toEqual({ ...sound, at: centre });
    for (const press of ["shortcut:draw", "move:{}"])
      expect(placeDrawSlide(atSwap, { ...inputs, presses: [press] }, event, sound)).toBe(sound);
    expect(placeDrawSlide(w, inputs, event, sound)).toBe(sound);
    expect(placeDrawSlide(atSwap, inputs, { ...event, seat: "Sal" }, sound)).toBe(sound);
    expect(placeDrawSlide(atSwap, inputs, { ...event, count: 0 }, sound)).toBe(sound);
    for (const change of [{ heldBy: "right" as const }, { asleep: false }, { p: [NaN, .74, 0] as Vec3 },
      { data: { ...loose[0].data, path: true } }, { id: "card.unknown" }]) {
      const list = w.things.list.map(c => c === loose[0] ? { ...c, ...change } : c);
      expect(placeDrawSlide({ ...atSwap, things: { ...w.things, list } }, inputs, event, sound)).toBe(sound);
    }
    step(12);
    expect(slides()).toHaveLength(1);
    expect(rows[0].at).toEqual(centre);
    return rows[0];
  }
  throw Error("No accepted physical exchange");
}

it("a real single discard sounds where it rests, not at the seat", () => { trade("live", [4]); }, 60_000);
it("two discards make one centred slide, identical live and in capture", () => {
  const live = trade("live", [4, 0]);
  expect(trade("capture", [4, 0])).toEqual(live);
}, 90_000);

it("a throw at Vince returns without a trade or player slide", () => {
  const { n, w, take, point, key, button, step, slides } = play("capture", true);
  take(tablePort.shape(w, "fan.You")!.p);
  expect(w.hands.right.holds === "fan.You" || w.hands.left.holds === "fan.You").toBe(true);
  point(w.men.Vince.headDrawn!.p); key("KeyT", true); button("up");
  step(480);
  expect(n.set.shop.dispatchedEvents().map(d => d.event)).toContain("hands.cards.vince");
  expect(w.game.pending).toMatchObject({ actor: "You", what: "draw" });
  expect(tablePort.playerCards(w).filter(c => c.atRest && c.heldBy === null)).toHaveLength(5);
  expect(slides()).toEqual([]);
}, 60_000);
