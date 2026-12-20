import { beforeAll, expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import { stillInputs, type Thing } from "../../src/core/world";
import { pokerKeys, readShortcut } from "../../src/hands/shortcuts";
import { scriptedHands } from "../../src/hands/sources/scripted";
import { tablePort } from "../../src/hands/table-port";
import { pathEnd } from "../../src/scenes/table/cards";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { makeThing } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

const choices: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s" };

// Start a new night for each keydown, without polling or retrying. The stack is
// thrown by hand. Only the roll's initial floor placement is synthetic.
it.each([
  ["stack", -1], ["stack", 0], ["stack", 1], ["roll", 0], ["roll", 1],
] as const)("prices B at input for a returning %s, offset %i from the last flight tick", (kind, offset) => {
  const night = startNight({ preset: "night.first", seed: 96, mode: "live", byHands: true, autoplay: false });
  const { engine } = night, w = engine.world;
  const hands = scriptedHands(config, tablePort, engine.ctx.random, []);
  const keys = pokerKeys(), queue: string[] = [];
  let cash: Thing | undefined, asked = -1, price = 0;
  night.setSource({ name: "scripted", at(t, world) {
    const pose = hands.at(t, world);
    const input = cash ? pose : stillInputs(t, config);
    input.presses.push(...queue.splice(0));
    return input;
  } });
  while (!cash && w.tick < 30000) {
    const p = w.game.pending;
    if (p?.actor === "You" && w.game.stepNumber !== asked) {
      const key = keys.press(w, choices[p.what] ?? "");
      if (key) {
        const move = readShortcut(w, key, config.game.anteStacks);
        const mine = moneyOf(w.things, "You").filter(t => t.data.spot === "pile");
        const loose = mine.filter(t => t.kind === "stack");
        if (p.what === "turn" && move?.do === "push_stacks" && move.stacks > loose.length &&
            loose.length === 1 && mine.some(t => t.kind === "roll")) {
          price = move.stacks;
          cash = mine.find(t => t.kind === kind);
          break;
        }
        queue.push(key);
        asked = w.game.stepNumber;
      }
    }
    engine.step(1);
  }
  if (!cash) throw Error("No turn needing one loose stack and a roll");
  const before = w.game.view!, step = w.game.stepNumber;
  expect(before.handNumber).toBe(2);
  expect(cash.id).toBe(kind === "stack" ? "stack.You.1" : "roll.You.0");
  const bank = before.seats.You.stacks, pot = before.potStacks;
  if (kind === "stack") {
    hands.add([{ do: "take", hand: "right", thing: cash.id },
      { do: "toss", hand: "right", toward: [1.4, 0.9] }, { do: "rest", hand: "right" }]);
  } else {
    cash.where = "floor";
    cash.p = [1.6, 0.003, 0.96];
    cash.v = [0, 0, 0];
    cash.asleep = false;
  }
  let held = -1, end = Infinity, pushes = 0, breaks = 0;
  const start = w.tick;
  while (w.tick < start + 1200 && w.tick < end + 30) {
    const t = w.tick;
    if (held < 0 && cash.heldBy === "right") held = t;
    if (!Number.isFinite(end) && cash.where === "man" && cash.data.path) end = pathEnd(cash);
    if (t === end + offset) {
      expect([cash.where, cash.data.path === true]).toEqual(offset > 0 ? ["table", false] : ["air", true]);
      const press = keys.press(w, "b");
      if (!press) throw Error("Turn lost before keydown");
      queue.push(press);
    }
    engine.step(1);
    if (t === end) {
      expect(w.things.happened).toContainEqual(expect.objectContaining({ what: "landed", id: cash.id }));
      expect(cash.where).toBe("table");
    }
    if (t < end - 1) continue;
    pushes += w.hands.moves.filter(m => m.do === "push_stacks").length;
    breaks += w.game.happenings.filter(h => h.kind === "roll_broken").length;
    const paid = offset > 0 && t >= end + offset ? 1 : 0;
    expect({ pushes, breaks }, "payment on tick " + t).toEqual({ pushes: paid, breaks: paid });
    expect(w.hands.more.reader.afterChange).toBeUndefined();
    const v = w.game.view!;
    expect(v.handNumber).toBe(before.handNumber);
    if (!paid) expect(w.game.stepNumber).toBe(step);
    const left = bank - paid * price, middle = pot + paid * price;
    expect([v.seats.You.stacks, worthOf(moneyOf(w.things, "You"))]).toEqual([left, left]);
    expect([v.potStacks, worthOf(potOf(w.things))]).toEqual([middle, middle]);
  }
  expect(hands.skipped).toEqual([]);
  if (kind === "stack") expect(held).toBeGreaterThan(start);
  expect(end, JSON.stringify({ where: cash.where, at: cash.p, spot: cash.data.spot })).toBeLessThan(Infinity);
  expect(w.tick).toBe(end + 30);
  console.log({ id: cash.id, held, end, offset, pushes, breaks, bank, pot, price });
}, 120_000);

it("attributes a landing only to the needed piece and not ordinary change", () => {
  const { engine } = startNight({ preset: "night.first", seed: 96, mode: "live", byHands: true, autoplay: false });
  const w = engine.world;
  // Port fixture only: an isolated payment of one loose stack or that stack plus a roll.
  const things = { ...w.things, list: [] as Thing[] };
  const stack = makeThing(things, "stack", [0, 0.74, 0.3], { owner: "You", data: { spot: "pile" } });
  const roll = makeThing(things, "roll", [0.1, 0.74, 0.3], { owner: "You", data: { spot: "pile" } });
  const away = (id: string, price: number) => {
    things.happened = [{ what: "landed", id, speed: 0, on: "felt", at: [0, 0.74, 0.3] }];
    return tablePort.keyPaymentAway!({ ...w, things }, price);
  };
  expect(away("other", 2)).toBe(false);
  expect(away(roll.id, 1)).toBe(false);
  expect(away(roll.id, 2)).toBe(true);
  expect(away(stack.id, 1)).toBe(true);
  Object.assign(stack.data, { mvKind: "change_out", mvSeat: config.game.dealer, brokeAt: w.tick, mvFromHand: true });
  expect(away(stack.id, 1)).toBe(false);
});
