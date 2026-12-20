import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Thing } from "../../src/core/world";
import { pokerKeys, readShortcut } from "../../src/hands/shortcuts";
import { qAxis } from "../../src/scenes/table/kinds";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { layAt } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

// As in men.keyfloor.rollnight, place one loose stack on the floor at a
// genuine decision that needs a roll too. No game, payment or hand mocks.
it("B while hidden-return cash is away and at touchdown cannot queue or break the roll; fresh B at +1 can", async () => {
  await readTheList();
  const night = startNight({ preset:"night.first",seed:96,mode:"live",byHands:true,autoplay:false });
  const { engine } = night, w = engine.world;
  const keys = pokerKeys(), queue: string[] = [];
  const choices: Record<string,string> = { ante:"a",turn:"b",draw:"d",show:"s" };
  let asked = -1, price = 0, cash: Thing | undefined, turn = false;
  night.setSource({ name:"keys", at(tick) {
    const input = stillInputs(tick,config);
    if (turn) input.head.q = qAxis([0,1,0],-Math.PI/2);
    input.presses.push(...queue.splice(0));
    return input;
  }});
  while (w.tick < 30000) {
    const pending = w.game.pending;
    if (pending?.actor === "You" && w.game.stepNumber !== asked) {
      const press = keys.press(w,choices[pending.what] ?? "");
      if (press) {
        const move = readShortcut(w,press,config.game.anteStacks);
        const mine = moneyOf(w.things,"You"), loose = mine.filter(t=>t.kind==="stack");
        if (pending.what==="turn" && move?.do==="push_stacks" && move.stacks>1 &&
            loose.length===1 && mine.some(t=>t.kind==="roll")) {
          price = move.stacks;
          cash = loose[0];
          break;
        }
        queue.push(press);
        asked = w.game.stepNumber;
      }
    }
    engine.step(1);
  }
  if (!cash) throw Error("No qualifying payment");
  expect(cash.id).toBe("stack.You.1");
  const start = w.tick, bank = w.game.view!.seats.You.stacks, pot = w.game.view!.potStacks;
  layAt(w.things,cash,-.4,1.64,cash.q);
  const rows = [];
  for (let i = 0; i < 33; i++) {
    turn = i >= 30;
    if (i===0 || i===30 || i===31) {
      const press = keys.press(w,"b");
      if (!press) throw Error("Missing B prompt");
      queue.push(press);
    }
    const tick = w.tick;
    engine.step(1);
    const payments = w.hands.moves.filter(m=>m.do==="push_stacks").length;
    const breaks = w.game.happenings.filter(e=>e.kind==="roll_broken").length;
    const receipts = w.things.happened.filter(e=>e.id===cash!.id && e.what==="landed" && e.speed===0).length;
    if (!i || i>=29) rows.push({tick,where:cash.where,payments,breaks,receipts});
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    expect([payments,breaks,receipts]).toEqual([+(i===31),+(i===31),+(i===30)]);
    if (i <= 30) expect(cash.where).toBe(i===30?"table":"floor");
    const paid = i>=31?price:0;
    expect([w.game.view!.seats.You.stacks,worthOf(moneyOf(w.things,"You"))]).toEqual([bank-paid,bank-paid]);
    expect([w.game.view!.potStacks,worthOf(potOf(w.things))]).toEqual([pot+paid,pot+paid]);
  }
  console.log("PAY18",JSON.stringify({start,bank,pot,price,rows}));
},120000);
