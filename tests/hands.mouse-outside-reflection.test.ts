// Additional reflection of hands.mouse-free-return's outside case, with the same
// physical inputs, live opening, draw checks and tick expectations. No scene required.
import { createHash } from "node:crypto";
import { seatEyes } from "../src/core/headset";
import { builtHandPose } from "../src/hands/built";
import { headLean, shoulderFor, shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { add, dist, sub } from "../src/hands/math";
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
function draw(holder: HandSide, slots: number[], miss: boolean, restore: boolean) {
  const puller = holder === "right" ? "left" : "right";
  const night = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
  const w = night.engine.world;
  const v = gameViews["room.v1"], aspect = 16 / 9;
  const ahead = v.aim.map((x, i) => x - v.from[i]) as Vec3;
  const mouse = mouseHands(config, tablePort, { ahead, aspect, fovDegrees: eyesFovDegrees(config, aspect) });
  night.setSource(mouse);
  const prompts: string[] = [], trades: (readonly number[])[] = [], swaps: number[] = [];
  let prompt = "", ended = false, shown = false, wanted = "";
  let returned = -1, outside = false, antes = 0;
  let hands = Infinity, head = Infinity, under = -Infinity;
  let closest = -1;
  const contacts: number[] = [];
  const trace = createHash("sha256"), previous = new Map<string, Vec3>();
  const eyes = seatEyes(config), arm = SLEEVE.upperArmM + SLEEVE.forearmM;
  let raw = 0, solved = 0, drawn = 0, speed = 0, shift = 0, radius = 0;
  let tray: Vec3 | undefined, drop = -1, rest = -1;
  const step = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      const tick = w.tick;
      if (restore) mouse.load(JSON.parse(JSON.stringify(mouse.save())));
      night.engine.step(1);
      const live = night.engine.lastInputs!, lean = headLean(w);
      for (const side of ["left", "right"] as const) {
        const at = shoulderOf(side, config), wrist = builtHandPose(w, side).wrist;
        raw = Math.max(raw, dist(live.hands[side].wrist.p, add(at, sub(live.head.p, eyes))));
        solved = Math.max(solved, dist(w.hands[side].wrist.p, add(at, sub(w.hands.head.p, eyes))));
        drawn = Math.max(drawn, dist(wrist.p, shoulderFor(side, lean ? { ...wrist, lean, withHead: true } : wrist)));
        for (const [name, point] of [["raw", live.hands[side].wrist.p], ["solved", w.hands[side].wrist.p]] as const) {
          const prior = previous.get(side + name);
          if (prior) speed = Math.max(speed, dist(prior, point) * config.clock.tickHz);
          previous.set(side + name, [...point]);
        }
      }
      if (tray) shift = Math.max(shift, dist(tray, tablePort.shape(w, "ashtray")!.p));
      if (wanted) trace.update(JSON.stringify([w.tick, live.hands, w.hands.left, w.hands.right, w.hands.moves, tablePort.playerCards(w)]));
      if (wanted && returned < 0 && w.hands[puller].holds === wanted) returned = -2;
      if (returned === -2 && w.hands[puller].holds === null) returned = tick;
      if (miss && prompt === "draw" && !trades.length && w.hands[puller].holds === null) {
        const last = tablePort.playerCards(w).find(c => c.place === slots[2]);
        if (last && !last.inFan && tray) {
          if (drop < 0) drop = w.tick;
          if (last.atRest) {
            outside = !last.pastLine;
            if (rest < 0) rest = w.tick;
            const at = card(last.id);
            radius = Math.hypot(at[0], at[2]);
          }
        }
      }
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
        if (e.kind === "ante_paid" && e.seat === "You") antes++;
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

  const ante = () => {
    wait("ante");
    const stack = w.things.list.filter(t => t.kind === "stack" && t.owner === "You" && t.where === "table" && t.data.spot === "pile")
      .sort((a, b) => b.p[1] - a.p[1] || b.p[0] - a.p[0])[0];
    take(stack.p);
    expect(w.hands[mouse.active()].holds).toBe(stack.id);
    felt(0, .1); step(135); button("up");
    wait("turn");
  };
  ante();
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
  key("KeyF"); step(70); key("Tab"); step(6); button("up"); step(12);
  expect(mouse.active()).toBe(puller);
  const pull = (slot: number) => {
    expect(prompt).toBe("draw");
    wanted = old[slot];
    expect(tablePort.playerCards(w).find(c => c.id === wanted)).toMatchObject({ inFan: true, heldBy: holder });
    take(card(wanted));
    expect(w.hands[puller].holds).toBe(wanted);
  };
  // Release without dragging: same five back in the fan, no premature exchange.
  pull(slots[0]); button("up"); step(125);
  expect(returned).toBe(holder === "left" ? 6201 : 6196);
  expect(w.hands[puller].holds).toBeNull();
  expect(ids()).toEqual(old);
  expect(tablePort.playerCards(w).every(c => c.inFan && c.heldBy === holder)).toBe(true);
  expect(trades).toEqual([]);
  const sign = puller === "left" ? -1 : 1;
  for (const [i, slot] of slots.entries()) {
    pull(slot);
    // Third at (.14, .085) is deliberately outside the .16 m ring. Normal target is inside.
    if (i === 2) tray = [...tablePort.shape(w, "ashtray")!.p];
    felt(sign * (i === 1 ? .105 : miss && i === 2 ? .14 : .07), .085);
    step(60); button("up");
    if (i + 1 < slots.length) {
      aim(card(old[slots[i + 1]])); step(55);
      expect(w.hands[puller].holds).toBeNull();
      expect(trades).toEqual([]);
    }
  }
  felt(sign * .25, .38); wait("turn");
  wanted = "";
  const traded = (miss ? slots.slice(0, 2) : [...slots]).sort();
  expect(trades).toEqual([traded]);
  expect(swaps).toEqual([traded.length]);
  const next = ids();
  expect(new Set(next).size).toBe(5);
  for (const slot of traded) expect(old).not.toContain(next[slot]);
  expect(next).toEqual(old.map((id, i) => traded.includes(i) ? next[i] : id));
  expect(outside).toBe(true);
  expect(radius).toBeGreaterThanOrEqual(tablePort.layout(w).lineRadius);
  expect(drop).toBeGreaterThan(returned);
  expect(rest).toBeGreaterThanOrEqual(drop);
  expect(shift).toBe(0);
  expect(Math.max(raw, solved, drawn)).toBeLessThanOrEqual(arm);
  expect(speed).toBeLessThanOrEqual(2.2);
  expect(head).toBeGreaterThan(0);
  expect(under).toBeLessThanOrEqual(1e-6);
  expect(hands, `closest at ${closest}, negative ticks: ${contacts.join(",")}`).toBeGreaterThan(0);
  return { returned, drop, rest, radius, shift, hands, head, under, raw, solved, drawn, speed, trades, tick: w.tick, trace: trace.digest("hex") };
}

test("right fan: a third outside card clears the ashtray, also after every-tick mouse restore", () => {
  const first = draw("right", [4, 2, 0], true, false);
  console.log("right outside", first);
  expect(draw("right", [4, 2, 0], true, true)).toEqual(first);
}, 120_000);
