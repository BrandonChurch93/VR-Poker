// kit/13-SHOP §6. Each man starts cool, at the player's first betting
// decision. Scripted wrist and finger samples, not a device or reach claim.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Vec3 } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, lerp3, rot } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAST_HAND_MPS } from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); }, 90_000);

const protectedThing = { Sal: "cigar", Vince: "toothpick", Donnie: "chain" };
for (const man of ["Sal", "Vince", "Donnie"] as const)
for (const act of ["slap", "fist", "pat", "crown", "grab"] as const)
it(man + " " + act + ": one contact, no change to the bet, then a check", () => {
  const { engine, set, setSource } = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const w = engine.world, hands = scriptedHands(config, tablePort, engine.ctx.random, [], { fingersOnly: true });
  const view = () => w.game.view!;
  const fast = act === "slap" || act === "fist";
  const across = man === "Sal" && fast;
  const travel = across ? 16 : fast ? 8 : act === "pat" ? 40 : 50;
  const rest = across ? 5 : fast ? 2 : act === "pat" ? 30 : 40;
  let start = -1, destination: Vec3;
  setSource({ name: "scripted", at(tick, world) {
    const sample = hands.at(tick, world);
    if (sample.presses.length) throw Error("unexpected press at " + tick);
    const k = tick - start;
    if (start >= 0 && k < 2 * travel + rest) {
      const right = sample.hands.right;
      const fraction = Math.min(1, (k + 1) / travel, (2 * travel + rest - k - 1) / travel);
      right.wrist = { ...right.wrist, p: lerp3(right.wrist.p, destination, fraction) };
      const close = act === "grab" && k >= travel && k < travel + rest;
      right.curl = close || act === "fist" ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0];
      right.pinch = close ? 1 : 0;
      right.joints = null;
    }
    return sample;
  } });
  const events: GameEvent[] = [];
  const step = () => { engine.step(1); events.push(...w.game.happenings); };
  const prompt = (what: string) => {
    const end = w.tick + 6000;
    while (w.tick < end && (w.game.pending?.actor !== "You" || w.game.pending.what !== what || !hands.idle())) step();
    expect(w.game.pending).toMatchObject({ actor: "You", what });
  };
  prompt("ante");
  hands.add(scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  prompt("turn");
  expect(view()).toMatchObject({ stage: "before_draw", turn: "You", toCallStacks: 0 });
  expect(view().seats.You.cards).toHaveLength(5);
  const quiet = { Sal: 0, Donnie: 0, Vince: 0 };
  expect(w.shop.temper).toEqual(quiet);
  // Aim once from the men's own sockets, not the shop's hit tester.
  const h = w.men[man].headDrawn!;
  const socket = () => man === "Sal" ? w.men.Sal.headDrawn?.cigar?.p :
    man === "Vince" ? w.men.Vince.own?.toothpick : w.men.Donnie.own?.chain;
  const at = act === "grab" ? socket() :
    act === "pat" ? add(tablePort.layout(w).menEyes![man], [0, -0.24, 0]) :
    act === "crown" ? add(h.p, rot(h.q, [0, h.halfM[1] + 0.02, 0])) :
    add(h.p, rot(h.q, [0, -0.04, across ? h.halfM[2] / 2 : h.halfM[2] + 0.02]));
  expect(at).toBeDefined();
  destination = [...at!];
  start = w.tick;
  const stake = () => JSON.stringify([w.game.stepNumber, w.game.pending, view().handNumber, view().stage,
    view().turn, view().potDollars, view().betStacks, view().toCallStacks, w.hands.head,
    Object.values(view().seats).map(s => [s.dollars, s.cards]),
    w.things.list.filter(t => t.kind === "card" && t.owner === "You").map(t => [t.id, t.where, t.heldBy, t.data.rank, t.data.suit])]);
  const before = stake(), blocks = new Set<string>();
  let speed = 0, changed = false;
  for (let i = 0; i < 360; i++) {
    step();
    const after = stake();
    if (!changed && (after !== before || w.hands.left.holds || w.hands.right.holds)) {
      changed = true;
      expect.soft([JSON.parse(after), w.hands.left.holds, w.hands.right.holds], "stake, view or possession at " + w.tick)
        .toEqual([JSON.parse(before), null, null]);
    }
    const block = w.hands.more.right.blockedBy;
    if (block) {
      blocks.add([block.man, block.part, block.hand].join("."));
      speed = Math.max(speed, block.speed);
    }
  }
  const evidence = set.shop.heardByHands().filter(e => e.tick >= start);
  const raised = set.shop.engine().raisedEvents.filter(e => e.tick >= start && e.event.startsWith("hands."));
  const sounds = w.sound.events.filter(e => e.tick >= start && /^(hit\.|hair\.ruffle)/.test(e.id));
  const bald = man === "Sal";
  const what = act === "crown" ? bald ? "head_pat" : "hair_ruffle" : act;
  const name = act === "grab" ? "grab." + protectedThing[man] : act === "crown" ? bald ? "head" : "hair" : act;
  const event = "hands." + name + "." + man.toLowerCase();
  const sound = act === "crown" ? bald ? "hit.head_pat" : "hair.ruffle" :
    act === "pat" || act === "slap" ? "hit." + act : null;
  const delta = act === "fist" ? 2 : 1;
  console.log(JSON.stringify([man, act, start, [...blocks], speed.toFixed(2), evidence, raised.map(e => e.event),
    sounds.map(e => [e.tick, e.id, e.source]), w.shop.temper[man]]));
  expect(evidence).toEqual([{ by: "touch", what: what + "." + man, tick: expect.any(Number) }]);
  const tick = evidence[0].tick;
  expect(raised).toMatchObject([{ event, man, tick, temperDelta: delta }]);
  expect(w.shop.temper).toEqual({ ...quiet, [man]: delta });
  expect(sounds.map(e => [e.tick, e.id, e.source])).toEqual(sound ? [[tick, sound, man]] : []);
  if (fast) {
    expect([...blocks]).toContain(man + ".face." + (act === "fist" ? "fist" : "open"));
    expect(speed).toBeGreaterThanOrEqual(FAST_HAND_MPS);
  }
  if (act === "pat") expect([...blocks].some(b => b.startsWith(man + ".") && /chest|shoulder|arm/.test(b))).toBe(true);
  if (act === "grab") expect(socket()).toBeDefined();
  if (act === "fist") expect(w.shop.ownWarning?.[man]).toEqual({ event, tick });
  hands.add(scriptFor(config, tablePort, w, { do: "knock" }, false)!);
  prompt("draw");
  expect(events.filter(e => e.kind === "move" && e.seat === "You")).toMatchObject([
    { round: "before_draw", move: "check", dollars: 0 },
  ]);
  expect(events.filter(e => e.kind === "move_refused" || e.kind === "money_spent")).toEqual([]);
}, 90_000);
