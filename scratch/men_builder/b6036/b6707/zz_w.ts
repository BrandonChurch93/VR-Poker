// B6707: THROWAWAY, removed at once after its one run: the read of B6651 below unchanged, and with it the B6707W lines
// (the game's steps and happenings after each top up, his actions after it, and his payment's stacks on the world's way).
// B6651: THROWAWAY, removed at once after its one run. The read of B6614 (4) again for the second build, and with it:
// each stamp's written action before any answer, each man's own top up as his slice has it (start, and the tick
// he does another), and at the touch the hold against the stack and against its landing on his pile, in mm.
// B6614 (4): the first read's words: The read of B6584 (below, its PUSH lines unchanged) on
// three of its nights, and with it every stack Vince or Donnie tops up with: what the table's readers say of it on
// every tick (the steps the giver gives, where it is drawn). The trial's two src files are on the branch it runs on.
// B6584 (3)(c)(d): the read as it was. The seven nights of tests/men.joinread, both men
// seated as tests/men.reach.helpers `seatMen` seats them (reach made, givers and namers registered) and drawn on
// every tick: every push that sounds money.push today (a "move" or an "ante_paid" with stacks), its happening's
// tick, and the first tick at or after the first touch the table's readers name (way S1 as ruled, B6584 (2)(b)).
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, World } from "../src/core/world";
import { LATE_PUSH_KINDS } from "../src/scenes/men/latestep";
import { forgetNoSteps, landingTickOf, placeOnMove, touchTickOf } from "../src/scenes/table/handsteps";
import { stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";
import { seatMen, type Seated } from "./men.reach.helpers";

const SEEDS = [1987, 2, 1];
type Man = { root: THREE.Object3D; stepped: boolean; drawAt(world: World, tick: number): unknown };
type Push = { n: number; seat: string; kind: string; stacks: number; h: number; first: number; since: number; seen: number; touch: number; named: number; giver: number; alone: number; f: number; how: string };
let seatedOnce: Promise<Seated> | null = null;

type Act = { seat: string; since: number; variant: number; until0: number; next: string; nextSince: number };
type Top = { rawAction: string; rawSince: number; rawKnown: number; rawCut: number | null; noStamp: number; held: number; toStack: number[] | null; toPile: number[] | null; pileAtLetGo: number; holdStep: number; holdStepAt: number; id: string; seat: string; nth: number; of: number; first: number; since: number; known: number; action: string; until: number; touch: number; letGo: number; cut: number | null; alone: number; none: number; stands: number; rides: number; goes: number; goesFrom: number; landed: number; lands: number; farMm: number; longMm: number; longAt: number; last: number[] | null };
const mm = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
/** Whole, on the level and in height (the first less the second), mm. */
const three = (a: readonly number[], b: readonly number[]) => [mm(a, b), Math.hypot(a[0]! - b[0]!, a[2]! - b[2]!) * 1000, (a[1]! - b[1]!) * 1000];

describe("B6651: the second build; the stacks of a top up, and B6584 (3)'s pushes as they were", () => {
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
      const tops = new Map<string, Top>();
      const topUps: string[] = [];
      const acts: Act[] = [];
      let lastHap = -1, ticks = 0, strays = 0;
      // B6707W
      const haps: { kind: string; tick: number; who: string }[] = [];
      const stepLog: { tick: number; n: number; pending: string }[] = [];
      const segs: { seat: string; action: string; variant: number; since: number; until: number; busy: number | null; seenOn: number }[] = [];
      const pays = new Map<string, { id: string; seat: string; kind: string; first: number; seenOn: number; action: string; since: number; known: number; t0: number; end: number; pathOff: number; noSteps: number; steps: number; alone: number; touch: number; letGo: number; cut: number; lands: number; spot: string }>();
      let lastStep = -1;
      const lastSegOf: Record<string, { seat: string; action: string; variant: number; since: number; until: number; busy: number | null; seenOn: number } | undefined> = {};
      for (; !world.game.over; night.engine.step(1)) {
        const tick = world.tick;
        vince.drawAt(world, tick);
        donnie.drawAt(world, tick);
        ticks++;
        for (const e of world.game.happenings as unknown as { kind: string; tick: number; man?: string; dollars?: number }[]) {
          if (e.kind === "man_tops_up" && !topUps.includes(`${e.man} ${e.tick}`)) topUps.push(`${e.man} ${e.tick}`);
        }
        // B6707W: the game's steps and happenings, his actions as his slice has them, his payments' stacks.
        for (const e of world.game.happenings as unknown as { kind: string; tick: number; man?: string; seat?: string; move?: string }[]) haps.push({ kind: e.kind === "move" ? `move:${e.move}` : e.kind, tick: e.tick, who: String(e.man ?? e.seat ?? "") });
        if (world.game.stepNumber !== lastStep) { lastStep = world.game.stepNumber; stepLog.push({ tick, n: lastStep, pending: JSON.stringify(world.game.pending ?? null).slice(0, 110) }); }
        for (const seat of ["Vince", "Donnie"]) {
          const his = (world.men as unknown as Record<string, { action: string; variant: number; actionSince: number; actionUntil: number; busyUntil: number | null }>)[seat];
          if (!his) continue;
          const lastSeg = lastSegOf[seat];
          if (!lastSeg || lastSeg.since !== his.actionSince || lastSeg.action !== his.action) { const g = { seat, action: his.action, variant: his.variant, since: his.actionSince, until: his.actionUntil, busy: his.busyUntil, seenOn: tick }; segs.push(g); lastSegOf[seat] = g; }
        }
        for (const t of world.things.list as unknown as Thing[]) {
          const d = t?.data as Record<string, unknown> | undefined;
          if (!d || (d.mvSeat !== "Vince" && d.mvSeat !== "Donnie") || !LATE_PUSH_KINDS.has(d.mvKind as string) || typeof d.mvFirst !== "number" || tick > d.mvFirst + 300) continue;
          const key = `${t.id}|${d.mvFirst}`;
          let y = pays.get(key);
          if (!y) pays.set(key, (y = { id: t.id, seat: d.mvSeat, kind: String(d.mvKind), first: d.mvFirst, seenOn: tick, action: String(d.mvAction), since: Number(d.mvSince), known: Number(d.mvKnown), t0: Number(d.pathT0), end: Number(d.pathT0) + Number(d.pathFly) + Number(d.pathSlide), pathOff: -1, noSteps: 0, steps: 0, alone: 0, touch: -1, letGo: -1, cut: -1, lands: -1, spot: "" }));
          if (y.pathOff >= 0) continue;
          if (d.path !== true) { y.pathOff = tick; y.spot = String(d.spot); continue; }
          const r = stepsOnMove(world.things.list as unknown as Thing[], t);
          if (!r) { y.noSteps++; continue; }
          y.steps++;
          if (r.alone) y.alone++;
          y.touch = r.steps.touch; y.letGo = r.steps.letGo; y.cut = r.move.cutAt ?? -1; y.lands = landingTickOf(r.move, r.steps, 60);
        }
        for (const seat of ["Vince", "Donnie"]) {
          const his = (world.men as unknown as Record<string, { action: string; variant: number; actionSince: number; actionUntil: number }>)[seat];
          if (!his) continue;
          const open1 = acts.find((a) => a.seat === seat && a.nextSince < 0);
          if (open1 && his.actionSince !== open1.since) { open1.next = his.action; open1.nextSince = his.actionSince; }
          if (his.action === "top up" && !acts.some((a) => a.seat === seat && a.since === his.actionSince)) acts.push({ seat, since: his.actionSince, variant: his.variant, until0: his.actionUntil, next: "", nextSince: -1 });
        }
        for (const t of world.things.list as unknown as Thing[]) {
          const d = t?.data as Record<string, unknown> | undefined;
          if (!d || d.mvKind !== "top_up" || (d.mvSeat !== "Vince" && d.mvSeat !== "Donnie") || typeof d.mvFirst !== "number" || tick > d.mvFirst + 240) continue;
          const key = `${t.id}|${d.mvFirst}`;
          let u = tops.get(key);
          if (!u) tops.set(key, (u = { rawAction: "", rawSince: -1, rawKnown: -1, rawCut: null, noStamp: 0, held: 0, toStack: null, toPile: null, pileAtLetGo: -1, holdStep: 0, holdStepAt: -1, id: t.id, seat: d.mvSeat, nth: Number(d.mvNth), of: Number(d.mvOf), first: d.mvFirst, since: -1, known: -1, action: "", until: -1, touch: -1, letGo: -1, cut: null, alone: 0, none: 0, stands: 0, rides: 0, goes: 0, goesFrom: -1, landed: 0, lands: -1, farMm: -1, longMm: 0, longAt: -1, last: null }));
          if (u.landed > 0) continue;
          // The stamp as it is written, before any answer.
          if (typeof d.mvSince !== "number") u.noStamp++;
          else if (u.rawKnown < 0) { u.rawAction = String(d.mvAction); u.rawSince = d.mvSince; u.rawKnown = Number(d.mvKnown); }
          if (typeof d.mvCut === "number") u.rawCut = d.mvCut;
          if (t.heldBy !== null) u.held++;
          const r = stepsOnMove(world.things.list as unknown as Thing[], t);
          if (!r) { u.none++; continue; }
          if (!r.alone && u.toStack === null) {
            const h = r.steps.holdAt(r.steps.touch);
            u.toStack = three(h, r.move.from);
            u.toPile = three(h, r.move.to);
            u.pileAtLetGo = mm(r.steps.holdAt(r.steps.letGo), r.move.to);
            for (let x = r.steps.touch + 1; x <= r.steps.letGo; x++) { const st = mm(r.steps.holdAt(x), r.steps.holdAt(x - 1)); if (st > u.holdStep) { u.holdStep = st; u.holdStepAt = x; } }
          }
          u.since = Number(d.mvSince);
          u.known = Number(d.mvKnown);
          u.action = String(d.mvAction);
          const his = (world.men as unknown as Record<string, { action: string; actionSince: number; actionUntil: number }>)[u.seat];
          if (his && his.action === u.action && his.actionSince === u.since) u.until = his.actionUntil;
          if (r.alone) u.alone++;
          u.touch = r.steps.touch;
          u.letGo = r.steps.letGo;
          u.cut = r.move.cutAt;
          if (u.farMm < 0 && r.steps.touch < 1e12) u.farMm = mm(r.steps.holdAt(r.steps.touch), r.move.from);
          u.lands = landingTickOf(r.move, r.steps, 60);
          const at = placeOnMove(r.move, r.steps, tick, 60);
          if (at.part === "stands") u.stands++;
          else if (at.part === "rides") u.rides++;
          else if (at.part === "goes") { u.goes++; if (u.goesFrom < 0) u.goesFrom = tick; }
          else u.landed++;
          if (u.last && at.part !== "stands") { const step = mm(at.p, u.last); if (step > u.longMm) { u.longMm = step; u.longAt = tick; } }
          u.last = [at.p[0], at.p[1], at.p[2]];
        }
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
      console.log(
        `B6614T seed ${seed}: the game says a top up on ${topUps.length} ticks (${topUps.join(", ")}); stacks of a top up at Vince's or Donnie's seat ${tops.size}\n` +
          acts.map((a) => `B6651T seed ${seed} ACT ${a.seat} "top up" variant ${a.variant} since ${a.since}, its end as first read ${a.until0} (${a.until0 - a.since} ticks); he does "${a.next}" since ${a.nextSince}: the top up lasted ${a.nextSince < 0 ? "NOT READ" : a.nextSince - a.since} ticks`).join("\n") + "\n" +
          [...tops.values()].map((u) => `B6651T seed ${seed} RAW ${u.id} ${u.seat} first ${u.first}: stamp written "${u.rawAction}" since ${u.rawSince} on tick ${u.rawKnown}, cut ${u.rawCut}; ticks with no action written ${u.noStamp}, held by the player ${u.held}; hold at the touch against the stack ${u.toStack ? u.toStack.map((x) => x.toFixed(1)).join(" / ") : "NOT READ"} mm, against its landing on the pile ${u.toPile ? u.toPile.map((x) => x.toFixed(1)).join(" / ") : "NOT READ"} mm (whole / level / height); hold at the let go against the landing ${u.pileAtLetGo < 0 ? "NOT READ" : u.pileAtLetGo.toFixed(1)} mm; the hold's longest step from touch to let go ${u.holdStep.toFixed(1)} mm on tick ${u.holdStepAt}`).join("\n") + "\n" +
          [...tops.values()].map((u) => `B6614T seed ${seed} TOPUP ${u.id} ${u.seat} stack ${u.nth} of ${u.of}: first ${u.first}, his action "${u.action}" since ${u.since} until ${u.until} (written ${u.known}), touch ${u.touch > 1e12 ? "none" : u.touch}, let go ${u.letGo > 1e12 ? "none" : u.letGo}, cut ${u.cut}, lands ${u.lands}; ticks: no answer ${u.none}, alone ${u.alone}, stands ${u.stands}, rides ${u.rides}, goes ${u.goes} from ${u.goesFrom}; at the touch the hold is ${u.farMm < 0 ? "NOT READ" : u.farMm.toFixed(1) + " mm"} from the stack; longest drawn step ${u.longMm.toFixed(1)} mm on tick ${u.longAt}`).join("\n"),
      );
      {
        const out: string[] = [];
        for (const tu of topUps) {
          const [man, tk] = tu.split(" ") as [string, string];
          if (man !== "Vince" && man !== "Donnie") continue;
          const T0 = Number(tk);
          const mine = segs.filter((g) => g.seat === man && g.since >= T0 - 2 && g.since <= T0 + 420);
          const top = mine.find((g) => g.action === "top up");
          const pay = top ? mine.find((g) => g.since > top.since) : undefined;
          const nextStep = stepLog.find((x) => x.tick > T0 + 2);
          const nextHap = haps.find((h) => h.tick > T0 + 2);
          const mineStacks = [...pays.values()].filter((y) => y.seat === man && y.first >= T0 - 3 && y.first <= T0 + 3);
          const others = haps.filter((h) => h.tick >= T0 - 2 && h.tick <= T0 + 420);
          out.push(`B6707W seed ${seed} RUN ${man} top up at game tick ${T0}: ${top ? `"top up" since ${top.since}, busy until ${top.busy}, drawn until ${top.until}` : "NO TOP UP SEEN"}; then ${pay ? `"${pay.action}" variant ${pay.variant} since ${pay.since}, busy until ${pay.busy}, drawn until ${pay.until}` : "NOTHING"}; the run ${top && pay && pay.busy !== null ? pay.busy - top.since : "NOT READ"} ticks; the game's next step ${nextStep ? `on tick ${nextStep.tick} (number ${nextStep.n}, ${nextStep.pending})` : "none"}; the next happening ${nextHap ? `${nextHap.kind} ${nextHap.who} on ${nextHap.tick}` : "none"}`);
          out.push(`B6707W seed ${seed} ACTS ${man} after ${T0}: ${mine.map((g) => `${g.action}.${g.variant} ${g.since} busy ${g.busy} drawn ${g.until}`).join(" | ")}`);
          out.push(`B6707W seed ${seed} STEPS after ${T0}: ${stepLog.filter((x) => x.tick >= T0 - 2 && x.tick <= T0 + 420).map((x) => `${x.tick} n${x.n} ${x.pending}`).join(" | ")}`);
          out.push(`B6707W seed ${seed} HAPS after ${T0}: ${others.map((h) => `${h.tick} ${h.kind} ${h.who}`).join(" | ")}`);
          for (const y of mineStacks) out.push(`B6707W seed ${seed} PAY ${man} ${T0} ${y.id} kind ${y.kind}: first ${y.first}, seen on ${y.seenOn}, stamped "${y.action}" since ${y.since} on ${y.known}; the world's way from ${y.t0} to ${y.end}, off on tick ${y.pathOff} (spot ${y.spot}); ticks with no steps ${y.noSteps}, with steps ${y.steps} (alone ${y.alone}), touch ${y.touch}, let go ${y.letGo}, cut ${y.cut}, lands ${y.lands}`);
          if (!mineStacks.length) out.push(`B6707W seed ${seed} PAY ${man} ${T0}: NO STACK of a push kind stamped within 3 ticks`);
        }
        out.push(`B6707W seed ${seed} END: the night ends on tick ${world.tick}; steps ${stepLog.length}; happenings ${haps.length}; Vince's and Donnie's actions ${segs.length}; top ups in all ${topUps.length}`);
        console.log(out.join("\n"));
      }
      expect(pushes.length).toBeGreaterThan(0);
    }, 900_000);
  }
});
