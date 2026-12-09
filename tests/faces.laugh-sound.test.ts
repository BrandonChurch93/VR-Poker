import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { emptyWorld } from "../src/core/world";
import { faceAt } from "../src/faces";
import { laughSoundAt, readLaughSound, type LaughSound } from "../src/faces/laugh-sound";
import { readPerformance } from "../src/faces/performance";
import type { ManName } from "../src/game/events";
import { gameSystem } from "../src/game/system";
import { DONNIE } from "../src/scenes/donnie/puppet";
import { SAL } from "../src/scenes/sal/character";
import { poseOf } from "../src/scenes/sal/puppet/pose";
import { laughRowsFor } from "../src/scenes/sal/puppet/system";
import { VINCE } from "../src/scenes/vince/puppet";
import { lineSecondsFrom, readManifest } from "../src/sound/manifest";
import { sayLine, talkJoin } from "../src/talk/system";

interface ScriptLine {
  id: string;
  speaker: string;
  kind: string;
  sound_id?: string;
}

const SCRIPT_LINES = JSON.parse(readFileSync("script/lines.json", "utf8")) as ScriptLine[];
const { manifest } = readManifest(JSON.parse(readFileSync("public/audio/manifest.json", "utf8")));
const manifestSeconds = lineSecondsFrom(manifest);

const REACTIVE_CANDIDATES: Record<ManName, readonly string[]> = {
  Sal: ["F1.01", "F1.02", "F1.03", "F1.04", "F1.05"],
  Vince: ["F1.17"],
  Donnie: ["F1.31", "F1.32", "F1.33", "F1.34", "F1.35"],
};

function expectedLaughRowsFromManifest(man: ManName): { shipped: string[]; plannedOnly: string[] } {
  const shipped: string[] = [];
  const plannedOnly: string[] = [];
  for (const f1 of REACTIVE_CANDIDATES[man]) {
    if (manifestSeconds(f1) !== undefined) {
      shipped.push(f1);
      continue;
    }
    const cue = SCRIPT_LINES.find((r) => r.kind === "cue" && r.speaker === man && r.sound_id === f1 && manifestSeconds(r.id) !== undefined);
    if (cue) shipped.push(cue.id);
    else plannedOnly.push(f1);
  }
  return { shipped, plannedOnly };
}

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

describe("B551 (5)-(6) & B679: reactive laugh sound routing and cue-row silence gate", () => {
  it("resolves shipped vs planned-only laugh rows directly from public/audio/manifest.json", () => {
    const { engine } = makeWorld();
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      expect(laughRowsFor(engine.world, man)).toEqual(expectedLaughRowsFromManifest(man));
    }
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

    const salLaughSet = new Set(laughRowsFor(w, "Sal").shipped);
    const started: string[] = [];
    for (let i = 0; i < 20; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.speaker === "Sal") started.push(l.lineId);
    }
    expect(started.filter((id) => salLaughSet.has(id) || id.startsWith("F1."))).toEqual([]);
    expect(w.men.Sal.action).toBe("lean back");
    expect(w.men.Sal.args).toEqual(["pleased"]);
    const pose = poseOf(w.men.Sal, w.men.Sal.actionSince + 25, w.seed, SAL, config);
    expect(pose.smile).toBeGreaterThan(0.5);
  });

  it("a reactive laugh cue alone gives exactly one shipped row and his next line waits for its end", () => {
    const { engine } = makeWorld();
    advanceToCalm(engine);
    const w = engine.world;
    const T = w.tick;
    const salShipped = new Set(laughRowsFor(w, "Sal").shipped);
    expect(salShipped.size).toBeGreaterThan(0);

    w.men.Sal.action = "idle";
    w.men.Sal.actionUntil = T;
    w.men.Sal.inbox.push({ action: "laugh" });

    const laughStarts: Array<{ lineId: string; startTick: number; endTick: number }> = [];
    for (let i = 0; i < 30; i++) {
      engine.step(1);
      for (const l of w.talk.started) {
        if (l.speaker === "Sal" && salShipped.has(l.lineId)) {
          laughStarts.push({ lineId: l.lineId, startTick: l.startTick, endTick: l.endTick });
        }
      }
    }
    expect(laughStarts.length).toBe(1);
    expect(w.men.Sal.action).toBe("laugh");
    const laugh = laughStarts[0];
    expect(laugh.endTick).toBeGreaterThan(laugh.startTick);

    const earlySalLines: string[] = [];
    while (w.tick < laugh.endTick) {
      engine.step(1);
      for (const l of w.talk.started) {
        if (l.speaker === "Sal" && l.startTick < laugh.endTick) earlySalLines.push(l.lineId);
      }
    }
    expect(earlySalLines).toEqual([]);
  });

  it("Sal and Donnie never play the same laugh row twice running; a man with 0 shipped laugh rows smiles instead", () => {
    // 1) When Donnie has 0 shipped laugh rows, he smiles instead and speaks no row.
    {
      // B964 (1): hide all Donnie laugh rows (F1.* and wordless laugh cues such as B6.r01/C10.r01/D1.r02 that ship their own files per kit/11-TALK.md:181).
      const donnieLaughIds = new Set(
        SCRIPT_LINES.filter((r) => r.speaker === "Donnie" && (r.id.startsWith("F1.") || r.kind === "cue")).map((r) => r.id),
      );
      const noDonnieLaughs = (id: string) => (donnieLaughIds.has(id) ? undefined : manifestSeconds(id));
      const { engine } = makeWorld({ lineSeconds: noDonnieLaughs });
      advanceToCalm(engine);
      const w = engine.world;
      expect(laughRowsFor(w, "Donnie").shipped).toEqual([]);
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

    // 2) Sal and Donnie (with 2+ shipped rows) alternate across 4 consecutive reactive laugh cues (matching the 4/night cap).
    const checkNoRepeat = (man: ManName, customSeconds?: (id: string) => number | undefined) => {
      const { engine } = makeWorld({ lineSeconds: customSeconds });
      const shippedSet = new Set(laughRowsFor(engine.world, man).shipped);
      const picked: string[] = [];
      for (let round = 0; round < 12 && picked.length < 4; round++) {
        advanceToCalm(engine);
        const w = engine.world;
        w.talk.speaking = [];
        w.talk.coming = [];
        w.men[man].action = "idle";
        w.men[man].actionUntil = w.tick;
        w.men[man].busyUntil = w.tick;
        w.men[man].inbox.push({ action: "laugh" });
        for (let i = 0; i < 20; i++) {
          engine.step(1);
          for (const l of w.talk.started) if (l.speaker === man && shippedSet.has(l.lineId)) picked.push(l.lineId);
        }
        for (let i = 0; i < 320; i++) engine.step(1);
      }
      expect(picked.length).toBe(4);
      for (let i = 1; i < picked.length; i++) {
        expect(picked[i], `${man} repeated ${picked[i]} at index ${i}`).not.toBe(picked[i - 1]);
      }
    };

    checkNoRepeat("Sal");
    const donnieShipped = expectedLaughRowsFromManifest("Donnie").shipped;
    if (donnieShipped.length >= 2) {
      checkNoRepeat("Donnie");
    } else {
      checkNoRepeat("Donnie", (id) => (id === "F1.31" || id === "F1.32" ? 1.4 : manifestSeconds(id)));
    }
  });

  it("Vince speaks a shipped laugh row on a calm reactive laugh cue", () => {
    const { engine } = makeWorld();
    advanceToCalm(engine);
    const w = engine.world;
    const vinceShipped = laughRowsFor(w, "Vince").shipped;
    expect(vinceShipped.length).toBeGreaterThan(0);

    w.men.Vince.action = "idle";
    w.men.Vince.actionUntil = w.tick;
    w.men.Vince.inbox.push({ action: "laugh" });
    const started: string[] = [];
    for (let i = 0; i < 20; i++) {
      engine.step(1);
      for (const l of w.talk.started) if (l.speaker === "Vince") started.push(l.lineId);
    }
    expect(started.length).toBe(1);
    expect(vinceShipped).toContain(started[0]);
    expect(w.men.Vince.action).toBe("laugh");
    const pose = poseOf(w.men.Vince, w.men.Vince.actionSince + 20, w.seed, VINCE, config);
    expect(pose.smile).toBeGreaterThan(0.5);
  });

  it("B679 (2): every cue row in script/lines.json (and D2.106) plays its file or sound_id file, and does nothing in silence", () => {
    const cueAndSoundRows = SCRIPT_LINES.filter((r) => r.kind === "cue" || r.id === "D2.106");
    expect(cueAndSoundRows.length).toBeGreaterThanOrEqual(13);

    for (const row of cueAndSoundRows) {
      const ownFile = manifestSeconds(row.id) !== undefined;
      const namedFile = !!row.sound_id && manifestSeconds(row.sound_id) !== undefined;
      const expectedId = ownFile ? row.id : namedFile ? row.sound_id! : null;

      const { engine } = makeWorld();
      advanceToCalm(engine);
      const w = engine.world;
      w.talk.speaking = [];
      w.talk.coming = [];
      sayLine(w, row.id);
      const started: string[] = [];
      for (let i = 0; i < 15; i++) {
        engine.step(1);
        for (const l of w.talk.started) started.push(l.lineId);
      }
      if (expectedId) {
        expect(started, `${row.id} should play ${expectedId}`).toContain(expectedId);
      } else {
        const cueStarted = started.filter((id) => id === row.id || (row.sound_id !== undefined && id === row.sound_id));
        expect(cueStarted, `${row.id} has no voice file and must emit nothing`).toEqual([]);
        const man = row.speaker as ManName;
        expect(w.men[man].lineId, `${row.id} must not set man.lineId`).not.toBe(row.id);
        expect(w.men[man].action, `${row.id} must not start a silent body laugh`).not.toBe("laugh");
        const f = faceAt({ man, world: w, tick: w.tick, config });
        expect(f.shapes.jawOpen ?? 0, `${row.id} silent jawOpen`).toBe(0);
      }
    }

    // B964 (1): per kit/11-TALK.md:181, a cue with its own shipped file (e.g. B6.r01, C10.r01, D1.r02) plays its own id;
    // when its own file is absent and its named sound_id IS shipped, it forwards to sound_id.
    for (const [cueId, soundId] of [
      ["G5.r01", "F1.03"],
      ["B6.r01", "F1.31"],
      ["D1.r02", "F1.31"],
      ["C10.r01", "F1.32"],
    ] as const) {
      // (a) With cue's own file absent and sound_id shipped, forwards to sound_id.
      const onlySoundId = (id: string) =>
        id === cueId ? undefined : id === soundId ? 1.5 : manifestSeconds(id);
      const { engine } = makeWorld({ lineSeconds: onlySoundId });
      advanceToCalm(engine);
      const w = engine.world;
      w.talk.speaking = [];
      w.talk.coming = [];
      sayLine(w, cueId);
      const started: string[] = [];
      for (let i = 0; i < 15; i++) {
        engine.step(1);
        for (const l of w.talk.started) started.push(l.lineId);
      }
      expect(started, `${cueId} without own file should forward to shipped sound_id ${soundId}`).toContain(soundId);

      // (b) When the cue ships its own file, it plays its own id rather than sound_id.
      const withOwnFile = (id: string) =>
        id === cueId || id === soundId ? 1.5 : manifestSeconds(id);
      const { engine: ownEngine } = makeWorld({ lineSeconds: withOwnFile });
      advanceToCalm(ownEngine);
      const ow = ownEngine.world;
      ow.talk.speaking = [];
      ow.talk.coming = [];
      sayLine(ow, cueId);
      const ownStarted: string[] = [];
      for (let i = 0; i < 15; i++) {
        ownEngine.step(1);
        for (const l of ow.talk.started) ownStarted.push(l.lineId);
      }
      expect(ownStarted, `${cueId} with own shipped file should play ${cueId}`).toContain(cueId);
    }
  });
});

describe("B4721: wordless laugh lip-parting shapes close in silences without jumping or moving peak", () => {
  const LIP_SHAPES = ["mouthUpperUpLeft", "mouthUpperUpRight", "mouthLowerDownLeft", "mouthLowerDownRight"] as const;

  const evalWordless = (man: ManName, lineId: string, startTick: number) => {
    const sound = readLaughSound(JSON.parse(readFileSync(`public/audio/opus/voice/${lineId}.json`, "utf8")))!;
    const perf = readPerformance(JSON.parse(readFileSync(`public/faces/${lineId}.json`, "utf8")));
    const lenTicks = Math.round(sound.seconds * 60);
    const w = emptyWorld(config, 2);
    w.men[man].lineId = lineId;
    w.men[man].lineSince = startTick;
    w.men[man].lineUntil = startTick + lenTicks;
    w.talk.speaking.push({
      speaker: man,
      lineId,
      startTick,
      endTick: startTick + lenTicks,
      cutTick: null,
      what: "sound",
      momentId: null,
    });
    return { sound, perf, lenTicks, w };
  };

  it("(a) Donnie F1.32 closes mouthUpperUp and mouthLowerDown in silent pauses while keeping amused hold", () => {
    const startTick = 21483;
    const { sound, perf, w } = evalWordless("Donnie", "F1.32", startTick);
    for (const dt of [100, 177, 229, 238]) {
      const f = faceAt({ man: "Donnie", world: w, tick: startTick + dt, config, performance: perf, laughSound: sound, stepped: true });
      const s = f.shapes;
      expect(s.jawOpen ?? 0, `F1.32 silence +${dt} jawOpen`).toBeLessThanOrEqual(0.005);
      expect(s.mouthUpperUpLeft ?? 0, `F1.32 silence +${dt} mouthUpperUpLeft`).toBeLessThanOrEqual(0.02);
      expect(s.mouthUpperUpRight ?? 0, `F1.32 silence +${dt} mouthUpperUpRight`).toBeLessThanOrEqual(0.02);
      expect(s.mouthLowerDownLeft ?? 0, `F1.32 silence +${dt} mouthLowerDownLeft`).toBeLessThanOrEqual(0.02);
      expect(s.mouthLowerDownRight ?? 0, `F1.32 silence +${dt} mouthLowerDownRight`).toBeLessThanOrEqual(0.02);
      expect(s.cheekSquintLeft ?? 0, `F1.32 silence +${dt} cheekSquintLeft`).toBeGreaterThanOrEqual(0.45);
      expect(s.mouthSmileLeft ?? 0, `F1.32 silence +${dt} mouthSmileLeft`).toBeGreaterThanOrEqual(0.70);
    }
    const t244 = faceAt({ man: "Donnie", world: w, tick: startTick + 244, config, performance: perf, laughSound: sound, stepped: true }).shapes;
    expect(t244.mouthUpperUpLeft ?? 0, "F1.32 +244 mouthUpperUpLeft").toBeLessThanOrEqual(0.05);
    expect(t244.mouthUpperUpRight ?? 0, "F1.32 +244 mouthUpperUpRight").toBeLessThanOrEqual(0.05);
    expect(t244.mouthLowerDownLeft ?? 0, "F1.32 +244 mouthLowerDownLeft").toBeLessThanOrEqual(0.10);
    expect(t244.mouthLowerDownRight ?? 0, "F1.32 +244 mouthLowerDownRight").toBeLessThanOrEqual(0.10);
  });

  it("(b) peak laugh weights (ls.jaw=1, ls.hold=1) stay identical for Sal, Vince, and Donnie", () => {
    const peakSound: LaughSound = {
      seconds: 4.0,
      bursts: [[0.2, 1.5]],
      level30: new Array(120).fill(-8),
    };
    const expectedPeak: Record<ManName, Record<string, number>> = {
      Donnie: { jawOpen: 0.60, mouthUpperUpLeft: 0.25, mouthUpperUpRight: 0.25, mouthLowerDownLeft: 1.0, mouthLowerDownRight: 1.0 },
      Sal: { jawOpen: 0.22, mouthUpperUpLeft: 0.50, mouthUpperUpRight: 0.50, mouthLowerDownLeft: 0.22, mouthLowerDownRight: 0.25 },
      Vince: { jawOpen: 0.36, mouthUpperUpLeft: 0.14, mouthUpperUpRight: 0.14, mouthLowerDownLeft: 0.20, mouthLowerDownRight: 0.20 },
    };
    for (const man of ["Donnie", "Sal", "Vince"] as const) {
      const w = emptyWorld(config, 1987);
      w.talk.speaking.push({
        speaker: man,
        lineId: "F1.03",
        startTick: 100,
        endTick: 220,
        cutTick: null,
        what: "sound",
        momentId: null,
      });
      const s = faceAt({ man, world: w, tick: 130, config, laughSound: peakSound, stepped: false }).shapes;
      for (const [k, v] of Object.entries(expectedPeak[man])) {
        expect(s[k] ?? 0, `${man} peak ${k}`).toBeCloseTo(v, 5);
      }
    }
  });

  it("(c)+(d) silences for Donnie F1.32, Sal F1.03, Vince C6.21 and no 1-tick jump above baseline", () => {
    // Baseline max 1-tick moves (stepped:false) measured on 1c900686 before B4721:
    // Donnie F1.32: mouthUpperUpLeft/Right <= 0.0695, mouthLowerDownLeft/Right <= 0.3553
    // Vince C6.21: mouthUpperUpLeft/Right <= 0.0643, mouthLowerDownLeft/Right <= 0.0918
    const cases: { man: ManName; lineId: string; silDt: number; maxUp: number; maxLo: number }[] = [
      { man: "Donnie", lineId: "F1.32", silDt: 228, maxUp: 0.0695, maxLo: 0.3553 },
      { man: "Sal", lineId: "F1.03", silDt: 78, maxUp: 0.2885, maxLo: 0.1443 },
      { man: "Vince", lineId: "C6.21", silDt: 58, maxUp: 0.0643, maxLo: 0.0918 },
    ];
    for (const tc of cases) {
      const { sound, perf, lenTicks, w } = evalWordless(tc.man, tc.lineId, 1000);
      const maxJump: Record<string, number> = { mouthUpperUpLeft: 0, mouthUpperUpRight: 0, mouthLowerDownLeft: 0, mouthLowerDownRight: 0 };
      let prev: Record<string, number> | null = null;
      for (let dt = 0; dt < lenTicks; dt++) {
        const cur = faceAt({ man: tc.man, world: w, tick: 1000 + dt, config, performance: perf, laughSound: sound, stepped: false }).shapes;
        if (prev) {
          for (const k of LIP_SHAPES) maxJump[k] = Math.max(maxJump[k]!, Math.abs((cur[k] ?? 0) - (prev[k] ?? 0)));
        }
        prev = cur;
      }
      const sil = faceAt({ man: tc.man, world: w, tick: 1000 + tc.silDt, config, performance: perf, laughSound: sound, stepped: false }).shapes;
      const lsSil = laughSoundAt(sound, tc.silDt / 60);
      console.log(
        `B4721 ${tc.man} ${tc.lineId} @sil+${tc.silDt} (ls.jaw=${lsSil.jaw.toFixed(2)},ls.hold=${lsSil.hold.toFixed(2)}): ` +
          `upL=${(sil.mouthUpperUpLeft ?? 0).toFixed(3)} loL=${(sil.mouthLowerDownLeft ?? 0).toFixed(3)} | ` +
          `max1t: upL=${maxJump.mouthUpperUpLeft!.toFixed(4)} upR=${maxJump.mouthUpperUpRight!.toFixed(4)} loL=${maxJump.mouthLowerDownLeft!.toFixed(4)} loR=${maxJump.mouthLowerDownRight!.toFixed(4)}`,
      );
      expect(sil.mouthUpperUpLeft ?? 0, `${tc.man} ${tc.lineId} silence mouthUpperUpLeft`).toBeLessThanOrEqual(0.02);
      expect(sil.mouthLowerDownLeft ?? 0, `${tc.man} ${tc.lineId} silence mouthLowerDownLeft`).toBeLessThanOrEqual(0.02);
      expect(maxJump.mouthUpperUpLeft!, `${tc.man} ${tc.lineId} max 1t mouthUpperUpLeft`).toBeLessThanOrEqual(tc.maxUp);
      expect(maxJump.mouthUpperUpRight!, `${tc.man} ${tc.lineId} max 1t mouthUpperUpRight`).toBeLessThanOrEqual(tc.maxUp);
      expect(maxJump.mouthLowerDownLeft!, `${tc.man} ${tc.lineId} max 1t mouthLowerDownLeft`).toBeLessThanOrEqual(tc.maxLo);
      expect(maxJump.mouthLowerDownRight!, `${tc.man} ${tc.lineId} max 1t mouthLowerDownRight`).toBeLessThanOrEqual(tc.maxLo);
    }
  });
});
