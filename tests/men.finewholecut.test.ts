// B12356 (A2): SAL'S TAKE OF A FINE BEGUN ON THE TICK THE GAME'S 6 STEPS OF HIS "call the ante" RUN OUT
// (src/scenes/sal/puppet/system.ts, the take's start; src/scenes/sal/built/finerig.ts `fineSeamOf` is NOT changed).
// "call the ante" is an action he plays whole (built/played.ts WHOLE_ACTIONS): the game gives it 6 puppet steps, the
// performance has 33, 40 or 34, and the steps left ride his rest. A take begun on the very tick the 6 steps run out
// ends the performance at its step 6 with his hand at the felt; his state's `before` said span 24 (ran out), so the
// take's arm was laid as from rest. MEASURED before (rough and film): his right wrist 129.2 mm in the take's second
// step against TABLE_STEPS.stepMostM 60 mm. The state now writes the span the ride writes (the performance's own),
// and the rig's rule of a cut, unchanged, eases the arm.
//
// THE INPUTS, exactly: preset night.first, seed 1987, autoplay, the engine's own ticks. In the night with no hand
// his third "call the ante" begins on tick 13516. The same night again: shop.handOnMan({ kind: "fist", man: "Sal" })
// on tick 13056 (FIST 460 before it) and shop.handOnMan({ kind: "slap", man: "Sal" }) on tick 13456 (SLAP 60 before).
// No tick below is written but through FIST and SLAP: the action, the charge, the take, the touch are read.
//
// Controls, the same input before other actions of his in night 1987, both tiers: a take begun on the very tick his
// "call for the cards" ends (not played whole: its span is the game's, no seam, none needed), a take begun on an
// idle, and the case itself with the rides off (ridesForTest: the state says span 24 and the rig lays no seam).
// The rig's rows: "call the ante" that ran out on the tick by its own span is NOT eased, as tests/talk.takecut.test.ts
// line 58 and tests/men.fineraisehandoff.test.ts pin. Every tick by ticks, never seconds. No browser. A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { CASH_IN_STEPS_AFTER_CUT } from "../src/scenes/sal/built/cashreach";
import { FINE, TAKE_ACTION, fineAskOf, fineStepsOf } from "../src/scenes/sal/built/fine";
import { fineSeamOf } from "../src/scenes/sal/built/finerig";
import { wholeSteps } from "../src/scenes/sal/built/played";
import { ridesForTest } from "../src/scenes/sal/puppet/system";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { STEPS as TABLE_STEPS } from "../src/scenes/table/handsteps";
import { owedStacksOf } from "../src/scenes/table/owed";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (m: number): string => (m * 1000).toFixed(1);
/** The fist and the slap, in ticks before the tick the case's action begins in the night with no hand. */
const FIST = 460;
const SLAP = 60;
/** `action`, `nth`: the start of Sal's read in the night with no hand. `from`: what the take is then begun on. */
interface Case { seed: number; action: string; nth: number; from: string }
const CASES: readonly Case[] = [
  { seed: 1987, action: "call the ante", nth: 3, from: "call the ante" },
];
/** Controls: the take begun on the tick an action outside the rule ends, and the take begun on an idle. */
const OUTSIDE: Case = { seed: 1987, action: "call", nth: 2, from: "call for the cards" };
const IDLE: Case = { seed: 1987, action: "call", nth: 3, from: "idle" };

interface Drawn { tick: number; R: Vec3; L: Vec3; hold: Vec3; holdL: Vec3 }
interface Money { tick: number; you: number; sal: number; game: number; owed: number }
interface Played {
  /** The tick the case's action began in the night with no hand. */
  raiseAt: number;
  fistAt: number;
  /** The taken stack as it lay on ticks after the touch: its place, whose, where. */
  lay: { tick: number; p: Vec3; owner: string | null; where: string; spot: unknown; path: unknown; asleep: boolean }[];
  slapped: number;
  starts: { tick: number; action: string; until: number; args: readonly unknown[] }[];
  /** His state's `before` on the take's first tick. */
  before: { action: string; since: number; span?: number; variant?: number } | null;
  charges: number[];
  taken: { tick: number; thing: string; kind: string }[];
  cues: { tick: number; cue: string }[];
  moved: string[];
  drawn: Drawn[];
  money: Money[];
}

/** The night, read on every tick from the slap; drawn on every tick from it, or (a seek) on the one tick `only`. */
const play = async (tier: "rough" | "film", c: Case, only: number | null = null): Promise<Played> => {
  await readTheList();
  const seated = await seatThree(tier, true);
  try {
    const sal = seated.men.Sal as unknown as BuiltSal;
    const root = sal.root;
    const bone = (name: string): THREE.Object3D => root.getObjectByName(name)!;
    const wp = (o: THREE.Object3D): Vec3 => o.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
    // The night with no hand: the tick the case's own action of his begins (its `nth` start).
    let targetAt = -1;
    {
      const base = createEngine({ seed: c.seed, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true });
      const bw = base.world as World;
      let was = bw.men.Sal.actionSince, n = 0;
      for (let i = 0; i < 16000 && !bw.game.over && targetAt < 0; i++) {
        base.step(1);
        const s = bw.men.Sal;
        if (s.actionSince !== was) { was = s.actionSince; if (s.action === c.action && ++n === c.nth) targetAt = s.actionSince; }
      }
    }
    expect(targetAt, `night ${c.seed} with no hand: his "${c.action}" number ${c.nth}`).toBeGreaterThan(FIST);
    const set = makeSystems();
    const engine = createEngine({ seed: c.seed, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world as World;
    const shop = set.shop.engine();
    engine.step(targetAt - FIST);
    shop.handOnMan({ kind: "fist", man: "Sal" });
    const out: Played = { raiseAt: targetAt, fistAt: w.tick, lay: [], slapped: 0, starts: [], before: null, charges: [], taken: [], cues: [], moved: [], drawn: [], money: [] };
    engine.step(targetAt - SLAP - w.tick);
    shop.handOnMan({ kind: "slap", man: "Sal" });
    out.slapped = w.tick;
    const pile = (seat: string) => w.things.list.filter((t) => t && t.kind === "stack" && t.owner === seat && t.data.spot === "pile").length;
    const owner = new Map<string, string>();
    const whose = (t: { owner?: string | null; where?: string }) => (t.where === "away" ? "off the table" : t.owner ?? "the middle");
    for (const t of w.things.list) if (t && t.kind === "stack") owner.set(t.id, whose(t));
    let was = w.men.Sal.actionSince;
    let lastTaken = -1;
    let take: { since: number; until: number } | null = null;
    for (let i = 0; i < 2600 && !w.game.over; i++) {
      engine.step(1);
      const tick = w.tick;
      const s = w.men.Sal;
      for (const h of w.game.happenings as unknown as { kind: string; what?: string }[]) if (h.kind === "money_spent" && h.what === "fine") out.charges.push(tick);
      for (const h of w.things.happened) if (h.what === "activity" && typeof h.cue === "string" && h.cue.startsWith("money.")) out.cues.push({ tick: tick - 1, cue: h.cue });
      const o = w.things.owedTaken;
      if (o && o.tick !== lastTaken) { lastTaken = o.tick; out.taken.push({ tick: o.tick, thing: o.things[0]!, kind: o.kind }); }
      for (const t of w.things.list) if (t && t.kind === "stack") {
        const now = whose(t), had = owner.get(t.id);
        // Read after the step: a change the table made on tick T is in the list read on T + 1 (as `happened` is).
        if (had !== now) { out.moved.push(`t${tick - 1} ${t.id} ${had ?? "new"} -> ${now}`); owner.set(t.id, now); }
      }
      if (s.actionSince !== was) { was = s.actionSince; out.starts.push({ tick: s.actionSince, action: s.action, until: s.actionUntil, args: [...s.args] }); }
      if (!take && s.action === TAKE_ACTION && s.actionSince > out.slapped) {
        take = { since: s.actionSince, until: s.actionUntil };
        out.before = s.before ? { ...(s.before as { action: string; since: number; span?: number; variant?: number }) } : null;
      }
      if (out.taken.length) { const t = w.things.list.find((x) => x && x.id === out.taken[0]!.thing); if (t) out.lay.push({ tick, p: [...t.p] as Vec3, owner: t.owner, where: t.where as string, spot: t.data.spot, path: t.data.path, asleep: t.asleep }); }
      out.money.push({ tick, you: pile("You"), sal: pile("Sal"), game: w.game.view!.player.looseStacks, owed: owedStacksOf(w.things) });
      if (only === null || tick === only) {
        sal.stepped = false;
        sal.drawAt(w, tick);
        root.updateMatrixWorld(true);
        out.drawn.push({ tick, R: wp(bone("hand_R")), L: wp(bone("hand_L")), hold: wp(sal.body.holds.R), holdL: wp(sal.body.holds.L) });
        if (only !== null) break;
      }
      if (take && tick > take.until + 8) break;
    }
    return out;
  } finally {
    seated.leave();
  }
};

describe.each(CASES.flatMap((c) => (["rough", "film"] as const).map((tier) => ({ ...c, tier }))))("Sal's take of a fine begun on the tick his own \"$from\" runs out (B12356 A2), night $seed, $tier", (c) => {
  const tier = c.tier;
  let p: Played;
  const st = fineStepsOf(FINE.ticks, K);
  const takeOf = (q: Played) => q.starts.filter((s) => s.action === TAKE_ACTION && s.tick > q.slapped)[0]!;
  const at = (tick: number) => p.drawn.find((t) => t.tick === tick)!;
  const money = (tick: number) => p.money.find((t) => t.tick === tick)!;
  const stepsOf = (from: number, to: number, get: (t: Drawn) => Vec3) => {
    const rows: { tick: number; m: number }[] = [];
    for (const t of p.drawn) if (t.tick >= from && t.tick < to) { const b = at(t.tick - 1); if (b) rows.push({ tick: t.tick, m: far(get(t), get(b)) }); }
    return rows;
  };

  it("the case is there: the take begins on the tick the action ends, played whole; one charge, one take, the stack and the cue on the tick of his touch, the stack Sal's from then on and in his pile after", async () => {
    p = await play(tier, c);
    const take = takeOf(p);
    expect(take, "his take of the fine after the slap").toBeTruthy();
    const src = p.starts.filter((s) => s.action === c.from && s.tick < take.tick).pop()!;
    const touch = take.tick + st.touch * K, letGo = take.tick + st.letGo * K, ask = fineAskOf(take.args as never)!;
    const tag = `${c.from}, night ${c.seed}, ${tier}`;
    console.log(`CASE ${tag}: his "${c.action}" number ${c.nth} with no hand t${p.raiseAt}, fist t${p.fistAt}, slap t${p.slapped}; charge read t${p.charges.join(", t")}; his starts ${p.starts.map((s) => `${s.action} ${s.tick}-${s.until}`).join(", ")}; before on the take's first tick: ${p.before ? `${p.before.action} ${p.before.since}+${p.before.span ?? "?"}` : "none"}`);
    console.log(`CASH ${tag}, as read on each tick after its step (the player's pile, Sal's pile, the game's count of the player's loose stacks, stacks owed): ${[p.charges[0]! - 1, p.charges[0]!, take.tick - 1, take.tick, touch, touch + 1, letGo, take.until - 1].map((t) => { const m = money(t); return m ? `t${t}: ${m.you} ${m.sal} ${m.game} ${m.owed}` : `t${t}: not read`; }).join(" | ")}`);
    console.log(`TRANSFERS ${tag}: stacks that changed owner from the slap to the take's end: ${p.moved.join("; ") || "none"}; taken ${p.taken.map((x) => `${x.kind} ${x.thing} t${x.tick}`).join(", ")}; cues ${p.cues.map((x) => `${x.cue} t${x.tick}`).join(", ")}; touch t${touch}, let go t${letGo}`);
    expect(p.charges.length, "the game's money_spent (fine) is read once").toBe(1);
    expect(p.starts.filter((s) => s.action === TAKE_ACTION && s.tick > p.slapped).length, "one take").toBe(1);
    expect(src, `his "${c.from}" before the take`).toBeTruthy();
    expect(src.until, `his "${c.from}" ends on the tick the take begins`).toBe(take.tick);
    // The performance is not over where the game's steps are: it has `whole` steps and stood at its step 6.
    const whole = wholeSteps({ action: c.from, variant: p.before!.variant ?? 0 } as never, K)!;
    console.log(`WHOLE ${tag}: the game's steps ${(src.until - src.tick) / K}, the performance's ${whole} (variant ${p.before!.variant}); before on the take's first tick: since ${p.before!.since}, span ${p.before!.span}`);
    expect(src.until - src.tick, "the game's ticks of the action").toBeLessThan(whole * K);
    expect([p.before?.action, p.before?.span], "his state's before on the take's first tick: that action, with the span of its performance, as a ride writes it").toEqual([c.from, whole * K]);
    expect(p.before!.since + p.before!.span!, "so it reads as cut, which it was").toBeGreaterThan(take.tick);
    expect(fineSeamOf({ action: TAKE_ACTION, actionSince: take.tick, before: p.before }, 1, FINE.ticks, K), "the rig's own share on the take's first step, by its rule of a cut").toBeCloseTo(1 / CASH_IN_STEPS_AFTER_CUT, 12);
    expect(p.before!.since, "it was begun where its start was read: played whole").toBe(src.tick);
    expect(take.until - take.tick).toBe(FINE.ticks);
    // The transfer: on the tick of his touch, the one stack, the one cue; no other stack goes to Sal in the take.
    const fines = p.taken.filter((x) => x.kind === "fine" && x.tick >= take.tick);
    expect(fines.map((x) => x.tick), "the stack changes hands on the tick of his touch").toEqual([touch]);
    expect(p.cues.filter((x) => x.cue === "money.fine" && x.tick >= take.tick).map((x) => x.tick), "money.fine on that tick").toEqual([touch]);
    const inTake = (m: string) => { const t = Number(m.slice(1, m.indexOf(" "))); return t >= take.tick && t < take.until; };
    expect(p.moved.filter((m) => m.endsWith(" -> Sal") && inTake(m)), "the stacks that become Sal's on the take's own ticks").toEqual([`t${touch} ${fines[0]!.thing} You -> Sal`]);
    expect(money(touch).owed - money(touch + 1).owed, "what is owed, by the touch's own tick (read on the next)").toBe(config.shop.fineStacks);
    // The landing.
    const lay = (tick: number) => p.lay.find((l) => l.tick === tick)!;
    const row = (tick: number) => { const l = lay(tick); return `t${tick} ${l.owner ?? "the middle"}/${l.where}/${String(l.spot)}${l.path === true ? "/on its path" : ""}${l.asleep ? "/at rest" : ""} ${mm(far(l.p, ask.to))} mm from its place`; };
    console.log(`LANDING ${tag}: ${fines[0]!.thing}: ${[touch + 1, letGo, letGo + 1, take.until - 1].map(row).join("; ")}`);
    expect(p.lay.filter((l) => l.tick < take.until && l.owner !== "Sal").map((l) => l.tick), "ticks of the take after the touch on which the stack is not Sal's").toEqual([]);
    expect([lay(take.until - 1).spot, lay(take.until - 1).path === true], "the stack in his pile, off its path, on the take's last tick").toEqual(["pile", false]);
    // The hand's contact.
    const atTouch = far(at(touch).hold, ask.top), atLetGo = far(at(letGo).hold, ask.to);
    console.log(`CONTACT ${tag}: hold ${mm(atTouch)} mm from the stack at the touch (t${touch}), ${mm(atLetGo)} mm from its place at the let go (t${letGo})`);
    expect(atTouch).toBeLessThanOrEqual(TABLE_STEPS.touchMostM);
    expect(atLetGo).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
  });

  it("no step of either wrist, of his hold or of his left hold past TABLE_STEPS.stepMostM, from the action's last tick to the take's end", () => {
    const take = takeOf(p);
    const rows = { R: stepsOf(take.tick, take.until, (t) => t.R), L: stepsOf(take.tick, take.until, (t) => t.L), hold: stepsOf(take.tick, take.until, (t) => t.hold), fan: stepsOf(take.tick, take.until, (t) => t.holdL) };
    const most = (r: { tick: number; m: number }[]) => r.reduce((a, b) => (b.m > a.m ? b : a), { tick: -1, m: 0 });
    console.log(`STEPS ${c.from}, night ${c.seed}, ${tier}: R most ${mm(most(rows.R).m)} mm (tick ${most(rows.R).tick}), L most ${mm(most(rows.L).m)} mm (tick ${most(rows.L).tick}), hold most ${mm(most(rows.hold).m)} mm (tick ${most(rows.hold).tick}), left hold most ${mm(most(rows.fan).m)} mm (tick ${most(rows.fan).tick})`);
    const series = (r: { tick: number; m: number }[]) => r.filter((x) => (x.tick - take.tick) % K === 0 && x.tick < take.tick + 16 * K).map((x) => mm(x.m)).join(" ");
    console.log(`SERIES ${c.from}, night ${c.seed}, ${tier}, mm a puppet step from the take's first tick t${take.tick} (16 steps): R ${series(rows.R)} | L ${series(rows.L)} | hold ${series(rows.hold)} | left hold ${series(rows.fan)}; off a puppet step, the most: R ${mm(Math.max(0, ...rows.R.filter((x) => (x.tick - take.tick) % K !== 0).map((x) => x.m)))} L ${mm(Math.max(0, ...rows.L.filter((x) => (x.tick - take.tick) % K !== 0).map((x) => x.m)))}`);
    expect(most(rows.R).m, `right wrist, tick ${most(rows.R).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
    expect(most(rows.L).m, `left wrist, tick ${most(rows.L).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
    expect(most(rows.hold).m, `hold, tick ${most(rows.hold).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
    expect(most(rows.fan).m, `left hold, tick ${most(rows.fan).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
  });

  it("a seek draws what the whole night drew: on key ticks of the take a man never drawn before is where the man drawn on every tick was", async () => {
    const take = takeOf(p);
    const keys = [take.tick - 1, take.tick, take.tick + K, take.tick + 6 * K, take.tick + 13 * K, take.tick + st.touch * K];
    const rows: string[] = [];
    let worst = 0;
    for (const tick of keys) {
      const q = await play(tier, c, tick);
      const cold = q.drawn[0]!, warm = at(tick);
      expect(cold.tick).toBe(tick);
      const d = [far(cold.R, warm.R), far(cold.L, warm.L), far(cold.hold, warm.hold), far(cold.holdL, warm.holdL)];
      worst = Math.max(worst, ...d);
      rows.push(`${tick}: R ${mm(d[0]!)} L ${mm(d[1]!)} hold ${mm(d[2]!)} left hold ${mm(d[3]!)}`);
    }
    console.log(`SEEK ${c.from}, night ${c.seed}, ${tier} against the whole night, mm apart: ${rows.join(" | ")}`);
    expect(worst, "metres between a seek and the whole night, at the most").toBeLessThanOrEqual(1e-6);
  });
});

describe.each(["rough", "film"] as const)("the controls: takes the rule does not ease, %s", (tier) => {
  const st = fineStepsOf(FINE.ticks, K);
  it.each([OUTSIDE, IDLE])("night $seed, the take begun on \"$from\": no seam on its first step, the stack on the tick of his touch, and no step past the bar", async (c) => {
    const q = await play(tier, c);
    const take = q.starts.filter((s) => s.action === TAKE_ACTION && s.tick > q.slapped)[0]!;
    expect(take, "his take of the fine after the slap").toBeTruthy();
    const touch = take.tick + st.touch * K;
    const drawnAt = (tick: number) => q.drawn.find((t) => t.tick === tick);
    const most = (get: (t: Drawn) => Vec3) => q.drawn.reduce((a, t) => { const b = t.tick >= take.tick && t.tick < take.until ? drawnAt(t.tick - 1) : undefined; const m = b ? far(get(t), get(b)) : 0; return m > a.m ? { tick: t.tick, m } : a; }, { tick: -1, m: 0 });
    const R = most((t) => t.R), L = most((t) => t.L), hold = most((t) => t.hold), fan = most((t) => t.holdL);
    const seam = fineSeamOf({ action: TAKE_ACTION, actionSince: take.tick, before: q.before }, 1, FINE.ticks, K);
    const ends = q.before && typeof q.before.span === "number" ? q.before.since + q.before.span : NaN;
    console.log(`CONTROL ${c.from}, night ${c.seed}, ${tier}: his "${c.action}" number ${c.nth} with no hand t${q.raiseAt}, fist t${q.fistAt}, slap t${q.slapped}; charge read t${q.charges.join(", t")}; take ${take.tick}-${take.until}; before on its first tick: ${q.before ? `${q.before.action} ${q.before.since}+${q.before.span ?? "?"}` : "none"}; seam on step 1: ${seam === undefined ? "none" : seam}; R most ${mm(R.m)} mm (tick ${R.tick}), L most ${mm(L.m)} mm (tick ${L.tick}), hold most ${mm(hold.m)} mm (tick ${hold.tick}), left hold most ${mm(fan.m)} mm (tick ${fan.tick}); taken ${q.taken.map((x) => `${x.kind} ${x.thing} t${x.tick}`).join(", ")}`);
    expect(q.before?.action, "his state's before on the take's first tick").toBe(c.from);
    if (c.from !== "idle") expect(ends, "that action ends on the tick the take begins").toBe(take.tick);
    expect(seam, "the rig's seam on the take's first step").toBeUndefined();
    expect(q.taken.filter((x) => x.kind === "fine" && x.tick >= take.tick).map((x) => x.tick), "the stack changes hands on the tick of his touch").toEqual([touch]);
    for (const [name, r] of [["right wrist", R], ["left wrist", L], ["hold", hold], ["left hold", fan]] as const) expect(r.m, `${name}, tick ${r.tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
  });
});

describe("the case with the rides off (ridesForTest): the state says the game's span and the rig lays no seam, rough", () => {
  it("the same inputs, the same ticks of his: before says span 24, no share, and the jump is there (printed, not a bar)", async () => {
    const c = CASES[0]!;
    ridesForTest.enabled = false;
    let q: Played;
    try { q = await play("rough", c); } finally { ridesForTest.enabled = true; }
    const take = q.starts.filter((s) => s.action === TAKE_ACTION && s.tick > q.slapped)[0]!;
    const src = q.starts.filter((s) => s.action === c.from && s.tick < take.tick).pop()!;
    const drawnAt = (tick: number) => q.drawn.find((t) => t.tick === tick);
    const most = (get: (t: Drawn) => Vec3) => q.drawn.reduce((a, t) => { const b = t.tick >= take.tick && t.tick < take.until ? drawnAt(t.tick - 1) : undefined; const m = b ? far(get(t), get(b)) : 0; return m > a.m ? { tick: t.tick, m } : a; }, { tick: -1, m: 0 });
    const R = most((t) => t.R), L = most((t) => t.L);
    console.log(`RIDES OFF ${c.from}, night ${c.seed}, rough: "${c.from}" ${src.tick}-${src.until}, take ${take.tick}-${take.until}; before since ${q.before?.since} span ${q.before?.span}; R most ${mm(R.m)} mm (tick ${R.tick}), L most ${mm(L.m)} mm (tick ${L.tick})`);
    expect(src.until).toBe(take.tick);
    expect([q.before?.action, q.before?.span]).toEqual([c.from, src.until - src.tick]);
    expect(fineSeamOf({ action: TAKE_ACTION, actionSince: take.tick, before: q.before }, 1, FINE.ticks, K)).toBeUndefined();
  });
});

describe("the rig's rule is as it was (fineSeamOf, not changed by B12356 A2)", () => {
  const T = 1000;
  const seam = (before: { action: string; since: number; span?: number } | null, j = 1) => fineSeamOf({ action: TAKE_ACTION, actionSince: T, before }, j, FINE.ticks, K);
  const share = 1 / Math.min(CASH_IN_STEPS_AFTER_CUT, fineStepsOf(FINE.ticks, K).touch - 1);
  it("\"call the ante\" that ran out on the take's tick by its own span is not eased: the pins of talk.takecut and of the raise's test", () => {
    expect(seam({ action: "call the ante", since: T - 132, span: 132 }), "the whole performance over on the tick (talk.takecut, line 58)").toBeUndefined();
    expect(seam({ action: "call the ante", since: T - 56, span: 56 }), "the raise test's row").toBeUndefined();
    expect(seam({ action: "call the ante", since: T - 24, span: 24 }), "a slice that says the game's span: as before").toBeUndefined();
    expect(seam({ action: "call the ante", since: T - 25, span: 24 }), "ended one tick before").toBeUndefined();
    expect(seam({ action: "call the ante", since: T - 24 }), "no span").toBeUndefined();
  });
  it("\"call the ante\" cut, as the state now writes the take on the tick its 6 steps run out: eased as any cut is", () => {
    for (const steps of [33, 40, 34]) {
      expect(seam({ action: "call the ante", since: T - 24, span: steps * K }), `${steps} steps`).toBeCloseTo(share, 12);
      expect(seam({ action: "call the ante", since: T - 24, span: steps * K }, 0), "step 0").toBeUndefined();
      expect(seam({ action: "call the ante", since: T - 24, span: steps * K }, CASH_IN_STEPS_AFTER_CUT), "the seam is over where a cut's is").toBeUndefined();
    }
  });
  it.each(["ante", "call", "raise"])("\"%s\", ending on the take's first tick: eased, as before (B12297, B12324, B12331)", (a) => {
    expect(seam({ action: a, since: T - 40, span: 40 })).toBeCloseTo(share, 12);
    expect(seam({ action: a, since: T - 41, span: 40 })).toBeUndefined();
  });
  it.each(["call for the cards", "deal the draw", "answer", "turn to the player", "square the deck", "push a bet", "match the keys"])("\"%s\": ending on the take's first tick it is not eased; cut, it is, as before", (a) => {
    expect(seam({ action: a, since: T - 40, span: 40 }), "ending on the tick").toBeUndefined();
    expect(seam({ action: a, since: T - 20, span: 40 }), "cut 20 ticks early").toBeCloseTo(share, 12);
  });
  it("an idle is never eased here: ending on the tick, or cut", () => {
    expect(seam({ action: "idle", since: T - 16, span: 16 })).toBeUndefined();
    expect(seam({ action: "idle", since: T - 4, span: 16 })).toBeUndefined();
    expect(seam(null)).toBeUndefined();
  });
});
