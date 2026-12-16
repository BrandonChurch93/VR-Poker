// Single test-driven runtime route on D (d436a9f3b) for all 57 remaining Donnie & Vince
// act / answer.use stand-in IDs. Scratch test only; zero edits to parts/PARTS.json or src/.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import { noTurn, type Vec3 } from "../src/core/world";
import { bendAt } from "../src/scenes/men/dip";
import { gestureAt } from "../src/scenes/men/gesture";
import { handAnswerOf } from "../src/scenes/men/handanswer";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { directionFor, eyesOnly } from "../src/scenes/men/physicals";
import { bodyAnswerOf, lineAnswers, standsStill } from "../src/scenes/sal/puppet/respond";
import { hold, makeThing, release } from "../src/scenes/table";
import { PEANUT_REPLY, peanutsOf } from "../src/scenes/table/peanut";
import { SHOP_GAGS } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const NIGHT = { preset: "night.later", seed: 1987, autoplay: false } as const;

interface PartRow {
  id: string;
  state: string;
}

const ALL_57: readonly { id: string; man: "Donnie" | "Vince"; kind: "act" | "answer"; trigger: string }[] = (() => {
  const raw = JSON.parse(readFileSync(join(__dirname, "..", "parts", "PARTS.json"), "utf8")) as { rows: PartRow[] };
  return raw.rows
    .filter(
      (p) =>
        p.state === "stand-in" &&
        (p.id.startsWith("donnie.act.") ||
          p.id.startsWith("donnie.answer.") ||
          p.id.startsWith("vince.act.") ||
          p.id.startsWith("vince.answer.")),
    )
    .map((p) => {
      const man: "Donnie" | "Vince" = p.id.startsWith("donnie.") ? "Donnie" : "Vince";
      const isAct = p.id.includes(".act.");
      const trigger = p.id.replace(/^(donnie|vince)\.(act|answer)\./, "");
      return { id: p.id, man, kind: isAct ? "act" : "answer", trigger };
    });
})();

const runtimeProbe = (entry: (typeof ALL_57)[number]) => {
  const gag = entry.kind === "answer" ? entry.trigger : entry.trigger === "H1.14" ? "hands.hair.vince" : null;
  const line = entry.kind === "act" && entry.trigger === "A12.04" ? "A12.04" : null;
  const baseNight = gag === "hands.grab.cards.vince" ? { ...NIGHT, preset: "hand.bet" as const } : NIGHT;
  const { engine } = startNight(gag ? { ...baseNight, gag } : line ? { ...baseNight, line } : { ...baseNight });
  const w = engine.world;
  const s = w.men[entry.man];

  const dirId = gag ? directionFor(gag) : entry.trigger;
  const expectedBody = gag ? bodyAnswerOf(gag) : null;
  const handMove = gag ? handAnswerOf(gag)?.move ?? null : null;
  const still = gag ? standsStill(entry.man, gag, entry.man) : false;
  const genericLine = gag ? lineAnswers(gag) : false;
  const eyes = dirId ? eyesOnly(dirId) : false;

  const gagSeconds = gag ? SHOP_GAGS[gag]?.seconds ?? 12 : 12;
  const ticks = Math.max(800, Math.ceil((gagSeconds + 4) * clockNumbers().tickHz));
  let thingFiredTick = -1;
  let lineSpokeTick = -1;
  let dirGestureFired = false;
  let bodyActionFired = false;
  let dipFired = false;
  let lookedAtYou = false;
  const gagActions = new Set<string>();
  const gagGestures = new Set<string>();

  for (let t = 0; t < ticks; ++t) {
    engine.step(1);
    const now = w.tick;
    if (gag && thingFiredTick < 0 && w.game.happenings.some((h) => h.kind === "thing_done" && h.name === gag)) {
      thingFiredTick = now;
    }
    if (line && lineSpokeTick < 0 && (s.lineId === line || w.talk.started.some((l) => l.lineId === line))) {
      lineSpokeTick = now;
    }
    const active = gag ? thingFiredTick >= 0 : lineSpokeTick >= 0;
    if (active) {
      if (s.action && s.action !== "idle" && s.action !== "ante") gagActions.add(s.action);
      if (expectedBody && s.action === expectedBody) bodyActionFired = true;
      if (bendAt(s, now, k) !== 0) dipFired = true;
      if (s.lookAt === "You" || s.lookAt === "your-hand") lookedAtYou = true;
      const g = gestureAt(s, now, k);
      if (g?.id) {
        gagGestures.add(g.id);
        if (dirId && g.id === dirId) dirGestureFired = true;
      }
    }
  }

  let route: "distinct-motion" | "eyes-only" | "vince-still" | "generic-line" | "no-response";
  if (still) route = "vince-still";
  else if (dirGestureFired || bodyActionFired || dipFired || (line === "A12.04" && lineSpokeTick >= 0)) route = "distinct-motion";
  else if (genericLine) route = "generic-line";
  else if (eyes && lookedAtYou) route = "eyes-only";
  else route = "no-response";

  return {
    id: entry.id,
    man: entry.man,
    trigger: entry.trigger,
    thingFiredTick,
    lineSpokeTick,
    route,
    dirId,
    handMove,
    expectedBody,
    dirGestureFired,
    bodyActionFired,
    lookedAtYou,
    gestures: [...gagGestures],
    actions: [...gagActions],
  };
};

describe("B8586 single runtime route across all 57 remaining Donnie and Vince stand-in IDs", () => {
  beforeAll(async () => {
    await readTheList();
  }, 90_000);

  it("runs all 57 IDs through startNight and classifies real runtime routing", () => {
    expect(ALL_57.length).toBe(57);
    const rows = ALL_57.map(runtimeProbe);

    const byRoute = rows.reduce<Record<string, typeof rows>>((acc, r) => {
      (acc[r.route] ??= []).push(r);
      return acc;
    }, {});

    console.log(
      "MEASURED 57-ID runtime summary on D: " +
        Object.entries(byRoute)
          .map(([k, v]) => `${k}=${v.length}`)
          .join(", "),
    );
    for (const r of rows) {
      if (r.route !== "distinct-motion") {
        console.log(
          `  [${r.route}] ${r.id} (fired=${r.thingFiredTick >= 0 ? r.thingFiredTick : r.lineSpokeTick} dir=${r.dirId ?? "-"} gesture=${r.dirGestureFired} body=${r.bodyActionFired} look=${r.lookedAtYou})`,
        );
      }
    }

    for (const r of rows) {
      if (r.id.includes(".answer.")) expect(r.thingFiredTick, r.id).toBeGreaterThanOrEqual(0);
    }

    // Verify the previously untested cash answer reaches runtime motion.
    const donnieCash = rows.find((r) => r.id === "donnie.answer.hands.cash.donnie");
    expect(donnieCash?.thingFiredTick).toBeGreaterThanOrEqual(0);
    expect(donnieCash?.route).toBe("distinct-motion");

    // Verify the exact measured runtime split on D (zero silent unrouted surprises):
    // 50 distinct-motion (including donnie.answer.hands.fist.donnie via dip.ts and donnie.answer.hands.cash.donnie),
    // 4 intentional vince-still, 2 generic-line (peanut.donnie, peanut.vince),
    // and 1 (vince.answer.hands.grab.cards.vince) that needs real hand-to-card contact (tests/men.fist-grabcard.test.ts).
    expect((byRoute["vince-still"] ?? []).length).toBe(4);
    expect((byRoute["generic-line"] ?? []).map((r) => r.id).sort()).toEqual([
      "donnie.answer.hands.peanut.donnie",
      "vince.answer.hands.peanut.vince",
    ]);
    expect((byRoute["no-response"] ?? []).map((r) => r.id)).toEqual([
      "vince.answer.hands.grab.cards.vince",
    ]);
    expect((byRoute["distinct-motion"] ?? []).length).toBe(50);
  }, 180_000);

  it("B8615 real peanut release into Donnie proves C6.11 body/played return throw to the felt", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const e = night.engine;
    e.step(300);

    const w = e.world;
    const { p: eye } = w.hands.head;
    const from: Vec3 = [eye[0] * 0.5, eye[1] - 0.2, eye[2] - 0.35];
    const to = w.men.Donnie.headDrawn!.p;
    const T = 0.35;
    const v: Vec3 = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + (9.81 * T) / 2, (to[2] - from[2]) / T];
    const nut = makeThing(w.things, "peanut", from, { owner: "You" });
    expect(hold(w.things, nut.id, "right", { p: from, q: noTurn() })).toBeTruthy();
    release(w.things, nut.id, v);
    w.hands.more.right.lastHeld = nut.id;
    w.hands.more.right.letGoAt = w.tick;

    const totalTicks = 48 + (PEANUT_REPLY.Donnie + PEANUT_REPLY.recover) * 4;
    let hitTick = -1;
    let landing: { tick: number; at: Vec3 } | null = null;
    let c611First = -1;
    let c611Last = -1;
    let c611Steps = 0;
    let c611PeakShare = 0;
    let air = 0;
    let caught = 0;

    for (let i = 0; i < totalTicks; i++) {
      const tick = e.world.tick;
      e.step(1);
      const now = e.world;
      if (nut.where === "man") caught++;
      if (caught && nut.where === "air") air++;
      const pose = linePoseAt(now, "Donnie", now.tick, k);
      if (pose?.id === "C6.11" && pose.R && pose.R.share > 0) {
        if (c611First < 0) c611First = now.tick;
        c611Last = now.tick;
        c611Steps++;
        if (pose.R.share > c611PeakShare) c611PeakShare = pose.R.share;
      }
      for (const h of now.things.happened) {
        if (h.id !== nut.id) continue;
        if (h.what === "hit" && h.on === "Donnie" && hitTick < 0) hitTick = tick;
        if (h.what === "landed" && h.on === "felt" && hitTick >= 0 && !landing) landing = { tick, at: h.at };
      }
    }

    expect(hitTick).toBeGreaterThanOrEqual(0);
    expect(caught).toBeGreaterThan(20);
    expect(air).toBeGreaterThan(15);
    expect(c611First).toBeGreaterThanOrEqual(hitTick);
    expect(c611Steps).toBeGreaterThan(20);
    expect(c611PeakShare).toBeGreaterThan(0.9);
    expect(linePoseAt(e.world, "Donnie", e.world.tick, k)).toBeNull();
    expect(landing).not.toBeNull();
    expect(landing!.at[2]).toBeGreaterThan(0.25);
    expect(landing!.at[2]).toBeLessThan(0.4);
    expect(Math.abs(landing!.at[0])).toBeLessThan(0.1);
    expect(peanutsOf(e.world.things).map((t) => t.id)).toEqual([nut.id]);

    console.log(
      `MEASURED B8615 Donnie peanut body/played: hit=${hitTick} C6.11=${c611First}..${c611Last} ticks=${c611Steps} peakShare=${c611PeakShare.toFixed(3)} air=${air} landTick=${landing!.tick} landAt=[${landing!.at.map((n) => n.toFixed(3)).join(",")}]`,
    );
  });

  it("B8615 three real peanut releases into Vince prove 3rd catch/eat C6.10 at the body/played level", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const e = night.engine;
    e.step(300);

    const tossAtVince = (ticks: number) => {
      const w = e.world;
      const { p: eye } = w.hands.head;
      const from: Vec3 = [eye[0] * 0.5, eye[1] - 0.2, eye[2] - 0.35];
      const to = w.men.Vince.headDrawn!.p;
      const T = 0.35;
      const v: Vec3 = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + (9.81 * T) / 2, (to[2] - from[2]) / T];
      const nut = makeThing(w.things, "peanut", from, { owner: "You" });
      expect(hold(w.things, nut.id, "right", { p: from, q: noTurn() })).toBeTruthy();
      release(w.things, nut.id, v);
      w.hands.more.right.lastHeld = nut.id;
      w.hands.more.right.letGoAt = w.tick;

      const s0 = w.sound.events.length;
      let hitTick = -1;
      let eatenTick = -1;
      let caught = 0;
      let c610First = -1;
      let c610Last = -1;
      let c610Steps = 0;
      let c610PeakShare = 0;

      for (let i = 0; i < ticks; i++) {
        const tick = e.world.tick;
        e.step(1);
        const now = e.world;
        if (nut.where === "man") caught++;
        const pose = linePoseAt(now, "Vince", now.tick, k);
        if (pose?.id === "C6.10" && pose.R && pose.R.share > 0) {
          if (c610First < 0) c610First = now.tick;
          c610Last = now.tick;
          c610Steps++;
          if (pose.R.share > c610PeakShare) c610PeakShare = pose.R.share;
        }
        for (const h of now.things.happened) {
          if (h.id !== nut.id) continue;
          if (h.what === "hit" && h.on === "Vince" && hitTick < 0) hitTick = tick;
          if (h.what === "eaten" && h.on === "Vince" && eatenTick < 0) eatenTick = tick;
        }
      }
      const crunch = e.world.sound.events.slice(s0).filter((s) => s.id === "peanut.crunch" && s.action === "play");
      return { nut, hitTick, eatenTick, caught, c610First, c610Last, c610Steps, c610PeakShare, crunchCount: crunch.length };
    };

    const first = tossAtVince(116);
    const second = tossAtVince(116);
    const third = tossAtVince(48 + (PEANUT_REPLY.Vince + PEANUT_REPLY.recover) * 4);

    expect(first.hitTick).toBeGreaterThanOrEqual(0);
    expect(second.hitTick).toBeGreaterThan(first.hitTick);
    expect(third.hitTick).toBeGreaterThan(second.hitTick);
    expect([first.caught, second.caught]).toEqual([0, 0]);
    expect([first.c610Steps, second.c610Steps]).toEqual([0, 0]);

    expect(third.caught).toBeGreaterThan(20);
    expect(third.c610First).toBeGreaterThanOrEqual(third.hitTick);
    expect(third.c610Steps).toBeGreaterThan(20);
    expect(third.c610PeakShare).toBeGreaterThan(0.9);
    expect(linePoseAt(e.world, "Vince", e.world.tick, k)).toBeNull();
    expect(third.eatenTick).toBeGreaterThan(third.hitTick);
    expect(third.nut.where).toBe("away");
    expect(third.crunchCount).toBe(1);

    console.log(
      `MEASURED B8615 Vince peanut body/played: hits=[${first.hitTick},${second.hitTick},${third.hitTick}] C6.10=${third.c610First}..${third.c610Last} ticks=${third.c610Steps} peakShare=${third.c610PeakShare.toFixed(3)} eaten=${third.eatenTick}`,
    );
  });
});
