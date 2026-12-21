// No approved audio or transport. Times and hashes below are fixtures.
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { emptyWorld, type World } from "../../src/core/world";
import { forgetActFiles, giveActFile } from "../../src/faces/acts";
import { bodyActClock } from "../../src/faces/body-act";
import { faceAt } from "../../src/faces/face";
import { readPerformance } from "../../src/faces/performance";
import { makeVinceMouth, type VinceCue } from "../../src/faces/vince-mouth";
import { ownGiver, type OwnTable } from "../../src/scenes/men/own";
import { carriedGlassOf } from "../../src/scenes/table/glasshold";
import { placeOf, TABLE } from "../../src/scenes/table/layout";
import { kindOf } from "../../src/scenes/table/kinds";
import { headDrawnAt } from "../../src/scenes/vince/built/headdrawn";
import own from "../../src/scenes/vince/built/own.json";
import { ownDrawnAt, SIPS, TELL_WORD } from "../../src/scenes/vince/built/played";

const props = ownGiver(own as unknown as OwnTable, ownDrawnAt);
const pick = "vince.toothpick_click", drink = "vince.sip_swallow";
const cuts = [[0, 6], [0, 7, 13], [0, 8]].map((marks, i) =>
  ({ sha256: String(i + 1).repeat(64), marks, ticks: 18 }));
const sip = { sha256: "4".repeat(64), marks: [0, 20], ticks: 39 };
const bank = { [pick]: cuts, [drink]: [sip] };
const k = config.clock.tickHz / config.clock.puppetStepHz, start = 200;
const edge = { idle: start + 33, sip: start + 92 };
beforeEach(() => {
  for (const id of ["F1.28", "F1.30"]) giveActFile(readPerformance(
    JSON.parse(readFileSync("public/faces/" + id + ".json", "utf8")), msg => { throw Error(msg); }));
});
afterEach(() => { forgetActFiles(); vi.restoreAllMocks(); });

function scene(action: keyof typeof edge, variant = 0) {
  const w = emptyWorld(config, 2), s = w.men.Vince;
  w.mode = "live"; w.game.started = true; w.ui.screen = "seated";
  Object.assign(s, { action, actionSince: start, actionUntil: start + (action === "idle" ? 8 :
    k * SIPS["vince.action.sip." + (variant + 1)].steps), variant: action === "idle" ? 0 : variant, idlePick: variant });
  const [x, z] = placeOf("glass.Vince").at;
  w.things.list.push({ id: "glass.Vince", kind: "glass", owner: "Vince", where: "table",
    p: [x, TABLE.feltY + kindOf("glass").size[1] / 2, z], q: [0, 0, 0, 1], asleep: true,
    v: [0, 0, 0], w: [0, 0, 0], heldBy: null, data: { on: "felt", fill: .6 } });
  const at = (tick: number) => {
    w.tick = tick;
    s.own = props(s, tick, k);
    s.headDrawn = headDrawnAt(w, tick, config);
    return w;
  };
  return { w, s, at, g: w.things.list[0], t: edge[action] };
}
const hook = () => makeVinceMouth(config, bank, () => true)!;

it("requires a complete bank with distinct, intact, bounded cuts; has no default route", () => {
  const ready = vi.fn(() => true);
  expect(makeVinceMouth(config)).toBeUndefined();
  for (const bad of [cuts.slice(1), [...cuts, cuts[0]], [cuts[0], cuts[0], cuts[2]],
    ...[[0], [1, 3], [0, 0], [0, 3, 2], [0, 1, 2, 3], [0, 18]].map(marks =>
      [{ ...cuts[0], marks }, ...cuts.slice(1)])]) {
    expect(makeVinceMouth(config, { [pick]: bad }, ready)).toBeUndefined();
  }
  for (const bad of [{ ...sip, ticks: 65 }, { ...sip, ticks: 20 }, { ...sip, sha256: "" },
    ...[[0], [0, 19], [0, 21], [0, 20, 23]].map(marks => ({ ...sip, marks }))]) {
    expect(makeVinceMouth(config, { [drink]: [bad] }, ready)).toBeUndefined();
  }
  expect(ready).not.toHaveBeenCalled();
});

for (const action of ["idle", "sip"] as const) {
  for (const variant of [0, 1, 2]) it(action + " " + variant + ": one whole cut at the drawn edge only", () => {
    const { w, at, t, g, s } = scene(action, variant);
    const read = hook(), cues: VinceCue[] = [];
    const random = vi.spyOn(Math, "random");
    for (let tick = start; tick < start + 180; tick++) {
      at(tick);
      const now = read(w, true);
      if (now) cues.push(now);
      if (tick === t) {
        expect(now).toEqual({ action: "start", id: action === "idle" ? pick : drink,
          key: (action === "idle" ? pick : drink) + ":" + start, tick, at: s.headDrawn!.mouth,
          source: "Vince.mouth", force: action === "idle" ? .4 : .5, cut: action === "idle" ? cuts[variant] : sip });
        expect(read(w, true)).toBeUndefined();
        if (action === "sip") {
          expect(carriedGlassOf(w, g, tick)).not.toBeNull();
          expect(ownDrawnAt(s, tick, k).step).toBe(23);
          expect(bodyActClock(w, "Vince", tick, config)).toBeNull();
        }
      }
      if (action === "sip" && tick === t + 20) {
        expect(ownDrawnAt(s, tick, k).step).toBe(28);
        expect(bodyActClock(w, "Vince", tick, config)).toMatchObject({ id: "F1.30", since: tick });
      }
    }
    expect(cues).toHaveLength(1);
    expect(random).not.toHaveBeenCalled();
    expect(w.sound.events).toEqual([]);
  });

  it(action + ": missing, not ready, stale, skipped, copied or resumed cannot catch up", () => {
    for (const how of ["missing", "cold", "late", "gap", "copy", "closed", "seek", "no face"]) {
      const { t, at, w } = scene(action);
      let loaded = how !== "cold";
      const read = how === "missing" ? makeVinceMouth(config, bank)! : makeVinceMouth(config, bank, () => loaded)!;
      if (how === "seek") read(at(t + 3), true);
      if (how !== "late") read(at(t - (how === "gap" ? 2 : 1)), how !== "closed");
      if (how === "no face") forgetActFiles();
      at(t);
      const state = JSON.stringify(w), face = () => faceAt({ world: w, man: "Vince", tick: t, config, stepped: false });
      const before = face();
      expect(read(how === "copy" ? structuredClone(w) : w, true), how).toBeUndefined();
      loaded = true;
      expect(read(w, true), how).toBeUndefined();
      expect(face()).toEqual(before);
      expect(JSON.stringify(w)).toBe(state);
      expect(read(at(t + 1), true)).toBeUndefined();
    }
  });

  it(action + ": a missing buffer or discontinuity cancels once, even ahead of the second mark", () => {
    for (const gap of [1, 2]) {
      const { at, t } = scene(action);
      let loaded = true;
      const read = makeVinceMouth(config, bank, () => loaded)!;
      read(at(t - 1), true);
      const first = read(at(t), true);
      expect(first?.action).toBe("start");
      loaded = gap !== 1;
      expect(read(at(t + gap), true)).toEqual({ action: "drop", key: first!.key, tick: t + gap });
      loaded = true;
      for (let i = gap + 1; i < 41; i++) expect(read(at(t + i), true)).toBeUndefined();
    }
  });

  it(action + ": veto on onset or drop once in flight; no second start", () => {
    const block: ((w: World) => void)[] = [
      w => { w.mode = "capture"; }, w => { w.game.over = true; },
      w => { w.men.Vince.headDrawn!.mouth![0] = NaN; },
      w => { w.men.Vince.startledAt = w.tick; }, w => { w.men.Vince.action = "lean back"; },
      w => { w.men.Vince.lineId = "other"; },
      w => { w.talk.speaking.push({ lineId: "other", speaker: "Sal", what: "line",
        startTick: w.tick, endTick: w.tick + 12, cutTick: null, momentId: null }); },
    ];
    if (action === "idle") block.push(
      w => { delete w.men.Vince.own!.toothpick; }, w => { w.men.Vince.replacingPick = { lost: w.tick }; },
      w => { w.men.Vince.tells.push(TELL_WORD); }, w => { w.men.Vince.tellSince[TELL_WORD] = start; },
      w => { w.men.Vince.tellUntil[TELL_WORD] = { since: start - 1, until: w.tick - 1 }; },
      w => { w.men.Vince.inbox.push({ tellOn: TELL_WORD }); });
    else block.push(w => { w.things.list = []; }, w => { w.things.list[0].heldBy = "right"; },
      w => { w.things.list[0].owner = "Sal"; }, w => { w.things.list[0].data.fill = 0; },
      w => { w.things.list[0].data.broken = true; }, w => { w.things.list[0].p[0] += .2; },
      w => { w.things.list[0] = structuredClone(w.things.list[0]); }, w => { w.men.Vince.variant++; });
    for (const interrupt of [false, true]) for (const change of [...block, null]) {
      const { at, t, w } = scene(action), read = hook();
      read(at(t - 1), true);
      if (interrupt) expect(read(at(t), true)?.action).toBe("start");
      at(t + Number(interrupt));
      change?.(w);
      expect(read(w, !!change)?.action).toBe(interrupt ? "drop" : undefined);
      expect(read(w, true)).toBeUndefined();
      expect(read(at(w.tick + 1), true)).toBeUndefined();
    }
  });
}
