// B8966. Play identical grips on either side of the opening and closing ticks.
// Only the offer is supplied by this bench; the source, holds, table and reader all step.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { stillInputs, type HandInput, type World } from "../src/core/world";
import { handsBench } from "../src/hands/bench";
import { rot, sub } from "../src/hands/math";
import { controllerHands, GRIP_TO_WRIST } from "../src/hands/sources/controllers";
import { mouseHands } from "../src/hands/sources/mouse";
import { scriptedHands } from "../src/hands/sources/scripted";
import { trackedHands } from "../src/hands/sources/tracked";

const commit = Math.round(config.game.commitSeconds * config.clock.tickHz);
const mouseUp = 210;
type Source = "mouse" | "tracked" | "controller";
const controller = ({ wrist, pinch, curl }: HandInput) => ({
  grip: { p: sub(wrist.p, rot(wrist.q, GRIP_TO_WRIST)), q: wrist.q }, trigger: pinch, squeeze: curl[3],
});

const run = (source: Source, opens: number, expires = Infinity, lostAt = Infinity) => {
  const b = handsBench({ seed: 5 });
  const { world, table, engine } = b;
  table.put(world, "keys", 0.28, 0.42, {}, "You");
  const id = "keys.You.1";
  if (source === "mouse") {
    const mouse = mouseHands(config, table.port);
    const aim = (at: number, p: [number, number, number]) => {
      const point = mouse.screenOf(p);
      if (!point) throw Error("The keys gesture was not on screen");
      const [x, y] = point;
      mouse.push(at, { type: "move", x, y });
    };
    aim(0, table.port.shape(world, id)!.p);
    mouse.push(25, { type: "down" });
    aim(110, [0.02, config.seat.tableHeightM, 0.05]);
    mouse.push(mouseUp, { type: lostAt === mouseUp ? "cancel" : "up" });
    engine.setSource(mouse);
  } else {
    const path = scriptedHands(config, table.port, createRandom(5), [
      { do: "take", hand: "right", thing: id }, { do: "put", hand: "right", at: [0.02, 0.05] }, { do: "rest", hand: "right" },
    ], { fingersOnly: true });
    const first = stillInputs(0, config);
    engine.setSource(source === "tracked" ? trackedHands((tick, w) => {
      const i = path.at(tick, w);
      return { head: i.head, left: i.hands.left.joints, right: tick === lostAt ? null : i.hands.right.joints };
    }, first) : controllerHands((tick, w) => {
      const i = path.at(tick, w);
      const right = controller(i.hands.right);
      return { head: i.head, left: controller(i.hands.left), right: tick === lostAt ? { ...right, grip: null } : right };
    }, first));
  }
  let release = -1, rest = -1;
  const stakes: number[] = [];
  for (let tick = 0; tick < 430; tick++) {
    const stage = tick < opens ? "none" : tick < expires ? "keys_offer" : "over";
    world.game.view = { stage, nightOver: stage === "over", keysHand: stage === "keys_offer" } as World["game"]["view"];
    const before = world.hands.right.holds;
    b.tick();
    if (before === id && !world.hands.right.holds) release = tick;
    if (rest < 0 && table.port.pastTheLine(world).keys) rest = tick;
    if (world.hands.moves.some(m => m.do === "stake_keys")) stakes.push(tick);
  }
  return { release, rest, stakes, held: world.hands.right.holds };
};

describe.each(["mouse", "tracked", "controller"] as const)("%s keys gesture", (source) => {
  it("a cancelled pointer or one frame of tracking loss does not consent to a stake", () => {
    const at = source === "mouse" ? mouseUp : run(source, 0).release;
    expect(at).toBeGreaterThan(0);
    const interrupted = run(source, 0, Infinity, at);
    expect(interrupted.stakes).toEqual([]);
    // Loss immediately before Sal asks, on his opening tick or one tick later.
    for (const opens of [at + 1, at, at - 1]) expect(run(source, opens, Infinity, at).stakes).toEqual([]);
    if (source === "mouse") {
      expect(interrupted.held).toBe("keys.You.1");
      expect(interrupted.release).toBe(-1);
    } else {
      expect(interrupted.release).toBe(at);
      expect(interrupted.rest).toBeGreaterThanOrEqual(at);
      expect(interrupted.held).toBeNull();
    }
  });

  it("counts the release only inside the offer and still needs the entire settle window", () => {
    const { release, rest, stakes } = run(source, 0);
    expect(release).toBeGreaterThan(0);
    expect(rest).toBeGreaterThanOrEqual(release);
    const due = rest + commit;
    expect(stakes).toEqual([due]);
    const up = source === "mouse" ? mouseUp : release;
    if (source === "mouse") expect(release).toBeGreaterThan(up);
    expect(run(source, up + 1).stakes).toEqual([]);
    expect(run(source, rest + 1).stakes).toEqual([]);
    expect(run(source, up).stakes).toEqual([due]);
    expect(run(source, up, due).stakes).toEqual([]);
    expect(run(source, up, due + 1).stakes).toEqual([due]);
  });
});
