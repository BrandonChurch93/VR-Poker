// B15248 and B15229. Exact captured client coordinates and press clocks;
// the ten preceding moves were not timestamped. Hold their schedule fixed.
import { beforeAll, expect, it } from "vitest";
import { desktopEyesInput, eyesFovDegrees, gameViews } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { sub } from "../../src/hands/math";
import { mouseHands, type MouseEvent } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });
const width = 1280, height = 720, aspect = width / height;
const up = 3731, project = 3692, px = 643.5172729492188, py = 595.5152587890625;
const move = (x: number, y: number): MouseEvent => ({ type: "move", x: 2 * x / width - 1, y: 1 - 2 * y / height });
type Line = { ticks: number; holds?: string; tap?: boolean; cardTarget?: string };
type SavedHand = { mode: string; holds: string | null; p: number[]; q: number[]; lineTick: number; line: Line[] };
type Snapshot = { s: { tick: number; left: SavedHand; right: SavedHand; button: boolean; buttonHand?: string;
  feltTap?: { start: number; target: string; lean?: number[] }; lean: number[]; x: number; y: number } };

it.each([3721, 3723])("first ante, card down %i up 3731", down => {
  const n = startNight({ mode: "live", preset: "night.first", seed: 1987, byHands: true, autoplay: false });
  const { engine } = n, w = engine.world;
  const { aim, from } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect, ahead: sub(aim, from), fovDegrees: eyesFovDegrees(config, aspect) });
  n.setSource({ name: "mouse", at: (tick, world) => desktopEyesInput(mouse.at(tick, world), tick, width, height, true) });
  const card = w.things.list.find(t => t.kind === "house_card")!;
  const trace: string[] = [], changes: unknown[] = [], picks: number[] = [], contacts: number[] = [];
  const errors: number[] = [], grips: number[] = [], spends: number[] = [], opens: number[] = [];
  let last = "", min = Infinity;
  while (w.tick < up + 120) {
    const t = w.tick;
    const events: MouseEvent[] = [];
    if (t >= project && t < project + 10) {
      const f = (t - project + 1) / 10;
      events.push(move(Math.fround(640 + (px - 640) * f), Math.fround(636.5 + (py - 636.5) * f)));
    }
    if (t === down || t === up) events.push(move(px, py), t === down ? { type: "down", shift: false } : { type: "up" });
    for (const event of events) mouse.push(t, event);
    const before = w.shop.cardOpen;
    engine.step(1);
    if (t < project - 1) continue;
    const { s } = mouse.save() as Snapshot;
    const active = mouse.active(), h = s[active], a = w.hands[active];
    const read = n.set.shop.cardTouch(), v = w.game.view;
    if (s.tick !== t || w.game.pending?.actor !== "You" || w.game.pending.what !== "ante" ||
        w.game.stepNumber !== 5 || v?.potDollars !== 30 || v.seats.You.dollars !== 200 || w.game.over) errors.push(t);
    if (card.heldBy || w.hands.left.holds || w.hands.right.holds) grips.push(t);
    if (w.shop.spends.length || w.shop.orders.length || w.shop.bought.length || w.game.happenings.some(e => e.kind === "money_spent")) spends.push(t);
    if (!before && w.shop.cardOpen) opens.push(t);
    for (const press of read.presses) if (press === "shop.card.pick") {
      picks.push(t);
      if (read.fingers.some(f => f.touching && f.uv)) contacts.push(t);
    }
    const finger = read.fingers.find(f => f.side === active);
    if (finger?.uv) min = Math.min(min, finger.gapM);
    const phase = h.line[0], face = !!tablePort.feltFace!(w);
    const key = [s.button, active, h.mode, s.feltTap?.target, !!s.feltTap?.lean, phase?.cardTarget,
      phase?.tap, card.asleep, face, w.shop.cardOpen, finger?.touching].join("/");
    if (last !== key) { changes.push([t, key, card.p.slice(), finger?.gapM]); last = key; }
    trace.push(JSON.stringify({ down, t, world: w.tick, events, active, button: s.button, by: s.buttonHand,
      pointer: [s.x,s.y], mode: h.mode, held: h.holds, tap: s.feltTap ?? null, lean: s.lean, lineTick: h.lineTick,
      line: h.line.map(p => [p.ticks,p.holds,p.cardTarget,p.tap]), goal: [h.p,h.q], eye: w.hands.head,
      tracked: a.tracked, wrist: a.wrist, palm: w.things.handWas[active].p, lag: w.hands.more[active].lag,
      card: { p: card.p, q: card.q, v: card.v, asleep: card.asleep, held: card.heldBy, where: card.where, face },
      fingers: read.fingers, presses: read.presses, open: w.shop.cardOpen, step: w.game.stepNumber,
      prompt: w.game.pending, cash: v?.seats.You.dollars, pot: v?.potDollars }));
  }
  console.log(trace.join("\n"));
  console.log("SUMMARY", JSON.stringify({ down, up, changes, min, errors, grips, spends, opens, picks, contacts }));
  expect(errors).toEqual([]);
  expect(grips).toEqual([]);
  expect(spends).toEqual([]);
  expect(picks).toHaveLength(1);
  expect(contacts).toEqual(picks);
  expect(opens).toEqual(picks);
  expect(w.shop.cardOpen).toBe(true);
}, 90000);
