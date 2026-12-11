// B6584 (3)(c)(d): THROWAWAY, removed at once after its one run. The seven nights of tests/men.joinread, both men
// seated as tests/men.reach.helpers `seatMen` seats them (reach made, givers and namers registered) and drawn on
// every tick: every push that sounds money.push today (a "move" or an "ante_paid" with stacks), its happening's
// tick, and the first tick at or after the first touch the table's readers name (way S1 as ruled, B6584 (2)(b)).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { LATE_PUSH_KINDS } from "../src/scenes/men/latestep";
import { forgetNoSteps, touchTickOf } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen, type Seated } from "./men.reach.helpers";

const SEEDS = [3, 2, 1987, 1, 5, 7, 1988];
type Man = { root: THREE.Object3D; stepped: boolean; drawAt(world: World, tick: number): unknown };
type Push = { n: number; seat: string; kind: string; stacks: number; h: number; first: number; since: number; seen: number; touch: number; named: number; giver: number; alone: number; f: number; how: string };
let seatedOnce: Promise<Seated> | null = null;

describe("B6584 (3): every push's happening tick and its touch's tick", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}, the whole night`, async () => {
      seatedOnce ??= seatMen("rough");
      const seated = await seatedOnce;
      const vince = seated.men.Vince as unknown as Man, donnie = seated.men.Donnie as unknown as Man;
      vince.stepped = false;
      donnie.stepped = false;
      forgetNoSteps();
      seated.enter();
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const pushes: Push[] = [];
      const open: Push[] = [];
      const byKey = new Map<string, Push>();
      let lastHap = -1, ticks = 0, strays = 0;
      for (; !world.game.over; night.engine.step(1)) {
        const tick = world.tick;
        vince.drawAt(world, tick);
        donnie.drawAt(world, tick);
        ticks++;
        for (const e of world.game.happenings as unknown as { kind: string; tick: number; seat?: string; stacks?: number; move?: string }[]) {
          if ((e.kind !== "move" && e.kind !== "ante_paid") || !(Number(e.stacks) > 0) || e.tick <= lastHap - 100000) continue;
          const p: Push = { n: pushes.length, seat: String(e.seat), kind: e.kind === "ante_paid" ? "ante" : String(e.move), stacks: Number(e.stacks), h: e.tick, first: -1, since: -1, seen: 0, touch: -1, named: 0, giver: 0, alone: 0, f: -1, how: "" };
          if (pushes.some((q) => q.h === p.h && q.seat === p.seat && q.kind === p.kind)) continue;
          pushes.push(p);
          open.push(p);
          lastHap = e.tick;
        }
        if (!open.length) continue;
        // The first touch of each open push on this tick, as the table's readers name it now.
        const now = new Map<Push, number>();
        for (const t of world.things.list as unknown as Thing[]) {
          const d = t?.data as Record<string, unknown> | undefined;
          if (!d || typeof d.mvSeat !== "string" || !LATE_PUSH_KINDS.has(d.mvKind as string) || typeof d.mvFirst !== "number") continue;
          const key = `${d.mvSeat}|${d.mvFirst}`;
          let p = byKey.get(key);
          if (!p) {
            p = open.find((q) => q.first < 0 && q.seat === d.mvSeat && (d.mvFirst as number) >= q.h && (d.mvFirst as number) <= q.h + 3);
            if (!p) { if ((d.mvFirst as number) >= tick - 1) strays++; continue; }
            p.first = d.mvFirst as number;
            byKey.set(key, p);
          }
          if (p.f >= 0) continue;
          p.seen = Math.max(p.seen, 1);
          const r = stepsOnMove(world.things.list as unknown as Thing[], t);
          if (!r) continue;
          if (typeof d.mvSince === "number") p.since = d.mvSince;
          if (r.alone) { p.alone++; continue; }
          const named = touchTickOf(r.move, tick, world);
          if (named !== null) p.named++;
          else p.giver++;
          const at = named !== null ? named : r.steps.touch;
          now.set(p, Math.min(now.get(p) ?? Number.MAX_SAFE_INTEGER, at));
        }
        for (let i = open.length - 1; i >= 0; i--) {
          const p = open[i]!;
          const at = now.get(p);
          if (at !== undefined) p.touch = at;
          if (at !== undefined && tick >= at) { p.f = tick; p.how = "touch"; open.splice(i, 1); }
          else if (p.seat !== "Vince" && p.seat !== "Donnie" && tick >= p.h + 3 && at === undefined) { p.f = p.h; p.how = p.seen ? "no steps" : "no stack stamped"; open.splice(i, 1); }
          else if (tick > p.h + 900) { p.f = p.h; p.how = "NEVER"; open.splice(i, 1); }
        }
      }
      for (const p of open) { p.f = p.h; p.how = "NIGHT ENDED"; }
      const seats = ["Sal", "Vince", "Donnie", "You"];
      const lead = (s: string) => {
        const l = pushes.filter((p) => p.seat === s).map((p) => p.f - p.h).sort((a, b) => a - b);
        return l.length ? `${s} ${l.length} pushes, the sound later by ${l[0]} to ${l[l.length - 1]} ticks (middle ${l[Math.floor(l.length / 2)]})` : `${s} 0 pushes`;
      };
      const swaps: string[] = [], ties: string[] = [];
      let gapToday = Number.MAX_SAFE_INTEGER, gapS1 = Number.MAX_SAFE_INTEGER;
      for (let i = 0; i < pushes.length; i++) {
        for (let j = i + 1; j < pushes.length && pushes[j]!.h <= pushes[i]!.f + 1; j++) {
          const a = pushes[i]!, b = pushes[j]!;
          if (b.h === a.h) continue;
          const row = `${a.seat} ${a.kind} h ${a.h} f ${a.f} and ${b.seat} ${b.kind} h ${b.h} f ${b.f}`;
          if (b.f < a.f) swaps.push(row);
          else if (b.f === a.f) ties.push(row);
        }
        if (i > 0) {
          if (pushes[i]!.h !== pushes[i - 1]!.h) gapToday = Math.min(gapToday, pushes[i]!.h - pushes[i - 1]!.h);
        }
      }
      const fs = pushes.map((p) => p.f).sort((a, b) => a - b);
      for (let i = 1; i < fs.length; i++) if (fs[i]! !== fs[i - 1]!) gapS1 = Math.min(gapS1, fs[i]! - fs[i - 1]!);
      const hows = new Map<string, number>();
      for (const p of pushes) hows.set(`${p.seat}: ${p.how}`, (hows.get(`${p.seat}: ${p.how}`) ?? 0) + 1);
      const sameTick = pushes.filter((p, i) => i > 0 && pushes[i - 1]!.h === p.h).length;
      console.log(
        `B6584P seed ${seed}, ${ticks} ticks, the night ends on tick ${world.tick}: ${pushes.length} pushes that sound money.push today; ${seats.map(lead).join("; ")}\n` +
          `B6584P seed ${seed} how each was read: ${[...hows.entries()].map(([k, c]) => `${k} ${c}`).join(", ")}; stacks stamped that met no push ${strays}; pushes on the very tick of the one before ${sameTick}\n` +
          `B6584P seed ${seed} ORDER: pairs that change order under S1 ${swaps.length}${swaps.length ? ` (${swaps.slice(0, 20).join(" | ")})` : ""}; pairs that fall on one tick under S1 and not today ${ties.length}${ties.length ? ` (${ties.slice(0, 20).join(" | ")})` : ""}; the least gap between two pushes' sounds today ${gapToday} ticks, under S1 ${gapS1}\n` +
          pushes.map((p) => `B6584P seed ${seed} PUSH ${p.n} ${p.seat} ${p.kind} ${p.stacks} stack(s): happening ${p.h}, stacks' first tick ${p.first}, his action since ${p.since}, touch ${p.touch}, sound under S1 ${p.f} (${p.f - p.h} later; ${p.how}; named on ${p.named} asks, the giver's own on ${p.giver}, alone on ${p.alone})`).join("\n"),
      );
      expect(pushes.length).toBeGreaterThan(0);
    }, 900_000);
  }
});
