// The hands use the same house-card press, reach and release as the shop tests.
// Don't pre-place anything or inject the reply. The table has to report the hit.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { InputSource } from "../src/core/world";
import type { ManName } from "../src/game/events";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";

export function gameThrow(man: ManName, kind: "ball" | "dart", seed = 1987) {
  const night = startNight({ preset: "night.later", seed });
  const e = night.engine;
  const w = e.world;
  const hands = scriptedHands(config, tablePort, e.ctx.random);
  const buy = w.tick + 30;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted", gripBlend: 1,
    at(tick, world) {
      const input = hands.at(tick, world);
      if (tick === buy) input.presses.push("shop.buy:" + (kind === "dart" ? "darts" : "ball"));
      return input;
    },
  };
  night.setSource(source);
  const before = new Set(w.things.list.map(t => t.id));
  for (let n = 0; n < 2400; ++n) {
    e.step(1);
    const t = w.things.list.find(t => t.kind === kind && !before.has(t.id));
    if (!t?.asleep) continue;
    const id = t.id;
    e.step(120);
    const [x, , z] = tablePort.layout(w).menEyes[man];
    hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
    return { night, e, w, hands, id };
  }
  throw new Error("not delivered: " + kind);
}
