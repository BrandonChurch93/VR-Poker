// Live engine without browser, audio device or an injected move. Stock hand-1
// seeds documented in tests/table.leaveaward.test.ts:5–16, not its fixture.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { pokerKeys } from "../../src/hands/shortcuts";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { faceOf, handOf } from "../../src/scenes/table/cards";
import { placeOf } from "../../src/sound/places";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { console.log((await readTheList()).said); });

it.each(["showdown", "no show", "push_pot", "end_hand"])("desktop reveal: %s", arm => {
  const regular = arm === "showdown", absent = arm === "no show";
  const seed = regular ? 9 : 268;
  const n = startNight({preset: "night.later", mode: "live", seed, autoplay: false, byHands: true});
  const w = n.engine.world;
  const keyboard = pokerKeys();
  const mouse = mouseHands(config, tablePort);
  let token: string | null = null;
  n.setSource({name:"scripted", at(t, world) {
    const sample = regular ? mouse.at(t, world) : stillInputs(t, config);
    if (token) sample.presses.push(token);
    return sample;
  }});

  const keys: [number,string,string][] = [], accepted: number[] = [], normal: number[] = [];
  const rejected: unknown[] = [], turns: unknown[] = [], faces: unknown[] = [];
  let winner = "", ending = "", won = -1, pushed = -1, reveal = -1, attempted = -1;
  let tagged = -1, visible = -1, settled = -1, repeats = 0, repeatedTokens = 0;
  let step = -1, since = -1, last = -1000, was = "";
  let before: number[] = [], after: number[] = [];
  for (let i = 0; i < 12500; i++) {
    // The game and sound rows are stamped BEFORE engine.step increments w.tick.
    const tick = w.tick, prompt = w.game.pending, view = w.game.view;
    if (view && (view.handNumber > 1 || view.nightOver)) break;
    if (step !== w.game.stepNumber) {
      step = w.game.stepNumber;
      since = tick;
      last = -1000;
    }
    token = null;
    const phase = prompt?.what ?? "-";
    const target = regular ? phase === "show" && prompt?.actor === "You"
      : !absent && phase === arm && winner === "You" && ending === "everyone_folded";
    if (target && attempted < 0 && tick - since >= 4) {
      before = handOf(w.things, "You").map(t => faceOf(t)[1]);
      attempted = tick;
      token = keyboard.press(w, "S");
      keys.push([tick, phase, token ?? "blocked S"]);
    } else if (attempted >= 0 && tick <= attempted + 30) {
      repeats++;
      token = keyboard.press(w, "S");
      if (token) repeatedTokens++;
    } else if (view && prompt?.actor === "You" && tick - since >= 42 && tick - last >= 120) {
      const key = phase === "ante" ? "A" : phase === "draw" ? "D" :
        phase === "turn" ? (view.toCallStacks ? "A" : regular ? "Space" : "B") : null;
      if (key) {
        last = tick;
        if (key === "Space") {
          mouse.push(tick, {type:"key",code:"Space",down:true,focused:false});
          mouse.push(tick + 1, {type:"key",code:"Space",down:false,focused:false});
        } else token = keyboard.press(w, key);
        keys.push([tick, phase, token ?? key]);
      }
    }
    n.engine.step(1);
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") rejected.push(e);
      if (e.kind === "move") turns.push([tick, e.seat, e.move]);
      if (e.kind === "pot_ended") {
        winner = e.winners.join(",");
        ending = e.endedBy;
        won = tick;
      }
      if (e.kind === "pot_pushed") pushed = tick;
      if (e.kind === "hand_shown" && e.seat === "You") normal.push(e.tick);
      if (e.kind === "player_showed_after_win") accepted.push(e.tick);
    }
    if (reveal < 0) reveal = accepted[0] ?? normal[0] ?? -1;
    if (attempted >= 0 || won >= 0) {
      const cards = handOf(w.things, "You");
      const ys = cards.map(t => faceOf(t)[1]);
      const up = cards.filter(t => t.data.faceUp).length;
      const turning = cards.filter(t => t.data.path).length;
      const positive = ys.filter(y => y > 0).length;
      const state = [cards.length,up,turning,positive].join("/");
      if (state !== was) {
        faces.push([tick,state,ys,cards[0]?.data.homeN]);
        was = state;
      }
      if (tagged < 0 && up === 5) tagged = tick;
      if (visible < 0 && positive === 5) visible = tick;
      if (settled < 0 && positive === 5 && !turning && cards.every(t => t.where === "table" && !t.heldBy)) {
        settled = tick;
        after = ys;
      }
    }
    if (pushed >= 0 && tick - pushed >= 90) break;
  }
  const flips = w.sound.events.filter(e => e.action === "play" && e.id === "cards.flip");
  const mine = flips.filter(e => e.source === "seat:You");
  const at = placeOf("seat:You", w, config);
  console.log(JSON.stringify({arm,seed,end:w.tick,pending:w.game.pending,keys,turns,rejected,won,winner,ending,pushed,
    attempted,repeats,repeatedTokens,accepted,normal,reveal,tagged,visible,settled,before,after,faces,at,flips}));
  expect(w.hands.autoplay).toBe(false);
  expect(rejected).toEqual([]);
  expect(winner).toBe("You");
  expect(ending).toBe(regular ? "showdown" : "everyone_folded");
  expect(won).toBeGreaterThan(0);
  expect(pushed).toBeGreaterThan(won);
  expect(accepted).toEqual(regular || absent ? [] : [attempted]);
  expect(normal).toEqual(regular ? [attempted] : []);
  if (absent) {
    expect([attempted, tagged, visible, settled]).toEqual([-1,-1,-1,-1]);
    expect(flips).toEqual([]);
    return;
  }
  expect(attempted).toBeGreaterThan(0);
  if (!regular) {
    expect(attempted).toBeGreaterThan(won);
    expect(attempted < pushed).toBe(arm === "push_pot");
  }
  expect([repeats,repeatedTokens]).toEqual([30,0]);
  expect(before).toHaveLength(5);
  expect(before.every(y => y < -0.99)).toBe(true);
  expect(tagged).toBe(reveal + 1);
  expect(visible).toBeGreaterThan(tagged);
  expect(settled).toBeGreaterThanOrEqual(visible);
  expect(after.every(y => y > 0.99)).toBe(true);
  expect(at).not.toBeNull();
  expect(mine.map(e => [e.tick, e.at])).toEqual([[reveal,at]]);
  expect(mine[0].gain).toBeGreaterThan(0);
  expect(mine[0].silent).not.toBe(true);
  if (!regular) expect(flips).toHaveLength(1);
});
