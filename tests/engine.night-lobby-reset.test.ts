// B8404: byHands/autopilot leave parity and dirty exit-to-lobby reset into the next night.
// Asserted strictly by ticks, state hashes, and world/material properties (never wall seconds).
import { createHash } from "node:crypto";
import { beforeAll, describe, expect, it } from "vitest";
import * as THREE from "three";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { loadMemory, saveMemory, type Store } from "../src/core/storage";
import { startNight } from "../src/capture/worldtake";
import { markPainter } from "../src/scenes/men/marks";
import { hold } from "../src/scenes/table/queries";
import { readTheList } from "../src/sound/testing/listread";
import { cardsFault, CEILING_TICKS, STUCK_TICKS } from "../tools/lib/gate-night";
import { waitForBoombox } from "./helpers/wait-for-boombox";

beforeAll(async () => {
  await readTheList();
});

const runLeaveParity = (mode: "capture" | "autopilot", byHands: boolean, seed: number, leaveAfterHands: number) => {
  const night = startNight({ preset: "night.first", seed, mode, byHands, autoplay: true });
  const { engine } = night;
  const { world } = engine;
  const hash = createHash("sha256");
  let hands = 0;
  let left = false;
  let quiet = 0;
  let longestQuiet = 0;
  let fault: string | null = null;
  let reason: string | null = null;

  for (let i = 0; i < CEILING_TICKS && !world.game.over; i++) {
    engine.step(1);
    const list = world.game.happenings;
    let moved = false;
    for (const h of list) {
      moved = true;
      hash.update(`${world.tick}|${h.kind}|${JSON.stringify(h)}\n`);
      if (h.kind === "hand_ended") {
        hands++;
        if (hands === leaveAfterHands && !left) {
          left = true;
          world.hands.autoplay = false;
          night.setSource(scriptedSource([{ tick: world.tick + 1, presses: ["watch.leave"] }], config));
        }
      } else if (h.kind === "night_ended") {
        reason = h.reason;
      }
    }
    if (moved) quiet = 0;
    else if (++quiet > longestQuiet) longestQuiet = quiet;
    if (!fault && world.tick % 10 === 0) fault = cardsFault(world);
  }

  return {
    ended: world.game.over,
    reason,
    ticks: world.tick,
    hands,
    stuck: longestQuiet > STUCK_TICKS,
    fault,
    hash: hash.digest("hex").slice(0, 16),
  };
};

describe("B8404: byHands/autopilot leave parity and dirty lobby reset", () => {
  it("byHands capture and autopilot leave after hand 2 are bit-exact with zero faults", () => {
    const cap = runLeaveParity("capture", true, 2, 2);
    const auto = runLeaveParity("autopilot", true, 2, 2);
    expect(cap.ended).toBe(true);
    expect(cap.reason).toBe("left");
    expect(cap.stuck).toBe(false);
    expect(cap.fault).toBeNull();
    expect(auto).toEqual(cap);
  }, 120_000);

  it("dirty lobby exit clears menu, tips, tape, marks, and carried objects into the next night", () => {
    const n1 = startNight({ preset: "night.first", seed: 2, mode: "live", byHands: true, autoplay: true });
    const w1 = n1.engine.world;
    while (w1.tick < CEILING_TICKS && !w1.game.over && !w1.game.happenings.some((h) => h.kind === "betting_round_started")) {
      n1.engine.step(1);
    }
    expect(w1.game.happenings.some((h) => h.kind === "betting_round_started")).toBe(true);
    w1.hands.autoplay = false;

    // 1. Open shop card to detail, buy boombox, open watch help menu.
    const t0 = w1.tick;
    n1.setSource(
      scriptedSource(
        [
          { tick: t0 + 1, presses: ["shop.card.pick", "shop.buy:boombox"] },
          { tick: t0 + 2, presses: ["shop.tile:lighter", "watch.help"] },
        ],
        config,
      ),
    );
    // A price taken is not a delivery. Try Play during the reach, not after
    // a fixed delay: it must neither start the tape nor queue a later start.
    const play = `shop.use:${JSON.stringify({ item: "boombox", kind: "play" })}`;
    const starts = () => w1.sound.events
      .filter((e) => e.action === "play" && (e.key === "boombox.tape" || e.key === "boombox.hiss"))
      .map((e) => e.key).sort();
    const reachLimit = t0 + 20 * config.clock.tickHz;
    while (w1.tick < reachLimit && !w1.game.over && w1.shop.serve?.phase !== "reaching_under") n1.engine.step(1);
    expect(w1.shop.serve).toMatchObject({ uid: "bought.1", item: "boombox", phase: "reaching_under" });
    n1.setSource(scriptedSource([{ tick: w1.tick + 1, presses: [play] }], config));
    n1.engine.step(2);
    expect(w1.shop.bought).toEqual([]);
    expect(w1.shop.boomboxPlaying).toBe(false);

    waitForBoombox(w1, (ticks) => n1.engine.step(ticks));
    expect(w1.shop.bought).toMatchObject([{ uid: "bought.1", item: "boombox" }]);
    expect(w1.things.list.find((t) => t.id === "bought.1")).toMatchObject({
      kind: "boombox", owner: "You", where: "floor", asleep: true, heldBy: null,
    });
    expect(w1.shop.boomboxPlaying).toBe(false);
    expect(starts()).toEqual([]);

    // 2. Start Donnie's tape playing and trigger a refusal tip (2 refused moves).
    const t1 = w1.tick;
    n1.setSource(
      scriptedSource(
        [
          { tick: t1 + 1, presses: [play] },
          { tick: t1 + 2, presses: [`move:${JSON.stringify({ do: "show" })}`] },
          { tick: t1 + 3, presses: [`move:${JSON.stringify({ do: "show" })}`] },
        ],
        config,
      ),
    );
    for (let i = 0; i < 10 && !w1.game.over; i++) n1.engine.step(1);

    // Read the five to dirty the hand name. An untouched face-down row cannot do it.
    expect(hold(w1.things, "fan.You", "left", w1.hands.left.wrist)).toBe(true);
    // Also hold ranking_card so rankingOpen ramps open, and paint a frost mark on a shared Sal mesh.
    const rk = w1.things.list.find((t) => t.kind === "ranking_card");
    expect(rk).toBeDefined();
    if (rk) {
      rk.where = "hand";
      rk.heldBy = "right";
    }
    n1.engine.step(5);
    w1.shop.marks.Sal.frostUntil = w1.tick + 600;

    const salRoot = new THREE.Group();
    const salMat = new THREE.MeshStandardMaterial({ name: "sal_jacket", color: new THREE.Color(0.4, 0.3, 0.25), roughness: 0.7 });
    salRoot.add(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), salMat));
    const salPainter = markPainter(salRoot, "Sal");
    const dirtyShares = salPainter.paint(w1, w1.tick, config);
    expect(dirtyShares.frost).toBeGreaterThan(0);
    expect(salMat.emissive.r).toBeGreaterThan(0);

    // Confirm dirty state right before leaving.
    expect(w1.shop.boomboxPlaying).toBe(true);
    expect(starts()).toEqual(["boombox.hiss", "boombox.tape"]);
    expect(w1.ui.helpOpen).toBe(true);
    expect(w1.ui.handName).not.toBeNull();
    expect((w1.ui as { refusalLine?: string | null }).refusalLine).not.toBeNull();
    expect((w1.ui as { rankingOpen?: number }).rankingOpen).toBeGreaterThan(0);
    expect(w1.shop.card.view).toBe("detail");

    // 3. Exit to lobby via watch.leave and check immediately at ui.screen === "over".
    n1.setSource(scriptedSource([{ tick: w1.tick + 1, presses: ["watch.leave"] }], config));
    let steps = 0;
    let sawTapeStop = false;
    let sawHissStop = false;
    let sawSeatedWhileNightOver = false;
    while (w1.ui.screen !== "over" && steps < 1500) {
      n1.engine.step(1);
      steps++;
      if (w1.game.view?.nightOver && !w1.game.over) {
        expect(w1.ui.screen).toBe("seated");
        sawSeatedWhileNightOver = true;
      }
      if (w1.sound.events.some((e) => e.key === "boombox.tape" && e.action === "stop")) sawTapeStop = true;
      if (w1.sound.events.some((e) => e.key === "boombox.hiss" && e.action === "stop")) sawHissStop = true;
    }
    expect(sawSeatedWhileNightOver).toBe(true);
    expect(w1.game.over).toBe(true);
    expect(w1.ui.screen).toBe("over");
    expect(w1.shop.boomboxPlaying).toBe(false);
    expect(w1.ui.helpOpen).toBe(false);
    expect(w1.ui.watchUp).toBe(false);
    expect(w1.ui.hold).toBeNull();
    expect(w1.ui.handName).toBeNull();
    expect(w1.ui.readCards).toBeUndefined();
    expect((w1.ui as { rankingOpen?: number }).rankingOpen).toBe(0);
    expect((w1.ui as { refusalLine?: string | null }).refusalLine).toBeNull();
    expect(w1.shop.card.view).toBe("grid");
    expect(w1.shop.card.selected).toBeNull();
    expect(sawTapeStop).toBe(true);
    expect(sawHissStop).toBe(true);

    // 4. Start next night with reloaded memory and reused 3D markPainter: zero stale state.
    const bag = new Map<string, string>();
    const store: Store = { getItem: (k) => bag.get(k) ?? null, setItem: (k, v) => void bag.set(k, v) };
    saveMemory("live", store, w1.talk.memory);
    const n2 = startNight({
      preset: "night.first",
      seed: 3,
      mode: "live",
      byHands: true,
      autoplay: false,
      memory: loadMemory("live", store),
    });
    const w2 = n2.engine.world;
    n2.engine.step(10);

    expect(w2.ui.screen).toBe("seated");
    expect(w2.hands.left.holds).toBeNull();
    expect(w2.hands.right.holds).toBeNull();
    expect(w2.things.list.filter((t) => t.where === "hand")).toEqual([]);
    expect(w2.shop.bought).toEqual([]);
    expect(w2.shop.boomboxPlaying).toBe(false);
    expect(w2.shop.card.view).toBe("grid");
    expect(w2.shop.card.selected).toBeNull();
    expect(w2.ui.helpOpen).toBe(false);
    expect(w2.ui.watchUp).toBe(false);
    expect(w2.ui.hold).toBeNull();
    expect(w2.ui.handName).toBeNull();
    expect(w2.ui.readCards).toBeUndefined();
    expect((w2.ui as { rankingOpen?: number }).rankingOpen).toBe(0);
    expect((w2.ui as { refusalLine?: string | null }).refusalLine).toBeNull();
    for (const man of ["Sal", "Vince", "Donnie"] as const) {
      expect(w2.shop.marks[man]).toEqual({ frostUntil: null, sootUntil: null, wetUntil: null });
    }
    const cleanShares = salPainter.paint(w2, w2.tick, config);
    expect(cleanShares).toEqual({ frost: 0, soot: 0, wet: 0 });
    expect(salMat.color.r).toBeCloseTo(0.4, 6);
    expect(salMat.emissive.r).toBeCloseTo(0, 6);
    expect(salMat.roughness).toBeCloseTo(0.7, 6);
  });

  it("B8456: holds ui.screen === 'seated' through farewell, then saves memory before 'over'", () => {
    // Case A: player leaves mid-night via watch.leave — farewell lines E9.03/E9.04/E9.05 finish uncut and memory saves.
    {
      const bag = new Map<string, string>();
      const store: Store = { getItem: (k) => bag.get(k) ?? null, setItem: (k, v) => void bag.set(k, v) };
      const n1 = startNight({ preset: "night.first", seed: 2, mode: "live", byHands: true, autoplay: true });
      const w1 = n1.engine.world;
      let handEnded = false;
      while (w1.tick < 20000 && !handEnded) {
        n1.engine.step(1);
        if (w1.game.happenings.some((h) => h.kind === "hand_ended")) handEnded = true;
      }
      expect(handEnded).toBe(true);
      w1.hands.autoplay = false;

      n1.setSource(scriptedSource([{ tick: w1.tick + 1, presses: ["watch.leave"] }], config));
      let remembered = false;
      let nightOverTick = -1;
      let gameOverTick = -1;
      const lines = new Map<string, { start: number; end: number; cut: number | null }>();
      let guard = 0;
      while (w1.ui.screen !== "over" && guard < 2500) {
        n1.engine.step(1);
        guard++;
        if (w1.game.view?.nightOver && nightOverTick < 0) nightOverTick = w1.tick;
        if (w1.game.over && gameOverTick < 0) gameOverTick = w1.tick;
        if (w1.game.over && !remembered) {
          remembered = true;
          saveMemory("live", store, w1.talk.memory);
        }
        if (w1.game.view?.nightOver && !w1.game.over) {
          expect(w1.ui.screen).toBe("seated");
        }
        for (const s of w1.talk.speaking) {
          const prev = lines.get(s.lineId);
          lines.set(s.lineId, {
            start: prev?.start ?? s.startTick,
            end: Math.max(prev?.end ?? s.endTick, s.endTick),
            cut: s.cutTick ?? prev?.cut ?? null,
          });
        }
      }
      expect(nightOverTick).toBeGreaterThan(0);
      expect(gameOverTick).toBeGreaterThan(nightOverTick);
      expect(w1.game.over).toBe(true);
      expect(w1.ui.screen).toBe("over");
      expect(remembered).toBe(true);
      for (const id of ["E9.03", "E9.04", "E9.05"]) {
        expect(lines.has(id)).toBe(true);
        expect(lines.get(id)!.cut).toBeNull();
      }
      const saved = loadMemory("live", store);
      expect(saved.nightsPlayed).toBe(1);
      expect(saved.lastNightBust).toBe(false);
    }

  }, 60_000);

  it("B8456: holds ui.screen === 'seated' through final bust lines, then saves memory before 'over'", () => {
    // Case B: final bust (lost_keys_hand). Stay seated across the pauses and through Vince's last word.
    // Night 2 opens with B12.m06 instead of first-night E1.m01.
    {
      const bag = new Map<string, string>();
      const store: Store = { getItem: (k) => bag.get(k) ?? null, setItem: (k, v) => void bag.set(k, v) };
      const n1 = startNight({ preset: "night.first", seed: 3, mode: "live", byHands: false, autoplay: true });
      const w1 = n1.engine.world;
      let remembered = false;
      let nightOverTick = -1;
      let gameOverTick = -1;
      const closing = new Map<number, { line: string; end: number; cut: number | null }>();
      while (w1.ui.screen !== "over" && w1.tick < 150000) {
        n1.engine.step(1);
        if (w1.game.view?.nightOver && nightOverTick < 0) nightOverTick = w1.tick;
        if (w1.game.over && gameOverTick < 0) gameOverTick = w1.tick;
        if (w1.game.over && !remembered) {
          remembered = true;
          saveMemory("live", store, w1.talk.memory);
        }
        if (w1.game.view?.nightOver && !w1.game.over) {
          expect(w1.ui.screen).toBe("seated");
        }
        for (const s of w1.talk.speaking) {
          if (s.momentId !== "B12.m04") continue;
          expect(w1.ui.screen).toBe("seated");
          const prev = closing.get(s.startTick);
          closing.set(s.startTick, { line: s.lineId, end: s.endTick, cut: s.cutTick ?? prev?.cut ?? null });
        }
      }
      expect(nightOverTick).toBeGreaterThan(0);
      expect(gameOverTick).toBeGreaterThan(nightOverTick);
      expect(w1.game.over).toBe(true);
      expect(w1.ui.screen).toBe("over");
      expect(remembered).toBe(true);
      const farewell = [...closing.values()];
      expect(farewell.map(s => s.line)).toEqual(["B12.15", "B12.16", "B12.17"]);
      for (const s of farewell) {
        expect(s.cut).toBeNull();
        expect(gameOverTick).toBeGreaterThanOrEqual(s.end);
      }

      const saved = loadMemory("live", store);
      expect(saved.nightsPlayed).toBe(1);
      expect(saved.lastNightBust).toBe(true);

      const n2 = startNight({
        preset: "night.first",
        seed: 3,
        mode: "live",
        byHands: false,
        autoplay: true,
        memory: saved,
      });
      const w2 = n2.engine.world;
      let n2Started: { nightNumber: number; lastNightBust: boolean } | null = null;
      const n2Lines = new Set<string>();
      for (let i = 0; i < 600 && !n2Lines.has("B12.22"); i++) {
        n2.engine.step(1);
        for (const h of w2.game.happenings) {
          if (h.kind === "night_started") n2Started = { nightNumber: h.nightNumber, lastNightBust: h.lastNightBust };
        }
        for (const s of w2.talk.speaking) n2Lines.add(s.lineId);
      }
      expect(n2Started).toEqual({ nightNumber: 2, lastNightBust: true });
      expect(n2Lines.has("B12.22")).toBe(true);
      expect(n2Lines.has("E1.01")).toBe(false);
    }
    // Seed 3 plays 18 complete hands (101,119 simulated ticks). The 150,000
    // tick guard above bounds the game; allow slower runners to execute it.
  }, 150_000);
});
