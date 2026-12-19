// A KEY PAYS FROM THE TABLE, at the reader (the lead's B12109, Dec 18, 2026; men_builder). The bench of
// tests/hands.shortcuts.test.ts: the real reader (hands/moves.ts), the real port (hands/table-port.ts) and the
// real game, with no table system; the things are MADE and placed for one press. A direct negative, no night and
// no clock: one row is one fresh bench, one key, and what the reader told the game on that tick.
//   - A (the ante, a real prompt): his stacks and his roll lying, on the floor, with a man, in the air, in his hand.
//   - Y (the stake's prompt, set as tests/hands.shortcuts.test.ts sets one): the keys in the same places, and
//     past the line in his hand and let go. The lead's B12119: "A Y shortcut must NOT bet keys while they are
//     unheld in the air (including returns), on the floor or in a man's possession. Allow the keys in the player's
//     hand or settled within reach as before, and keep a thrown physical stake independent."
//   - A Y refused is not kept: nothing is told later, as he has the keys again, until he presses again.
//   - The table itself (money.ts, pushToPot, called directly): what a payment that must break a roll takes when
//     one of his stacks is on the floor. That is why the key is refused there.
import { describe, expect, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { stillInputs, type Thing } from "../src/core/world";
import { gameSystem } from "../src/game/system";
import { movesSystem } from "../src/hands/moves";
import { pokerKeys } from "../src/hands/shortcuts";
import { tablePort } from "../src/hands/table-port";
import { breakRoll, pushToPot } from "../src/scenes/table/money";
import { makeThing } from "../src/scenes/table/things";

type Place = "lies" | "floor" | "man" | "air" | "air back" | "hand" | "lies past the line" | "hand past the line";
const HIS = 0.31, PAST = -0.12, FELT = 0.743;

const bench = (ante: number) => {
  const c = { ...config, game: { ...config.game, anteStacks: ante } };
  const engine = createEngine({ seed: 5, config: c, mode: "live", autoplay: false, systems: [movesSystem(tablePort), gameSystem()] });
  const w = engine.world;
  w.ui.screen = "seated";
  for (let i = 0; i < 12000 && w.game.pending?.actor !== "You" && !w.game.over; i++) engine.step();
  expect(w.game.pending).toMatchObject({ actor: "You", what: "ante" });
  const keys = pokerKeys();
  let x = -0.3;
  const put = (kind: "stack" | "roll" | "keys", place: Place): Thing => {
    const past = place.endsWith("past the line");
    const t = makeThing(w.things, kind, [x += 0.06, place === "floor" ? 0.003 : FELT, past ? PAST : HIS], { owner: "You", data: kind === "keys" ? {} : { spot: "pile" } });
    if (place === "floor") { t.where = "floor"; t.p[0] = 1.6; t.p[2] = 0.96; }
    else if (place === "man") { t.where = "man"; t.data.path = true; }
    else if (place === "air") t.where = "air";
    else if (place === "air back") { t.where = "air"; t.data.path = true; }
    else if (place.startsWith("hand")) { t.where = "hand"; t.heldBy = "right"; }
    return t;
  };
  const press = (key: string, ticks = 1) => {
    const at = w.tick, id = key ? keys.press(w, key) : null;
    engine.setSource({ name: "keys", at: (tick) => { const inputs = stillInputs(tick, c); if (tick === at && id) inputs.presses.push(id); return inputs; } });
    const told: string[] = [];
    for (let i = 0; i < ticks; i++) { engine.step(1); for (const m of w.hands.moves) told.push(`${m.do}${"stacks" in m ? ` ${m.stacks}` : ""}${i ? ` (tick +${i})` : ""}`); }
    return { id, told };
  };
  return { w, put, press, c };
};

describe("a key pays from the table, at the reader (B12109)", () => {
  const rows: string[] = [];
  const money: [name: string, ante: number, his: ["stack" | "roll", Place][], told: string[]][] = [
    ["all he needs lies; another stack on the floor", 1, [["stack", "lies"], ["stack", "floor"]], ["push_stacks 1"]],
    ["his only stack on the floor", 1, [["stack", "floor"]], []],
    ["his only stack with a man", 1, [["stack", "man"]], []],
    ["his only stack in the air", 1, [["stack", "air"]], []],
    ["his only stack in his hand", 1, [["stack", "hand"]], []],
    ["two to pay: one lies, one on the floor, a roll lies", 2, [["stack", "lies"], ["stack", "floor"], ["roll", "lies"]], []],
    ["two to pay, a roll to break: his one stack on the floor, the roll lies", 2, [["stack", "floor"], ["roll", "lies"]], []],
    ["two to pay, a roll to break: one stack lies, the roll on the floor", 2, [["stack", "lies"], ["roll", "floor"]], []],
    ["two to pay, a roll to break: one stack lies, the roll with a man", 2, [["stack", "lies"], ["roll", "man"]], []],
    ["two to pay, a roll to break: one stack lies, the roll in his hand", 2, [["stack", "lies"], ["roll", "hand"]], []],
    ["two to pay, a roll to break: one stack lies, the roll in the air", 2, [["stack", "lies"], ["roll", "air"]], []],
    ["two to pay, a roll to break: one stack lies, the roll lies", 2, [["stack", "lies"], ["roll", "lies"]], ["push_stacks 2"]],
    ["two to pay, no roll needed: two stacks lie, the roll on the floor", 2, [["stack", "lies"], ["stack", "lies"], ["roll", "floor"]], ["push_stacks 2"]],
  ];
  it.each(money)("key A, %s", (name, ante, his, told) => {
    const b = bench(ante);
    for (const [kind, place] of his) b.put(kind, place);
    const got = b.press("a");
    rows.push(`A | ${name} | prompt ${got.id ? "open" : "NONE"} | told [${got.told.join(", ")}]`);
    expect(got.id).not.toBeNull();
    expect(got.told).toEqual(told);
  });

  const stake: [place: Place, told: string[]][] = [
    ["lies", ["stake_keys"]],
    ["hand", ["stake_keys"]],
    ["hand past the line", ["stake_keys"]],
    ["floor", []],
    ["man", []],
    ["air", []],
    ["air back", []],
  ];
  it.each(stake)("key Y, the keys: %s", (place, told) => {
    const b = bench(1);
    b.put("keys", place);
    b.w.game.pending = { actor: "You", what: "stake_keys" };
    const got = b.press("y");
    rows.push(`Y | the keys ${place} | prompt ${got.id ? "open" : "NONE"} | told [${got.told.join(", ")}]`);
    expect(got.id).not.toBeNull();
    expect(got.told).toEqual(told);
  });

  it("key Y, the keys let go past the line: the hand's own stake is read, the key adds none", () => {
    const b = bench(1);
    b.put("keys", "lies past the line");
    b.w.game.pending = { actor: "You", what: "stake_keys" };
    const got = b.press("y", Math.ceil(b.c.game.commitSeconds * b.c.clock.tickHz) + 4);
    rows.push(`Y | the keys lies past the line | prompt ${got.id ? "open" : "NONE"} | told [${got.told.join(", ")}]`);
    expect(got.told.filter((t) => t.startsWith("stake_keys")).length).toBe(1);
  });

  // NO LATE SHORTCUT (B12119: "check for a late shortcut while he regrips the keys"): a Y refused is not kept.
  const later: [name: string, first: Place, then: Place][] = [
    ["in the air, then he has them in his hand again", "air", "hand"],
    ["on a man's way back, then they lie at his place", "air back", "lies"],
    ["on the floor, then they lie at his place", "floor", "lies"],
  ];
  it.each(later)("key Y refused with the keys %s: nothing is told until he presses again, then one stake", (name, first, then) => {
    const b = bench(1);
    const k = b.put("keys", first);
    b.w.game.pending = { actor: "You", what: "stake_keys" };
    const refused = b.press("y");
    k.where = then === "hand" ? "hand" : "table";
    k.heldBy = then === "hand" ? "right" : null;
    k.data.path = false;
    k.p[0] = -0.2; k.p[1] = FELT; k.p[2] = HIS;
    const wait = Math.ceil(b.c.game.commitSeconds * b.c.clock.tickHz) + 4;
    const quiet = b.press("", wait);
    b.w.game.pending = { actor: "You", what: "stake_keys" };
    const again = b.press("y", wait);
    rows.push(`Y late | ${name} | refused press told [${refused.told.join(", ")}] | ${wait} ticks with no press told [${quiet.told.join(", ")}] | a fresh press told [${again.told.join(", ")}]`);
    expect(refused.id).not.toBeNull();
    expect(refused.told).toEqual([]);
    expect(quiet.told).toEqual([]);
    expect(again.told).toEqual(["stake_keys"]);
  });

  it("the table: a payment that breaks a roll, with one of his stacks on the floor", () => {
    const b = bench(1), clock = clockNumbers();
    const lying = b.put("stack", "lies"), floor = b.put("stack", "floor"), roll = b.put("roll", "lies");
    const per = config.game.rollValue / config.game.stackValue;
    pushToPot(b.w.things, "You", 3, b.w.tick, clock);
    const pot = b.w.things.list.filter((t) => t.data.spot === "pot").map((t) => t.id);
    rows.push(`table | pushToPot 3 with ${lying.id} lying, ${floor.id} on the floor, ${roll.id} lying (worth ${per}) | to the pot [${pot.join(", ")}] | the floor stack ${pot.includes(floor.id) ? "TAKEN" : "left"}; the roll's spot ${String(roll.data.spot)}`);
    expect(roll.data.spot).toBe("gone");
    expect(pot.length).toBe(3);
    // no roll to break for two: the table then takes what is his wherever it is
    const b2 = bench(1);
    const l2 = b2.put("stack", "lies"), f2 = b2.put("stack", "floor"), r2 = b2.put("roll", "lies");
    pushToPot(b2.w.things, "You", 2, b2.w.tick, clock);
    const pot2 = b2.w.things.list.filter((t) => t.data.spot === "pot").map((t) => t.id);
    rows.push(`table | pushToPot 2 with ${l2.id} lying, ${f2.id} on the floor, ${r2.id} lying | to the pot [${pot2.join(", ")}] | the floor stack ${pot2.includes(f2.id) ? "TAKEN" : "left"}; the roll's spot ${String(r2.data.spot)}`);
    expect(pot2.length).toBe(2);
    // the game's own break (roll_broken; index.ts calls breakRoll): his one roll on the floor
    const b3 = bench(1);
    b3.put("stack", "lies");
    const r3 = b3.put("roll", "floor");
    const made = breakRoll(b3.w.things, "You", b3.w.tick, clock);
    rows.push(`table | breakRoll with his one roll ${r3.id} on the floor | the roll's spot ${String(r3.data.spot)}, where ${r3.where} | stacks made ${made.length}`);
    expect(made.length).toBe(per);
    console.log(`KEYFLOOR-READER\n  ${rows.join("\n  ")}`);
  });
});
