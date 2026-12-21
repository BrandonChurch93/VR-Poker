import assert from "node:assert/strict";
import { it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs } from "../../src/core/world";
import { cardsOf, stepPaths } from "../../src/scenes/table/cards";
import { FAN_ID, hold, stepCardThrows } from "../../src/scenes/table/queries";
import { TABLE } from "../../src/scenes/table/layout";
import { measure } from "./measure";

// Construct geometry at the miss boundary only. Not proof of an input or a night.
function fixture(man: "Vince" | "Donnie", count: number) {
  const { engine } = startNight({ preset: "night.first", seed: 799, autoplay: false });
  const { ctx, world: w } = engine;
  const puppet = engine.systems.find(m => m.name === man.toLowerCase())!;
  w.game.pending = { actor: "You", what: "draw" };
  w.tick = 81;
  const s = w.men[man];
  s.nextBusinessAt = 900;
  const own = cardsOf(w.things).slice(0,5);
  const packet = own.slice(0,count);
  const sign = man === "Vince" ? 1 : -1;
  own.forEach((o,i) => {
    o.owner = "You";
    Object.assign(o.data,{seat:"You",slot:i,spot:"loose",path:false});
    o.where = i < count ? "air" : "hand";
    o.heldBy = i < count ? null : "right";
    o.p = [sign * (-1.03 - 0.02*i), TABLE.feltY, sign * (0.31 + 0.03*i)];
  });
  w.things.cardThrows = packet.map(o => ({id:o.id,held:FAN_ID,tick:w.tick-16}));
  const begin = () => stepCardThrows(w.things,w.tick,ctx.clock,w);
  const step = () => {
    puppet.step(w,stillInputs(w.tick,config),w.tick,ctx);
    w.tick++;
  };
  return {w,s,begin,step,packet,own};
}

it("keeps ordinary paths on a busy seat, wrong side, short clock, hold or single pinch", () => {
  for (const why of ["busy","wrong","budget","gripped","pinch","turn","line"]) {
    const {w,s,begin,packet} = fixture("Vince",3);
    if (why === "busy") s.action = "sip";
    if (why === "wrong") packet[0].p[2] = -0.3;
    if (why === "budget") w.things.cardThrows!.forEach(h => h.tick -= 113);
    if (why === "gripped") { packet[0].heldBy = "left"; packet[0].where = "hand"; }
    if (why === "pinch") w.things.cardThrows!.forEach(h => h.held = h.id);
    if (why === "turn") w.game.pending = { actor:"Vince",what:"turn" };
    if (why === "line") s.lineId = "test";
    begin();
    assert(packet.every(o => o.data.passK === undefined && (o.heldBy || o.data.homeN)), why);
  }
});

it("a new grip cancels the pass without changing that card into a return", () => {
  const {w,s,begin,step,packet} = fixture("Vince",1);
  begin(); step();
  assert(s.handback);
  const o = packet[0];
  assert(hold(w.things,o.id,"left",stillInputs(w.tick,config).hands.left.wrist));
  stepPaths(w.things,w.tick); step();
  assert(!s.handback && o.heldBy === "left" && !o.data.path && !o.data.passMan);
});

for (const [man,count] of [["Vince",3],["Donnie",5]] as const)
  it("a different packet passes the physical index pad of " + man, async () => {
    const {w,s,begin,step,packet,own} = fixture(man,count);
    const check = await measure(man);
    const held = JSON.stringify(own.slice(count));
    begin();
    for (let i = 0; i < 150; i++) {
      if (i) stepPaths(w.things,w.tick);
      step();
      check.sample(w,packet);
    }
    check.finish(packet);
    assert.equal(JSON.stringify(own.slice(count)),held);
    assert(!s.handback && packet.every(o => !o.data.passMan && !o.data.path && o.where === "table"));
  },60000);
