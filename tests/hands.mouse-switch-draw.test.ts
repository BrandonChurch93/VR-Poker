import { beforeAll, expect, test } from "vitest";
import { config } from "../src/core/config";
import type { HandSide, Vec3 } from "../src/core/world";
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { mouseHands, mouseTakesKey } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { clearances, underFelt } from "../src/hands/bench";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// Same live opening and projection as capture/api.ts. No injected poker moves or prearranged hands.
function draw(holder: HandSide, slot: number) {
  const puller = holder === "right" ? "left" : "right";
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = night.engine.world;
  const v = gameViews["room.v1"], aspect = 16 / 9;
  const ahead = v.aim.map((x, i) => x - v.from[i]) as Vec3;
  const mouse = mouseHands(config, tablePort, { ahead, aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  night.setSource(mouse);
  const prompts: string[] = [], trades: (readonly number[])[] = [], swaps: number[] = [];
  let prompt = "", ended = false, shown = false, wanted = "";
  let hands = Infinity, head = Infinity, under = -Infinity;
  let closest = -1;
  const contacts: number[] = [];
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      const tick = w.tick;
      night.engine.step(1);
      const gap = clearances(w);
      if (gap.hands < hands) { hands = gap.hands; closest = tick; }
      if (gap.hands < 0) contacts.push(tick);
      head = Math.min(head, gap.head);
      under = Math.max(under, underFelt(w, { port: tablePort }));
      const p = w.game.pending?.actor === "You" ? w.game.pending.what : "";
      if (prompt !== p && p) prompts.push(p + ":" + w.game.view?.stage);
      prompt = p;
      if (wanted && (w.hands[holder].holds !== "fan.You" || (w.hands[puller].holds && w.hands[puller].holds !== wanted))) {
        throw Error(`tick ${tick}: wanted ${wanted} opposite fan, got ${w.hands[puller].holds} opposite ${w.hands[holder].holds}`);
      }
      for (const m of w.hands.moves) if (m.do === "cards_past_line") trades.push(m.cards);
      for (const e of w.game.happenings) {
        if (e.kind === "move_refused") throw Error(`tick ${tick}: ${JSON.stringify(e)}`);
        if (e.kind === "cards_swapped" && e.seat === "You") swaps.push(e.count);
        if (e.kind === "hand_shown" && e.seat === "You") shown = true;
        if (e.kind === "hand_ended") ended = true;
      }
    }
  };
  const wait = (what: string) => {
    for (let i = 0; i < 4500 && !ended && prompt !== what; i++) step(1);
    expect(ended ? "end" : prompt, "tick " + w.tick).toBe(what);
  };
  const move = (x: number, y: number) => mouse.push(w.tick, { type: "move", x, y });
  const aim = (p: Vec3) => {
    const xy = mouse.screenOf(p);
    if (!xy || !xy.every(x => Math.abs(x) < 1)) throw Error("off screen at " + w.tick);
    move(...xy);
  };
  const felt = (x: number, z: number) => aim([x, config.seat.tableHeightM, z]);
  const button = (type: "down" | "up") => mouse.push(w.tick, { type });
  const key = (code: string) => {
    expect(mouseTakesKey(w, code, false)).toBe(true);
    mouse.push(w.tick, { type: "key", code, down: true });
    step(1);
    mouse.push(w.tick, { type: "key", code, down: false });
  };
  const take = (p: Vec3) => { aim(p); step(32); button("down"); step(110); };
  const ids = () => tablePort.playerCards(w).sort((a, b) => a.place - b.place).map(c => c.id);
  const card = (id: string) => w.things.list.find(t => t.id === id)!.p;
  const check = () => { expect(w.game.view?.toCallStacks).toBe(0); key("Space"); };

  wait("ante");
  const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
    .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
  take(stack.p);
  expect(w.hands[mouse.active()].holds).toBe(stack.id);
  felt(0, .1); step(135); button("up");
  wait("turn");
  move(0, .94); button("down"); step(2); move(0, .71); step(35); button("up"); step(20);
  check(); wait("draw");

  const old = ids();
  expect(old).toHaveLength(5);
  // The left hand is only on loan from the ante: explicitly select right, then left if wanted.
  expect(mouse.active()).toBe("left");
  key("Tab"); step(10);
  if (holder === "left") { key("Tab"); step(10); }
  expect(mouse.active()).toBe(holder);
  take(card(old[2]));
  expect(w.hands[holder].holds).toBe("fan.You");
  wanted = old[slot];
  key("KeyF"); step(70); key("Tab"); step(6); button("up"); step(12);
  expect(mouse.active()).toBe(puller);
  take(card(wanted));
  expect(w.hands[puller].holds).toBe(wanted);
  const sign = puller === "left" ? -1 : 1;
  felt(sign * .07, .085); step(60); button("up"); felt(sign * .25, .38);
  wait("turn");
  wanted = "";
  expect(trades).toEqual([[slot]]);
  expect(swaps).toEqual([1]);
  const next = ids();
  expect(next).toHaveLength(5);
  expect(old).not.toContain(next[slot]);
  expect(next).toEqual(old.map((id, i) => i === slot ? next[i] : id));

  key("Tab"); step(10); felt(0, .42); step(22); button("down"); step(100); button("up"); step(100);
  expect(w.hands[holder].holds).toBeNull();
  check(); wait("show");
  take(card(next[2])); key("KeyF"); step(70); key("KeyF"); wait("end");
  expect(shown).toBe(true);
  expect(prompts).toEqual(["ante:ante", "turn:before_draw", "draw:draw", "turn:after_draw", "show:showdown"]);
  expect(head).toBeGreaterThan(0);
  expect(under).toBeLessThanOrEqual(1e-6);
  expect(hands, `closest at ${closest}, negative ticks: ${contacts.join(",")}`).toBeGreaterThan(0);
}

for (const side of ["right", "left"] as const) {
  test.each([0, 1, 2, 3, 4])(`${side} fan: Tab, trade only slot %i and show`, i => draw(side, i), 60_000);
}
