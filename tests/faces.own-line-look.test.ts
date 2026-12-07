// B1580 (5): Whenever a line of a man's own is on and he is not acting, the look holds the line's
// listener ("You" when none is named), from 10 ticks before the first letter to the last letter.
// Test first:
// 1. On night.later seed 1987, D2.10, Sal's head pitch at ticks 150, 170, and 190 is within 6 deg of rest.
// 2. Over one whole night (seed 1987), 0 letters of Sal's own lines while not acting have lookAt off the
//    listener or head > 12 deg down once the config's 36-tick (headDelaySeconds + headSeconds) head lift finishes.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Vec3, World } from "../src/core/world";
import { HEAD_NUMBERS_STATED, lookAtTick, type Seat } from "../src/faces";
import { playMenNight } from "../src/scenes/sal/puppet/night";
import { frameOf, plainSeatedHead } from "../src/scenes/sal/puppet/pose";
import { readTheList } from "../src/sound/testing/listread";
import { wordTimesOf } from "../src/talk/captions";
import { LINE } from "../src/talk/data";

const RAD_TO_DEG = 180 / Math.PI;
const salSeat: Seat = { eyes: plainSeatedHead("Sal", config) as Vec3, forward: frameOf("Sal", config).f as Vec3, up: [0, 1, 0] };

describe("B1580 (5): own-line look holds listener from 10 ticks before first letter to last letter", () => {
  beforeAll(async () => {
    await readTheList();
  });

  it("on night.later seed 1987, D2.10, Sal's head pitch at ticks 150, 170, and 190 is within 6 deg of rest", () => {
    const night = startNight({ preset: "night.later", seed: 1987, line: "D2.10" });
    const restPitchDeg = 0;
    const measured: Record<number, { lookAt: string | null; pitchDeg: number; action: string; lineId: string | null }> = {};
    for (let rel = 0; rel <= 200; rel++) {
      if (rel === 140 || rel === 150 || rel === 170 || rel === 190 || rel === 194) {
        const w = night.engine.world;
        const t = w.tick;
        const look = lookAtTick(w, "Sal", t, config, salSeat, HEAD_NUMBERS_STATED);
        measured[rel] = {
          lookAt: w.men.Sal.lookAt,
          pitchDeg: +(look.head.pitch * RAD_TO_DEG).toFixed(2),
          action: w.men.Sal.action,
          lineId: w.men.Sal.lineId,
        };
      }
      night.engine.step();
    }
    console.log("MEASURED B1580 (5) D2.10 night.later seed 1987:", JSON.stringify(measured));
    for (const rel of [140, 150, 170, 190, 194]) {
      expect(measured[rel].lookAt, `rel tick ${rel}`).toBe("You");
    }
    for (const rel of [150, 170, 190]) {
      expect(Math.abs(measured[rel].pitchDeg - restPitchDeg), `rel tick ${rel}: pitch=${measured[rel].pitchDeg} deg, lookAt=${measured[rel].lookAt}`).toBeLessThanOrEqual(6);
    }
  });

  it("over one whole night (seed 1987), 0 letters of Sal's own lines are said off-listener or > 12 deg down after head lift while not acting", () => {
    const hz = config.clock.tickHz;
    const headTurnTicks = Math.round((config.faces.live.headDelaySeconds + config.faces.live.headSeconds) * hz);
    let salLinesSeen = 0;
    let totalLetters = 0;
    let bowedWrongTarget = 0;
    let bowedSettled = 0;
    let bowedMidTurn = 0;
    let totalTicks = 0;
    const seenLineStarts = new Set<string>();
    const countedWordLetters = new Set<string>();

    playMenNight({
      seed: 1987,
      places: false,
      each: (wRaw) => {
        const w = wRaw as World;
        totalTicks++;
        const t = w.tick;
        const sal = w.men.Sal;
        const acting = t < sal.actionUntil && sal.action !== "idle";
        const mine = w.talk.speaking.find((l) => l.speaker === "Sal" && l.cutTick === null && l.endTick > t);
        if (!mine) return;
        const row = LINE.get(mine.lineId);
        if (!row || row.kind !== "line") return;
        const lineKey = `${mine.lineId}@${mine.startTick}`;
        if (!seenLineStarts.has(lineKey)) {
          seenLineStarts.add(lineKey);
          salLinesSeen++;
        }
        const wt = wordTimesOf(mine.lineId);
        if (!wt || wt.length === 0) return;
        const relSec = (t - mine.startTick) / hz;
        for (let wi = 0; wi < wt.length; wi++) {
          const word = wt[wi];
          const wKey = `${lineKey}#${wi}`;
          if (relSec >= word.start && relSec <= word.end && !countedWordLetters.has(wKey)) {
            const midSec = 0.5 * (word.start + word.end);
            if (relSec >= midSec) {
              countedWordLetters.add(wKey);
              const letters = word.w.replace(/[^A-Za-z0-9]/g, "").length || word.w.length;
              if (!acting) {
                totalLetters += letters;
                const pitchDeg = lookAtTick(w, "Sal", t, config, salSeat, HEAD_NUMBERS_STATED).head.pitch * RAD_TO_DEG;
                if (pitchDeg > 12) {
                  const isListener = sal.lookAt === "You" || sal.lookAt === "Vince" || sal.lookAt === "Donnie";
                  if (!isListener) bowedWrongTarget += letters;
                  else if (t - sal.lookSince >= headTurnTicks) bowedSettled += letters;
                  else bowedMidTurn += letters;
                }
              }
            }
          }
        }
      },
    });

    console.log(
      `MEASURED B1580 (5) whole night seed 1987: ticks=${totalTicks}, salLines=${salLinesSeen}, nonActingLetters=${totalLetters}, bowedWrongTarget=${bowedWrongTarget}, bowedSettledGt12Deg=${bowedSettled}, bowedMidTurnLt${headTurnTicks}Ticks=${bowedMidTurn}`
    );
    expect(salLinesSeen).toBeGreaterThan(0);
    expect(totalLetters).toBeGreaterThan(0);
    expect(bowedWrongTarget).toBe(0);
    expect(bowedSettled).toBe(0);
  }, 60_000);
});
