// Addendum 001 §§5, 8–9. Production *action* presses as in a shop gag,
// never a thing_done, a line, a temper event or a completion supplied by us.
// Scripted targets (including catches and the bull) are not measured aim.
import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type SpokenLine, type Vec3 } from "../../src/core/world";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { sub } from "../../src/hands/math";
import { mouseHands } from "../../src/hands/sources/mouse";
import { tablePort } from "../../src/hands/table-port";
import { FAN_ID } from "../../src/scenes/table/queries";
import { pokerKeys } from "../../src/hands/shortcuts";
import { cardsOf } from "../../src/scenes/table/cards";
import { moneyOf, worthOf } from "../../src/scenes/table/money";
import { MEN_NAMES, type ShopItemId } from "../../src/shop/catalog";
import { handsPress, usePress } from "../../src/shop/gags";
import { KEPT } from "../../src/shop/kept";
import { readTheList } from "../../src/sound/testing/listread";
import { SHOP_EVENT } from "../../src/talk/data";
import { replyWaits } from "../shop-replies/waits";

beforeAll(async () => { await readTheList(); });

function seat(mouse?: ReturnType<typeof mouseHands>) {
  const n = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const w = n.engine.world, shop = n.set.shop, keys = pokerKeys(), replies = replyWaits(n);
  const events = n.set.game.night()!.events;
  const lines: SpokenLine[] = [];
  const sent: string[] = [];
  const seen = shop.dispatchedEvents();
  const answers = (name: string) => seen.filter(e => e.event === name);
  const receipt = () => JSON.stringify({ tick: w.tick, turn: w.game.pending, temper: w.shop.temper,
    orders: w.shop.bought.map(b => b.item), sent, events: seen.map(e => [e.event, e.dispatchedTick]),
    lines: lines.map(l => l.lineId), refused: shop.refusedPresses() });
  let input: string | undefined;
  n.setSource({ name: mouse ? "mouse" : "scripted", at(tick, world) {
    const frame = mouse ? mouse.at(tick, world) : stillInputs(tick, config);
    if (input) frame.presses.push(input);
    return frame;
  } });
  const step = (press?: string) => {
    input = press;
    if (press) sent.push(press);
    n.engine.step(1);
    replies.sample();
    for (const l of w.talk.started) if (l.what === "line") lines.push(l);
    if (w.game.happenings.some(e => e.kind === "move_refused")) throw Error(receipt());
  };
  const until = (done: () => boolean) => {
    for (let i = 0; !done() && !w.game.over && i < 10000; i++) step();
    if (!done()) throw Error(receipt());
  };
  const pressKey = (key: string) => {
    const press = keys.press(w, key);
    if (!press) throw Error(receipt());
    step(press);
  };
  const buy = (...items: ShopItemId[]) => {
    const before = w.shop.bought.length;
    for (const id of items) step("shop.buy:" + id);
    until(() => w.shop.bought.length === before + items.length && !w.shop.serve);
    expect(w.shop.bought.slice(before).map(b => b.item)).toEqual(items);
  };
  const turn = () => {
    pressKey("a");
    until(() => w.game.pending?.what === "turn" && w.game.pending.actor === "You");
  };
  const act = (press: string, ...names: string[]) => {
    const tick = w.tick;
    step(press);
    for (const name of names) expect(seen.some(e => e.event === name && e.dispatchedTick === tick), receipt()).toBe(true);
    return tick;
  };
  const line = (name: string) => lines.find(l => l.momentId === SHOP_EVENT.get(name)!.moment &&
    l.setOffTick === answers(name)[0]?.dispatchedTick);
  const finish = (name: string, unmet?: string) => {
    // Observe through delivery and the real queue, not a guessed line length.
    until(() => seen.every(e => e.givenTick !== null && !n.set.talk.talk()!.talk.shopMomentPending(e.event, e.dispatchedTick)));
    replies.report((mouse ? "mouse/" : "script/") + name);
    for (const e of seen) {
      // A sale can give way to using that thing. Short funds and the
      // repeat-order remark aren't attached to one such item.
      const sale = e.event.startsWith("buy.") && !["buy.short", "buy.again"].includes(e.event);
      if (!e.moment || sale) continue;
      const own = lines.filter(l => l.momentId === e.moment && l.setOffTick === e.dispatchedTick);
      expect(own.length > 0, e.event).toBe(e.event !== unmet);
    }
    expect(shop.refusedPresses()).toEqual([]);
    expect(cardsOf(w.things)).toHaveLength(52);
    const gh = lines.map(l => l.lineId).filter(id => /^[GH]/.test(id));
    expect(new Set(gh).size).toBe(gh.length);
  };
  until(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
  return { w, step, events, seen, answers, receipt, until, pressKey, buy, turn, act, line, finish };
}

it("walks all three tempers, then plays out this hand and the undisturbed cooling hands", () => {
  const { w, events, seen, answers, receipt, until, pressKey, buy, turn, act, line, finish } = seat();
  const levels = () => MEN_NAMES.map(m => w.shop.temper[m]);
  expect(levels()).toEqual([0, 0, 0]);
  buy("camera");
  const { uid } = w.shop.bought[0];
  turn();
  const open = w.game.stepNumber, v = w.game.view!;
  const you = v.seats.You.stacks, sal = v.seats.Sal.stacks;
  for (const man of MEN_NAMES) act(handsPress({ kind: "slap", man }), "hands.slap." + man.toLowerCase());
  expect(levels()).toEqual([1, 1, 1]);
  until(() => MEN_NAMES.every(m => line("hands.slap." + m.toLowerCase())));
  // The cutter has no words. That makes the step-two warning a separate event.
  for (const man of MEN_NAMES) {
    const m = man.toLowerCase();
    act(handsPress({ kind: "cigar_cutter", man }), "hands.cutter." + m, "temper." + m + ".2");
  }
  expect(levels()).toEqual([2, 2, 2]);
  until(() => MEN_NAMES.every(m => line("temper." + m.toLowerCase() + ".2")));
  for (const man of MEN_NAMES) {
    const warning = line("temper." + man.toLowerCase() + ".2")!;
    expect(warning.speaker).toBe(man);
    expect(warning.lineId).toBe({ Sal: "H2.01", Vince: "H2.04", Donnie: "H2.06" }[man]);
  }
  const final = {
    Sal: ["hands.pat.sal", handsPress({ kind: "pat", man: "Sal" })],
    Vince: ["use.camera.shot.vince", usePress({ item: "camera", kind: "snap", centerMan: "Vince" })],
    Donnie: ["hands.pat.donnie", handsPress({ kind: "pat", man: "Donnie" })],
  };
  // Wait for each completed response; an announced action alone is not enough.
  for (const man of MEN_NAMES) {
    const [name, press] = final[man], answer = "temper." + man.toLowerCase() + ".3";
    const tick = act(press, name);
    let impact = -1, take = -1;
    until(() => {
      if (w.shop.returns?.[0]?.how === "pat") impact = w.shop.returns[0].impactTick;
      if (w.things.owedTaken?.kind === "fine") take = w.things.owedTaken.tick;
      return !!line(answer);
    });
    const done = answers(answer)[0];
    expect(done.answerTo).toEqual({ event: name, tick });
    expect(done.dispatchedTick).toBeGreaterThanOrEqual(line(name)!.endTick);
    expect(line(answer)!.lineId).toBe({ Sal: "H2.02", Vince: "H2.05", Donnie: "H2.07" }[man]);
    expect(line(answer)!.startTick).toBeGreaterThan(done.dispatchedTick);
    if (man === "Sal") expect(take).toBe(done.dispatchedTick);
    if (man === "Donnie") expect(impact).toBe(done.dispatchedTick);
    if (man === "Vince") expect(w.shop.kept).toMatchObject([{ id: uid, away: true, since: done.dispatchedTick - KEPT.catchTicks }]);
  }
  expect(seen.filter(e => e.event.startsWith("temper."))).toHaveLength(6);
  expect(levels()).toEqual([3, 3, 3]);
  expect(w.shop.kept).toMatchObject([{ id: uid, away: true }]);
  expect(w.game.stepNumber).toBe(open);
  expect(events.filter(e => e.kind === "money_spent").map(e => [e.to, e.what, e.stacks]))
    .toEqual([["house", "camera", 4], ["Sal", "fine", config.shop.fineStacks]]);
  for (const [seat, stacks] of [["You", you - config.shop.fineStacks], ["Sal", sal + config.shop.fineStacks]] as const) {
    expect(w.game.view!.seats[seat].stacks).toBe(stacks);
    expect(worthOf(moneyOf(w.things, seat))).toBe(stacks);
  }
  // Fold using the game's normal shortcut. The other seats still play to the payout.
  const cooling: number[][] = [];
  for (let h = 0; h <= config.shop.tempers.steps * config.shop.tempers.coolAfterHands; h++) {
    if (h) {
      until(() => w.game.pending?.what === "ante" && w.game.pending.actor === "You");
      turn();
    }
    pressKey("x");
    until(() => w.game.happenings.some(e => e.kind === "hand_ended"));
    cooling.push(levels());
    expect(levels(), receipt()).toEqual(MEN_NAMES.map(() => config.shop.tempers.steps - Math.floor(h / config.shop.tempers.coolAfterHands)));
  }
  expect(w.shop.kept ?? []).toEqual([]);
  expect(w.things.list.find(t => t.id === uid)!.where).not.toBe("away");
  expect(events.filter(e => e.kind === "pot_pushed")).toHaveLength(cooling.length);
  console.log("COOL", JSON.stringify({ cooling, h2: seen.filter(e => e.event.startsWith("temper.")).map(e => [e.event, e.dispatchedTick, line(e.event)?.lineId, line(e.event)?.startTick]) }));
  finish("cooling");
});

// Cash is a physical flight, not a scripted throw_cash (which names a
// gesture but cannot transfer a stack). The cards have a shared C10 moment:
// one night per recipient so a prior answer cannot suppress the next.
it.each(MEN_NAMES)("mouse: give %s a stack before the ante, then throw the fan on the open turn", man => {
  const { from, aim } = gameViews["room.v1"];
  const mouse = mouseHands(config, tablePort, { aspect: 16 / 9, fovDegrees: eyesFovDegrees(config, 16 / 9), ahead: sub(aim, from) });
  const { w, step, until, answers, turn, line, events, finish } = seat(mouse);
  const frames = (count: number) => { for (let i = 0; i < count; i++) step(); };
  let x = 0, y = -.2;
  const point = (p: Vec3) => {
    const [a, b] = mouse.screenOf(p)!, x0 = x, y0 = y;
    for (let i = 1; i <= 28; i++) {
      x = x0 + (a - x0) * i / 28;
      y = y0 + (b - y0) * i / 28;
      mouse.push(w.tick, { type: "move", x, y });
      step();
    }
    frames(18);
  };
  const toss = (id: string, p: Vec3, kind: string) => {
    const prompt = w.game.stepNumber, name = "hands." + kind + "." + man.toLowerCase();
    point(p);
    mouse.push(w.tick, { type: "down" });
    frames(90);
    expect(w.hands[mouse.active()].holds).toBe(id);
    point(w.men[man].headDrawn!.p);
    for (const down of [true, false]) mouse.push(w.tick, { type: "key", code: "KeyT", shift: true, down });
    mouse.push(w.tick, { type: "up" });
    until(() => answers(name).length > 0 && (!SHOP_EVENT.get(name)!.moment || !!line(name)));
    expect(w.game.stepNumber).toBe(prompt);
    expect(answers(name)).toHaveLength(1);
  };
  frames(120);
  const stack = moneyOf(w.things, "You").filter(t => t.kind === "stack").sort((a, b) => b.p[1] - a.p[1])[0];
  const before = w.game.view!.seats[man].stacks;
  toss(stack.id, stack.p, "cash");
  until(() => worthOf(moneyOf(w.things, man)) === before + 1);
  expect(events.filter(e => e.kind === "money_spent")).toMatchObject([{ to: man, stacks: 1, what: "hands.cash:" + stack.id }]);
  expect(w.shop.temper[man]).toBe(0);
  turn();
  frames(120);
  toss(FAN_ID, tablePort.shape(w, tablePort.playerCards(w)[2].id)!.p, "cards");
  expect(w.shop.temper[man]).toBe(1);
  until(() => cardsOf(w.things).filter(t => t.owner === "You" && t.data.spot === "row" && t.asleep).length === 5);
  finish("cash-then-fan/" + man);
});

it.each(["personal", "piles"] as const)("grabs during an open turn: %s", which => {
  const { w, turn, act, finish } = seat();
  turn();
  const personal = { Sal: "cigar", Vince: "toothpick", Donnie: "chain" } as const;
  const prompt = w.game.stepNumber;
  for (const man of MEN_NAMES) {
    const targets = which === "personal" ? [personal[man], "glass"] as const : ["cards", "money"] as const;
    for (const thing of targets) act(handsPress({ kind: "grab", man, thing }), "hands.grab." + thing + "." + man.toLowerCase());
    expect(w.shop.temper[man]).toBe(2);
  }
  finish(which);
  expect(w.game.stepNumber).toBe(prompt);
});

it("owes a warning in the man's own voice when his second act has words", () => {
  const { w, act, finish, answers, line } = seat();
  act(handsPress({ kind: "head_pat", man: "Sal" }), "hands.head.sal");
  act(handsPress({ kind: "pat", man: "Vince" }), "hands.pat.vince");
  const tick = act(handsPress({ kind: "grab", man: "Vince", thing: "jacket" }), "hands.jacket.vince");
  act(handsPress({ kind: "fist", man: "Donnie" }), "hands.fist.donnie");
  expect(w.shop.ownWarning?.Vince).toEqual({ event: "hands.jacket.vince", tick });
  finish("own-warning");
  expect(answers("temper.vince.2")).toEqual([]);
  expect(line("hands.jacket.vince")!.setOffTick).toBe(tick);
});

it("uses the delivered ball and darts, with the men's catches distinct from Sal's hit", () => {
  const { buy, act, until, line, finish } = seat();
  buy("ball", "darts");
  act(usePress({ item: "darts", kind: "throw_board", bullseye: true }), "use.darts.bull");
  for (const man of ["Vince", "Donnie"] as const) {
    const name = "use.ball.catch." + man.toLowerCase();
    act(usePress({ item: "ball", kind: "throw_at_man", man, freeHandInReach: true }), name);
    until(() => !!line(name));
  }
  act(usePress({ item: "ball", kind: "throw_at_man", man: "Sal", hitHead: true }), "use.ball.head.sal");
  finish("ball-and-darts");
});

it("distinguishes the common fire exchange and three men's answers on the very same tick", () => {
  const { buy, act, step, finish, line } = seat();
  buy("firecrackers", "hairspray");
  act(usePress({ item: "firecrackers", kind: "light_string" }), "use.firecrackers.string");
  step(usePress({ item: "lighter", kind: "flick" }));
  const names = ["use.hairspray.fire", ...MEN_NAMES.map(m => "use.hairspray.fire." + m.toLowerCase())];
  const tick = act(usePress({ item: "hairspray", kind: "spray_through_flame", men: [...MEN_NAMES] }), ...names);
  finish("fire");
  for (const name of names) expect(line(name)?.setOffTick, name).toBe(tick);
});

it("distinguishes Sal's bald scalp from wordless skin contact on all three men", () => {
  const { buy, act, step, finish } = seat();
  buy("clippers");
  step(usePress({ item: "clippers", kind: "switch_on" }));
  act(usePress({ item: "clippers", kind: "cut", man: "Sal", zone: "bald" }), "use.clippers.bald.sal");
  for (const man of MEN_NAMES)
    act(usePress({ item: "clippers", kind: "cut", man, zone: "skin" }), "use.clippers.skin." + man.toLowerCase());
  step(usePress({ item: "clippers", kind: "switch_off" }));
  finish("skin");
});

it("cuts and restores both neighbours' hair and cuts Sal's new growth", () => {
  const { w, buy, step, act, finish, line, until } = seat();
  buy("clippers", "tonic");
  step(usePress({ item: "clippers", kind: "switch_on" }));
  act(usePress({ item: "clippers", kind: "cut", man: "Donnie", zone: "mustache" }), "use.clippers.mustache.donnie");
  act(usePress({ item: "clippers", kind: "cut", man: "Vince", zone: "hair" }), "use.clippers.hair.vince");
  expect(w.shop.hair).toMatchObject({ donnieMustacheWhole: false, vinceHairCut: true, salBald: true });
  step(usePress({ item: "clippers", kind: "switch_off" }));
  step(usePress({ item: "tonic", kind: "open" }));
  for (const man of MEN_NAMES) {
    const name = "use.tonic.grow." + man.toLowerCase();
    act(usePress({ item: "tonic", kind: "shake_on_man", man }), name);
    until(() => !!line(name));
    act(handsPress({ kind: "hair_ruffle", man }), "hands.hair." + man.toLowerCase());
  }
  step(usePress({ item: "clippers", kind: "switch_on" }));
  act(usePress({ item: "clippers", kind: "cut", man: "Sal", zone: "newhair" }), "use.clippers.newhair.sal");
  expect(w.shop.hair).toMatchObject({ donnieMustacheWhole: true, vinceHairCut: false, salNewHairCut: true });
  step(usePress({ item: "clippers", kind: "switch_off" }));
  finish("regrow");
});

it("the second tonic finds hair and Sal's bald-only spray line has lost its condition", () => {
  const { buy, act, step, line, until, finish, answers } = seat();
  buy("tonic", "hairspray");
  const pour = usePress({ item: "tonic", kind: "shake_on_man", man: "Sal" });
  step(usePress({ item: "tonic", kind: "open" }));
  act(pour, "use.tonic.grow.sal");
  until(() => !!line("use.tonic.grow.sal"));
  act(pour, "use.tonic.nothing.sal");
  act(usePress({ item: "hairspray", kind: "spray", men: ["Sal"] }), "use.hairspray.spray.sal");
  finish("needs", "use.hairspray.spray.sal");
  expect(line("use.hairspray.spray.sal")).toBeUndefined();
  expect(answers("temper.sal.2")).toHaveLength(1);
});

it("a repeat delivery followed by an unaffordable order spends only the delivered prices", () => {
  const { w, buy, step, until, events, answers, finish } = seat();
  buy("boombox", "camera", "extinguisher", "tonic", "tonic");
  expect(w.game.view!.seats.You.dollars).toBe(10);
  expect(answers("buy.again")).toHaveLength(1);
  step("shop.buy:clippers");
  until(() => answers("buy.short").length === 1);
  finish("short");
  expect(events.filter(e => e.kind === "money_spent").map(e => e.dollars)).toEqual([50, 40, 40, 30, 30]);
  expect(w.game.view!.seats.You.dollars).toBe(10);
});
