// A REAL BALL THROWN AT SAL WHILE HE TAKES A PRICE (the lead's B8342, Dec 16, 2026: "Carry the action queue
// through a real thrown ball while taking a price: my buyer gets the ball and throws before tick 552, the take
// now spans 324 to 624. Make the table outcome and his physical answer agree, don't rebook his money twice.").
//
// What it plays: night.later, seed 1987, the three men seated as on the page (seatThree, rough; Sal's own
// giver registered). The ball is bought by the card's own press on tick 30; Sal serves it and then takes its
// price from the buyer's pile; the left hand takes the ball by the hands' own take and tosses it at Sal by
// the hands' own toss (as tests/shop.ballback.test.ts does), `WAIT` ticks after the ball lies still.
// What is held:
//   - the ball hits Sal while his take is going, after his hand is on the stack;
//   - the take is whole: he does "take the money" on every tick to its end, not cut;
//   - the price is taken once: one `money.price`, one row in owedTaken, no row left owed, no second take;
//   - his answer to the hit is not lost: it waits in his queue and begins on the step the take is over, the
//     event's own name with it; the game's next order of his (his ante) begins on the tick it began before;
//   - his right wrist in the take: no step over 60 mm. (In the ante after it: a reading; see below.)
// MEASURED and not held (the answer's own clip is the lead's): the wrists' longest steps in the answer.
// Ticks are counted; nothing waits on wall time. A headset: UNKNOWN.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
const WAIT = 120;
const TICKS = 900;

describe("a ball thrown at Sal while he takes a price", () => {
  it("night.later, seed 1987: the take whole, the price once, his answer after it, the ante on its tick", async () => {
    await readTheList();
    const seated = await seatThree("rough");
    const sal = seated.men.Sal;
    const off = registerSalHandSteps(sal as never, config);
    const night = startNight({ preset: "night.later", seed: 1987 } as never);
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push("shop.buy:ball");
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const before = new Set(world.things.list.map((t) => t.id));
    let id: string | null = null;
    let asleepAt = -1, tossAsked = -1;
    const hits: number[] = [];
    const prices: number[] = [];
    const acts: { action: string; variant: number; since: number; until: number; args: string }[] = [];
    const takeTicks: number[] = [];
    let queuedAt = -1, queued = "";
    const was = { L: new THREE.Vector3(), R: new THREE.Vector3() };
    const p = new THREE.Vector3();
    const most: Record<string, { mm: number; at: string }> = {};
    for (let i = 0; i < TICKS; i++) {
      night.engine.step(1);
      const tick = world.tick - 1;
      if (id === null) {
        const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "ball");
        if (t && t.asleep) { id = t.id; asleepAt = tick; }
      } else if (tossAsked < 0 && tick >= asleepAt + WAIT) {
        const eyes = tablePort.layout(world).menEyes.Sal;
        hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
        tossAsked = tick;
      }
      for (const h of world.things.happened as unknown as { what: string; id: string; on?: string; cue?: string }[]) {
        if (h.id === id && h.what === "hit" && h.on === "Sal") hits.push(tick);
        if (h.cue === "money.price") prices.push(tick);
      }
      const s = world.men.Sal;
      const last = acts[acts.length - 1];
      if (!last || last.action !== s.action || last.since !== s.actionSince) acts.push({ action: s.action, variant: s.variant, since: s.actionSince, until: s.actionUntil, args: JSON.stringify(s.args) });
      else last.until = s.actionUntil;
      if (s.action === TAKE_ACTION) takeTicks.push(tick);
      if (queuedAt < 0 && s.action === TAKE_ACTION && s.queue.length > 0) { queuedAt = tick; queued = JSON.stringify(s.queue.map((q) => [q.action, ...q.args])); }
      sal.drawAt(world, world.tick);
      sal.root.updateMatrixWorld(true);
      for (const side of ["L", "R"] as const) {
        seated.bones.Sal[side].getWorldPosition(p);
        if (i > 0) {
          const mm = p.distanceTo(was[side]) * 1000;
          const name = `${side} ${s.action}`;
          if (!most[name] || mm > most[name].mm) most[name] = { mm, at: `tick ${world.tick}, since ${s.actionSince}` };
        }
        was[side].copy(p);
      }
    }
    off();
    seated.leave();
    const takes = acts.filter((a) => a.action === TAKE_ACTION);
    const take = takes[0]!;
    const after = acts[acts.indexOf(take) + 1]!;
    const ante = acts.find((a) => a.action === "ante" && a.since > take.since);
    const taken = (world.things as unknown as { owedTaken?: { tick: number; kind: string; what: string } | null }).owedTaken;
    const owed = ((world.things as unknown as { owed?: { hand: string; stacks: number }[] }).owed ?? []).filter((r) => r.hand === "Sal" && r.stacks > 0);
    console.log(`MEASURED the ball lay still on ${asleepAt}, take and toss asked on ${tossAsked}, hit Sal on ${hits.join(", ")}; his take ${take?.since} to ${take?.until}; money.price on ${prices.join(", ")}; queued on ${queuedAt}: ${queued}; then ${after?.action}.${after?.variant} ${after?.since} to ${after?.until} ${after?.args}; his ante ${ante?.since} to ${ante?.until}`);
    console.log(`MEASURED wrists' longest step by action, mm: ${Object.entries(most).filter(([k]) => [TAKE_ACTION, "answer", "ante"].includes(k.slice(2))).map(([k, m]) => `${k} ${m.mm.toFixed(1)} (${m.at})`).join("; ")}`);
    expect(takes.length, "takes begun").toBe(1);
    expect(hits.length, "hits on Sal").toBeGreaterThan(0);
    expect(prices.length, "the price taken").toBe(1);
    // The hit is in the take, after his hand is on the stack.
    expect(hits[0]!).toBeGreaterThan(prices[0]!);
    expect(hits[0]!).toBeLessThan(take.until);
    // The take is whole: every tick from its first to its last, and its end as it was begun.
    expect(take.until - take.since).toBe(300);
    expect(takeTicks.length).toBe(take.until - take.since);
    // (His state after the step of tick t is the puppet's of t + 1: the take is read from the tick before its first to two before its end.)
    expect(takeTicks[0]).toBe(take.since - 1);
    expect(takeTicks[takeTicks.length - 1]).toBe(take.until - 2);
    expect(taken?.tick, "owedTaken").toBe(prices[0]);
    expect(owed, "rows still owed to his hand").toEqual([]);
    // His answer waited and begins on the step the take is over.
    expect(queued).toBe(JSON.stringify([["answer", "use.ball.hit.sal"]]));
    expect(queuedAt).toBeGreaterThanOrEqual(hits[0]!);
    expect(queuedAt - hits[0]!).toBeLessThanOrEqual(8);
    expect(after.action).toBe("answer");
    expect(after.args).toBe(JSON.stringify(["use.ball.hit.sal"]));
    expect(after.since).toBe(take.until);
    // The game's next order of his: his ante, on the tick it began with no ball thrown (MEASURED on a1d1becd3d: 740).
    expect(ante?.since).toBe(740);
    // His right wrist in the take and in the ante after it.
    expect(most[`R ${TAKE_ACTION}`]!.mm).toBeLessThanOrEqual(BAR_MM);
    // His ante after it: a reading, no bar here. Its longest step is the clip's own (sal.action.push-a-bet.1,
    // step 9 to 10), over 60 mm with and without this night's ball; the clip is not re-timed here. OPEN.
    console.log(`MEASURED his right wrist's longest step in the ante after it: ${most["R ante"]!.mm.toFixed(1)} mm (${most["R ante"]!.at}); over ${BAR_MM} mm, open`);
  });
});
