import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { ManName } from "../src/game/events";
import { gameSystem } from "../src/game/system";
import { DONNIE } from "../src/scenes/donnie/puppet";
import { SAL } from "../src/scenes/sal/character";
import { poseOf } from "../src/scenes/sal/puppet/pose";
import { laughRowsFor } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/puppet";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { talkJoin } from "../src/talk/system";

const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);

function makeWorld(opts?: { lineSeconds?: (id: string) => number | undefined; seed?: number }) {
  const talk = talkJoin({ lineSeconds: opts?.lineSeconds ?? manifestSeconds });
  const game = gameSystem({ hook: talk.hook });
  const systems = makeSystems().systems.map((s) => (s.name === "game" ? game : s.slot === "talk" ? talk.system : s));
  const engine = createEngine({
    seed: opts?.seed ?? 1987,
    mode: "capture",
    preset: "night.first",
    config,
    systems,
    autoplay: true,
  });
  return { engine, talk, game };
}

function advanceToCalm(engine: ReturnType<typeof createEngine>, maxTicks = 2000) {
  for (let i = 0; i < maxTicks; i++) {
    engine.step(1);
    const w = engine.world;
    const T = w.tick;
    const busy =
      w.talk.speaking.some((l) => l.cutTick === null && l.endTick > T) ||
      w.talk.coming.some((l) => l.cutTick === null && l.startTick <= T + 120);
    if (!busy && w.tick > 120) return;
  }
}

describe("B551 (5)-(6): reactive laugh sound routing", () => {
  it("resolves shipped vs planned-only laugh rows from public/audio/manifest.json", () => {
    const { engine } = makeWorld();
    expect(laughRowsFor(engine.world, "Sal")).toEqual({
      shipped: ["D1.r01", "D1.r03"],
      plannedOnly: ["F1.03", "F1.04", "F1.05"],
    });
    expect(laughRowsFor(engine.world, "Vince")).toEqual({
      shipped: ["D2.r04"],
      plannedOnly: [],
    });
    expect(laughRowsFor(engine.world, "Donnie")).toEqual({
      shipped: [],
      plannedOnly: ["F1.31", "F1.32", "F1.33", "F1.34", "F1.35"],
    });
  });

  it("a reactive laugh cue with a line due inside the lockout gives a pleased smile and speaks no row", () => {
    const { engine } = makeWorld();
    advanceToCalm(engine);
    const w = engine.world;
    const T = w.tick;
    w.talk.coming.push({
      lineId: "A1.01",
      speaker: "Sal",
      what: "line",
      startTick: T + 30,
      endTick: T + 120,
      cutTick: null,
      momentId: "A1.m01",
    });
    w.men.Sal.action = "idle";
    w.men.Sal.actionUntil = T;
    w.men.Sal.inbox.push({ action: "laugh" });

    const started: string[] = [];
    for (let i = 0; i < 20; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.speaker === "Sal") started.push(l.lineId);
    }
    expect(started.filter((id) => id === "D1.r01" || id === "D1.r03" || id.startsWith("F1."))).toEqual([]);
    expect(w.men.Sal.action).toBe("lean back");
    expect(w.men.Sal.args).toEqual(["pleased"]);
    const pose = poseOf(w.men.Sal, w.men.Sal.actionSince + 25, w.seed, SAL, config);
    expect(pose.smile).toBeGreaterThan(0.5);
  });

  it("a reactive laugh cue alone gives exactly one row and his next line waits for its end", () => {
    const { engine } = makeWorld();
    advanceToCalm(engine);
    const w = engine.world;
    const T = w.tick;
    w.men.Sal.action = "idle";
    w.men.Sal.actionUntil = T;
    w.men.Sal.inbox.push({ action: "laugh" });

    const laughStarts: Array<{ lineId: string; startTick: number; endTick: number }> = [];
    for (let i = 0; i < 30; i++) {
      engine.step(1);
      for (const l of w.talk.started) {
        if (l.speaker === "Sal" && (l.lineId === "D1.r01" || l.lineId === "D1.r03")) {
          laughStarts.push({ lineId: l.lineId, startTick: l.startTick, endTick: l.endTick });
        }
      }
    }
    expect(laughStarts.length).toBe(1);
    expect(w.men.Sal.action).toBe("laugh");
    const laugh = laughStarts[0];
    expect(laugh.endTick).toBeGreaterThan(laugh.startTick);

    // While the laugh row is playing, no new Sal line starts before laugh.endTick.
    const earlySalLines: string[] = [];
    while (w.tick < laugh.endTick) {
      engine.step(1);
      for (const l of w.talk.started) {
        if (l.speaker === "Sal" && l.startTick < laugh.endTick) earlySalLines.push(l.lineId);
      }
    }
    expect(earlySalLines).toEqual([]);
  });

  it("Sal and Donnie never play the same laugh row twice running; Donnie smiles when he has 0 shipped files", () => {
    // 1) Today on the join: Donnie has 0 shipped laugh rows -> smiles instead, no row spoken.
    {
      const { engine } = makeWorld();
      advanceToCalm(engine);
      const w = engine.world;
      w.men.Donnie.action = "idle";
      w.men.Donnie.actionUntil = w.tick;
      w.men.Donnie.inbox.push({ action: "laugh" });
      const started: string[] = [];
      for (let i = 0; i < 20; i++) {
        engine.step(1);
        for (const l of w.talk.started) if (l.speaker === "Donnie") started.push(l.lineId);
      }
      expect(started).toEqual([]);
      expect(w.men.Donnie.action).toBe("lean back");
      expect(w.men.Donnie.args).toEqual(["pleased"]);
      const pose = poseOf(w.men.Donnie, w.men.Donnie.actionSince + 25, w.seed, DONNIE, config);
      expect(pose.smile).toBeGreaterThan(0.5);
    }

    // 2) Sal alternates across 6 consecutive reactive laugh cues (never the same row twice running).
    const checkNoRepeat = (man: ManName, customSeconds?: (id: string) => number | undefined) => {
      const { engine } = makeWorld({ lineSeconds: customSeconds });
      const picked: string[] = [];
      for (let round = 0; round < 6; round++) {
        advanceToCalm(engine);
        const w = engine.world;
        w.talk.speaking = [];
        w.talk.coming = [];
        w.men[man].action = "idle";
        w.men[man].actionUntil = w.tick;
        w.men[man].inbox.push({ action: "laugh" });
        for (let i = 0; i < 20; i++) {
          engine.step(1);
          for (const l of w.talk.started) if (l.speaker === man) picked.push(l.lineId);
        }
        for (let i = 0; i < 160; i++) engine.step(1);
      }
      expect(picked.length).toBe(6);
      for (let i = 1; i < picked.length; i++) {
        expect(picked[i], `${man} repeated ${picked[i]} at index ${i}`).not.toBe(picked[i - 1]);
      }
    };

    checkNoRepeat("Sal");
    // 3) Once Donnie has 2+ shipped F1 rows, Donnie also never plays the same row twice running.
    checkNoRepeat("Donnie", (id) => (id === "F1.31" || id === "F1.32" ? 1.4 : manifestSeconds(id)));
  });

  it("Vince speaks his single shipped laugh row D2.r04 (F1.17) on a calm reactive laugh cue", () => {
    const { engine } = makeWorld();
    advanceToCalm(engine);
    const w = engine.world;
    w.men.Vince.action = "idle";
    w.men.Vince.actionUntil = w.tick;
    w.men.Vince.inbox.push({ action: "laugh" });
    const started: string[] = [];
    for (let i = 0; i < 20; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.speaker === "Vince") started.push(l.lineId);
    }
    expect(started).toEqual(["D2.r04"]);
    expect(w.men.Vince.action).toBe("laugh");
    const pose = poseOf(w.men.Vince, w.men.Vince.actionSince + 20, w.seed, VINCE, config);
    expect(pose.smile).toBeGreaterThan(0.5);
  });
});
