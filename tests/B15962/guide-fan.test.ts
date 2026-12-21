import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { headsetSource } from "../../src/core/headset";
import { createRandom } from "../../src/core/random";
import { stillInputs, type Vec3 } from "../../src/core/world";
import { dist, lerp3 } from "../../src/hands/math";
import { scriptFor } from "../../src/hands/player-script";
import { scriptedHands, type ScriptStep } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID, rowCardPose } from "../../src/scenes/table";
import { cardsOf, handOf } from "../../src/scenes/table/cards";
import { insideReach, TABLE } from "../../src/scenes/table/layout";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { isFree } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { emulatedController } from "../../tools/emulator/controllers-map";
import { leaningHead } from "../lean-input";

it("misses off-side with all five at the draw, retains the guide and gathers again for free", async () => {
  const list = await readTheList();
  const night = startNight({ preset: "night.later", mode: "live", seed: 1987, byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const plan = scriptedHands(config, tablePort, createRandom(w.seed), [], { fingersOnly: true });
  const lean = leaningHead();
  let sweep = -1;
  // B15076's lateral motion, this time without splitting the fan. Only grip
  // poses and controller axes reach the game. Never write a target or hit.
  const source = headsetSource((tick, world) => {
    const a = plan.at(tick, world), i = sweep;
    const p = a.hands.left.wrist;
    if (i >= 0) {
      const wind: Vec3 = [-0.18, 1.06, 0.56], out: Vec3 = [-0.54, 1.11, 0.56];
      p.p = i < 24 ? lerp3(p.p, wind, i / 24) : i <= 32 ? lerp3(wind, out, (i - 24) / 8)
        : lerp3(out, p.p, Math.min(1, (i - 32) / 30));
      sweep++;
    }
    const left = emulatedController(a.hands.left), right = emulatedController(a.hands.right);
    if (i >= 31) left.trigger = left.squeeze = 0;
    return { head: lean(a), left: { ...left, joints: null }, right: { ...right, joints: null } };
  }, stillInputs(0, config));
  night.setSource(source);
  const mine = () => handOf(w.things, "You");
  const prompt = (what: string) => w.game.pending?.actor === "You" && w.game.pending.what === what;
  const log = () => JSON.stringify({ tick: w.tick, sweep, pending: w.game.pending, skipped: plan.skipped,
    holds: [w.hands.left.holds,w.hands.right.holds], five: mine().map(c => [c.id,c.heldBy,c.where,c.data.spot,c.p]) });
  let inspect: ((tick: number) => void) | undefined;
  const step = () => {
    const t = w.tick;
    engine.step(1);
    assert(!engine.lastInputs!.presses.length && !w.hands.presses.length && !w.hands.autoplay);
    assert(source.kinds().left === "controller" && source.kinds().right === "controller");
    inspect?.(t);
  };
  const until = (ready: () => boolean, max = 5400) => {
    while (!ready() && max-- > 0) step();
    assert(ready(), log());
  };
  const play = (...steps: ScriptStep[]) => {
    plan.add(steps); step(); until(() => plan.idle());
    assert.deepEqual(plan.skipped, []);
  };
  until(() => prompt("ante"));
  play(...scriptFor(config, tablePort, w, { do: "push_stacks", stacks: config.game.anteStacks }, false)!);
  until(() => prompt("turn"));
  play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
  play({ do: "knock", hand: "right" }, { do: "rest", hand: "right" });
  until(() => prompt("draw"));
  const start = w.tick, number = w.game.stepNumber, limit = config.clock.tickHz * config.shop.returnSeconds;
  const guide = w.things.list.find(c => c.id === "ranking_card")!;
  const five = mine(), faces = structuredClone(w.game.view!.seats.You.cards);
  const seats = ["You","Vince","Sal","Donnie"] as const;
  const ledger = () => {
    const v = w.game.view!;
    return { dollars: [...seats.map(s => v.seats[s].dollars), v.potDollars, v.totalDollars],
      stacks: [...seats.map(s => worthOf(moneyOf(w.things,s))), worthOf(potOf(w.things))] };
  };
  const funds = ledger();
  assert.deepEqual(funds, { dollars: [190,190,190,190,40,800], stacks: [19,19,19,19,4] });
  assert.equal(five.length, 5);
  assert(guide && guide.heldBy === null && guide.where === "table");
  const gathered = () => w.hands.left.holds === FAN_ID && five.every(c => c.heldBy === "left" && c.data.spot === "fan");
  assert(gathered(), log());
  const packet = five.map((card,slot) => ({ card, id: card.id, slot, row: rowCardPose("You",slot,false).p,
    launch: -1, edge: -1, reach: -1, path: -1, pass: "", home: -1, mm: -1 }));
  const sounds: [number,string,string | null,boolean][] = [], contacts: unknown[] = [];
  let picked = -1, heldTicks = 0, retryGrip = false, again = -1;
  const receipt = () => JSON.stringify({ start, limit, list: list.said, seats, funds, final: ledger(), faces,
    picked, heldTicks, again, sounds, contacts, hands: [w.hands.left.holds,w.hands.right.holds],
    packet: packet.map(({card,row,...r}) => r), pending: w.game.pending, tick: w.tick });
  inspect = t => {
    assert(prompt("draw") && w.game.stepNumber === number && !w.hands.reading.length, log());
    assert(!w.hands.moves.some(m => m.do !== "thing") && !w.game.happenings.some(e =>
      ["money_spent","move","move_refused","cards_swapped","ante_paid","keys_staked","hand_ended"].includes(e.kind)), log());
    assert.deepEqual(ledger(), funds);
    assert.deepEqual(w.game.view!.seats.You.cards, faces);
    const deck = cardsOf(w.things), own = mine();
    assert(deck.length === 52 && new Set(deck.map(c => c.id)).size === 52 &&
      new Set(deck.map(c => c.data.rank + ":" + c.data.suit)).size === 52 && own.length === 5);
    assert(w.things.list.filter(o => o.id === guide.id).length === 1 && w.things.list.includes(guide));
    if (picked < 0 && w.hands.right.holds === guide.id) picked = t;
    if (picked >= 0) {
      assert(guide.heldBy === "right" && guide.where === "hand" && !guide.data.path && w.hands.right.holds === guide.id, log());
      heldTicks++;
    }
    for (const e of w.sound.events) if (e.tick === t && e.action === "play" &&
      ["card.ranking","cards.floor","cards.pickup","cards.slide","cards.toss","hit.body"].includes(e.id))
      sounds.push([t,e.id,e.source,!!e.silent]);
    for (const r of packet) {
      const c = r.card;
      assert(own[r.slot] === c && c.id === r.id && c.owner === "You" && c.data.slot === r.slot &&
        c.data.rank === faces[r.slot].rank && c.data.suit === faces[r.slot].suit);
      for (const e of w.things.happened) if (e.id === r.id && ["landed","came_back","hit"].includes(e.what)) {
        contacts.push([t,e.id,e.what,e.on]);
        assert(e.what !== "came_back" && !(e.what === "hit" && ["Sal","Vince","Donnie"].includes(e.on)) &&
          !(e.what === "landed" && e.on === "floor"), receipt());
      }
      if (r.launch < 0 && w.things.cardThrows?.some(f => f.id === c.id && f.held === FAN_ID)) r.launch = t;
      if (r.launch < 0) continue;
      if (isFree(c)) {
        if (r.edge < 0 && Math.hypot(c.p[0],c.p[2]) > TABLE.radius) r.edge = t;
        if (r.reach < 0 && !insideReach([c.p[0],c.p[2]])) r.reach = t;
      }
      if (c.data.path && r.path < 0) r.path = t;
      // passMan describes a guided way home, not a body strike.
      if (c.data.passMan) r.pass = String(c.data.passMan);
      const mm = 1000 * dist(c.p,r.row);
      const home = isFree(c) && c.where === "table" && c.asleep && c.data.spot === "row" &&
        c.data.faceUp === false && mm <= config.hands.checks.returnToleranceMm;
      if (home && r.home < 0) { r.home = t; r.mm = mm; }
      if (!retryGrip) assert(c.heldBy === null && (r.home < 0 || home), receipt());
    }
    if (retryGrip && gathered() && again < 0) again = t;
  };
  try {
    play({ do: "take", hand: "right", thing: guide.id }, { do: "look", hand: "right" });
    assert(picked >= start && gathered(), log());
    sweep = 0;
    until(() => sweep >= 64 && packet.every(r => r.home >= 0), limit + 65);
    play({ do: "drop", hand: "left" }, { do: "rest", hand: "left" });
    assert(!w.things.cardThrows?.length && !w.hands.left.holds);
    for (const r of packet) assert(r.launch > picked && r.edge >= r.launch && r.path > r.edge &&
      r.home > r.path && r.home - r.launch <= limit, receipt());
    sweep = -1;
    retryGrip = true;
    play({ do: "take", hand: "left", thing: FAN_ID }, { do: "look", hand: "left" });
    for (let i = 0; i < 30; i++) { step(); assert(gathered(), log()); }
    assert(again > Math.max(...packet.map(r => r.home)) && heldTicks === w.tick - picked);
    assert(!night.set.shop.dispatchedEvents().some(d => /^hands\.(cards|throw|cash)\./.test(d.event)));
    assert.deepEqual(sounds.filter(([,id,src]) => id === "hit.body" || id === "cards.floor" ||
      id === "card.ranking" || src === "seat:You" || src?.startsWith("hand:")), [
        [picked,"card.ranking","thing:ranking_card",false],
        [again,"cards.pickup","hand:left",false],
      ]);
  } finally { console.log(receipt()); }
}, 60_000);
