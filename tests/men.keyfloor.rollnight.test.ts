// A KEY THAT MUST BREAK HIS ROLL, in a night (the lead's B12109 and B12126, Dec 18, 2026: "whether the roll-break
// path can let a payment shortcut spend a roll on the floor"; "complete actual-play tests plus roll ordering";
// men_builder).
//
// The rig of tests/table.allin-keyed-night.test.ts: night.first of seed 96 by the desktop keys through the real
// reader, every system of the night stepping. The case is found by the game's word, no tick is written here: the
// first prompt of the player's at which the key's own payment (hands/shortcuts.ts, readShortcut) is more stacks
// than he has loose, so that a roll of his must be broken for it. SYNTHETIC, one thing: at that prompt his roll,
// or one of his loose stacks, is PLACED on the floor, or nothing is. From there the table is alone (a man brings
// it back). The key is pressed at the prompt and again every 30 ticks while that prompt stays.
//
// ORDER (READ, hands/moves.ts and game/game.ts): the reader tells push_stacks; the game, in its step after the
// reader's, breaks the roll (roll_broken) and takes the payment; the table breaks the roll it finds (money.ts,
// breakRoll: one that lies, else his first wherever it is). So a key told with the roll on the floor spends that
// roll on the floor. The port's keyPaymentAway is asked before the key is told.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type Thing, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { pokerKeys, readShortcut } from "../src/hands/shortcuts";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { CEILING_TICKS } from "../tools/lib/gate-night";

const SEED = 96;
const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s", push_pot: "s", end_hand: "s", stake_keys: "y" };

describe("a key that must break his roll pays from the table (B12109, B12126)", () => {
  it.each(["nothing", "his roll", "a loose stack"] as const)(`seed ${SEED}, at the first key payment that needs his roll, on the floor: %s`, (what) => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: SEED, mode: "live", preset: "night.first", systems, autoplay: false });
    const w = engine.world as World;
    w.ui.screen = "seated";
    const keys = pokerKeys();
    const queued: string[] = [];
    engine.setSource({ name: "keys", at: (tick) => { const inputs = stillInputs(tick, config); inputs.presses.push(...queued.splice(0)); return inputs; } });
    const off: string[] = [], rows: string[] = [], away: string[] = [], broken: string[] = [], twice: string[] = [];
    let asked = "", found = "", first = -1, lastPress = -1e9, presses = 0, paid = 0, placed: Thing | null = null, was = "";
    const mine = () => moneyOf(w.things, "You").filter((t) => t.data.spot === "pile");
    const where = (t: Thing): string => (t.heldBy ? "hand" : t.where === "table" && t.data.path !== true ? "lies" : `${t.where}${t.data.path === true ? " on a way" : ""}`);
    for (let i = 0; i < CEILING_TICKS && !w.game.over && (first < 0 || w.tick < first + 900); i++) {
      const p = w.game.pending;
      const step = p ? `${w.game.stepNumber}:${p.what}` : "";
      let pressed = false;
      if (p && p.actor === "You" && KEY[p.what] && (step !== asked || (step === found && w.tick - lastPress >= 30))) {
        const sent = keys.press(w, KEY[p.what]!);
        if (sent) {
          const move = readShortcut(w, sent, config.game.anteStacks);
          const loose = mine().filter((t) => t.kind === "stack"), rolls = mine().filter((t) => t.kind === "roll");
          if (first < 0 && move?.do === "push_stacks" && move.stacks > loose.length && rolls.length > 0) {
            first = w.tick; found = step;
            const t = what === "his roll" ? rolls[0]! : what === "a loose stack" ? loose[loose.length - 1] ?? null : null;
            if (t) { t.where = "floor"; t.p = [1.6, 0.003, 0.96]; t.v = [0, 0, 0]; t.asleep = false; placed = t; }
            rows.push(`the prompt "${p.what}" in hand ${w.game.view?.handNumber}: the key pays ${move.stacks}, he has ${loose.length} loose and ${rolls.length} roll(s); placed on the floor: ${t ? t.id : "nothing"}`);
          }
          queued.push(sent); asked = step; lastPress = w.tick;
          if (step === found) { presses++; pressed = true; }
        }
      }
      const before = placed ? where(placed) : "-";
      const rollsBefore = moneyOf(w.things, "You").filter((t) => t.kind === "roll").map((t) => [t, where(t)] as const);
      // only what is told and broken while the case's own prompt stands is the case's (try 1 of this file counted
      // the next turn's key as well: a fault of the count, not of the game)
      const atCase = first >= 0 && step === found;
      engine.step(1);
      if (atCase) {
        const told = w.hands.moves.filter((m) => m.do === "push_stacks");
        const hs = w.game.happenings as readonly GameEvent[];
        const broke = hs.filter((h) => h.kind === "roll_broken").length;
        if (pressed) rows.push(`press ${presses}${placed ? ` with ${placed.id} ${before}` : ""}: ${told.length ? "TOLD" : "not told"}`);
        if (told.length) paid++;
        if (broke) for (const [t, at] of rollsBefore) if (t.data.spot === "gone") { broken.push(`${t.id} was ${at}`); if (at !== "lies") away.push(`${t.id} broken while ${at}`); }
        if (told.length && placed && before !== "lies") away.push(`told with ${placed.id} ${before}`);
        if (placed && before !== was) rows.push(`${placed.id} ${before}`);
        was = before;
        const ids = w.things.list.map((t) => t.id);
        if (new Set(ids).size !== ids.length) twice.push(`t${w.tick}`);
      }
      const v = w.game.view;
      if (!v) continue;
      const seats = Object.keys(v.seats) as (keyof typeof v.seats)[];
      const game = [...seats.map((s) => v.seats[s].stacks), v.potStacks];
      const table = [...seats.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      if (table.some((n, j) => n !== game[j])) off.push(`t${w.tick}`);
    }
    console.log(`KEYFLOOR-ROLLNIGHT seed ${SEED}, on the floor ${what}: the case ${first < 0 ? "never came" : "came"}; presses at it ${presses}; payments told ${paid}; rolls broken: ${broken.join("; ") || "none"}; told or broken while away: ${away.join("; ") || "none"}; ticks a count is off ${off.length}; an id twice ${twice.length}\n  ${rows.join("\n  ")}`);
    expect(first, "the night holds a key payment that needs his roll").toBeGreaterThan(0);
    expect(away, "a key told, or his roll broken, while the money it takes was on the floor, with a man or in the air").toEqual([]);
    expect(paid, "one payment told at that prompt").toBe(1);
    expect(broken.length, "one roll broken for it").toBe(1);
    expect(twice, "ticks on which an id is twice in the table's things").toEqual([]);
    expect(off, "ticks on which the table's count of a seat or of the pot is not the game's").toEqual([]);
  }, 300_000);
});
