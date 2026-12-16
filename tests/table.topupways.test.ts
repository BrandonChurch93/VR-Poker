// A TOP UP'S STACKS LIE BY THE END OF THE ACTION HE BRINGS THEM WITH (src/scenes/table/topupways.ts; the men's
// ask of Dec 15, 2026; the lead's B8286, B8304, B8309: "For mvUntil measure first").
//
// WHAT IS ASKED.
//   1. A real night (night.first, seed 1987, no body built: the men's states and the world alone), each man's
//      first top up: on the tick after its stamps get his action, every way of it ends by the action's end
//      (`mvUntil`); the ways keep their order, begin a tick apart at the least and none begins later than the
//      table first set it; the top up is over (money.ts, `toppingUp`) a tick after the action's end at the
//      latest, and his next action begins no more than 4 ticks after it (the stamp's 2 to 4).
//   2. The rule alone, on made stacks: ways that would end after the action's end are set closer, the last ends
//      on it; ways that end in time, a way that has begun, a stamp with no action's end, a cut stamp and a
//      stamp of another tick are not touched.
//
// WHAT IT DOES NOT SHOW: his drawn hand (tests/men.topupmoney, men.topuphands, men.topupwhole, men.reach-aftertopup
// hold the wrist's 60 mm and the wad under his palm; the commit has their numbers before and after).
// MEASURED in Node; Headset: UNKNOWN.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { pathEnd } from "../src/scenes/table/cards";
import { toppingUp } from "../src/scenes/table/money";
import { endTopUpWaysWithAction } from "../src/scenes/table/topupways";

const SEED = 1987;
const TICKS = 64000;

describe("a top up's stacks lie by the end of the action he brings them with", () => {
  it("a real night: each man's first top up ends its ways by his action's end, and his next action begins within 4 ticks of it", () => {
    const night = startNight({ preset: "night.first", seed: SEED, autoplay: true });
    const world: World = night.engine.world;
    type Run = { seat: string; since: number; until: number; t0s: number[]; ends: number[]; made: Map<string, number>; offAt: number | null; nextAt: number | null; next: string };
    const runs: Run[] = [];
    let open: Run | null = null;
    // The start the table first gave each way of a top up, by the stack, read before its stamp has an action.
    const first = new Map<string, number>();
    for (let i = 0; i < TICKS; i++) {
      night.engine.step(1);
      const tick = world.tick;
      for (const t of world.things.list) if (t.kind === "stack" && t.data.mvKind === "top_up" && t.data.path === true && typeof t.data.mvSince !== "number" && !first.has(t.id)) first.set(t.id, Number(t.data.pathT0));
      if (!open) {
        const up = world.things.list.find((t: Thing) => t.kind === "stack" && t.data.mvKind === "top_up" && typeof t.data.mvUntil === "number" && t.data.path === true && !runs.some((r) => r.seat === t.data.mvSeat));
        if (up) {
          const all = world.things.list.filter((t: Thing) => t.kind === "stack" && t.data.mvKind === "top_up" && t.data.mvSeat === up.data.mvSeat && t.data.mvSince === up.data.mvSince && t.data.path === true).sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
          open = { seat: String(up.data.mvSeat), since: Number(up.data.mvSince), until: Number(up.data.mvUntil), t0s: all.map((t) => Number(t.data.pathT0)), ends: all.map(pathEnd), made: new Map(all.map((t) => [t.id, Number(t.data.pathT0)])), offAt: null, nextAt: null, next: "" };
          for (const t of all) if (first.has(t.id)) expect(Number(t.data.pathT0), `${open.seat} ${t.id}: its way begins no later than the table first set it`).toBeLessThanOrEqual(first.get(t.id)!);
        }
      } else {
        const o = open;
        if (o.offAt === null && tick >= o.until - 60 && !toppingUp(world.things, o.seat as never, tick)) o.offAt = tick;
        const man = world.men[o.seat as "Vince"];
        if (o.nextAt === null && man.actionSince > o.since) {
          o.nextAt = man.actionSince;
          o.next = man.action;
        }
        if (o.nextAt !== null && o.offAt !== null) {
          runs.push(o);
          open = null;
        }
      }
    }
    const lines = runs.map((r) => `${r.seat}: top up ${r.since} to ${r.until} (${r.until - r.since} ticks), ${r.t0s.length} ways read; they begin ${Math.min(...r.t0s) - r.since} to ${Math.max(...r.t0s) - r.since} ticks after its start, ${[...new Set(r.t0s.slice(1).map((v, j) => v - r.t0s[j]!))].sort((a, b) => a - b).join("/")} apart; the last ends ${Math.max(...r.ends) - r.until} from the action's end; the top up is over from ${r.offAt! - r.until}; his next action (${r.next}) begins ${r.nextAt! - r.until}`);
    console.log(`MEASURED, night.first seed ${SEED}, ${TICKS} ticks, no body built:\n  ${lines.join("\n  ")}`);
    expect(runs.map((r) => r.seat).sort(), "the men who topped up").toEqual(["Donnie", "Sal", "Vince"]);
    for (const r of runs) {
      expect(r.t0s.length, `${r.seat}: ways of the top up read`).toBeGreaterThanOrEqual(10);
      expect(Math.max(...r.ends), `${r.seat}: the last way's end against his action's end`).toBeLessThanOrEqual(r.until);
      for (let n = 1; n < r.t0s.length; n++) expect(r.t0s[n]! - r.t0s[n - 1]!, `${r.seat}: way ${n} begins after way ${n - 1}`).toBeGreaterThanOrEqual(1);
      expect(r.offAt! - r.until, `${r.seat}: ticks after the action's end the top up is over`).toBeLessThanOrEqual(1);
      expect(r.nextAt! - r.until, `${r.seat}: ticks after the action's end his next action begins`).toBeLessThanOrEqual(4);
      expect(r.nextAt! - r.until, `${r.seat}: his next action does not begin before the action's end`).toBeGreaterThanOrEqual(0);
    }
  }, 180000);

  it("the rule alone: late ways are set closer and the last ends on the action's end; ways in time, a way begun, no action's end, a cut stamp and another tick's stamp are not touched", () => {
    const TICK = 1000;
    const make = (n: number, over: Record<string, unknown> = {}): Thing[] =>
      Array.from({ length: n }, (_, i) => ({ id: `stack.Donnie.${i}`, kind: "stack", data: { mvKind: "top_up", mvSeat: "Donnie", mvSince: TICK - 2, mvKnown: TICK, mvUntil: TICK + 82, mvCut: null, mvNth: i, path: true, pathT0: TICK - 1 + i * 4, pathFly: 20 + (i % 3), pathSlide: 8, ...over } }) as unknown as Thing);
    const t0 = (list: Thing[]): number[] => list.map((t) => Number(t.data.pathT0));

    const late = make(20);
    const was = t0(late);
    endTopUpWaysWithAction(late, TICK);
    const now = t0(late);
    expect(Math.max(...late.map(pathEnd)), "the last way's end").toBeLessThanOrEqual(TICK + 82);
    expect(Math.max(...late.map(pathEnd)), "the last way's end is not pulled in further than the tick's rounding").toBeGreaterThanOrEqual(TICK + 80);
    expect(now.slice(0, 2), "the way that has begun and the first not begun stay").toEqual(was.slice(0, 2));
    for (let i = 1; i < now.length; i++) {
      expect(now[i]! - now[i - 1]!, `way ${i} begins after way ${i - 1}`).toBeGreaterThanOrEqual(1);
      expect(now[i]!, `way ${i} begins no later than it did`).toBeLessThanOrEqual(was[i]!);
      expect(now[i]!, `way ${i} begins after this tick`).toBeGreaterThan(TICK);
    }
    expect(late.map((t) => [t.data.pathFly, t.data.pathSlide]), "the ways' own lengths").toEqual(make(20).map((t) => [t.data.pathFly, t.data.pathSlide]));

    // An action too short for a tick between the ways: a tick apart, never two on one tick.
    const short = make(20, { mvUntil: TICK + 20 });
    endTopUpWaysWithAction(short, TICK);
    expect(t0(short).slice(1), "a tick apart from the first not begun").toEqual(Array.from({ length: 19 }, (_, i) => TICK + 3 + i));

    for (const [why, over] of [
      ["the ways end in time", { mvUntil: TICK + 200 }],
      ["no action's end on the stamp", { mvUntil: undefined }],
      ["a cut stamp", { mvCut: TICK }],
      ["a stamp of another tick", { mvKnown: TICK - 1 }],
      ["a stamp with no hand at it", { mvAlone: true }],
      ["another kind of move", { mvKind: "ante" }],
      ["a stack that lies", { path: undefined }],
    ] as const) {
      const list = make(20, over);
      const before = JSON.stringify(list);
      endTopUpWaysWithAction(list, TICK);
      expect(JSON.stringify(list), why).toBe(before);
    }
  });
});
