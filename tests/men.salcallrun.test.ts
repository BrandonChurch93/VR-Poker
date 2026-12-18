// PROPOSED, PRIVATE (sal2, the lead's B11056, Dec 17, 2026). Not in any list of vite.config.ts; the lead owns its approval.
//
// THE CALL OF A RUN IS CUT BEFORE ITS HAND LETS GO. The game orders Sal "top up" and "call" on one step. The puppet
// squeezes the run (src/scenes/sal/puppet/system.ts, `runMostSeconds`: each action its share of the last one's
// seconds); the top up is then drawn its row's own length (B8233), the call that waits behind it keeps its share:
// 24 ticks. His hand's steps for that call (src/scenes/sal/built/handsteps.ts) are the clip's own: touch +20, let
// go +56. So his action is over 32 ticks before his hand lets the stack go.
//
// MEASURED on head 0cc6d2226, seed 9, night.first by autoplay, three givers: "top up" 59644..59804, "call"
// 59808..59832, "idle" from 59832; stack.Sal.58 touch 59828, let go 59864.
//
// The bars are the play's own: his hand lets go of what he pays inside the action he pays in; from its touch to
// its let go the stack is in his hand on no tick that he is in another action or at rest; and the table never
// says the move was cut before its let go. No clock is said here but the ticks the game and the givers say themselves.
// (A bar of the first draft, "not drawn on its way outside his call", was dropped: a stack that his hand has let
// go flies on after his action in every whole payment too. Its count is still printed.)
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 9, FROM = 59600, TO = 60000;
type Man = { action: string; variant: number; actionSince: number; actionUntil: number; queue?: unknown[] };
type View = { potStacks: number; handNumber: number; seats: Record<string, { stacks: number; putInThisRoundStacks: number; putInThisHandStacks: number }> };
const mm = (v: number): string => (v * 1000).toFixed(1);

describe("Sal's call ordered with his top up is let go inside his call (B11056)", () => {
  for (const tier of ["rough", "film"] as const) {
    it(`${tier} seed ${SEED}: the call after the top up of ${FROM}..${TO}`, async () => {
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
        const paid = new Map<string, { touch: number; letGo: number; until: number | undefined; cutAt: number | null; kind: string; first: number; rows: string[]; lastOnWay: number; outside: number[]; inHandOutside: number[]; cuts: number[] }>();
        let before = "", beforeCount = "";
        while (w.tick < TO && !w.game.over) {
          night.engine.step(1);
          const t = w.tick;
          if (t < FROM) continue;
          const m = (w.men as never as Record<string, Man>).Sal!;
          const last = acts[acts.length - 1];
          if (!last || last.action !== m.action || last.since !== m.actionSince || last.until !== m.actionUntil) {
            acts.push({ action: m.action, variant: m.variant, since: m.actionSince, until: m.actionUntil });
            console.log(`CALLRUN ${tier} ${t} Sal "${m.action}" #${m.variant} ${m.actionSince}..${m.actionUntil}; ${money()}`);
            const prev = acts[acts.length - 2];
            if (!call && m.action === "call" && prev?.action === "top up") { call = { since: m.actionSince, until: m.actionUntil, variant: m.variant }; before = money(); beforeCount = countOf(); }
          }
          if (!call) continue;
          const list = w.things.list as Thing[];
          for (const o of list) {
            if (o.kind !== "stack" || o.data?.mvSeat !== "Sal") continue;
            const sm = stepsOnMove(list, o);
            if (!sm || sm.move.kind !== "call" || sm.move.actionSince !== call.since) continue;
            const r = paid.get(o.id) ?? { touch: sm.steps.touch, letGo: sm.steps.letGo, until: sm.move.actionUntil, cutAt: sm.move.cutAt, kind: sm.move.kind, first: t, rows: [], lastOnWay: t, outside: [], inHandOutside: [], cuts: [] };
            paid.set(o.id, r);
            const d = drawnOnMove(w, o, t);
            // On its way as it is drawn: in his hand ("rides") or going on from it. Where it stands or lies it is not.
            const onWay = d !== null && (d.part === "rides" || d.part === "goes");
            if (onWay) r.lastOnWay = t;
            const inCall = m.action === "call" && m.actionSince === call.since && t < m.actionUntil;
            if (t >= r.touch && onWay && !inCall) r.outside.push(t);
            // In his hand by the steps said on this tick: from the touch to the tick before the let go.
            if (t >= sm.steps.touch && t < sm.steps.letGo && !inCall) r.inHandOutside.push(t);
            // A cut the table goes by: before the let go (src/scenes/table/handsteps.ts, `move.cutAt < steps.letGo`).
            if (sm.move.cutAt !== null && sm.move.cutAt < sm.steps.letGo && !r.cuts.includes(sm.move.cutAt)) r.cuts.push(sm.move.cutAt);
            if ((t - call.since) % 4 === 0 || t === r.touch || t === r.letGo) r.rows.push(`+${t - call.since} ${d ? `${d.part}${d.hidden ? " hidden" : ""} ${mm(d.p[0])},${mm(d.p[1])},${mm(d.p[2])}` : "not on a move"} world ${mm(o.p[0])},${mm(o.p[1])},${mm(o.p[2])} ${o.owner ?? "none"}/${o.where} | Sal "${m.action}"`);
          }
        }
        expect(call, "a call of his that follows his top up").not.toBeNull();
        const c = call!;
        console.log(`CALLRUN ${tier} the call: ${c.since}..${c.until} (${c.until - c.since} ticks) #${c.variant}; before: ${before}; stacks then: ${beforeCount}`);
        console.log(`CALLRUN ${tier} at ${w.tick}: ${money()}; stacks: ${countOf()}`);
        expect(paid.size, "the stacks he pays in that call").toBeGreaterThan(0);
        // The money itself: none made, none lost. These hold on head 0cc6d2226 (MEASURED) and are kept as the play's count.
        const stacksOf = (who: string | null, where: string): number => (w.things.list as Thing[]).filter((o) => o.kind === "stack" && (o.owner ?? null) === who && o.where === where).length;
        expect(stacksOf(null, "air"), "no stack of the pot still in the air at the end").toBe(0);
        expect(stacksOf(null, "table"), "the pot's stacks on the table are the game's pot").toBe(view().potStacks);
        expect(stacksOf("Sal", "table"), "Sal's stacks on the table are the game's count of his money").toBe(view().seats.Sal!.stacks);
        for (const [id, r] of paid) {
          const o = (w.things.list as Thing[]).find((x) => x.id === id);
          console.log(`CALLRUN ${tier} ${id}: touch +${r.touch - c.since} let go +${r.letGo - c.since} action's end said to the table +${r.until === undefined ? "none" : r.until - c.since} cutAt ${String(r.cutAt)}; last tick drawn on its way +${r.lastOnWay - c.since}; ticks from its touch on drawn on its way outside his call: ${r.outside.length}${r.outside.length ? ` (+${r.outside[0]! - c.since}..+${r.outside[r.outside.length - 1]! - c.since})` : ""}; at ${w.tick}: ${o ? `${mm(o.p[0])},${mm(o.p[1])},${mm(o.p[2])} ${o.owner ?? "none"}/${o.where}` : "NOT IN THE WORLD"}`);
          for (const row of r.rows) console.log(`CALLRUN ${tier} ${id} ${row}`);
          expect(o, `${id} is still in the world`).toBeDefined();
          expect(r.touch, `${id}: his hand is on it inside his call`).toBeLessThan(c.until);
          expect.soft(r.letGo, `${id}: his hand lets it go inside his call (${c.since}..${c.until}), let go ${r.letGo}`).toBeLessThan(c.until);
          console.log(`CALLRUN ${tier} ${id}: ticks from its touch to its let go that he is not in his call ${r.inHandOutside.length}${r.inHandOutside.length ? ` (+${r.inHandOutside[0]! - c.since}..+${r.inHandOutside[r.inHandOutside.length - 1]! - c.since})` : ""}; cuts before its let go the table said: ${r.cuts.length ? r.cuts.join(", ") : "none"}`);
          expect.soft(r.inHandOutside.length, `${id}: ticks from its touch to its let go that he is not in his call`).toBe(0);
          expect.soft(r.cuts, `${id}: the table says his move was cut before its let go at`).toEqual([]);
        }
      } finally { off(); }
    }, 600_000);
  }
});
