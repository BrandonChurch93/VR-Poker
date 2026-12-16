// Single test-driven runtime route on D (d436a9f3b) for all 57 remaining Donnie & Vince
// act / answer.use stand-in IDs. Scratch test only; zero edits to parts/PARTS.json or src/.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import { bendAt } from "../src/scenes/men/dip";
import { gestureAt } from "../src/scenes/men/gesture";
import { handAnswerOf } from "../src/scenes/men/handanswer";
import { directionFor, eyesOnly } from "../src/scenes/men/physicals";
import { bodyAnswerOf, lineAnswers, standsStill } from "../src/scenes/sal/puppet/respond";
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
});
