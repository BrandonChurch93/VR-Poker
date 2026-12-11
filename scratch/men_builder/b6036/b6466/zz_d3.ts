// B6515 (2): THROWAWAY, removed at once after its one run. Donnie on seeds 1987 and 7, his body seated as
// tests/men.reach.helpers `seatMen` seats it (reach made, givers registered): every push of his night, and of each
// one drawn on another step than his book's: its tick, clip, steps late and where its stack lay.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { World } from "../src/core/world";
import donnieTable from "../src/scenes/donnie/built/head.json";
import { LATE_PUSH_KINDS, LATE_TOP, lateOnTop, type LateTable } from "../src/scenes/men/latestep";
import { forgetNoSteps } from "../src/scenes/table/handsteps";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen, type Seated } from "./men.reach.helpers";

const SEEDS = [1987, 7];
const WANT: Record<number, number> = { 1987: 684, 7: 144 };
type Posed = { name: string; step: number };
type Vec = [number, number, number];
type ReachLike = { lateOf(clip: string, top: Readonly<Vec> | null): { late: number; wayM: number; first: number; tail: number } | null };
type Man = { root: THREE.Object3D; stepped: boolean; reach: ReachLike | null; drawAt(world: World, tick: number): { now: Posed; drawn: Posed } };
type Push = { since: number; until: number; action: string; clip: string; line: string; before: string; beforeSince: number; stacks: number; top: Vec | null; kind: string; lateTicks: number; firstLate: number; lastLate: number; most: number; otherName: number; inRest: number };
let seatedOnce: Promise<Seated> | null = null;
const T = donnieTable.late as unknown as LateTable;

describe("B6515 (2): Donnie's pushes drawn on another step than his book's", () => {
  for (const seed of SEEDS) {
    it(`seed ${seed}, his whole night`, async () => {
      seatedOnce ??= seatMen("rough");
      const seated = await seatedOnce;
      const man = seated.men.Donnie as unknown as Man;
      man.stepped = false;
      expect(man.reach).not.toBeNull();
      forgetNoSteps();
      seated.enter();
      await readTheList();
      const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
      const world = night.engine.world as World;
      const pushes = new Map<number, Push>();
      const starts = new Map<string, number>();
      let lastSince = -1, n = 0, lateTicks = 0, otherTicks = 0;
      const others: string[] = [];
      let otherPrev = -100;
      for (; !world.game.over; night.engine.step(1)) {
        const tick = world.tick;
        const shown = man.drawAt(world, tick);
        const v = world.men.Donnie as unknown as { action: string; actionSince: number; actionUntil: number; lineId?: string | null; before: { action: string; since: number } | null };
        n++;
        if (v.actionSince !== lastSince) { lastSince = v.actionSince; starts.set(v.action, (starts.get(v.action) ?? 0) + 1); }
        if (v.action !== "idle" && T.clips[shown.now.name] && !pushes.has(v.actionSince)) {
          pushes.set(v.actionSince, { since: v.actionSince, until: v.actionUntil, action: v.action, clip: shown.now.name, line: "none", before: v.before?.action ?? "none", beforeSince: v.before?.since ?? -1, stacks: 0, top: null, kind: "", lateTicks: 0, firstLate: -1, lastLate: -1, most: 0, otherName: 0, inRest: 0 });
        }
        const mine = pushes.get(v.actionSince);
        if (mine) {
          if (v.lineId) mine.line = v.lineId;
          let count = 0;
          for (const thing of (world.things?.list ?? []) as unknown as ({ data?: Record<string, unknown> } | null)[]) {
            const d = thing?.data;
            if (!d || d.mvSeat !== T.seat || !LATE_PUSH_KINDS.has(d.mvKind as string) || d.mvSince !== v.actionSince) continue;
            count++;
            if (!mine.top && LATE_TOP.every((key) => typeof d[key] === "number" && Number.isFinite(d[key] as number))) { mine.top = [Number(d[LATE_TOP[0]]), Number(d[LATE_TOP[1]]), Number(d[LATE_TOP[2]])]; mine.kind = String(d.mvKind); }
          }
          mine.stacks = Math.max(mine.stacks, count);
        }
        if (shown.drawn.name === shown.now.name && shown.drawn.step === shown.now.step) continue;
        lateTicks++;
        // Whose push the late tick is: his action's own, else (his rest on a late clip still drawn) the one before.
        const of = mine && mine.clip === shown.drawn.name ? mine : v.before && pushes.get(v.before.since)?.clip === shown.drawn.name ? pushes.get(v.before.since)! : null;
        if (!of) {
          otherTicks++;
          if (tick - otherPrev > 1 && others.length < 12) others.push(`tick ${tick}, "${v.action}" since ${v.actionSince}, body drawn ${shown.drawn.name}:${shown.drawn.step} (now ${shown.now.name}:${shown.now.step})`);
          otherPrev = tick;
          continue;
        }
        of.lateTicks++;
        if (of.firstLate < 0) of.firstLate = tick;
        of.lastLate = tick;
        if (of !== mine) of.inRest++;
        if (shown.drawn.name !== shown.now.name) of.otherName++;
        else of.most = Math.max(of.most, shown.now.step - shown.drawn.step);
      }
      const mm = (m: number) => (m * 1000).toFixed(1);
      const placeOf = (top: Vec | null): string => {
        if (!top) return "none";
        const a = Math.hypot(top[0] - T.piles[0]![0]!, top[2] - T.piles[0]![1]!), b = Math.hypot(top[0] - T.piles[1]![0]!, top[2] - T.piles[1]![1]!);
        return Math.min(a, b) > T.pileM ? "on NEITHER pile" : "on a pile";
      };
      const tally = new Map<string, { n: number; late: number; ticks: number }>();
      const rows: string[] = [];
      let disagree = 0;
      for (const p of pushes.values()) {
        const place = p.stacks === 0 ? `no stack on its move (before it: "${p.before}")` : placeOf(p.top);
        const key = p.stacks === 0 ? (p.before === "top up" ? "no stack, come into from a top up" : "no stack, not from a top up") : place;
        const t = tally.get(key) ?? { n: 0, late: 0, ticks: 0 };
        t.n++;
        if (p.lateTicks > 0) { t.late++; t.ticks += p.lateTicks; }
        tally.set(key, t);
        const body = p.stacks > 0 ? man.reach!.lateOf(p.clip, p.top) : null;
        const sum = p.stacks > 0 ? lateOnTop(T, T.clips[p.clip]!, p.top) : null;
        if (body && sum !== null && body.late !== sum) disagree++;
        if (p.lateTicks === 0) continue;
        const clip = T.clips[p.clip]!;
        const far = p.top ? `top x ${p.top[0].toFixed(4)} y ${p.top[1].toFixed(4)} z ${p.top[2].toFixed(4)}, from the piles ${mm(Math.hypot(p.top[0] - T.piles[0]![0]!, p.top[2] - T.piles[0]![1]!))} and ${mm(Math.hypot(p.top[0] - T.piles[1]![0]!, p.top[2] - T.piles[1]![1]!))} mm (a pile within ${mm(T.pileM)})` : "no top stamped";
        rows.push(
          `B6515D3 seed ${seed} LATE PUSH: "${p.action}" since ${p.since} until ${p.until}, line ${p.line}, clip ${p.clip} (first touch on step ${clip.first} of ${clip.steps}); drawn on another step on ${p.lateTicks} ticks, ${p.firstLate} to ${p.lastLate} (${p.inRest} of them in his rest after it; ${p.otherName} on another clip's name); steps late at the most ${p.most}; ` +
            `${p.stacks} stack(s) on its move${p.kind ? ` (${p.kind})` : ""}, ${place}; ${far}; ` +
            `${body ? `his reach counts ${body.late} steps late, the way ${mm(body.wayM)} mm; the table's count ${sum}` : `before it "${p.before}" since ${p.beforeSince}`}`,
        );
      }
      console.log(
        `B6515D3 seed ${seed}, Donnie, ${n} ticks, the night ends on tick ${world.tick}: his body drawn on another step than his book's on ${lateTicks} ticks; of them ${lateTicks - otherTicks} on a push's clip of his table (${[...pushes.values()].filter((p) => p.lateTicks > 0).length} pushes) and ${otherTicks} on none\n` +
          `B6515D3 seed ${seed} his pushes: ${pushes.size}; ${[...tally.entries()].map(([k, t]) => `${k}: ${t.n} (late ${t.late}, ${t.ticks} ticks)`).join("; ")}; his reach's count and the table's differ on ${disagree} pushes with a stack\n` +
          `B6515D3 seed ${seed} his starts by action: ${[...starts.entries()].map(([k, c]) => `${k} ${c}`).join(", ")}\n` +
          (others.length ? `B6515D3 seed ${seed} LATE ON NO PUSH'S CLIP (the first ${others.length}): ${others.join(" | ")}\n` : "") +
          rows.join("\n"),
      );
      expect(lateTicks).toBe(WANT[seed]);
    }, 900_000);
  }
});
