import { Group } from "three";
import { beforeAll, expect, it } from "vitest";
import { gameViews, eyesFovDegrees } from "../../src/capture/views";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Pose, Vec3 } from "../../src/core/world";
import { add, cross, lerp3, norm, qAxis, qSlerp, rot, sub } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { mouseHands, mouseKeys } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { buildBoomDoor } from "../../src/shop/boomdoor3d";
import { BOOM_KEYS, keyUnder, type BoomKey } from "../../src/shop/boomkeys";
import { buildBoomKeys } from "../../src/shop/boomkeys3d";
import { indexTipOf } from "../../src/shop/touch";
import { readTheList } from "../../src/sound/testing/listread";

// Same two sources of use the player has: the grip's T and a free index
// finger. Neither tells the shop a target; the world must recover it.
function pair() {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const w = night.engine.world;
  const view = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, {
    ahead: sub(view.aim, view.from), aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9),
  });
  let elapsed = 0, turn = Infinity;
  let wrist: Pose | undefined;
  night.setSource({
    name: mouse.name,
    at(tick, world) {
      const input = mouse.at(tick, world);
      if ([30, 40].includes(elapsed++)) input.presses.push("shop.buy:boombox");
      if (wrist) input.hands.right.wrist = wrist;
      if (tick >= turn) {
        const t = tick - turn;
        input.head.q = qAxis([0, 1, 0], -170 * Math.PI / 180 * Math.min(1, t / 60));
        if (t === 70) input.presses.push("shop.buy:camera");
        if (t === 80 || t === 90) input.presses.push("shop.buy:darts");
      }
      return input;
    },
  });
  const step = (n = 1) => night.engine.step(n);
  const boxes = () => w.shop.bought.map(row => w.things.list.find(t => t.data?.bought === row.uid));
  while (elapsed < 4800 && !(w.shop.bought.length === 2 && boxes().every(t => t?.asleep && t.where === "floor"))) step();
  step(60);
  expect(boxes()).toMatchObject(["bought.1", "bought.2"].map(id => ({ id, kind: "boombox", where: "floor", asleep: true })));
  const first = boxes()[0]!, second = boxes()[1]!;
  const key = (what: "switch" | "lean" | "tip", down: boolean) =>
    mouse.push(w.tick, { type: "key", code: mouseKeys.keys.find(k => k.do === what)!.codes[0]!, down });
  let x = -0.9, y = 0.95;
  function go(tx: number, ty: number, ticks: number) {
    const x0 = x, y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + (tx - x0) * i / ticks;
      y = y0 + (ty - y0) * i / ticks;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
  }
  key("switch", true); step(2); key("switch", false); step(10);
  go(0.9, 0.95, 5);
  mouse.push(w.tick, { type: "down" }); step(2);
  go(-0.9, -0.95, 20);
  mouse.push(w.tick, { type: "up" }); step(5);
  const top = () => mouse.screenOf([second.p[0], second.p[1] + 0.149, second.p[2]]);
  go(...top()!, 20); step(10);
  key("lean", true); step(60);
  const leaned = top();
  if (leaned) go(...leaned, 6);
  step(20);
  mouse.push(w.tick, { type: "down" }); step(120);
  key("lean", false); go(0, 1 - 520 / 720 * 2, 20); step(120);
  expect(w.hands.left.holds).toBe(second.id);

  const keys = buildBoomKeys(new Group()), doors = buildBoomDoor(new Group());
  const see = () => {
    keys.draw(w);
    doors.draw(w);
    return [first, second].map(box => [
      doors.last().shown.find(row => row.thing === box.id)?.share,
      keys.last().shown.find(row => row.thing === box.id)?.down.join(","),
    ]);
  };
  // As in shop.boomdoor: point the free index down, approach from above
  // the actual rotated key and lift off again. Read the physical contact.
  function press(k: BoomKey) {
    const hand = w.hands.right;
    const offset = indexTipOf("right", { p: [0, 0, 0], q: [0, 0, 0, 1] }, hand.pinch, hand.curl);
    const dir = norm(offset);
    const q = qAxis(norm(cross(dir, [0, -1, 0])), Math.acos(-dir[1]));
    const reach = (above: number, ticks: number) => {
      const local: Vec3 = [BOOM_KEYS.x[k], BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius + above, BOOM_KEYS.z];
      const p = sub(add(first.p, rot(first.q, local)), rot(q, offset));
      const from = structuredClone(hand.wrist);
      for (let i = 1; i <= ticks; i++) {
        wrist = { p: lerp3(from.p, p, i / ticks), q: qSlerp(from.q, q, i / ticks) };
        step();
      }
      step(4);
    };
    reach(0.08, 90);
    expect(keyUnder(w, "right")).toBeNull();
    reach(0, 40);
    expect(keyUnder(w, "right"), k).toEqual({ thing: first.id, key: k });
    expect(w.hands.right.holds).toBeNull();
    const down = see();
    step(60);
    reach(0.08, 40);
    expect(keyUnder(w, "right")).toBeNull();
    return down;
  }
  let cursor = w.sound.events.length;
  const sample = (label: string, down?: ReturnType<typeof see>) => {
    const rows = w.sound.events.slice(cursor);
    cursor = w.sound.events.length;
    const actions = (id: string) => rows.filter(e => e.id === id).map(e => [e.action, e.key]);
    const result = { playing: w.shop.boomboxPlaying, controls: see(), down,
      tape: actions(config.music.tape.id), hiss: actions("tape.hiss"), clicks: actions("tape.buttons").length };
    console.log(label, w.tick, JSON.stringify(result));
    return result;
  };
  function t(label: string) {
    expect(w.hands.left.holds).toBe(second.id);
    key("tip", true); step(20); key("tip", false); step(60);
    return sample(label);
  }
  try {
    const start = t("T2");
    const stop = sample("stop1", press("stop"));
    // Keep the failure above, but don't let it make the next probe vacuous.
    // On a correct build none of the three recovery taps is necessary.
    if (!stop.playing) expect(t("restore after Stop").playing).toBe(true);
    const eject = sample("eject1", press("eject"));
    if (!eject.playing) expect(t("restore after Eject").playing).toBe(true);
    const transfer = sample("play1", press("play"));
    const back = t("T2 takeover");
    const off = t("T2 stop");
    if (off.playing) expect(t("reset to silence").playing).toBe(false);
    const replay = sample("play1 again", press("play"));
    // Real paid orders with the player looking away (shop.takeoff-table).
    // Keep #2 in hand. The floor can retire #1 but not its sibling.
    turn = w.tick;
    let gone = -1;
    for (let i = 0; i < 3200 && gone < 0; i++) {
      step();
      if (w.shop.gone.includes(first.id)) gone = w.tick;
    }
    step(30);
    const after = sample("after removal", undefined);
    console.log("gone", gone, first.where, second.where, w.hands.left.holds);
    return { start, stop, eject, transfer, back, off, replay, gone, after,
      removed: !w.things.list.some(t => t.id === first.id && t.where !== "away"), held: w.hands.left.holds };
  } finally {
    keys.dispose();
    doors.dispose();
  }
}

let run: ReturnType<typeof pair>;
beforeAll(async () => {
  await readTheList();
  run = pair();
}, 120_000);

const sound = (action: string) => ({ tape: [[action, "boombox.tape"]], hiss: [[action, "boombox.hiss"]] });
const secondPlaying = [[0, ""], [0, "play"]];
const firstPlaying = [[0, "play"], [0, ""]];

it("T starts exactly one keyed tape on held bought.2", () => {
  expect(run.start).toMatchObject({ ...sound("play"), playing: true, clicks: 1 });
  expect(run.start.controls).toEqual(secondPlaying);
});

it("inactive Stop and Eject click only their own keys without interrupting the sibling", () => {
  for (const [state, key] of [[run.stop, "stop"], [run.eject, "eject"]] as const) {
    expect.soft(state).toMatchObject({ playing: true, clicks: 1, tape: [], hiss: [] });
    expect.soft(state.down?.map(row => row[1])).toEqual([key, "play"]);
  }
  expect.soft(run.stop.controls).toEqual(secondPlaying);
  expect.soft(run.eject.controls).toEqual([[1, ""], [0, "play"]]);
});

it("physical Play seats #1 and moves playback; T on #2 takes it back before stopping it", () => {
  for (const [state, controls] of [[run.transfer, firstPlaying], [run.back, secondPlaying]] as const) {
    expect.soft(state.playing).toBe(true);
    expect.soft(state.controls).toEqual(controls);
    // Under the existing keys a new play replaces the old one, with or without explicit stops.
    for (const key of ["tape", "hiss"] as const)
      expect.soft([sound("play")[key], [...sound("stop")[key], ...sound("play")[key]]]).toContainEqual(state[key]);
  }
  expect.soft(run.off).toMatchObject({ ...sound("stop"), playing: false, controls: [[0, ""], [0, ""]] });
});

it("control: a fresh physical Play starts one tape before the floor retires its exact order", () => {
  expect(run.replay).toMatchObject({ ...sound("play"), clicks: 1, playing: true });
  expect(run.gone).toBeGreaterThan(0);
  expect([run.removed, run.held]).toEqual([true, "bought.2"]);
});

it("the floor retiring the playing unit leaves no ghost tape or latched sibling", () => {
  expect.soft(run.replay.controls).toEqual(firstPlaying);
  expect.soft(run.after).toMatchObject({ ...sound("stop"), playing: false, clicks: 0 });
  expect.soft(run.after.controls).toEqual([[undefined, undefined], [0, ""]]);
});
