// E5.04 (Sal, E5.m02): THE PLAYER PUT THE LAMP OUT EARLIER AND REACHES FOR ITS CHAIN AGAIN; SAL COVERS THE POT
// (script/lines.json, detail "he covers the pot with both arms"; the lead's B8146, and his word of 11:53 PM MT,
// Dec 15, 2026: "please implement E5.04").
// Played on the real engine and the real systems, night.later, seed 1987. The two things of the lamp are handed to
// the game as the player's `thing` by a press "move:{...}" (the moves' own reader, src/hands/moves.ts): the game
// says thing_done, the talk hears it, Sal's puppet starts the line's act. Every reading is in ticks.
// WHAT IS HELD HERE: the hearing, the line, the control and the money. HIS ACT IS NOT STARTED ON THIS TREE: see the
// last block for the measure that keeps it out.
import { describe, expect, test } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import type { Inputs, InputSource, Thing, World } from "../src/core/world";
import type { GameEvent } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { moneyOf, potOf, stacksWorth } from "../src/scenes/table/money";

const clock = clockNumbers(config);
const K = Math.round(clock.tickHz / clock.puppetStepHz);
const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
/** The name his act of the line would have (src/scenes/sal/puppet/actions.ts, `actActionOf`). */
const ACT = "act E5.04";
/** The night's tick the lamp goes out, and the tick the hand comes near its chain again. MEASURED: by 1,500 the lines of the dark (C8.01 to C8.05) are over and Sal is idle. */
const OUT_AT = 30;
const REACH_AT = 1500;
const PLAYED = 1900;
const press = (name: string) => `move:${JSON.stringify({ do: "thing", name })}`;

const sum = (list: Thing[]) => list.reduce((a, t) => a + stacksWorth(t), 0);
const play = (presses: Map<number, string>) => {
  const n = startNight({ preset: "night.later", seed: 1987 });
  const world = n.engine.world as World;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random, []);
  let asked = 0;
  n.setSource({
    name: "scripted",
    gripBlend: 1,
    at: (tick: number, w: Readonly<World>): Inputs => {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      const p = presses.get(asked);
      if (p) inputs.presses.push(p);
      asked += 1;
      return inputs;
    },
  } as unknown as InputSource);
  const done: { tick: number; name: string }[] = [];
  const lines: { tick: number; id: string; speaker: string; end: number }[] = [];
  const sal: { tick: number; action: string; since: number; until: number; lineId: string | null }[] = [];
  const through: { tick: number; action: string; table: number[]; game: number[]; pot: string }[] = [];
  let last = "";
  for (let i = 0; i < PLAYED; i++) {
    n.engine.step(1);
    for (const e of world.game.happenings as GameEvent[]) if (e.kind === "thing_done") done.push({ tick: world.tick, name: e.name });
    for (const l of world.talk.started) lines.push({ tick: world.tick, id: l.lineId, speaker: l.speaker, end: l.endTick });
    const s = world.men.Sal;
    const now = `${s.action}@${s.actionSince}`;
    if (now !== last) {
      sal.push({ tick: world.tick, action: s.action, since: s.actionSince, until: s.actionUntil, lineId: s.lineId ?? null });
      last = now;
    }
    if (world.tick >= REACH_AT) {
      through.push({
        tick: world.tick,
        action: s.action,
        table: [...SEATS.map((seat) => sum(moneyOf(world.things, seat))), sum(potOf(world.things))],
        game: [...SEATS.map((seat) => world.game.view!.seats[seat].stacks), world.game.view!.potStacks],
        pot: potOf(world.things).map((t) => `${t.id}:${t.p.map((v) => v.toFixed(4)).join("/")}`).join(" "),
      });
    }
  }
  return { done, lines, sal, through };
};

describe("E5.04: the lamp was put out earlier tonight and the hand comes near its chain again", () => {
  const run = play(new Map([[OUT_AT, press("lamp.out")], [REACH_AT, press("lamp.reach")]]));
  const line = () => run.lines.find((l) => l.id === "E5.04")!;

  test("the game hears both things once, and Sal says E5.04 once, on the game's tick of the reach", () => {
    console.log(`MEASURED E5.04: things ${run.done.map((d) => `${d.tick} ${d.name}`).join(", ")}; lines ${run.lines.filter((l) => l.id.startsWith("C8.") || l.id.startsWith("E5.")).map((l) => `${l.tick} ${l.id} ${l.speaker}`).join(", ")}; Sal's actions from the reach: ${run.sal.filter((s) => s.tick >= REACH_AT).map((s) => `${s.tick} ${s.action} (${s.since} to ${s.until})`).join(", ")}`);
    expect(run.done.map((d) => d.name)).toEqual(["lamp.out", "lamp.reach"]);
    const said = run.lines.filter((l) => l.id === "E5.04");
    expect(said.map((l) => l.speaker)).toEqual(["Sal"]);
    const reach = run.done.find((d) => d.name === "lamp.reach")!;
    expect(said[0].tick - reach.tick).toBeGreaterThanOrEqual(0);
    expect(said[0].tick - reach.tick).toBeLessThanOrEqual(1);
  });

  test("nothing is taken: through the line the money on the table is the game's count seat by seat, and no piece of the pot is moved", () => {
    const l = line();
    const inIt = run.through.filter((t) => t.tick >= l.tick && t.tick <= l.end);
    console.log(`MEASURED E5.04 money You/Sal/Vince/Donnie/pot through the line (ticks ${l.tick} to ${l.end}): the table ${inIt[0].table}, the game ${inIt[0].game}; pieces of the pot: ${inIt[0].pot.split(" ").filter(Boolean).length}; Sal's actions in it: ${[...new Set(inIt.map((t) => t.action))].join(", ")}`);
    expect(inIt.length).toBe(l.end - l.tick + 1);
    for (const t of inIt) {
      expect(t.table, `tick ${t.tick}`).toEqual(t.game);
      expect(t.pot, `tick ${t.tick}`).toBe(inIt[0].pot);
    }
  });
});

describe("E5.04, the control: the hand comes near the chain and the lamp was never put out tonight", () => {
  const run = play(new Map([[REACH_AT, press("lamp.reach")]]));
  test("the game hears the reach and Sal does not say E5.04", () => {
    console.log(`MEASURED E5.04 control: things ${run.done.map((d) => `${d.tick} ${d.name}`).join(", ")}; lines after the reach: ${run.lines.filter((l) => l.tick >= REACH_AT).map((l) => `${l.tick} ${l.id} ${l.speaker}`).join(", ") || "none"}`);
    expect(run.done.map((d) => d.name)).toEqual(["lamp.reach"]);
    expect(run.lines.filter((l) => l.id === "E5.04")).toEqual([]);
  });
});

describe("E5.04: what is not on this tree", () => {
  // MEASURED Dec 16, 2026, 12:01 AM MT, with the act named in three rows (ACT_LINES, ACTS, ACT_OF_LINE; the tables
  // remade by the played tool): the line at tick 1501, "act E5.04" from 1504 to 1624 (120 ticks, the clip's 30 steps),
  // uncut, the money as above. The same naming turns one standing audit red, tests/scene.sal.all-clips ("audits deal,
  // fold, win..."), on the clip sal.act.E5.04.1 as it lies in his body file: the fan in his left hand is 80 to 86 mm
  // from his glass's middle at steps 0 and 21 to 27 (the audit's floor is 130; his 20 other acts read 154 to 159) and
  // 97 mm over the felt at step 3 (floor 100; the others 114 to 121). The audit is not changed and the act is not
  // named here; the clip is his body's builder's.
  test.todo(`Sal starts "${ACT}" on his body's next step after the line and plays its 30 steps uncut: waits for the clip sal.act.E5.04.1 to hold the fan clear of his glass`);
  test.todo("the giving: no system of this tree hands the game lamp.out or lamp.reach from a hand at the chain (STATED by the lead, B8217: his src/core/activity.ts on lead/gameplay gives both); here the two things are pressed in");
  test.todo("his two arms against the pot on his bones: where his hands are against the pot's pieces is not read here");
});
