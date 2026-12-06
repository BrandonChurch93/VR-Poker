// THE FAN HELD BY THE MOUSE IS LAID IN HIS ROW (the lead's B1552, 2 and 3: "a fan let go is laid in his row; cards
// are never let fall where the hand happens to be").
//
// The row of tests/page.seatpress.test.ts played in Node on the real table, the sound's list read first (the page's
// night): seed 2, his ante pushed, his turn; the pointer on the first card of his row, the button down 300 ticks,
// up, 60 ticks.
//
// MEASURED before the mend (the hands' f912a248, and the join's ed462d9f): the fan held at the pointer's place puts
// the right wrist inside 0.2 m of the left wrist at rest. Both hands took the branch "on its way past the other
// hand" of src/hands/sources/mouse.ts, each sent over the other a top step at a time (5568c07d), and climbed each
// other: over the hold's last 6 ticks the right wrist went 0.968, 0.981, 1.000, 0.996, 1.032, 1.069 m up at
// 2.185 m/s. The button's up found the hand at that speed, over tuning's putDownMetresPerSecond (0.35): the fan was
// thrown, not laid, and the five cards lay loose by his stacks; 0 cards in his row 62 ticks later and at 400.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import type { InputSource } from "../src/core/world";
import { dist } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { cardsAt } from "../src/scenes/table/cards";
import { readTheList } from "../src/sound/testing/listread";

/**
 * The tick of the hold by which the hand has gone to his cards, closed on them and brought them up to the pointer's
 * place (MEASURED: the fan is in the hand from tick 16, and tick 60 is the last on which a wrist steps over 1 mm).
 */
const SETTLED = 60;

describe("the fan held by the mouse", () => {
  it("is held still while the button is down, the wrists 0.2 m apart, and is laid in his row inside 60 ticks of the button's up", async () => {
    const read = await readTheList();
    console.log(`list read: ${read.said}`);
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 2, systems });
    const world = engine.world;
    const mouse = mouseHands(config, tablePort);
    const pressed: string[] = [];
    const source: InputSource = {
      name: mouse.name,
      at: (tick, w) => {
        const from = mouse.at(tick, w);
        return pressed.length
          ? { ...from, presses: [...from.presses, ...pressed.splice(0)] }
          : from;
      },
    };
    engine.setSource(source);
    const until = (what: string) => {
      for (
        let i = 0;
        i < 400 &&
        !(
          world.game.pending?.actor === "You" &&
          world.game.pending.what === what
        );
        i++
      )
        engine.step(30);
    };
    until("ante");
    pressed.push(
      `move:${JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks })}`,
    );
    until("turn");
    expect(world.game.pending?.what).toBe("turn");
    const before = cardsAt(world.things, "row", "You").map((t) => ({
      id: t.id,
      p: [...t.p],
    }));
    expect(before.length).toBe(5);
    const s = mouse.screenOf(before[0].p as [number, number, number])!;
    mouse.push(world.tick, { type: "move", x: s[0], y: s[1] });
    engine.step(20);
    expect([world.hands.left.holds, world.hands.right.holds]).toEqual([
      null,
      null,
    ]);
    mouse.push(world.tick, { type: "down" });
    let nearest = Infinity;
    let stepMost = 0;
    let movedLast = 0;
    let heldFrom = -1;
    let last = {
      left: [...world.hands.left.wrist.p],
      right: [...world.hands.right.wrist.p],
    };
    for (let i = 1; i <= 300; i++) {
      engine.step(1);
      const now = {
        left: [...world.hands.left.wrist.p],
        right: [...world.hands.right.wrist.p],
      };
      if (heldFrom < 0 && world.hands.right.holds === "fan.You") heldFrom = i;
      if (
        Math.max(
          dist(now.left as never, last.left as never),
          dist(now.right as never, last.right as never),
        ) > 0.001
      )
        movedLast = i;
      if (i > SETTLED) {
        // the hand has the fan up at the pointer's place and the pointer has not moved
        stepMost = Math.max(
          stepMost,
          dist(now.left as never, last.left as never),
          dist(now.right as never, last.right as never),
        );
        nearest = Math.min(
          nearest,
          dist(now.left as never, now.right as never),
        );
      }
      last = now;
    }
    expect([world.hands.left.holds, world.hands.right.holds]).toEqual([
      null,
      "fan.You",
    ]);
    console.log(
      `the fan in the hand from tick ${heldFrom} of the hold; the last tick on which a wrist stepped over 1 mm: ${movedLast}`,
    );
    console.log(
      `the fan held: from tick ${SETTLED + 1} of the hold to its end the largest wrist step ${(stepMost * 1000).toFixed(3)} mm, the wrists nearest ${nearest.toFixed(4)} m; right wrist (${last.right.map((n) => n.toFixed(3)).join(", ")}), left (${last.left.map((n) => n.toFixed(3)).join(", ")})`,
    );
    // neither wrist moves 1 mm in a tick while the fan is held up and the pointer stands still (the lead's B1554, 3;
    // 36.4 mm a tick before the mend)
    expect(stepMost * 1000).toBeLessThan(1);
    // the wrists' nearest of 0.2 m holds
    expect(nearest).toBeGreaterThanOrEqual(0.2 - 1e-6);
    mouse.push(world.tick, { type: "up" });
    let rowFrom = -1;
    for (let i = 1; i <= 60; i++) {
      engine.step(1);
      if (rowFrom < 0 && cardsAt(world.things, "row", "You").length === 5)
        rowFrom = i;
    }
    const after = cardsAt(world.things, "row", "You");
    const off = after.map((t) => {
      const was = before.find((b) => b.id === t.id);
      return was ? Math.hypot(t.p[0] - was.p[0], t.p[2] - was.p[2]) : Infinity;
    });
    console.log(
      `the fan let go: the five in his row from tick ${rowFrom} after the button's up; at tick 60 each lies ${off.map((m) => (m * 1000).toFixed(1)).join(", ")} mm from where it lay before the press, ${after.map((t) => ((t.p[1] - before[0].p[1]) * 1000).toFixed(1)).join(", ")} mm over the height it lay at`,
    );
    // the row's own bar: 60 ticks after the button's up the five lie in his row, in no hand
    expect(after.length).toBe(5);
    expect([world.hands.left.holds, world.hands.right.holds]).toEqual([
      null,
      null,
    ]);
    expect(world.game.pending?.what).toBe("turn");
    // AND IN ITS OWN PLACE (the lead's B1572, 3: "the row goes back to its own place or to the nearest free place on
    // the felt, never onto a standing thing"). Nothing stands in the row's place here, so each card lies where it
    // lay before the press, on the felt. MEASURED before the mend: the fan was laid where the pointer stood, the
    // five 179.4 mm from their places and card.15 42.3 mm over the felt on his stack.
    const up = after.map((t) => {
      const was = before.find((b) => b.id === t.id);
      return was ? Math.abs(t.p[1] - was.p[1]) : Infinity;
    });
    expect(
      Math.max(...off) * 1000,
      "the farthest a card lies from its own place in the row, mm",
    ).toBeLessThanOrEqual(1);
    expect(
      Math.max(...up) * 1000,
      "the farthest a card lies over or under its own height, mm",
    ).toBeLessThanOrEqual(1);
    console.log(
      `where the five lie at tick 60: ${after.map((t) => `${t.id} (${t.p.map((n) => n.toFixed(3)).join(", ")})`).join("; ")}`,
    );
  }, 120_000);
  // PAST HIS LINE THE FAN IS LAID WHERE HE LETS IT GO: that is his fold, a move of the game, and it stands (the
  // lead's B1572, 3: "or to the nearest free place on the felt"). MEASURED on the hands' 31584621, which took every
  // fan let go by a hand at rest back to his row: tests/hands.playthrough.test.ts 4 of 6, the fold at (0, 0.06)
  // laid back in his row, "left hand did not grab stack.Vince.12" three hands later.
  it("is laid past his line where he lets it go there: the five lie past the line, no card back in his row", async () => {
    const read = await readTheList();
    console.log(`list read: ${read.said}`);
    const { systems } = makeSystems({ playerByHands: true });
    const engine = createEngine({ seed: 2, systems });
    const world = engine.world;
    const mouse = mouseHands(config, tablePort);
    const pressed: string[] = [];
    engine.setSource({
      name: mouse.name,
      at: (tick, w) => {
        const from = mouse.at(tick, w);
        return pressed.length
          ? { ...from, presses: [...from.presses, ...pressed.splice(0)] }
          : from;
      },
    });
    const until = (what: string) => {
      for (
        let i = 0;
        i < 400 &&
        !(
          world.game.pending?.actor === "You" &&
          world.game.pending.what === what
        );
        i++
      )
        engine.step(30);
    };
    until("ante");
    pressed.push(
      `move:${JSON.stringify({ do: "push_stacks", stacks: config.game.anteStacks })}`,
    );
    until("turn");
    const row = cardsAt(world.things, "row", "You");
    expect(row.length).toBe(5);
    const s = mouse.screenOf(row[2].p as [number, number, number])!;
    mouse.push(world.tick, { type: "move", x: s[0], y: s[1] });
    engine.step(20);
    mouse.push(world.tick, { type: "down" });
    engine.step(60);
    expect(world.hands.right.holds).toBe("fan.You");
    const place: [number, number, number] = [0, config.seat.tableHeightM, 0.06];
    const to = mouse.screenOf(place)!;
    mouse.push(world.tick, { type: "move", x: to[0], y: to[1] });
    engine.step(90);
    mouse.push(world.tick, { type: "up" });
    engine.step(60);
    const cards = tablePort.playerCards(world);
    const lying = cards.filter((k) => k.heldBy === null);
    const mid = [0, 2].map(
      (a) =>
        lying.reduce((sum, k) => sum + tablePort.shape(world, k.id)!.p[a], 0) /
        Math.max(1, lying.length),
    );
    console.log(
      `the fan let go over (0, 0.06): ${lying.length} of his cards lie in no hand, ${lying.filter((k) => k.pastLine).length} past his line, their middle (${mid.map((n) => n.toFixed(3)).join(", ")}); in his row ${cardsAt(world.things, "row", "You").length}; pending ${JSON.stringify(world.game.pending)}`,
    );
    expect([world.hands.left.holds, world.hands.right.holds]).toEqual([
      null,
      null,
    ]);
    expect(lying.filter((k) => k.pastLine).length).toBe(5);
    expect(Math.hypot(mid[0] - place[0], mid[1] - place[2])).toBeLessThan(0.05);
  }, 120_000);
});
