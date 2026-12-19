// Y STAKES THE KEYS ONLY FROM HIS HAND OR WHERE THEY LIE, in a night (the lead's B12119, Dec 18, 2026: "A Y
// shortcut must NOT bet keys while they are unheld in the air (including returns), on the floor or in a man's
// possession ... verify the real prompt plus a fresh press on return, one stake only"; men_builder).
//
// The rig of tests/table.allin-keyed-night.test.ts: night.first of seed 96 played by the desktop keys through the
// real reader, every system of the night stepping. The game's own first stake prompt is found by its word, no
// tick is written here. SYNTHETIC, one thing: at that prompt the keys are PLACED on the floor, or in the air over
// where they lay, or left lying. From there the table is alone: it drops them, or a man brings them back. Y is
// pressed at the prompt and again every 30 ticks while the prompt stays.
//
// MEASURED on the stock tree (a97f8507): with the keys on the floor, and in the air, the first Y is told and the
// keys fly to the pot from there. With the port's keyStakeAway: every Y is refused until they lie at his place
// again (floor -> with a man -> in the air on the man's way -> lying), then one press, one stake.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { createRandom } from "../src/core/random";
import { stillInputs, type Inputs, type World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { pokerKeys } from "../src/hands/shortcuts";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { CEILING_TICKS } from "../tools/lib/gate-night";

const SEED = 96;
const KEY: Record<string, string> = { ante: "a", turn: "b", draw: "d", show: "s", push_pot: "s", end_hand: "s" };

describe("Y stakes the keys only from his hand or where they lie (B12119)", () => {
  it.each(["floor", "air", "lies", "air, then his hand takes them"] as const)(`seed ${SEED}, at the game's first stake prompt the keys: %s`, (at) => {
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: SEED, mode: "live", preset: "night.first", systems, autoplay: false });
    const w = engine.world as World;
    w.ui.screen = "seated";
    const keys = pokerKeys();
    const queued: string[] = [];
    // THE REGRIP (B12119: "check for a late shortcut while he regrips the keys"): a scripted right hand, the real
    // source (hands/sources/scripted.ts) on the real port, takes the keys once they lie again after the refused Y.
    // No Y is pressed from that refused one until the hand has had the keys for 60 ticks; then one fresh press.
    const regrip = at === "air, then his hand takes them";
    type Script = { at(tick: number, world: Readonly<World>): Inputs; add(steps: never): void };
    const hand = scriptedHands(config, tablePort, createRandom(987_654), []) as unknown as Script;
    let reaching = false, heldFor = 0;
    engine.setSource({ name: "keys", gripBlend: 1, at: (tick: number, world: Readonly<World>) => {
      const still = stillInputs(tick, config), mine = hand.at(tick, world);
      const inputs = reaching ? { ...still, hands: { ...still.hands, right: mine.hands.right } } : still;
      inputs.presses.push(...queued.splice(0));
      return inputs;
    } } as never);
    const off: string[] = [], rows: string[] = [], staked: string[] = [], away: string[] = [];
    let asked = "", first = -1, lastY = -1e9, presses = 0, was = "";
    const his = () => w.things.list.find((t) => t.kind === "keys");
    const place = (): string => { const t = his(); return !t ? "none" : t.heldBy ? "hand" : t.where === "table" && t.data.path !== true ? "lies" : `${t.where}${t.data.path === true ? " on a way" : ""}`; };
    for (let i = 0; i < CEILING_TICKS && !w.game.over && (first < 0 || w.tick < first + 900); i++) {
      const p = w.game.pending;
      let pressed = false;
      if (p && p.actor === "You" && p.what === "stake_keys") {
        if (first < 0) {
          first = w.tick;
          const t = his()!;
          if (at === "floor") { t.where = "floor"; t.p = [1.6, 0.003, 0.96]; t.v = [0, 0, 0]; t.asleep = false; }
          if (at === "air" || regrip) { t.where = "air"; t.p = [t.p[0], t.p[1] + 0.5, t.p[2]]; t.v = [0, 0, 0]; t.asleep = false; }
        }
        if (regrip && presses >= 1 && !reaching && place() === "lies") { hand.add([{ do: "take", hand: "right", thing: his()!.id }] as never); reaching = true; }
        heldFor = place() === "hand" ? heldFor + 1 : 0;
        if (regrip && presses === 1 ? heldFor >= 60 : w.tick - lastY >= 30) { const sent = keys.press(w, "y"); if (sent) { queued.push(sent); lastY = w.tick; presses++; pressed = true; } }
      } else if (p && p.actor === "You" && `${w.game.stepNumber}:${p.what}` !== asked && KEY[p.what]) {
        const sent = keys.press(w, KEY[p.what]!);
        if (sent) { queued.push(sent); asked = `${w.game.stepNumber}:${p.what}`; }
      }
      const before = place();
      engine.step(1);
      if (first >= 0) {
        const told = w.hands.moves.some((m) => m.do === "stake_keys");
        const game = (w.game.happenings as readonly GameEvent[]).some((h) => h.kind === "keys_staked");
        if (pressed) rows.push(`press ${presses} with the keys ${before}: ${told ? "TOLD" : "not told"}`);
        if (game) staked.push(`after press ${presses}, the keys were ${before}`);
        if ((told || game) && before !== "lies" && before !== "hand") away.push(`the keys ${before}: ${told ? "told" : ""}${game ? " keys_staked" : ""}`);
        if (before !== was) rows.push(`the keys ${before}`);
        was = before;
      }
      const v = w.game.view;
      if (!v) continue;
      const seats = Object.keys(v.seats) as (keyof typeof v.seats)[];
      const game = [...seats.map((s) => v.seats[s].stacks), v.potStacks];
      const table = [...seats.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
      if (table.some((n, j) => n !== game[j])) off.push(`t${w.tick}`);
    }
    console.log(`KEYFLOOR-KEYSNIGHT seed ${SEED}, the keys ${at}: the stake prompt ${first < 0 ? "never came" : "came"}; Y presses ${presses}; stakes ${staked.length} (${staked.join("; ")}); told or staked while away: ${away.length ? away.join("; ") : "none"}; ticks a count is off ${off.length}\n  ${rows.join("\n  ")}`);
    expect(first, "the night holds a stake prompt").toBeGreaterThan(0);
    expect(away, "a Y told, or the keys staked, while they were on the floor, with a man or in the air").toEqual([]);
    expect(staked.length, "one stake").toBe(1);
    if (regrip) expect(staked[0], "the fresh press, with the keys in his hand").toBe("after press 2, the keys were hand");
    expect(off, "ticks on which the table's count of a seat or of the pot is not the game's").toEqual([]);
  }, 300_000);
});
