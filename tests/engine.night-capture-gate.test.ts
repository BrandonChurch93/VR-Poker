// Phase 7 full-night-in-capture gate regressions (streaming totals, zero recordings on disk):
// - introduced first-night departure (after hand 2 and mid-hand after deal_started) + reproducibility
// - later nights (night.later and night.later-after-bust)
// - natural keys/bust endings (kept_keys on seed 2, lost_keys_hand on seed 3) + reproducibility
// - leave/reload storage roundtrip (capture ignores storage; live persists & reloads; post-bust reset)
// Every run loads the real sound manifest (readTheList) and asserts every emitted sound/line exists.
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { scriptedSource } from "../src/core/inputs";
import { loadMemory, saveMemory, type Store } from "../src/core/storage";
import { readManifest, type Item } from "../src/sound/manifest";
import { readTheList } from "../src/sound/testing/listread";
import type { TalkMemory } from "../src/talk";
import { LINE, MOMENTS } from "../src/talk/data";
import { cardsFault, CEILING_TICKS, STUCK_TICKS } from "../tools/lib/gate-night";

const ONCE: ReadonlySet<string> = new Set(
  MOMENTS.flatMap((m) => m.entries.filter((e) => e.repeat === "once").map((e) => e.id)),
);

interface CaptureRun {
  ended: boolean;
  reason: string | null;
  ticks: number;
  hands: number | null;
  happenings: number;
  longestQuietTicks: number;
  stuck: boolean;
  cardsWrong: string | null;
  cardTicks: number;
  linesSaid: number;
  linesTwice: string[];
  missingLineIds: string[];
  soundEvents: number;
  missingSoundIds: string[];
  playerDollars: number | null;
  cashByPlayer: Record<string, number>;
  memory: TalkMemory;
  hash: string;
}

let manifestItems: Record<string, Item> = {};

const runCaptureNight = (opts: {
  preset: string;
  seed: number;
  memory?: TalkMemory;
  leaveWhen?: (happenings: readonly { kind?: string }[], handsEnded: number) => boolean;
}): CaptureRun => {
  const night = startNight({
    preset: opts.preset,
    seed: opts.seed,
    mode: "capture",
    autoplay: true,
    ...(opts.memory ? { memory: opts.memory } : {}),
  });
  const world = night.engine.world;
  const hash = createHash("sha256");
  let ticks = 0;
  let quiet = 0;
  let longestQuietTicks = 0;
  let before = world.game.happeningsBefore + world.game.happenings.length;
  let lastLine: string | null = null;
  const once = new Set<string>();
  const linesTwice: string[] = [];
  const missingLineIds = new Set<string>();
  const missingSoundIds = new Set<string>();
  let linesSaid = 0;
  let cardTicks = 0;
  let cardsWrong: string | null = null;
  let reason: string | null = null;
  let hands: number | null = null;
  let playerDollars: number | null = null;
  let handsEnded = 0;
  let leaveSent = false;

  while (!world.game.over && ticks < CEILING_TICKS) {
    if (opts.leaveWhen && !leaveSent && opts.leaveWhen(world.game.happenings, handsEnded)) {
      leaveSent = true;
      night.setSource(scriptedSource([{ tick: world.tick + 1, presses: ["watch.leave"] }], config));
      world.hands.autoplay = false;
    }
    night.engine.step(1);
    ticks++;

    const now = world.game.happeningsBefore + world.game.happenings.length;
    if (now !== before) {
      quiet = 0;
      before = now;
    } else if (++quiet > longestQuietTicks) {
      longestQuietTicks = quiet;
    }

    for (const h of world.game.happenings as readonly {
      kind?: string;
      reason?: string;
      handsPlayed?: number;
      playerDollars?: number;
    }[]) {
      hash.update(`H:${world.tick}:${h.kind ?? ""}\n`);
      if (h.kind === "hand_ended") handsEnded++;
      if (h.kind === "night_ended") {
        reason = h.reason ?? null;
        hands = h.handsPlayed ?? null;
        playerDollars = h.playerDollars ?? null;
      }
    }

    for (const l of world.talk.started) {
      hash.update(`L:${world.tick}:${l.what}:${l.lineId}\n`);
      if (l.what === "line") {
        linesSaid++;
        if (!LINE.has(l.lineId)) missingLineIds.add(l.lineId);
        if (lastLine === l.lineId) linesTwice.push(`${l.lineId} back-to-back@${world.tick}`);
        lastLine = l.lineId;
      }
      if (ONCE.has(l.lineId)) {
        if (once.has(l.lineId)) linesTwice.push(`once:${l.lineId}@${world.tick}`);
        once.add(l.lineId);
      }
    }

    if (cardsWrong === null) {
      const fault = cardsFault(world);
      if (!fault && world.things.list.some((t) => t.kind === "card")) cardTicks++;
      if (fault) cardsWrong = `${fault}@${world.tick}`;
    }
  }

  for (const s of world.sound.events as readonly {
    tick?: number;
    kind?: string;
    soundId?: string;
    id?: string;
    lineId?: string;
  }[]) {
    const id = s.soundId ?? s.id ?? s.lineId;
    if (typeof id === "string") {
      hash.update(`S:${s.tick ?? ""}:${s.kind ?? ""}:${id}\n`);
      if (!manifestItems[id]) missingSoundIds.add(id);
    }
  }

  const cashByPlayer: Record<string, number> = {};
  const seats = (world.game.view as { seats?: Record<string, { dollars?: number }> } | null)?.seats;
  if (seats) {
    for (const [name, seat] of Object.entries(seats)) {
      if (typeof seat?.dollars === "number") cashByPlayer[name] = seat.dollars;
    }
  }

  return {
    ended: world.game.over,
    reason,
    ticks,
    hands,
    happenings: before,
    longestQuietTicks,
    stuck: longestQuietTicks > STUCK_TICKS,
    cardsWrong,
    cardTicks,
    linesSaid,
    linesTwice,
    missingLineIds: [...missingLineIds].sort(),
    soundEvents: world.sound.events.length,
    missingSoundIds: [...missingSoundIds].sort(),
    playerDollars,
    cashByPlayer,
    memory: { ...world.talk.memory, heard: [...world.talk.memory.heard] },
    hash: hash.digest("hex"),
  };
};

const assertCleanNight = (r: CaptureRun) => {
  expect(r.ended).toBe(true);
  expect(r.stuck).toBe(false);
  expect(r.cardsWrong).toBeNull();
  expect(r.cardTicks).toBeGreaterThan(0);
  expect(r.linesSaid).toBeGreaterThan(0);
  expect(r.linesTwice).toEqual([]);
  expect(r.missingLineIds).toEqual([]);
  expect(r.soundEvents).toBeGreaterThan(0);
  expect(r.missingSoundIds).toEqual([]);
  expect(r.playerDollars).not.toBeNull();
  expect(Object.keys(r.cashByPlayer).sort()).toEqual(["Donnie", "Sal", "Vince", "You"]);
  for (const dollars of Object.values(r.cashByPlayer)) {
    expect(Number.isFinite(dollars) && dollars >= 0).toBe(true);
  }
  expect(r.cashByPlayer.You).toBe(r.playerDollars);
};

describe("Phase 7 full-night-in-capture gate", () => {
  beforeAll(async () => {
    const read = await readTheList();
    expect(read.items).toBeGreaterThan(0);
    expect(read.linesTimed).toBeGreaterThan(0);
    const raw = JSON.parse(readFileSync("public/audio/manifest.json", "utf8"));
    const parsed = readManifest(raw);
    expect(parsed.problems).toEqual([]);
    manifestItems = parsed.manifest.items;
  });

  it("handles introduced first-night departure after hand 2 and mid-hand, reproducibly", () => {
    const leaveAfter2 = runCaptureNight({
      preset: "night.first",
      seed: 2,
      leaveWhen: (_h, hands) => hands >= 2,
    });
    const repeat = runCaptureNight({
      preset: "night.first",
      seed: 2,
      leaveWhen: (_h, hands) => hands >= 2,
    });
    assertCleanNight(leaveAfter2);
    expect(leaveAfter2.reason).toBe("left");
    expect(leaveAfter2.hands).toBe(2);
    expect(leaveAfter2.memory.nightsPlayed).toBe(1);
    expect(leaveAfter2.memory.lastNightBust).toBe(false);
    expect(repeat.hash).toBe(leaveAfter2.hash);

    const midHandLeave = runCaptureNight({
      preset: "night.first",
      seed: 2,
      leaveWhen: (h) => h.some((e) => e.kind === "deal_started"),
    });
    assertCleanNight(midHandLeave);
    expect(midHandLeave.reason).toBe("left");
    expect(midHandLeave.hands).toBe(0);
    expect(midHandLeave.memory.nightsPlayed).toBe(1);
    expect(midHandLeave.memory.lastNightBust).toBe(false);
  }, 120_000);

  it("plays natural keys/bust nights to completion reproducibly", () => {
    const kept = runCaptureNight({ preset: "night.first", seed: 2 });
    const keptRepeat = runCaptureNight({ preset: "night.first", seed: 2 });
    assertCleanNight(kept);
    expect(kept.reason).toBe("kept_keys");
    expect(kept.playerDollars).toBe(0);
    expect(kept.memory.lastNightBust).toBe(true);
    expect(keptRepeat.hash).toBe(kept.hash);

    const lost = runCaptureNight({ preset: "night.first", seed: 3 });
    assertCleanNight(lost);
    expect(lost.reason).toBe("lost_keys_hand");
    expect(lost.playerDollars).toBe(0);
    expect(lost.memory.lastNightBust).toBe(true);
  }, 180_000);

  it("plays later nights (night.later and night.later-after-bust) skipping house rules", () => {
    const later = runCaptureNight({ preset: "night.later", seed: 3 });
    assertCleanNight(later);
    expect(later.reason).toBe("lost_keys_hand");
    expect(later.memory.nightsPlayed).toBe(4);
    expect(later.memory.lastNightBust).toBe(true);

    const laterAfterBust = runCaptureNight({ preset: "night.later-after-bust", seed: 2 });
    assertCleanNight(laterAfterBust);
    expect(laterAfterBust.reason).toBe("kept_keys");
    expect(laterAfterBust.memory.nightsPlayed).toBe(4);
    expect(laterAfterBust.memory.lastNightBust).toBe(true);
  }, 180_000);

  it("persists and reloads memory across leave/reload and resets lastNightBust on a clean exit", () => {
    const night1 = runCaptureNight({
      preset: "night.first",
      seed: 2,
      leaveWhen: (_h, hands) => hands >= 2,
    });
    const bag = new Map<string, string>();
    const store: Store = {
      getItem: (k) => bag.get(k) ?? null,
      setItem: (k, v) => void bag.set(k, v),
    };
    expect(saveMemory("capture", store, night1.memory)).toBe(false);
    expect(bag.size).toBe(0);
    expect(saveMemory("live", store, night1.memory)).toBe(true);

    const reloaded = loadMemory("live", store);
    expect(reloaded.nightsPlayed).toBe(1);
    expect(reloaded.lastNightBust).toBe(false);
    expect(reloaded.heard).toEqual(night1.memory.heard);

    const night2 = runCaptureNight({
      preset: "night.first",
      seed: 4,
      memory: reloaded,
      leaveWhen: (_h, hands) => hands >= 2,
    });
    const night2Repeat = runCaptureNight({
      preset: "night.first",
      seed: 4,
      memory: reloaded,
      leaveWhen: (_h, hands) => hands >= 2,
    });
    assertCleanNight(night2);
    expect(night2.reason).toBe("left");
    expect(night2.hands).toBe(2);
    expect(night2.memory.nightsPlayed).toBe(2);
    expect(night2.memory.lastNightBust).toBe(false);
    expect(night2.memory.heard.length).toBeGreaterThanOrEqual(reloaded.heard.length);
    expect(night2Repeat.hash).toBe(night2.hash);

    // Reloading after a bust night and leaving cleanly resets lastNightBust to false.
    const bustBag = new Map<string, string>();
    const bustStore: Store = {
      getItem: (k) => bustBag.get(k) ?? null,
      setItem: (k, v) => void bustBag.set(k, v),
    };
    expect(saveMemory("live", bustStore, { nightsPlayed: 1, lastNightBust: true, heard: ["D1.05"] })).toBe(true);
    const postBust = loadMemory("live", bustStore);
    const cleanReturn = runCaptureNight({
      preset: "night.first",
      seed: 5,
      memory: postBust,
      leaveWhen: (_h, hands) => hands >= 1,
    });
    assertCleanNight(cleanReturn);
    expect(cleanReturn.reason).toBe("left");
    expect(cleanReturn.hands).toBe(1);
    expect(cleanReturn.memory.nightsPlayed).toBe(2);
    expect(cleanReturn.memory.lastNightBust).toBe(false);
    expect(cleanReturn.memory.heard).toContain("D1.05");
  }, 120_000);
});
