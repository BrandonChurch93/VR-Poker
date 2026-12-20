import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { litresOf, POUR } from "../../src/scenes/table";
import { readTheList } from "../../src/sound/testing/listread";
import { pourForByHand } from "../talk.pourforhand";
import { replies } from "./reply";

it("scripted: a held bottle pours into Donnie's glass, with the ante still unpaid", async () => {
  console.log((await readTheList()).said);
  const n = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const e = n.engine, w = e.world;
  for (let i = 0; i < 4800 && w.game.pending?.actor !== "You"; i++) e.step(1);
  expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
  const turn = w.game.stepNumber;
  const glass = w.things.list.find(t => t.id === "glass.Donnie")!;
  const bottle = w.things.list.find(t => t.id === "whiskey_bottle")!;
  const fill = Number(glass.data.fill), stock = Number(bottle.data.fill);
  const gained = () => (Number(glass.data.fill) - fill) * litresOf(glass.kind);
  const plan = { man: "Donnie" as const, fromTick: w.tick + 300, holdTicks: 35 };
  const grip = pourForByHand(n, plan);
  const poured: number[] = [], cues: number[] = [];
  const answer = replies(w, "C2");
  try {
    for (let i = 0; i < 1700; i++) {
      const tick = w.tick;
      e.step(1);
      if (w.hands.autoplay || e.lastInputs!.presses.length || w.game.stepNumber !== turn)
        throw Error("Extra input or change of turn at " + tick);
      answer.sample();
      for (const h of w.things.happened) if (h.what === "activity" && h.cue === "pour.for") {
        expect([h.id, h.on, bottle.heldBy, w.hands.right.holds]).toEqual([bottle.id, "Donnie", "right", bottle.id]);
        expect(gained()).toBeGreaterThanOrEqual(POUR.saidAtL);
        cues.push(tick);
      }
      for (const ev of w.game.happenings) if (ev.kind === "drink_poured_for") {
        expect(ev.man).toBe("Donnie");
        poured.push(ev.tick);
      }
    }
    expect(cues).toHaveLength(1);
    expect(poured).toEqual(cues);
    expect(grip.tookOn).toBeLessThan(poured[0]);
    expect(grip.letGoOn).toBeGreaterThan(poured[0]);
    expect(gained()).toBeGreaterThanOrEqual(POUR.saidAtL);
    expect(Number(bottle.data.fill)).toBeLessThan(stock);
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    expect(answer.lines.map(l => [l.speaker, l.lineId])).toEqual([["Donnie", "C2.12"]]);
    answer.verify("C2.12", poured[0]);
  } finally {
    console.log(JSON.stringify({ plan, grip, cues, poured, ml: gained() * 1000,
      answers: answer.report(), pending: w.game.pending, tick: w.tick }));
  }
}, 60_000);
