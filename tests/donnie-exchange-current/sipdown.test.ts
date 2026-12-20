// B14306. Separate Vitest file: this night uses silent line lengths, not the
// list read by exchange.test.ts. Its oracle is the three bodies, not the mixer.
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { clockNumbers, config } from "../../src/core/config";
import type { ManState } from "../../src/core/world";
import donnie from "../../src/scenes/donnie/built/glass.json";
import { ownDrawnAt as donnieAt } from "../../src/scenes/donnie/built/played";
import sal from "../../src/scenes/sal/built/glass.json";
import { headPlanAt } from "../../src/scenes/sal/built/headdrawn";
import vince from "../../src/scenes/vince/built/glass.json";
import { ownDrawnAt as vinceAt } from "../../src/scenes/vince/built/played";

const clock = clockNumbers();
const k = clock.tickHz / clock.puppetStepHz;
const men = ["Sal", "Vince", "Donnie"] as const;
type Man = typeof men[number];
type Row = { grab: number; back: number; steps: number };
const rows: Record<Man, Record<string, Row>> = {
  Sal: sal.performances, Vince: vince.performances, Donnie: donnie.performances,
};
const inHand = (man: Man, s: Readonly<ManState>, tick: number) => {
  const d = man === "Sal" ? headPlanAt(s, tick, config).now
    : (man === "Vince" ? vinceAt : donnieAt)(s, tick, k);
  const row = rows[man][d.name];
  return row && d.as === "PLAYS" && row.grab < d.step && d.step < row.back ? d.name : null;
};
type Sip = {
  man: Man; since: number; until: number; clip: string;
  cut: number | null; up: number | null; down: number | null;
};

it("silent seed 2: every physical return, including a sip interrupted after contact, sounds exactly once at that seat", () => {
  const { engine } = startNight({ preset: "night.first", seed: 2, mode: "live", autoplay: true });
  const w = engine.world;
  const sips: Sip[] = [];
  const last: Partial<Record<Man, Sip>> = {};
  const held: Partial<Record<Man, Sip>> = {};
  while (w.tick < 32_000 && !w.game.over) {
    const t = w.tick;
    engine.step(1);
    for (const man of men) {
      const s = w.men[man];
      let sip = last[man];
      if (s.action === "sip" && s.actionSince !== sip?.since) {
        expect(held[man]).toBeUndefined();
        sip = last[man] = {
          man, since: s.actionSince, until: s.actionUntil,
          clip: man.toLowerCase() + ".action.sip." + (s.variant + 1),
          up: null, down: null, cut: null,
        };
        sips.push(sip);
      }
      // The puppet can already name the next tick's action. The first tick
      // observed out of a sip is one before its natural end for a whole sip.
      if (sip && s.action !== "sip" && sip.cut === null && t < sip.until - 1) sip.cut = t;
      if (s.actionSince > t) continue;
      const clip = inHand(man, s, t);
      if (clip && !held[man]) {
        if (!sip || sip.clip !== clip || sip.up !== null) throw Error(`unmatched lift: ${man} ${clip} at ${t}`);
        sip.up = t;
        held[man] = sip;
      } else if (!clip && held[man]) {
        held[man]!.down = t;
        delete held[man];
      }
    }
  }
  expect(w.tick).toBe(32_000);
  expect(held).toEqual({});
  const whole: number[] = [], before: number[] = [], after: number[] = [];
  const during: [Man, number, number, number][] = [];
  for (const sip of sips) {
    const { man, since, until, clip, up, down, cut } = sip;
    const row = rows[man][clip];
    expect(until - since).toBe(row.steps * k);
    expect(until).toBeLessThan(w.tick);
    if (up === null) {
      expect(down).toBeNull();
      expect(cut).not.toBeNull();
      expect(cut!).toBeLessThan(since + row.grab * k);
      before.push(since);
      continue;
    }
    expect(up).toBe(since + (row.grab + 1) * k);
    expect(down).not.toBeNull();
    expect(down!).toBeGreaterThan(up);
    if (cut !== null && cut < down!) {
      expect(cut).toBeGreaterThanOrEqual(up);
      // The hand may arrive early or exactly on the planned return step.
      // Sal's second return is the latter, despite an interruption 57 ticks earlier.
      expect(down!).toBeLessThanOrEqual(since + row.back * k);
      during.push([man, since, cut, down!]);
    } else {
      // An interruption after the glass is down cannot move its contact
      // or emit another sound at either the cut or the action's old end.
      expect(down).toBe(since + row.back * k);
      if (cut === null) whole.push(since);
      else {
        expect(cut).toBeGreaterThan(down!);
        after.push(since);
      }
    }
  }
  const sounds = w.sound.events.filter(e => e.action === "play" && e.id === "glass.down_felt");
  for (const man of men) {
    // Compare complete ordered lists, not sets or totals: this also catches
    // missing returns, doubles, misplaced seats and any pre-grab noise.
    const expected = sips.filter(s => s.man === man && s.down !== null).map(s => s.down);
    const heard = sounds.filter(e => e.source === "seat:" + man).map(e => e.tick);
    expect(heard, man).toEqual(expected);
  }
  expect([whole.length, before.length, during.length, after.length]).toEqual([9, 2, 3, 1]);
  expect(during).toEqual([
    ["Sal", 5268, 5355, 5380], ["Sal", 10628, 10751, 10808], ["Sal", 27764, 27819, 27820],
  ]);
  expect(sips).toHaveLength(15);
  expect(sips.find(s => s.since === after[0])).toMatchObject({ man: "Vince", since: 24732, down: 24888, cut: 24931 });
  console.log({ whole, before, during, after, returns: sips.filter(s => s.down !== null).length });
}, 120_000);
