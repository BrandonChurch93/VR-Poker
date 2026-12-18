// PROPOSED, PRIVATE (sal2, the lead's B11141, Dec 17, 2026). Not in any list of vite.config.ts; the lead owns its approval.
//
// THE TOSS ON THE TICK HIS ACTION ENDS. A raise the game orders alone is 56 ticks; raise.3 ("tosses chips in, then
// a second handful") has its toss on step 14, +56: the tick the raise ends. His body never shows that step.
//
// MEASURED on head 0cc6d2226, seed 3, night.first by autoplay, three givers: "raise" #2 (raise.3) 62024..62080, not
// behind a top up; its stacks touch +20, let go +56 = the tick his action ends; drawn +55 (-220.0,868.5,-296.4), +56
// (-222.8,870.7,-306.1): 10.3 mm back the way it came, his slice naming his rest; then it goes on.
//
// The raise is found by rule (the first raise of his in the window that does not follow his top up), no tick or
// stack is named. The bars are those of tests/men.salcallrun.test.ts, word for word (his hand lets go inside the
// action he pays in, strictly; the stack is in his hand on no tick he is in another action or at rest; the table
// says no cut before the let go), and one more: from the tick his hand lets it go the stack is never drawn turning
// back on its way.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 3, FROM = 61900, TO = 62200;
type Man = { action: string; variant: number; actionSince: number; actionUntil: number; queue?: unknown[] };
type View = { potStacks: number; handNumber: number; seats: Record<string, { stacks: number; putInThisRoundStacks: number; putInThisHandStacks: number }> };
const mm = (v: number): string => (v * 1000).toFixed(1);

describe("Sal's raise ordered alone: its toss leaves his hand inside his raise and the stack does not turn back as it leaves (B11141)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier} seed ${SEED}: the raise ordered alone in ${FROM}..${TO}`, async () => {
      await readTheList();
      const s = await seatThree(tier);
      const off = registerSalHandSteps(s.men.Sal as never, config);
      try {
        const night = startNight({ preset: "night.first", mode: "capture", seed: SEED, autoplay: true });
        const w = night.engine.world as World;
        const acts: { action: string; variant: number; since: number; until: number }[] = [];
        const view = (): View => w.game.view as unknown as View;
        const money = (): string => { const v = view(); return `pot ${v.potStacks}, Sal ${v.seats.Sal!.stacks} (in this round ${v.seats.Sal!.putInThisRoundStacks}, this hand ${v.seats.Sal!.putInThisHandStacks}), hand ${v.handNumber}`; };
        const countOf = (): string => { const l = w.things.list as Thing[]; const by: Record<string, number> = {}; for (const o of l) if (o.kind === "stack") { const key = `${o.owner ?? "none"}/${o.where}`; by[key] = (by[key] ?? 0) + 1; } return Object.entries(by).sort().map(([a, b]) => `${a} ${b}`).join(", "); };
        let call: { since: number; until: number; variant: number } | null = null;
        type Paid = { touch: number; letGo: number; until: number | undefined; cutAt: number | null; kind: string; first: number; rows: string[]; lastOnWay: number; at: Map<number, readonly number[]>; outside: number[]; inHandOutside: number[]; cuts: number[] };
        const paid = new Map<string, Paid>();
        let before = "", beforeCount = "";
        while (w.tick < TO && !w.game.over) {
          night.engine.step(1);
          const t = w.tick;
          if (t < FROM) continue;
          const m = (w.men as never as Record<string, Man>).Sal!;
          const last = acts[acts.length - 1];
          if (!last || last.action !== m.action || last.since !== m.actionSince || last.until !== m.actionUntil) {
            acts.push({ action: m.action, variant: m.variant, since: m.actionSince, until: m.actionUntil });
            console.log(`RAISEEND ${tier} ${t} Sal "${m.action}" #${m.variant} ${m.actionSince}..${m.actionUntil}; ${money()}`);
            const prev = acts[acts.length - 2];
            if (!call && m.action === "raise" && prev !== undefined && prev.action !== "top up") { call = { since: m.actionSince, until: m.actionUntil, variant: m.variant }; before = money(); beforeCount = countOf(); }
          }
          if (!call) continue;
          const list = w.things.list as Thing[];
          for (const o of list) {
            if (o.kind !== "stack" || o.data?.mvSeat !== "Sal") continue;
            const sm = stepsOnMove(list, o);
            if (!sm || sm.move.kind !== "raise" || sm.move.actionSince !== call.since) continue;
            const r: Paid = paid.get(o.id) ?? { touch: sm.steps.touch, letGo: sm.steps.letGo, until: sm.move.actionUntil, cutAt: sm.move.cutAt, kind: sm.move.kind, first: t, rows: [], lastOnWay: t, at: new Map(), outside: [], inHandOutside: [], cuts: [] };
            paid.set(o.id, r);
            const d = drawnOnMove(w, o, t);
            // On its way as it is drawn: in his hand ("rides") or going on from it. Where it stands or lies it is not.
            const onWay = d !== null && (d.part === "rides" || d.part === "goes");
            if (onWay) { r.lastOnWay = t; r.at.set(t, [d!.p[0], d!.p[1], d!.p[2]]); }
            const inCall = m.action === "raise" && m.actionSince === call.since && t < m.actionUntil;
            if (t >= r.touch && onWay && !inCall) r.outside.push(t);
            // In his hand by the steps said on this tick: from the touch to the tick before the let go.
            if (t >= sm.steps.touch && t < sm.steps.letGo && !inCall) r.inHandOutside.push(t);
            // A cut the table goes by: before the let go (src/scenes/table/handsteps.ts, `move.cutAt < steps.letGo`).
            if (sm.move.cutAt !== null && sm.move.cutAt < sm.steps.letGo && !r.cuts.includes(sm.move.cutAt)) r.cuts.push(sm.move.cutAt);
            if ((t - call.since) % 4 === 0 || t === r.touch || t === r.letGo) r.rows.push(`+${t - call.since} ${d ? `${d.part}${d.hidden ? " hidden" : ""} ${mm(d.p[0])},${mm(d.p[1])},${mm(d.p[2])}` : "not on a move"} world ${mm(o.p[0])},${mm(o.p[1])},${mm(o.p[2])} ${o.owner ?? "none"}/${o.where} | Sal "${m.action}"`);
          }
        }
        expect(call, "a raise of his that does not follow his top up").not.toBeNull();
        const c = call!;
        console.log(`RAISEEND ${tier} the raise: ${c.since}..${c.until} (${c.until - c.since} ticks) #${c.variant}; before: ${before}; stacks then: ${beforeCount}`);
        console.log(`RAISEEND ${tier} at ${w.tick}: ${money()}; stacks: ${countOf()}`);
        expect(paid.size, "the stacks he pays in that raise").toBeGreaterThan(0);
        // The money itself: none made, none lost. These hold on head 0cc6d2226 (MEASURED) and are kept as the play's count.
        const stacksOf = (who: string | null, where: string): number => (w.things.list as Thing[]).filter((o) => o.kind === "stack" && (o.owner ?? null) === who && o.where === where).length;
        expect(stacksOf(null, "air"), "no stack of the pot still in the air at the end").toBe(0);
        expect(stacksOf(null, "table"), "the pot's stacks on the table are the game's pot").toBe(view().potStacks);
        expect(stacksOf("Sal", "table"), "Sal's stacks on the table are the game's count of his money").toBe(view().seats.Sal!.stacks);
        for (const [id, r] of paid) {
          const o = (w.things.list as Thing[]).find((x) => x.id === id);
          console.log(`RAISEEND ${tier} ${id}: touch +${r.touch - c.since} let go +${r.letGo - c.since} action's end said to the table +${r.until === undefined ? "none" : r.until - c.since} cutAt ${String(r.cutAt)}; last tick drawn on its way +${r.lastOnWay - c.since}; ticks from its touch on drawn on its way outside his raise: ${r.outside.length}${r.outside.length ? ` (+${r.outside[0]! - c.since}..+${r.outside[r.outside.length - 1]! - c.since})` : ""}; at ${w.tick}: ${o ? `${mm(o.p[0])},${mm(o.p[1])},${mm(o.p[2])} ${o.owner ?? "none"}/${o.where}` : "NOT IN THE WORLD"}`);
          for (const row of r.rows) console.log(`RAISEEND ${tier} ${id} ${row}`);
          expect(o, `${id} is still in the world`).toBeDefined();
          expect(r.touch, `${id}: his hand is on it inside his raise`).toBeLessThan(c.until);
          expect.soft(r.letGo, `${id}: his hand lets it go inside his raise (${c.since}..${c.until}), let go ${r.letGo}`).toBeLessThan(c.until);
          console.log(`RAISEEND ${tier} ${id}: ticks from its touch to its let go that he is not in his raise ${r.inHandOutside.length}${r.inHandOutside.length ? ` (+${r.inHandOutside[0]! - c.since}..+${r.inHandOutside[r.inHandOutside.length - 1]! - c.since})` : ""}; cuts before its let go the table said: ${r.cuts.length ? r.cuts.join(", ") : "none"}`);
          expect.soft(r.inHandOutside.length, `${id}: ticks from its touch to its let go that he is not in his raise`).toBe(0);
          expect.soft(r.cuts, `${id}: the table says his move was cut before its let go at`).toEqual([]);
          // THE STACK DOES NOT TURN BACK AS IT LEAVES HIS HAND: no tick, from the tick his hand lets it go to its landing,
          // on which it is drawn going back the way it came on the tick before (two steps of over 1 mm each, the cosine
          // between them under -0.9). Before the let go the same is read and printed, not barred: MEASURED on head
          // 0cc6d2226 the carry, which goes by ticks at an even pace along the clip's hold, goes to the top of the
          // lift on +39 and 10.3 mm back on +40, his body's step; that is the clip's own way and not this test's.
          const backs: string[] = [], before: string[] = [];
          for (let q = r.touch + 2; q <= r.lastOnWay; q++) {
            const p0 = r.at.get(q - 2), p1 = r.at.get(q - 1), p2 = r.at.get(q);
            if (!p0 || !p1 || !p2) continue;
            const u = [p1[0]! - p0[0]!, p1[1]! - p0[1]!, p1[2]! - p0[2]!], v = [p2[0]! - p1[0]!, p2[1]! - p1[1]!, p2[2]! - p1[2]!];
            const lu = Math.hypot(u[0]!, u[1]!, u[2]!), lv = Math.hypot(v[0]!, v[1]!, v[2]!);
            if (lu > 0.001 && lv > 0.001 && (u[0]! * v[0]! + u[1]! * v[1]! + u[2]! * v[2]!) / (lu * lv) < -0.9) (q >= r.letGo ? backs : before).push(`+${q - c.since} (${mm(lv)} mm back after ${mm(lu)} mm)`);
          }
          console.log(`RAISEEND ${tier} ${id}: ticks it is drawn turning back, from its let go on: ${backs.length ? backs.join(", ") : "none"}; before its let go (a reading): ${before.length ? before.join(", ") : "none"}; lands +${r.lastOnWay + 1 - c.since}`);
          expect.soft(backs, `${id}: ticks from its let go on that it is drawn turning back on its way`).toEqual([]);
        }
      } finally { off(); }
    }, 600_000);
  }
});
