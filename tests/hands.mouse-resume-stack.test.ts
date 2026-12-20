import { beforeAll, expect, it } from "vitest";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { sub } from "../src/hands/math";
import { mouseHands } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { readTheList } from "../src/sound/testing/listread";

beforeAll(async () => { await readTheList(); });

for (const action of ["resume", "withdraw", "redirect"]) {
  it("a restored grip on the raised stack can " + action, () => {
    const n = startNight({ preset: "night.first", mode: "live", seed: 2, byHands: true, autoplay: false });
    const w = n.engine.world, v = gameViews["room.v1"], aspect = 16 / 9;
    const make = () => mouseHands(config, tablePort, {
      aspect, ahead: sub(v.aim, v.from), fovDegrees: eyesFovDegrees(config, aspect),
    });
    let mouse = make();
    n.setSource(mouse);
    const events: string[] = [];
    const step = (count: number) => {
      for (let i = 0; i < count; i++) {
        n.engine.step(1);
        for (const e of w.game.happenings)
          if (e.kind === "money_spent" || e.kind === "ante_paid" || e.kind === "move_refused") events.push(e.kind);
      }
    };
    const button = (type: "down" | "up" | "cancel") => mouse.push(w.tick, { type });
    const move = ([x, y]: number[]) => mouse.push(w.tick, { type: "move", x, y });
    const id = "stack.You.14", felt = tablePort.layout(w).feltY;
    const item = () => w.things.list.find(t => t.id === id)!;
    step(4235);
    move(mouse.screenOf(item().p)!); button("down"); step(135);
    expect(w.hands.left.holds).toBe(id);
    const aim = mouse.screenOf([0, felt, .09])!;
    move(aim); step(153); button("cancel"); step(150); button("up"); step(180);
    move(mouse.screenOf(item().p)!); button("down"); step(8);
    const saved = mouse.save();
    mouse = make(); mouse.load(saved); n.setSource(mouse);
    expect(mouse.save()).toEqual(saved);
    expect(w.hands.left.holds).toBe(id);
    expect(w.game.view!.seats.You.dollars).toBe(200);
    events.length = 0;
    if (action !== "redirect") { move(aim); step(60); }
    // A real new aim comes from the seated picture this tick, even if
    // it follows the exact original drag endpoint after a canceled grip.
    if (action !== "resume") move(mouse.screenOf([-.06, felt, .21])!);
    step(93); button("up"); step(240);
    expect(w.hands.left.holds).toBeNull();
    expect(events).toEqual(action === "resume" ? ["ante_paid"] : []);
    expect(w.game.view!.seats.You.dollars).toBe(action === "resume" ? 190 : 200);
    expect(w.game.view!.potStacks * config.game.stackValue).toBe(action === "resume" ? 40 : 30);
    if (action !== "resume") {
      expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
      expect(item()).toMatchObject({ where: "table", owner: "You", heldBy: null, asleep: true });
      expect(tablePort.pastTheLine(w).money).toEqual([]);
    }
  }, 120_000);
}
