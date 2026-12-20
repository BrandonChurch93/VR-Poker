import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { SpokenLine, Vec3, World } from "../../src/core/world";
import type { GameEvent, ManName } from "../../src/game/events";
import { add, lerp3, rot } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { FAST_HAND_MPS } from "../../src/shop/hears";
import { RETURNS, type ShopReturn } from "../../src/shop/returns";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

// Unlike isolated hits or shop commands, all seven contacts belong to the same
// open turn. The right hand is free until the player takes his fan to check.
const reaches = [
  ["Vince", "fist", "H1.05"], ["Vince", "slap", "H1.02"], ["Vince", "slap", null],
  ["Donnie", "fist", "H1.06"], ["Donnie", "pat", "H1.09"],
  ["Sal", "fist", "H1.04"], ["Sal", "slap", "H1.01"],
] as const;

it("answers the actual wrist, leaves the same bet open, then settles and deals again (§6)", () => {
  const { engine, set, setSource } = startNight({ mode: "live", preset: "night.first", seed: 2, byHands: true, autoplay: false });
  const w = engine.world;
  const shop = set.shop.engine();
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  let lead: { start: number; travel: number; hold: number; to: Vec3; fist: boolean } | undefined;
  setSource({
    name: "scripted",
    at(tick, world) {
      const inputs = hands.at(tick, world);
      if (inputs.presses.length) throw Error("unexpected press: " + inputs.presses);
      if (lead) {
        const { start, travel, hold, to, fist } = lead;
        const k = tick - start;
        if (k < 2 * travel + hold) {
          const u = k < travel ? (k + 1) / travel : k < travel + hold ? 1 : 1 - (k - travel - hold + 1) / travel;
          const right = inputs.hands.right;
          right.wrist = { p: lerp3(right.wrist.p, to, u), q: right.wrist.q };
          right.curl = fist ? [1, 1, 1, 1, 1] : [0, 0, 0, 0, 0];
          right.pinch = 0;
        }
      }
      return inputs;
    },
  });

  const events: GameEvent[] = [];
  const spoken: SpokenLine[] = [];
  const takes: NonNullable<World["things"]["owedTaken"]>[] = [];
  const flights = new Map<number, ShopReturn>();
  const counters = new Set<number>();
  const dodges: number[] = [];
  const heard: [number, string, number][] = [];
  const view = () => w.game.view!;
  const pot = () => potOf(w.things).map(t => t.id).sort();
  const cards = () => w.things.list.filter(t => t.kind === "card" && t.owner === "You");
  const stake = () => JSON.stringify({
    step: w.game.stepNumber, pending: w.game.pending, turn: view().turn, stage: view().stage,
    call: view().toCallStacks, bet: view().betStacks, pot: view().potDollars, pieces: pot(),
    hand: view().handNumber, cards: view().seats.You.cards,
    row: cards().map(t => [t.id, t.data.rank, t.data.suit, t.data.slot, t.where, t.heldBy]),
  });
  let hitReadAt = -1;
  let soundCursor = 0;
  let deal = 0;
  let paid = false;
  const step = () => {
    engine.step(1);
    for (const e of w.game.happenings) {
      events.push(e);
      if (e.kind === "deal_done") deal++;
      if (e.kind === "hand_ended") paid = true;
    }
    spoken.push(...w.talk.started.filter(l => /^H[12]\./.test(l.lineId)));
    // owedTaken retains the last receipt, not another transfer every tick.
    const receipt = w.things.owedTaken;
    if (receipt?.kind === "fine" && receipt.tick === w.tick - 1) takes.push(receipt);
    for (const r of w.shop.returns ?? []) flights.set(r.since, r);
    const counter = w.men.Donnie.counter;
    if (counter?.man === "Donnie") counters.add(counter.since);
    if (w.shop.vinceDodged) dodges.push(w.shop.vinceDodged.tick);
    for (; soundCursor < w.sound.events.length; soundCursor++) {
      const row = w.sound.events[soundCursor];
      if (row.id === "hit.pat" && row.source === "head") hitReadAt = w.tick;
    }
  };
  const fine = config.shop.fineStacks * config.game.stackValue;
  let initial = -1;
  const contact = () => {
    expect(w.hands.autoplay).toBe(false);
    expect(w.game.pending).toMatchObject({ actor: "You", what: "turn" });
    expect(view()).toMatchObject({ stage: "before_draw", toCallStacks: 0, turn: "You" });
    expect(cards()).toHaveLength(5);
    const open = stake();
    const eyes = JSON.stringify(w.hands.head);
    const wallet = view().seats.You.dollars;
    const sal = view().seats.Sal.dollars;
    const evidence = set.shop.heardByHands();
    const first = evidence.length;
    for (const [man, act, line] of reaches) {
      const h = w.men[man].headDrawn!;
      // Sal can turn between aiming and contact. Carry the slap through
      // his cheek so the hands' solid, not just the shop's margin, stops it.
      const across = man === "Sal" && act === "slap";
      const depth = across ? h.halfM[2] * 0.5 : h.halfM[2] + 0.02;
      const to = add(h.p, rot(h.q, [0, -0.04, depth]));
      const fast = act !== "pat";
      const fist = act === "fist";
      lead = { start: w.tick, travel: across ? 16 : fast ? 8 : 40, hold: across ? 5 : fast ? 2 : 30, to, fist };
      const before = evidence.length;
      let speed = -1;
      const blocks = new Set<string>();
      for (let k = 0; k < (fist ? 400 : 560); k++) {
        step();
        if (stake() !== open || JSON.stringify(w.hands.head) !== eyes || w.hands.right.holds !== null)
          throw Error(`${w.tick} ${act} at ${man}: changed stake, turn, hand or view`);
        const block = w.hands.more.right.blockedBy;
        if (block) {
          blocks.add([block.man, block.part, block.hand].join("."));
          speed = Math.max(block.speed, speed);
        }
      }
      lead = undefined;
      expect.soft([...blocks]).toEqual([`${man}.face.${fist ? "fist" : "open"}`]);
      expect.soft(speed).toBeGreaterThan(0);
      expect.soft(speed >= FAST_HAND_MPS).toBe(fast);
      expect(evidence.slice(before)).toEqual([{ tick: expect.any(Number), by: "touch", what: act + "." + man }]);
      const tick = evidence[before].tick;
      const event = `hands.${act}.${man.toLowerCase()}`;
      const raised = shop.raisedEvents.filter(e => e.tick === tick && e.event === event);
      expect(raised).toHaveLength(line ? 1 : 0);
      if (line) expect(raised[0]).toMatchObject({ man, temperDelta: fist ? 2 : 1 });
      expect(w.shop.temper[man]).toBe(fist ? 2 : config.shop.tempers.steps);
      if (fist) expect(w.shop.ownWarning?.[man]).toEqual({ event, tick });
      if (man === "Vince" && !fist) expect(w.shop.vinceDodging).toBe(true);
      heard.push([tick, event, speed]);
    }
    expect(evidence.slice(first)).toHaveLength(reaches.length);
    expect(dodges).toEqual([heard[2][0]]);
    expect(shop.temper.vinceConfiscatedUids).toEqual([]);
    expect(w.shop.kept ?? []).toEqual([]);
    expect(view().seats.You.dollars).toBe(wallet - fine);
    expect(view().seats.Sal.dollars).toBe(sal + fine);
    expect(worthOf(potOf(w.things))).toBe(view().potStacks);
    for (const seat of ["You", "Sal"] as const) expect(worthOf(moneyOf(w.things, seat))).toBe(view().seats[seat].stacks);
    console.log("one turn", w.game.stepNumber, "pot", view().potDollars, heard);
  };

  let answered = -1;
  while (w.tick < 22_000 && deal < 2) {
    step();
    const p = w.game.pending;
    if (!hands.idle() || p?.actor !== "You" || answered === w.game.stepNumber) continue;
    if (p.what === "ante" && initial < 0)
      initial = Object.values(view().seats).reduce((s, seat) => s + seat.dollars, view().potDollars);
    if (!heard.length && view().stage === "before_draw") contact();
    if (paid && w.hands.right.holds === "fan.You") {
      hands.add([{ do: "put", hand: "right", at: [0.08, 0.448] }, { do: "rest", hand: "right" }]);
      continue;
    }
    const stacks = p.what === "ante" ? config.game.anteStacks : p.what === "turn" ? view().toCallStacks : 0;
    const steps = scriptFor(config, tablePort, w, stacks ? { do: "push_stacks", stacks }
      : p.what === "show" ? { do: "show" } : { do: "knock" }, w.hands.right.holds === "fan.You");
    answered = w.game.stepNumber;
    hands.add(steps!);
  }
  const newRow = () => cards().filter(t => t.where === "table" && t.asleep && t.data.spot === "row" && !t.data.path);
  for (let k = 0; k < 1200 && newRow().length !== 5; k++) step();
  const check = events.find(e => e.kind === "move" && e.seat === "You");
  expect(check).toMatchObject({ round: "before_draw", move: "check", dollars: 0 });
  expect(events.filter(e => e.kind === "move_refused")).toEqual([]);
  expect(events.filter(e => e.kind === "hand_shown" && e.seat === "You")).toHaveLength(1);
  expect(events.filter(e => ["deal_done", "pot_ended", "pot_pushed", "hand_ended"].includes(e.kind)).map(e => e.kind))
    .toEqual(["deal_done", "pot_ended", "pot_pushed", "hand_ended", "deal_done"]);
  const end = events.find(e => e.kind === "hand_ended")!;
  expect(Object.values(end.dollarsAfter).reduce((a, b) => a + b, 0)).toBe(initial);
  expect(view().handNumber).toBe(2);
  expect(newRow()).toHaveLength(5);
  const dealt = w.things.list.filter(t => t.kind === "card" && t.owner !== null);
  expect(dealt).toHaveLength(20);
  expect(new Set(dealt.map(t => `${t.data.rank}${t.data.suit}`)).size).toBe(20);
  expect(w.shop.vinceDodging).toBe(false);
  expect(w.men.Donnie.counter).toBeUndefined();
  expect(w.shop.returns ?? []).toEqual([]);
  console.log("resumed", check?.tick, "paid", end.tick, "new hand", w.tick, "lines", spoken.map(l => [l.lineId, l.startTick]));

  const answers = shop.raisedEvents.filter(e => e.event.startsWith("temper."));
  const spent = events.filter(e => e.kind === "money_spent");
  expect(spent).toEqual([expect.objectContaining({ what: "fine", to: "Sal", stacks: config.shop.fineStacks, dollars: fine })]);
  expect(takes).toEqual([expect.objectContaining({ spent: spent[0].tick, to: "Sal", hand: "Sal", left: 0, things: [expect.stringMatching(/^stack\.You\./)] })]);
  expect(flights.size).toBe(1);
  const [r] = flights.values();
  expect(counters).toEqual(new Set([r.since]));
  expect(r).toMatchObject({ man: "Donnie", how: "pat", impactTick: r.since + RETURNS.impactTicks });
  expect(answers.map(e => [e.event, e.tick, e.answerTo])).toEqual([
    ["temper.donnie.3", r.impactTick, { event: heard[4][1], tick: heard[4][0] }],
    ["temper.sal.3", takes[0].tick, { event: heard[6][1], tick: heard[6][0] }],
  ]);
  const reply = (speaker: ManName, id: string, tick: number) => {
    const lines = spoken.filter(l => l.lineId === id && l.speaker === speaker);
    expect(lines, id).toHaveLength(1);
    expect(lines[0].startTick).toBeGreaterThan(tick);
  };
  reaches.forEach(([man, , line], i) => { if (line) reply(man, line, heard[i][0]); });
  reply("Donnie", "H2.07", r.impactTick);
  reply("Sal", "H2.02", takes[0].tick);
  expect(spoken.filter(l => l.speaker === "Vince").map(l => l.lineId)).toEqual(["H1.05", "H1.02"]);

  // ShopEngine.step increments before asking. The sound player reads the
  // just-completed world step: worldTick - row.tick - 1 is zero on time
  // (src/sound/player.ts). Verify both stamps and the first actual read.
  const hits = w.sound.events.filter(e => e.id === "hit.slap" || e.id === "hit.pat");
  console.log("Donnie", r, "first read", hitReadAt, "hits", hits.map(e => [e.tick, e.source]), "Sal", takes);
  expect(hits.map(e => [e.tick, e.id, e.source])).toEqual([
    [heard[1][0], "hit.slap", "Vince"], [heard[4][0], "hit.pat", "Donnie"],
    [r.impactTick - 1, "hit.pat", "head"], [heard[6][0], "hit.slap", "Sal"],
  ]);
  expect(hits[2].at).toEqual(r.at);
  expect(hitReadAt).toBe(r.impactTick);
  expect(shop.sounds.filter(s => s.source === "player.shoulder")).toEqual([
    expect.objectContaining({ id: "hit.pat", tick: r.impactTick }),
  ]);
}, 120_000);
