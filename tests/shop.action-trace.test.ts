// ACTION TRACES BY REAL HANDS (the lead's B8350, Dec 16, 2026: "Add a real action trace for Sal's answer when the
// player reaches for his cards and for a grabbed glass: who owns the thing, how and when the rule is triggered,
// which event and what the player can do next."). A whole night through every system (startNight, night.later,
// seed 1987); the hands are the hands' own scripted source and its `take`; nothing here presses `shop.use:` or
// `shop.hands:` and no gag is played. Each row PRINTS its trace tick by tick (the owner, the hand's closing, the
// table's row, the shop's event, the man's temper, his act and his line) and holds the firm parts of it.
//
// THE ROWS. (1) Sal's glass: the left hand closes on it; then the same hand takes the player's own glass; then it
// closes on Sal's glass a second time. (2) Sal's cards: the right hand reaches while the deal is still coming down
// and closes on them where they lie; (3) the same reach asked when the whole deal lies at rest comes too late: Sal
// has lifted his cards, the hand closes on bare felt and nothing is said (the cause of the row marked it.fails in
// tests/shop.by-hands.test.ts). (4) to (7), the lead's B8355: Vince's and Donnie's glasses where they stand, and
// the glass of the scene while each drinks, drawn with no browser. Asserted by ticks; no wall time. A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import type { FrameInfo, HandSide, Inputs, InputSource, Stage, World } from "../src/core/world";
import { builtDonnie } from "../src/scenes/donnie/built";
import { DONNIE } from "../src/scenes/donnie/character";
import { joinHeld } from "../src/scenes/men/holds.tool";
import { gestureAt, gestureFree } from "../src/scenes/men/gesture";
import { guardPoseAt } from "../src/scenes/men/guardplay";
import { qTurn } from "../src/scenes/table/kinds";
import { system as tableSystem } from "../src/scenes/table";
import { builtVince } from "../src/scenes/vince/built";
import { VINCE } from "../src/scenes/vince/character";
import { shoulderOf } from "../src/hands/sleeve";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { TOUCH_AGAIN_SECONDS } from "../src/shop/hears";

type Man = "Sal" | "Vince" | "Donnie";
const K = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
const dist = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (v: readonly number[]): string => v.map((x) => x.toFixed(3)).join(" ");

/** A night whose inputs are the hands' own scripted source from the first tick. */
const nightOf = () => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  night.setSource({
    name: "scripted",
    gripBlend: 1,
    at: (tick: number, w: Readonly<World>): Inputs => (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w),
  } as unknown as InputSource);
  return { night, world, hands };
};

interface Sent { event: string; man?: string | null; moment?: string | null }
interface Trace {
  lines: string[];
  owner: string; where: string;
  /** The world's tick after the step in which each was first seen; -1 when never. */
  closed: number[]; tableRows: { tick: number; id: string; on: string }[]; events: { tick: number; event: string; moment: string | null }[];
  temper: { tick: number; from: number; to: number }[]; acts: { tick: number; action: string; args: string }[]; said: { tick: number; speaker: string; line: string; moment: string | null }[];
  guards: { tick: number; cue: number; event: string; since: number; share: number; miss: number }[];
  throws: { since: number; id: string; released: number | null }[];
  paid: number[];
  held: number; heldOther: number; nearestM: number; left: number;
}

/** Plays `ticks` ticks and writes down, tick by tick, what the hand, the table, the shop and the man did about `id`. */
const trace = (n: ReturnType<typeof nightOf>, ticks: number, id: string, hand: HandSide, man: Man): Trace => {
  const { night, world } = n;
  const thing = () => world.things.list.find((t) => t.id === id)!;
  const sh = shoulderOf(hand);
  const out: Trace = { lines: [], owner: String(thing().owner), where: String(thing().where), closed: [], tableRows: [], events: [], temper: [], acts: [], said: [], guards: [], throws: [], paid: [], held: 0, heldOther: 0, nearestM: Infinity, left: -1 };
  out.lines.push(`OWNER ${id}: owner ${out.owner}, kind ${thing().kind}, where "${out.where}", at ${mm(thing().p)}, ${dist(sh, thing().p).toFixed(3)} m from the ${hand} shoulder's place over the seat`);
  let seen = night.set.shop.dispatchedEvents().length;
  let temper = world.shop.temper[man], act = world.men[man].action, where = out.where;
  const moreOf = (): { closedAt?: number } => (world.hands.more as unknown as Record<HandSide, { closedAt?: number }>)[hand] ?? {};
  let closedAt = moreOf().closedAt ?? -1;
  const from = world.tick;
  for (let i = 0; i < ticks; i++) {
    night.engine.step(1);
    const t = world.tick, st = world.hands[hand], plus = `tick ${t} (+${t - from})`;
    for (const e of world.game.happenings) if (e.kind === "ante_paid" && e.seat === man) out.paid.push(e.tick);
    const s = world.men[man];
    for (const a of world.things.peanutActs ?? []) {
      if (a.man !== "Donnie" || man !== a.man) continue;
      if (a.since === t) out.throws.push({ since: t, id: a.id, released: null });
      const toss = out.throws.find(x => x.since === a.since && x.id === a.id);
      if (a.released && toss && toss.released === null) {
        toss.released = t;
        const nut = world.things.list.find(x => x.id === a.id)!;
        expect(nut.kind).toBe("peanut");
        expect(nut.owner).toBeNull();
        expect(nut.where).not.toBe("man");
        expect(Math.hypot(...nut.v)).toBeGreaterThan(0);
      }
    }
    if (man !== "Sal" && id === "glass." + man && s.gesture?.event?.startsWith("hands.grab.glass.")) {
      const g = gestureAt(s, t, K);
      if (g && g.share > 0) {
        const p = guardPoseAt(world, man, t, K);
        const glass = thing();
        const rim = qTurn(glass.q, [man === "Vince" ? -0.029 : 0.029, 0.046, 0]);
        expect(gestureFree(s, t), "never borrow a hand at work").toBe(true);
        expect(p?.id).toBe("glass." + man.toLowerCase());
        out.guards.push({ tick: t, cue: s.gesture.cue, event: s.gesture.event, since: s.gesture.since!,
          share: p!.R.share, miss: dist(p!.R.at, glass.p.map((x, j) => x + rim[j]!)) });
      }
    }
    const d = dist(st.wrist.p, thing().p);
    out.nearestM = Math.min(out.nearestM, d);
    if (st.holds === id) out.held++;
    else if (typeof st.holds === "string") out.heldOther++;
    const c = moreOf().closedAt ?? -1;
    if (c !== closedAt && c >= 0) {
      out.closed.push(t);
      out.lines.push(`${plus}: the ${hand} hand closes, its wrist ${d.toFixed(3)} m from ${id} (now where "${String(thing().where)}")`);
    }
    closedAt = c;
    if (String(thing().where) !== where) {
      where = String(thing().where);
      if (where !== "table" && out.left < 0) out.left = t;
      out.lines.push(`${plus}: ${id} is now where "${where}", at ${mm(thing().p)}`);
    }
    for (const h of world.things.happened) {
      if (h.what !== "grabbed" && h.id !== id) continue;
      if (h.what === "spill") continue;
      out.tableRows.push({ tick: t, id: String(h.id), on: String(h.on) });
      out.lines.push(`${plus}: the table says "${h.what}", id ${String(h.id)}, on ${String(h.on)}`);
    }
    const all = night.set.shop.dispatchedEvents() as unknown as Sent[];
    for (; seen < all.length; seen++) {
      const e = all[seen]!;
      out.events.push({ tick: t, event: e.event, moment: e.moment ?? null });
      out.lines.push(`${plus}: the shop sends ${e.event} (man ${String(e.man)}, moment ${String(e.moment)})`);
    }
    if (world.shop.temper[man] !== temper) {
      out.temper.push({ tick: t, from: temper, to: world.shop.temper[man] });
      out.lines.push(`${plus}: ${man}'s temper ${temper} -> ${world.shop.temper[man]}`);
      temper = world.shop.temper[man];
    }
    if (world.men[man].action !== act) {
      act = world.men[man].action;
      out.acts.push({ tick: t, action: act, args: JSON.stringify(world.men[man].args) });
      out.lines.push(`${plus}: ${man} does "${act}" ${JSON.stringify(world.men[man].args)}`);
    }
    for (const l of world.talk.started) {
      out.said.push({ tick: t, speaker: l.speaker, line: l.lineId, moment: l.momentId });
      out.lines.push(`${plus}: ${l.speaker} starts ${l.what} ${l.lineId} (moment ${String(l.momentId)})`);
    }
  }
  out.lines.push(`END after ${ticks} ticks: the hand held ${id} ${out.held} ticks and something else ${out.heldOther}; its wrist came ${out.nearestM.toFixed(3)} m from it at the nearest; ${id} is where "${String(thing().where)}", at ${mm(thing().p)}; the hand now holds ${String(world.hands[hand].holds ?? null)}`);
  return out;
};

const onAMan = (e: string) => e.startsWith("hands.") || e.startsWith("use.") || e.startsWith("temper.");
const AGAIN = Math.round(TOUCH_AGAIN_SECONDS * config.clock.tickHz);

describe("an action trace: the hand on Sal's glass (kit/13-SHOP.md, section 6: \"He holds on, pulls back or covers them. They cannot be taken.\")", () => {
  it("(1) the glass is Sal's; the left hand closes on it: the table says grabbed on Sal, the shop sends hands.grab.glass.sal in that step, his temper goes 0 to 1, the glass stays; the hand is free and takes the player's own glass; a second closing on Sal's glass is heard again: temper.sal.2, he answers and says his line", () => {
    const n = nightOf();
    n.night.engine.step(30);
    const home = [...n.world.things.list.find((t) => t.id === "glass.Sal")!.p];
    n.hands.add([{ do: "take", hand: "left", thing: "glass.Sal" }, { do: "rest", hand: "left" }] as ScriptStep[]);
    const first = trace(n, 420, "glass.Sal", "left", "Sal");
    n.hands.add([{ do: "take", hand: "left", thing: "glass.You" }, { do: "rest", hand: "left" }] as ScriptStep[]);
    const own = trace(n, 360, "glass.You", "left", "Sal");
    n.hands.add([{ do: "take", hand: "left", thing: "glass.Sal" }, { do: "rest", hand: "left" }] as ScriptStep[]);
    const second = trace(n, 420, "glass.Sal", "left", "Sal");
    console.log(`ACTION TRACE, Sal's glass, the first closing\n${first.lines.join("\n")}\nACTION TRACE, the player's own glass after it\n${own.lines.join("\n")}\nACTION TRACE, Sal's glass, the second closing\n${second.lines.join("\n")}\nSTATED (src/shop/hears.ts): a closing on the same glass within ${AGAIN} ticks of the last is not said again.`);

    // WHO OWNS IT.
    expect([first.owner, first.where]).toEqual(["Sal", "table"]);
    // HOW AND WHEN: one closing of the hand at the glass; the table's row in that step; the shop's event in that step.
    expect(first.tableRows.filter((r) => r.id === "glass.Sal"), "the table's row").toHaveLength(1);
    const at = first.tableRows[0]!.tick;
    expect(first.tableRows[0]).toMatchObject({ id: "glass.Sal", on: "Sal" });
    expect(first.closed.includes(at), `the hand closed in the step of the table's row (closings on ${first.closed.join(", ")})`).toBe(true);
    // WHICH EVENT, AND SAL'S ANSWER TO THE FIRST: one event, no moment of the script (script/shop_events.json), temper 1.
    expect(first.events.filter((e) => onAMan(e.event))).toEqual([{ tick: at, event: "hands.grab.glass.sal", moment: null }]);
    expect(first.temper).toEqual([{ tick: at, from: 0, to: 1 }]);
    // THEY CANNOT BE TAKEN: the hand never held it and it stands where it stood.
    expect(first.held).toBe(0);
    expect(dist(n.world.things.list.find((t) => t.id === "glass.Sal")!.p, home), "Sal's glass stands where it stood").toBeLessThan(0.05);
    // WHAT THE PLAYER CAN DO NEXT, 1: the hand is free: it takes his own glass, and nothing is said on a man.
    expect(own.owner).toBe("You");
    expect(own.held, "the same hand holds the player's own glass").toBeGreaterThan(0);
    expect(own.events.filter((e) => onAMan(e.event))).toEqual([]);
    // WHAT THE PLAYER CAN DO NEXT, 2: close on Sal's glass again: heard again, and this time his temper's step answers.
    const again = second.tableRows.find((r) => r.id === "glass.Sal")!;
    expect(again, "the table's row of the second closing").toBeDefined();
    expect(again.tick - at, "long after the first").toBeGreaterThan(AGAIN);
    expect(second.events.filter((e) => onAMan(e.event))).toEqual([{ tick: again.tick, event: "hands.grab.glass.sal", moment: null }, { tick: again.tick, event: "temper.sal.2", moment: "H2.m01" }]);
    expect(second.temper).toEqual([{ tick: again.tick, from: 1, to: 2 }]);
    const answer = second.acts.find((a) => a.action === "answer");
    expect(answer, `Sal answers (his acts: ${second.acts.map((a) => `${a.action}@${a.tick}`).join(", ")})`).toBeDefined();
    expect(answer!.args).toBe(JSON.stringify(["hands.grab.glass.sal"]));
    expect(answer!.tick - again.tick, "his answer begins within 12 ticks (a puppet step) of the event").toBeLessThanOrEqual(12);
    const line = second.said.find((s) => s.speaker === "Sal" && s.moment === "H2.m01");
    expect(line, "Sal says a line of H2.m01").toBeDefined();
    expect(line!.tick - again.tick, "within 120 ticks of the event").toBeLessThanOrEqual(120);
    expect(second.held).toBe(0);
    console.log(`MEASURED Sal's glass: the first closing's step ends on tick ${at}: event and temper 1 in that step, no line of that moment and no act "answer" in 420 ticks (his acts: ${first.acts.map((a) => `${a.action}@${a.tick}`).join(", ") || "none"}); the second on tick ${again.tick}: temper.sal.2, "answer" +${answer!.tick - again.tick} ticks, ${line!.line} +${line!.tick - again.tick} ticks`);
  }, 120000);
});

describe("an action trace: the hand on Vince's and Donnie's glasses (the lead's B8355: \"the remaining in-game hand/grab responses to Vince's and Donnie's glasses, mapping the actual scene glass to the script\")", () => {
  const SECOND = { Vince: "H2.m03", Donnie: "H2.m05" } as const;

  it.each(["Vince", "Donnie"] as const)("(4) %s's standing glass: each closing gets one stamped guard, never a second lean or a cancelled ante; the second brings his line, the hand stays empty", (man) => {
    const n = nightOf();
    n.night.engine.step(30);
    const id = `glass.${man}`, event = `hands.grab.glass.${man.toLowerCase()}`;
    const home = [...n.world.things.list.find((t) => t.id === id)!.p];
    const out: Trace[] = [];
    for (let k = 0; k < 3; k++) {
      n.hands.add([{ do: "take", hand: "left", thing: id }, { do: "rest", hand: "left" }] as ScriptStep[]);
      out.push(trace(n, 420, id, "left", man));
    }
    console.log(out.map((t, k) => `ACTION TRACE, ${man}'s glass where it stands, closing ${k + 1}\n${t.lines.join("\n")}`).join("\n"));
    expect([out[0]!.owner, out[0]!.where]).toEqual([man, "table"]);
    // Keep the original closings exactly 420 ticks apart. A guard waiting
    // for his ante can finish in the next interval, before the next grab.
    const guards = out.flatMap(t => t.guards);
    const measures: string[] = [];
    const paid = out.flatMap(t => t.paid);
    const acts = out.flatMap(t => t.acts);
    expect(paid).toHaveLength(1);
    expect(acts.filter(a => a.action === "ante")).toHaveLength(1);
    expect(acts.filter(a => a.args === JSON.stringify([event]))).toHaveLength(0);
    expect([...new Set(guards.map(g => g.cue))]).toEqual(out.map(t => t.tableRows[0]!.tick - 1));
    out.forEach((t, k) => {
      const what = `closing ${k + 1}`;
      expect(t.tableRows, `${what}: the table's row`).toHaveLength(1);
      const at = t.tableRows[0]!.tick;
      expect(t.tableRows[0], what).toMatchObject({ id, on: man });
      expect(t.closed.includes(at), `${what}: the hand closed in the step of the table's row`).toBe(true);
      expect(t.events.filter((e) => e.event.startsWith("hands.")), what).toEqual([{ tick: at, event, moment: null }]);
      expect(t.temper, what).toEqual([{ tick: at, from: k, to: k + 1 }]);
      // Cue is the dispatch tick, one before the observed end of the step.
      const arm = guards.filter(g => g.cue === at - 1);
      expect(arm.length, what).toBeGreaterThan(0);
      expect([...new Set(arm.map(g => g.event))]).toEqual([event]);
      expect([...new Set(arm.map(g => g.since))]).toHaveLength(1);
      const first = arm[0]!, last = arm.at(-1)!;
      expect(first.tick - first.since).toBe(K);
      expect(first.tick).toBeGreaterThan(at);
      expect(last.tick).toBeLessThan(out[k + 1]?.tableRows[0]?.tick ?? n.world.tick);
      expect(arm.length).toBe(last.tick - first.tick + 1);
      expect(arm.filter(g => g.share === 1).length).toBeGreaterThanOrEqual(7 * K);
      expect(Math.max(...arm.map(g => g.miss))).toBeLessThan(0.001);
      expect(Math.max(first.share, last.share)).toBeLessThan(0.1);
      if (!k) {
        expect(paid[0]).toBeGreaterThan(at);
        expect(first.since).toBeGreaterThan(paid[0]!);
        expect(first.since).toBeLessThanOrEqual(acts.find(a => a.tick > paid[0]! && a.action === "idle")!.tick + K);
      } else expect(first.since - at).toBeLessThanOrEqual(2 * K);
      // ANY RELEASE: the hand never held it and comes back empty.
      expect([t.held, t.heldOther], what).toEqual([0, 0]);
      const steps = t.events.filter((e) => e.event.startsWith("temper."));
      const line = t.said.find((x) => x.speaker === man && x.tick >= at);
      measures.push(`${what} on tick ${at}: guard ${first.since} to ${last.tick + 1}, ante ${paid[0]}; temper: ${steps.map(e => e.event).join(", ") || "none"}; next line: ${line?.line ?? "none"}`);
    });
    // ... and after the three the glass stands where it stood (under 5 mm; the measure is printed), in no hand.
    const moved = dist(n.world.things.list.find((x) => x.id === id)!.p, home);
    expect(moved, `${id} after three closings, metres from where it stood`).toBeLessThan(0.005);
    expect([n.world.things.list.find((x) => x.id === id)!.where, n.world.hands.left.holds ?? null]).toEqual(["table", null]);
    measures.push(`after the three: ${id} stands ${(moved * 1000).toFixed(2)} mm from where it stood on tick 30, the hand holds nothing`);
    // THE SECOND CLOSING: the step of his temper is sent in that step, and he says a line of its moment.
    const second = out[1]!, at2 = second.tableRows[0]!.tick;
    expect(second.events.filter((e) => e.event.startsWith("temper."))).toEqual([{ tick: at2, event: `temper.${man.toLowerCase()}.2`, moment: SECOND[man] }]);
    expect(second.said.some((x) => x.speaker === man && x.moment === SECOND[man] && x.tick >= at2), `a line of ${SECOND[man]} inside the 420 ticks`).toBe(true);
    if (man === "Donnie") {
      const throws = out.flatMap(t => t.throws);
      expect(throws).toHaveLength(1);
      const toss = throws[0]!;
      expect(toss.since).toBeGreaterThan(guards.at(-1)!.tick);
      expect(toss.released).toBeGreaterThan(toss.since);
      // The shop sees the real release after the table in that very step.
      expect(out.flatMap(t => t.events).filter(e => e.event === "temper.donnie.3"))
        .toEqual([{ tick: toss.released, event: "temper.donnie.3", moment: "H2.m06" }]);
      measures.push(`one return ${toss.id}: hand ${toss.since}, release and last temper ${toss.released}`);
    }
    console.log(`MEASURED ${man}'s glass where it stands:\n${measures.join("\n")}`);
  }, 120000);

  // ---- THE GLASS OF THE SCENE WHILE HE DRINKS ----
  // In a sip the table DRAWS his one glass in his hand (src/scenes/table/draw.ts, carryGlass); the row glass.<man> of
  // world.things stays on the felt at its place. Drawn here as tests/table.carryglass.test.ts draws it: the two built
  // men from this machine's body files (rough tier) and the table's own draw, no browser, on a night no hand touches.
  interface Sip { from: number; to: number; farTick: number; farM: number; farAt: number[]; place: number[]; whereAll: string[] }
  let sipsOnce: Promise<Record<"Vince" | "Donnie", Sip>> | null = null;
  const firstSips = (): Promise<Record<"Vince" | "Donnie", Sip>> =>
    (sipsOnce ??= (async () => {
      const night = startNight({ preset: "night.later", seed: 1987 });
      const world = night.engine.world as World;
      const ctx = night.engine.ctx;
      const root = new THREE.Group();
      const tier = "rough";
      const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier, standIn: (part: string, o: THREE.Object3D) => markStandIn(part, o) } as Stage;
      const none = (): never => {
        throw new Error("a stand-in was asked for");
      };
      const vince = await builtVince({ site: "/", standIn: none, load: async () => (await joinHeld("Vince", tier)) as never })(VINCE, stage, ctx);
      const donnie = await builtDonnie({ site: "/", standIn: none, load: async () => (await joinHeld("Donnie", tier)) as never })(DONNIE, stage, ctx);
      await tableSystem.build!(stage, ctx);
      const frame = (tick: number): FrameInfo => ({ tick, shutter: 0, next: null, frame: 0, seed: 1987, tier, diagnostic: "none", captions: false }) as FrameInfo;
      let every: THREE.InstancedMesh | null = null;
      const drawnAt = (id: string): number[] => {
        if (!every) root.traverse((o) => { if ((o as THREE.InstancedMesh).isInstancedMesh && o.name === "every glass") every = o as THREE.InstancedMesh; });
        const rows = every!.userData.rows as string[];
        const place = (every!.userData.place as (row: number) => number[])(rows.indexOf(id));
        return [place[12]!, place[13]!, place[14]!];
      };
      const got: Partial<Record<"Vince" | "Donnie", Sip>> = {};
      const open: Partial<Record<"Vince" | "Donnie", Sip>> = {};
      for (let i = 0; i < 6000 && !(got.Vince && got.Donnie); i++) {
        night.engine.step(1);
        const sipping = (["Vince", "Donnie"] as const).filter((m) => !got[m] && (world.men[m].action === "sip" || open[m]));
        if (sipping.length === 0) continue;
        vince.draw(world, frame(world.tick));
        donnie.draw(world, frame(world.tick));
        tableSystem.draw!(world, frame(world.tick));
        for (const m of sipping) {
          const t = world.things.list.find((x) => x.id === `glass.${m}`)!;
          const at = drawnAt(t.id), d = dist(at, t.p);
          if (d > 0.001) {
            const o = (open[m] ??= { from: world.tick, to: world.tick, farTick: world.tick, farM: 0, farAt: at, place: [...t.p], whereAll: [] });
            o.to = world.tick;
            if (!o.whereAll.includes(String(t.where))) o.whereAll.push(String(t.where));
            if (d > o.farM) Object.assign(o, { farM: d, farTick: world.tick, farAt: at });
          } else if (open[m]) {
            got[m] = open[m];
            delete open[m];
          }
        }
      }
      return got as Record<"Vince" | "Donnie", Sip>;
    })());

  it("(5) drawn evidence: through a sip the table draws his glass in his hand, up to half a metre from the place of glass.<man> in world.things, which stays on the table at its place", async () => {
    const sips = await firstSips();
    for (const man of ["Vince", "Donnie"] as const) {
      const s = sips[man];
      expect(s, `${man} sips and his glass is drawn off its place inside 6,000 ticks`).toBeDefined();
      expect(s.whereAll, `${man}: the world's glass through those ticks`).toEqual(["table"]);
      expect(s.farM, `${man}: the drawn glass at its farthest from the world's place`).toBeGreaterThan(0.3);
      console.log(`MEASURED (drawn with no browser, rough tier, night.later seed 1987, no hand): ${man}'s glass is drawn off its place from tick ${s.from} to ${s.to} (${s.to - s.from + 1} ticks), at the farthest ${s.farM.toFixed(3)} m from it on tick ${s.farTick}, at ${mm(s.farAt)}; glass.${man} of world.things stays where "table" at ${mm(s.place)}`);
    }
  }, 240000);

  /** What the shop sent and heard by hands through `ticks` ticks, and the left hand's closings. */
  const watch = (n: ReturnType<typeof nightOf>, ticks: number, man: "Vince" | "Donnie") => {
    let seen = n.night.set.shop.dispatchedEvents().length;
    const closedOf = () => (n.world.hands.more as unknown as Record<HandSide, { closedAt?: number }>).left.closedAt ?? -1;
    let closedAt = closedOf();
    const out = { closed: [] as { tick: number; wrist: number[]; q: number[]; action: string }[], rows: [] as string[], events: [] as string[] };
    for (let i = 0; i < ticks; i++) {
      n.night.engine.step(1);
      const c = closedOf();
      if (c !== closedAt && c >= 0) out.closed.push({ tick: n.world.tick, wrist: [...n.world.hands.left.wrist.p], q: [...n.world.hands.left.wrist.q], action: n.world.men[man].action });
      closedAt = c;
      for (const h of n.world.things.happened) if (h.what === "grabbed") out.rows.push(`${String(h.id)} on ${String(h.on)}@${n.world.tick}`);
      const all = n.night.set.shop.dispatchedEvents() as unknown as Sent[];
      for (; seen < all.length; seen++) out.events.push(`${all[seen]!.event}@${n.world.tick}`);
    }
    return out;
  };
  /** The wrist of a real take of his glass where it stands, on the tick the hand closes: its place from the glass and its turn. */
  const gripOf = (man: "Vince" | "Donnie"): { off: number[]; q: number[] } => {
    const n = nightOf();
    n.night.engine.step(30);
    n.hands.add([{ do: "take", hand: "left", thing: `glass.${man}` }, { do: "rest", hand: "left" }] as ScriptStep[]);
    const got = watch(n, 300, man);
    const c = got.closed[0]!;
    const g = n.world.things.list.find((x) => x.id === `glass.${man}`)!.p;
    return { off: [0, 1, 2].map((k) => c.wrist[k]! - g[k]!), q: c.q };
  };
  /** The left hand goes, while he drinks, to `aimed` with the take's own grip, closes there on the tick the glass is farthest from its rest, and goes back. */
  const closingAt = async (man: "Vince" | "Donnie", where: "felt" | "hand") => {
    const s = (await firstSips())[man];
    const g = gripOf(man);
    const aimed = where === "felt" ? s.place : s.farAt;
    const to = [0, 1, 2].map((k) => aimed[k]! + g.off[k]!);
    const n = nightOf();
    n.night.engine.step(s.farTick - 62 - n.world.tick);
    const start = n.world.tick, from = [...n.world.hands.left.wrist.p], q0 = [...n.world.hands.left.wrist.q];
    const hands = n.hands as unknown as { at(tick: number, w: Readonly<World>): Inputs };
    n.night.setSource({
      name: "scripted",
      gripBlend: 1,
      at: (tick: number, w: Readonly<World>): Inputs => {
        const i = hands.at(tick, w);
        const u = Math.min(1, Math.max(0, (tick - start) / 60)), back = Math.min(1, Math.max(0, (tick - (start + 100)) / 60));
        const share = u * u * (3 - 2 * u) * (1 - back);
        const closed = tick >= start + 62 && tick < start + 90;
        const left = { ...i.hands.left, wrist: { p: from.map((x, k) => x + (to[k]! - x) * share), q: share > 0.5 ? g.q : q0 }, pinch: closed ? 1 : 0, curl: closed ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0], joints: null, holds: undefined };
        return { ...i, hands: { ...i.hands, left } } as unknown as Inputs;
      },
    } as unknown as InputSource);
    return { s, got: watch(n, 300, man) };
  };

  // THE FIRST DIFFERENCE (B8302) WAS: THE EFFECT IS IN THE WRONG PLACE WHILE HE DRINKS. The hold was heard where the
  // glass is not drawn and was not heard where it is: the carried place was known to the draw alone (his bones).
  // Rows (6) and (7) were marked it.fails, each as it should be, until the carried glass had a place the world can
  // read (src/scenes/table/glasshold.ts, B8358); they are plain rows now, and tests/shop.glass-anchor.test.ts holds
  // the same for the three men, both tiers and the glass put down again.
  it.each(["Vince", "Donnie"] as const)("(6) while %s drinks, a hand that closes on the empty felt where his glass stood is no hold of his glass", async (man) => {
    const { s, got } = await closingAt(man, "felt");
    const c = got.closed[0]!;
    console.log(`MEASURED ${man} drinking: the hand closes on tick ${c.tick} (he does "${c.action}"; the glass is drawn off its place from ${s.from} to ${s.to}), its wrist ${dist(c.wrist, s.place).toFixed(3)} m from the place of glass.${man}; the table says: ${got.rows.join(", ") || "nothing"}; the shop sends: ${got.events.join(", ") || "nothing"}`);
    expect(c.tick >= s.from && c.tick <= s.to && c.action === "sip", "the hand closed while the glass is drawn in his hand").toBe(true);
    expect(got.rows.filter((r) => r.startsWith(`glass.${man} `))).toEqual([]);
    expect(got.events.filter((e) => e.startsWith("hands.grab.glass."))).toEqual([]);
  }, 240000);

  it.each(["Vince", "Donnie"] as const)("(7) while %s drinks, a hand that closes on the glass where it is drawn in his hand is heard as hands.grab.glass.<man>, and as nothing else of a hand on him", async (man) => {
    const { s, got } = await closingAt(man, "hand");
    const c = got.closed[0];
    console.log(`MEASURED ${man} drinking: the hand goes to where his glass is drawn on tick ${s.farTick} (${mm(s.farAt)}) and closes on tick ${c?.tick ?? -1} (he does "${c?.action ?? "?"}"), its wrist ${c ? dist(c.wrist, s.farAt).toFixed(3) : "?"} m from that place; the table says: ${got.rows.join(", ") || "nothing"}; the shop sends: ${got.events.join(", ") || "nothing"}`);
    expect(c, "the hand closes").toBeDefined();
    expect(got.rows).toEqual([`glass.${man} on ${man}@${c!.tick}`]);
    expect(got.events.filter((e) => e.startsWith("hands."))).toEqual([`hands.grab.glass.${man.toLowerCase()}@${c!.tick}`]);
  }, 240000);
});

describe("an action trace: the hand on Sal's cards (script/shop_events.json, hands.grab.cards.sal: \"The player takes hold of Sal's cards\")", () => {
  /** The night played by the made-up player until `ready` says so; then the made-up player stops. The tick it stopped on. */
  const dealtUntil = (n: ReturnType<typeof nightOf>, ready: (sal: World["things"]["list"], all: World["things"]["list"]) => boolean): number => {
    n.world.hands.autoplay = true;
    let ok = false;
    for (let i = 0; i < 3000 && !ok; i++) {
      n.night.engine.step(1);
      const all = n.world.things.list.filter((x) => x.kind === "card" && x.owner !== null && x.where !== "away");
      ok = ready(all.filter((x) => x.owner === "Sal"), all);
    }
    expect(ok, "the deal did not come that far in 3,000 ticks").toBe(true);
    n.world.hands.autoplay = false;
    return n.world.tick;
  };
  const wholeAtRest = (_sal: World["things"]["list"], all: World["things"]["list"]) => all.length >= 20 && all.every((c) => c.where === "table" && c.asleep);
  const fourOfSals = (sal: World["things"]["list"]) => sal.filter((c) => c.where === "table" && c.asleep).length >= 4;
  /** With no hand at all: the tick the whole deal lies at rest, and the tick Sal's first card leaves the table. */
  const untouched = (): { rest: number; lifted: number } => {
    const n = nightOf();
    const rest = dealtUntil(n, wholeAtRest);
    let lifted = -1;
    for (let i = 0; i < 600 && lifted < 0; i++) {
      n.night.engine.step(1);
      if (n.world.things.list.some((c) => c.kind === "card" && c.owner === "Sal" && c.where !== "table")) lifted = n.world.tick;
    }
    return { rest, lifted };
  };

  it("(2) the cards are Sal's; the right hand reaches while the deal still comes down and closes on them where they lie: the table says grabbed on Sal, the shop sends hands.grab.cards.sal once in that step, his temper goes 0 to 1; the hand holds nothing; Sal lifts his cards on his own tick all the same", () => {
    const alone = untouched();
    expect(alone.lifted, "with no hand Sal lifts his cards after the deal lies at rest").toBeGreaterThan(alone.rest);
    const n = nightOf();
    const asked = dealtUntil(n, fourOfSals);
    expect(asked, "the reach is asked before the whole deal lies at rest").toBeLessThan(alone.rest);
    const card = n.world.things.list.find((x) => x.kind === "card" && x.owner === "Sal" && x.where === "table" && x.asleep)!;
    n.hands.add([{ do: "take", hand: "right", thing: card.id }, { do: "rest", hand: "right" }] as ScriptStep[]);
    const got = trace(n, 420, card.id, "right", "Sal");
    console.log(`ACTION TRACE, Sal's cards, the reach asked on tick ${asked} (${alone.rest - asked} ticks before the whole deal lies at rest on ${alone.rest}; with no hand Sal lifts his cards on ${alone.lifted})\n${got.lines.join("\n")}\nSTATED (src/shop/hears.ts): a closing on his cards within ${AGAIN} ticks of the last is not said again.`);
    // WHO OWNS IT.
    expect([got.owner, got.where]).toEqual(["Sal", "table"]);
    // HOW AND WHEN: the hand closes at his cards while they lie on the table; the table names one of his cards.
    expect(got.tableRows, "the table's row").toHaveLength(1);
    const at = got.tableRows[0]!.tick;
    const named = n.world.things.list.find((x) => x.id === got.tableRows[0]!.id)!;
    expect([named.kind, named.owner, got.tableRows[0]!.on], "the table names a card of Sal's, on Sal").toEqual(["card", "Sal", "Sal"]);
    expect(got.closed.includes(at), `the hand closed in the step of the table's row (closings on ${got.closed.join(", ")})`).toBe(true);
    expect(at, "before Sal lifts his cards").toBeLessThan(alone.lifted);
    // WHICH EVENT, AND SAL'S ANSWER: one event, no moment of the script, temper 1, in that step.
    expect(got.events.filter((e) => onAMan(e.event))).toEqual([{ tick: at, event: "hands.grab.cards.sal", moment: null }]);
    expect(got.temper).toEqual([{ tick: at, from: 0, to: 1 }]);
    // THE HAND TAKES NOTHING OF HIS, AND THE GAME GOES ON: Sal lifts his cards on the tick he lifts them with no hand.
    expect(got.held + got.heldOther, "the hand held nothing").toBe(0);
    expect(got.left, "Sal lifts his cards on his own tick").toBe(alone.lifted);
    expect(n.world.things.list.filter((x) => x.kind === "card" && x.owner === "Sal").every((c) => c.where === "man"), "his five cards are in his hand").toBe(true);
    expect(n.world.hands.right.holds ?? null, "WHAT THE PLAYER CAN DO NEXT: the hand is free").toBeNull();
    const line = got.said.find((s) => s.speaker === "Sal" && s.tick >= at && s.tick - at <= 120);
    console.log(`MEASURED Sal's cards: the closing's step ends on tick ${at} (+${at - asked} after the ask): event and temper 1 in that step; a line of Sal's within 120 ticks: ${line ? line.line : "none"}; his acts after: ${got.acts.filter((a) => a.tick >= at).map((a) => `${a.action}@${a.tick}`).join(", ") || "none"}; he lifts his cards on ${got.left}`);
  }, 120000);

  it("(3) the same reach asked when the whole deal lies at rest comes too late: Sal has lifted his cards before the hand closes, the hand closes on bare felt, the table says nothing and the shop sends nothing; his temper stays 0", () => {
    const n = nightOf();
    const asked = dealtUntil(n, wholeAtRest);
    const cards = n.world.things.list.filter((x) => x.kind === "card" && x.owner === "Sal" && x.where === "table");
    const card = cards[Math.floor(cards.length / 2)]!;
    const lay = [...card.p];
    n.hands.add([{ do: "take", hand: "right", thing: card.id }, { do: "rest", hand: "right" }] as ScriptStep[]);
    const got = trace(n, 420, card.id, "right", "Sal");
    console.log(`ACTION TRACE, Sal's cards, the reach asked on tick ${asked}, the whole deal at rest\n${got.lines.join("\n")}`);
    expect(got.left, "Sal lifts the card").toBeGreaterThan(asked);
    expect(got.closed.length, "the hand closes").toBeGreaterThan(0);
    expect(got.closed[0]!, "the hand closes after Sal has lifted his cards").toBeGreaterThan(got.left);
    expect(dist(n.world.things.list.find((x) => x.id === card.id)!.p, lay), "the card is gone from where it lay, by more than a hand").toBeGreaterThan(0.2);
    expect(got.tableRows).toEqual([]);
    expect(got.events.filter((e) => onAMan(e.event))).toEqual([]);
    expect(got.temper).toEqual([]);
    expect(got.held + got.heldOther).toBe(0);
    console.log(`MEASURED Sal's cards, asked at the deal's rest (tick ${asked}): Sal lifts on ${got.left} (+${got.left - asked}); the hand closes on ${got.closed[0]} (+${got.closed[0]! - asked}), ${got.closed[0]! - got.left} ticks too late; its wrist came ${got.nearestM.toFixed(3)} m from the card at the nearest`);
  }, 120000);
});
