// B12331: SAL'S TAKE OF A FINE BEGUN ON THE TICK HIS OWN "RAISE" ENDS (src/scenes/sal/built/finerig.ts, `fineSeamOf`).
// The case beside B12297's ante and B12324's call. Night.first, seed 26, autoplay. The night is first played with no
// hand on anyone and the tick Sal's first "raise" begins is READ (the second betting round). Then the same night
// with a fist on Sal FIST ticks before that tick and a slap on him SLAP ticks before it: the game charges the fine
// as his raise begins; the raise is played whole and the take begins on the very tick it ends, his right hand still
// out over the pot. MEASURED before (5ef82909a0 and the ante + call rig, rough): his right wrist 137.3 mm in one
// step on the take's second step, against TABLE_STEPS.stepMostM 60 mm.
//
// The control (row 4): the same night and fist, the slap AFTER ticks after his raise began, so the raise is over and
// he is idle when the fine is charged: the take is begun on an idle, the rig gives it no seam, and no step is past
// the bar. Row 5: the rig's one decision at its edges, off states made by hand (the only made-up input).
//
// The bars are the table's own (handsteps.ts STEPS): no step of a wrist or of a hold past stepMostM, his hold within
// touchMostM of the stack on the tick of the touch. No tick of the night is written: the raise, the charge, the
// take, the touch and the let go are read. Every tick by ticks, never seconds. Rough and film, no browser.
// A headset: UNKNOWN.
import * as THREE from "three";
import { beforeAll, describe, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { Vec3, World } from "../src/core/world";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { CASH_IN_STEPS_AFTER_CUT } from "../src/scenes/sal/built/cashreach";
import { FINE, TAKE_ACTION, fineAskOf, fineStepsOf } from "../src/scenes/sal/built/fine";
import { fineSeamOf } from "../src/scenes/sal/built/finerig";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { STEPS as TABLE_STEPS } from "../src/scenes/table/handsteps";
import { owedStacksOf } from "../src/scenes/table/owed";
import { secondsToTicks } from "../src/shop";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const clock = clockNumbers();
const K = clock.tickHz / clock.puppetStepHz;
const far = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const mm = (m: number): string => (m * 1000).toFixed(1);
/** The fist, in ticks before the tick his first raise begins in the night with no hand. */
const FIST = 460;
/** The slap, in ticks before that tick (the case) and after it (the control: his raise over, he is idle). */
const SLAP = 60;
const AFTER = 120;

interface Drawn { tick: number; R: Vec3; L: Vec3; hold: Vec3; holdL: Vec3 }
interface Money { tick: number; you: number; sal: number; game: number; owed: number }
interface Played {
  raiseAt: number;
  fistAt: number;
  /** The taken stack as it lay on ticks after the touch: its place, whose, where. */
  lay: { tick: number; p: Vec3; owner: string | null; where: string; spot: unknown; path: unknown; asleep: boolean }[];
  slapped: number;
  starts: { tick: number; action: string; until: number; args: readonly unknown[] }[];
  /** His state's `before` on the take's first tick. */
  before: { action: string; since: number; span?: number } | null;
  charges: number[];
  taken: { tick: number; thing: string; kind: string }[];
  cues: { tick: number; cue: string }[];
  moved: string[];
  drawn: Drawn[];
  money: Money[];
}

/** The night, read on every tick from the slap; drawn on every tick from it, or (a seek) on the one tick `only`. */
const play = async (tier: "rough" | "film", slapAt: number, only: number | null = null): Promise<Played> => {
  await readTheList();
  const seated = await seatThree(tier, true);
  try {
    const sal = seated.men.Sal as unknown as BuiltSal;
    const root = sal.root;
    const bone = (name: string): THREE.Object3D => root.getObjectByName(name)!;
    const wp = (o: THREE.Object3D): Vec3 => o.getWorldPosition(new THREE.Vector3()).toArray() as Vec3;
    // The night with no hand: the tick his first raise begins.
    let raiseAt = -1;
    {
      const base = createEngine({ seed: 26, mode: "capture", preset: "night.first", config, systems: makeSystems().systems, autoplay: true });
      const bw = base.world as World;
      for (let i = 0; i < 14000 && !bw.game.over && raiseAt < 0; i++) { base.step(1); if (bw.men.Sal.action === "raise") raiseAt = bw.men.Sal.actionSince; }
    }
    expect(raiseAt, "night 26 with no hand: Sal raises").toBeGreaterThan(FIST);
    const set = makeSystems();
    const engine = createEngine({ seed: 26, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
    const w = engine.world as World;
    const shop = set.shop.engine();
    engine.step(raiseAt - FIST);
    shop.handOnMan({ kind: "fist", man: "Sal" });
    const out: Played = { raiseAt, fistAt: w.tick, lay: [], slapped: 0, starts: [], before: null, charges: [], taken: [], cues: [], moved: [], drawn: [], money: [] };
    engine.step(raiseAt + slapAt - w.tick);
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
        out.before = s.before ? { ...(s.before as { action: string; since: number; span?: number }) } : null;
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

describe.each(["rough", "film"] as const)("Sal's take of a fine begun on the tick his own raise ends (B12331), %s", (tier) => {
  let p: Played;
  beforeAll(async () => { p = await play(tier, -SLAP); }, 120_000);
  const st = fineStepsOf(FINE.ticks, K);
  const takeOf = (q: Played) => q.starts.filter((s) => s.action === TAKE_ACTION && s.tick > q.slapped)[0]!;
  const at = (tick: number) => p.drawn.find((t) => t.tick === tick)!;
  const money = (tick: number) => p.money.find((t) => t.tick === tick)!;
  const stepsOf = (from: number, to: number, get: (t: Drawn) => Vec3) => {
    const rows: { tick: number; m: number }[] = [];
    for (const t of p.drawn) if (t.tick >= from && t.tick < to) { const b = at(t.tick - 1); if (b) rows.push({ tick: t.tick, m: far(get(t), get(b)) }); }
    return rows;
  };

  it("the case is there: the take begins on the tick his \"raise\" ends, played whole; one charge, one take, the stack and the cue on the tick of his touch; nothing of the money moves but by the raise and by his hand", () => {
    const take = takeOf(p);
    expect(take, "his take of the fine after the slap").toBeTruthy();
    const raise = p.starts.filter((s) => s.action === "raise" && s.tick < take.tick).pop()!;
    const touch = take.tick + st.touch * K, letGo = take.tick + st.letGo * K, ask = fineAskOf(take.args as never)!;
    console.log(`CASE ${tier}: his raise with no hand t${p.raiseAt}, fist t${p.fistAt}, slap t${p.slapped}; charge read t${p.charges.join(", t")}; his starts ${p.starts.map((s) => `${s.action} ${s.tick}-${s.until}`).join(", ")}; before on the take's first tick: ${p.before ? `${p.before.action} ${p.before.since}+${p.before.span ?? "?"}` : "none"}`);
    console.log(`CASH ${tier}, as read on each tick after its step (the player's pile, Sal's pile, the game's count of the player's loose stacks, stacks owed): ${[p.charges[0]! - 1, p.charges[0]!, take.tick - 1, take.tick, touch, touch + 1, letGo, take.until].map((t) => `t${t}: ${money(t).you} ${money(t).sal} ${money(t).game} ${money(t).owed}`).join(" | ")}`);
    console.log(`TRANSFERS ${tier}: stacks that changed owner from the slap to the take's end: ${p.moved.join("; ") || "none"}; taken ${p.taken.map((x) => `${x.kind} ${x.thing} t${x.tick}`).join(", ")}; cues ${p.cues.map((c) => `${c.cue} t${c.tick}`).join(", ")}; touch t${touch}, let go t${letGo}`);
    expect(p.charges.length, "the game's money_spent (fine) is read once").toBe(1);
    expect(p.starts.filter((s) => s.action === TAKE_ACTION && s.tick > p.slapped).length, "one take").toBe(1);
    expect(raise, "his raise before the take").toBeTruthy();
    expect(raise.until, "his raise ends on the tick the take begins").toBe(take.tick);
    expect([p.before?.action, p.before ? p.before.since + (p.before.span ?? NaN) : NaN], "his state's before on the take's first tick: the raise, run out on that tick").toEqual(["raise", take.tick]);
    expect(p.before!.since, "the raise was begun where its start was read: played whole").toBe(raise.tick);
    expect(take.until - take.tick).toBe(FINE.ticks);
    // The transfer: on the tick of his touch, the one stack, the one cue; no other stack of the player's changes owner.
    const fines = p.taken.filter((x) => x.kind === "fine" && x.tick >= take.tick);
    expect(fines.map((x) => x.tick), "the stack changes hands on the tick of his touch").toEqual([touch]);
    expect(p.cues.filter((c) => c.cue === "money.fine" && c.tick >= take.tick).map((c) => c.tick), "money.fine on that tick").toEqual([touch]);
    const inTake = (m: string) => { const t = Number(m.slice(1, m.indexOf(" "))); return t >= take.tick && t < take.until; };
    expect(p.moved.filter((m) => m.includes(" You -> ") && inTake(m)), "the player's stacks that change owner on the take's own ticks (the player's own call on the tick after the take is not the take's)").toEqual([`t${touch} ${fines[0]!.thing} You -> Sal`]);
    expect([money(touch).you - money(touch + 1).you, money(touch + 1).sal - money(touch).sal], "one stack out of his pile, one into Sal's, by the touch's own tick (read on the next)").toEqual([config.shop.fineStacks, config.shop.fineStacks]);
    // The landing: the stack is Sal's from the touch on, and lies in his pile, off its path, when the take is over.
    const lay = (tick: number) => p.lay.find((l) => l.tick === tick)!;
    const row = (tick: number) => { const l = lay(tick); return `t${tick} ${l.owner ?? "the middle"}/${l.where}/${String(l.spot)}${l.path === true ? "/on its path" : ""}${l.asleep ? "/at rest" : ""} ${mm(far(l.p, ask.to))} mm from its place`; };
    console.log(`LANDING ${tier}: ${fines[0]!.thing}: ${[touch + 1, letGo, letGo + 1, take.until, take.until + 8].map(row).join("; ")}`);
    expect(p.lay.filter((l) => l.owner !== "Sal").map((l) => l.tick), "ticks after the touch on which the stack is not Sal's").toEqual([]);
    expect([lay(take.until + 8).spot, lay(take.until + 8).path === true], "the stack in his pile, off its path, 8 ticks after the take").toEqual(["pile", false]);
    expect([money(take.until - 1).you, money(take.until - 1).sal], "the piles on the take's last tick, as they were after the touch (the player's own call comes on the tick after the take)").toEqual([money(touch + 1).you, money(touch + 1).sal]);
    // The hand's contact.
    const atTouch = far(at(touch).hold, ask.top), atLetGo = far(at(letGo).hold, ask.to);
    console.log(`CONTACT ${tier}: hold ${mm(atTouch)} mm from the stack at the touch (t${touch}), ${mm(atLetGo)} mm from its place at the let go (t${letGo})`);
    expect(atTouch).toBeLessThanOrEqual(TABLE_STEPS.touchMostM);
    expect(atLetGo).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
  });

  it("no step of either wrist, of his hold or of his left hold (the fan's hand) past TABLE_STEPS.stepMostM, from the last tick of the raise to the take's end", () => {
    const take = takeOf(p);
    const rows = { R: stepsOf(take.tick, take.until, (t) => t.R), L: stepsOf(take.tick, take.until, (t) => t.L), hold: stepsOf(take.tick, take.until, (t) => t.hold), fan: stepsOf(take.tick, take.until, (t) => t.holdL) };
    const most = (r: { tick: number; m: number }[]) => r.reduce((a, b) => (b.m > a.m ? b : a), { tick: -1, m: 0 });
    console.log(`STEPS ${tier}: R most ${mm(most(rows.R).m)} mm (tick ${most(rows.R).tick}), L most ${mm(most(rows.L).m)} mm (tick ${most(rows.L).tick}), hold most ${mm(most(rows.hold).m)} mm (tick ${most(rows.hold).tick}), left hold (the fan's) most ${mm(most(rows.fan).m)} mm (tick ${most(rows.fan).tick})\n  R over the first 16 puppet steps: ${rows.R.filter((r) => r.tick % K === 0 && r.tick < take.tick + 16 * K).map((r) => `${r.tick}:${mm(r.m)}`).join(" ")}\n  left hold over the same: ${rows.fan.filter((r) => r.tick % K === 0 && r.tick < take.tick + 16 * K).map((r) => `${r.tick}:${mm(r.m)}`).join(" ")}`);
    expect(most(rows.R).m, `right wrist, tick ${most(rows.R).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
    expect(most(rows.L).m, `left wrist, tick ${most(rows.L).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
    expect(most(rows.hold).m, `hold, tick ${most(rows.hold).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
    expect(most(rows.fan).m, `left hold, tick ${most(rows.fan).tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
  });

  it("a seek draws what the whole night drew: on key ticks of the take a man never drawn before is where the man drawn on every tick was", async () => {
    const take = takeOf(p);
    const keys = [take.tick - 1, take.tick, take.tick + K, take.tick + 2 * K, take.tick + 6 * K, take.tick + 13 * K, take.tick + st.touch * K, take.tick + st.letGo * K];
    const rows: string[] = [];
    let worst = 0;
    for (const tick of keys) {
      const q = await play(tier, -SLAP, tick);
      const cold = q.drawn[0]!, warm = at(tick);
      expect(cold.tick).toBe(tick);
      const d = [far(cold.R, warm.R), far(cold.L, warm.L), far(cold.hold, warm.hold), far(cold.holdL, warm.holdL)];
      worst = Math.max(worst, ...d);
      rows.push(`${tick}: R ${mm(d[0]!)} L ${mm(d[1]!)} hold ${mm(d[2]!)} left hold ${mm(d[3]!)}`);
    }
    console.log(`SEEK ${tier} against the whole night, mm apart: ${rows.join(" | ")}`);
    expect(worst, "metres between a seek and the whole night, at the most").toBeLessThanOrEqual(1e-6);
  });

  it("the control: the slap after his raise is over; the fine is charged with him idle, the take is begun on an idle, the rig gives it no seam, and no step is past the bar", async () => {
    const c = await play(tier, AFTER);
    const take = takeOf(c);
    expect(take, "his take of the fine after the slap").toBeTruthy();
    const touch = take.tick + st.touch * K;
    const drawnAt = (tick: number) => c.drawn.find((t) => t.tick === tick);
    const most = (get: (t: Drawn) => Vec3) => c.drawn.reduce((a, t) => { const b = t.tick >= take.tick && t.tick < take.until ? drawnAt(t.tick - 1) : undefined; const m = b ? far(get(t), get(b)) : 0; return m > a.m ? { tick: t.tick, m } : a; }, { tick: -1, m: 0 });
    const R = most((t) => t.R), L = most((t) => t.L), hold = most((t) => t.hold), fan = most((t) => t.holdL);
    const seam = fineSeamOf({ action: TAKE_ACTION, actionSince: take.tick, before: c.before }, 1, FINE.ticks, K);
    console.log(`CONTROL ${tier}: his raise with no hand t${c.raiseAt}, fist t${c.fistAt}, slap t${c.slapped}; charge read t${c.charges.join(", t")}; his starts ${c.starts.map((s) => `${s.action} ${s.tick}-${s.until}`).join(", ")}; before on the take's first tick: ${c.before ? `${c.before.action} ${c.before.since}+${c.before.span ?? "?"}` : "none"}; seam on step 1: ${seam === undefined ? "none" : seam}; R most ${mm(R.m)} mm (tick ${R.tick}), L most ${mm(L.m)} mm (tick ${L.tick}), hold most ${mm(hold.m)} mm (tick ${hold.tick}), left hold most ${mm(fan.m)} mm (tick ${fan.tick}); taken ${c.taken.map((x) => `${x.kind} ${x.thing} t${x.tick}`).join(", ")}`);
    expect(c.slapped, "the slap after his raise began").toBe(c.raiseAt + AFTER);
    expect(c.before?.action, "his state's before on the take's first tick").toBe("idle");
    expect(seam, "the rig's seam on the take's first step").toBeUndefined();
    expect(c.taken.filter((x) => x.kind === "fine" && x.tick >= take.tick).map((x) => x.tick), "the stack changes hands on the tick of his touch").toEqual([touch]);
    for (const [name, r] of [["right wrist", R], ["left wrist", L], ["hold", hold], ["left hold", fan]] as const) expect(r.m, `${name}, tick ${r.tick}`).toBeLessThanOrEqual(TABLE_STEPS.stepMostM);
  });
});

describe("the rig's one decision at its edges (fineSeamOf): which take is eased (B12314, B12324, B12331)", () => {
  const T = 1000;
  const seam = (before: { action: string; since: number; span?: number } | null, j = 1) => fineSeamOf({ action: TAKE_ACTION, actionSince: T, before }, j, FINE.ticks, K);
  it("his raise ending on the take's first tick is eased as a cut is; a raise ended a tick before, an idle, no before, and the other money actions ending on that tick are not", () => {
    const share = 1 / Math.min(CASH_IN_STEPS_AFTER_CUT, fineStepsOf(FINE.ticks, K).touch - 1);
    expect(seam({ action: "raise", since: T - 56, span: 56 }), "raise, ending on the tick").toBeCloseTo(share, 12);
    expect(seam({ action: "raise", since: T - 30, span: 56 }), "raise, cut 26 ticks early: as before").toBeCloseTo(share, 12);
    expect(seam({ action: "raise", since: T - 57, span: 56 }), "raise, ended a tick before").toBeUndefined();
    expect(seam({ action: "raise", since: T - 56 }), "raise, no span").toBeUndefined();
    expect(seam({ action: "idle", since: T - 16, span: 16 }), "idle, ending on the tick").toBeUndefined();
    expect(seam({ action: "idle", since: T - 4, span: 16 }), "idle, 4 ticks in").toBeUndefined();
    expect(seam(null), "no before").toBeUndefined();
    for (const a of ["call the ante", "push a bet", "match the keys", "answer", "deal the draw"]) expect(seam({ action: a, since: T - 56, span: 56 }), `${a}, ending on the tick: not eased (not reproduced or not asked)`).toBeUndefined();
    for (const a of ["ante", "call"]) expect(seam({ action: a, since: T - 52, span: 52 }), `${a}, ending on the tick: as B12314 and B12324 left it`).toBeCloseTo(share, 12);
    // The seam is over where it was: no share on the step CASH_IN_STEPS_AFTER_CUT or after, none on step 0.
    expect(seam({ action: "raise", since: T - 56, span: 56 }, CASH_IN_STEPS_AFTER_CUT), "the last eased step is the one before").toBeUndefined();
    expect(seam({ action: "raise", since: T - 56, span: 56 }, 0), "step 0").toBeUndefined();
  });
});
