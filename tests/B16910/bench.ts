import { readFileSync } from "node:fs";
import { config } from "../../src/core/config";
import { emptyWorld } from "../../src/core/world";
import { giveActFile } from "../../src/faces/acts";
import { readPerformance } from "../../src/faces/performance";
import { setTable } from "../../src/scenes/table/setup";
import { ownAt, type OwnTable } from "../../src/scenes/men/own";
import own from "../../src/scenes/vince/built/own.json";
import { headDrawnAt } from "../../src/scenes/vince/built/headdrawn";
import { ownDrawnAt, SIPS } from "../../src/scenes/vince/built/played";

export const k = config.clock.tickHz / config.clock.puppetStepHz;
export const start = 200;
export function load() {
  for (const id of ["F1.28", "F1.30"]) {
    const f = readPerformance(JSON.parse(readFileSync(`public/faces/${id}.json`, "utf8")));
    if (!f || f.id !== id) throw Error(id);
    giveActFile(f);
  }
}
export function bench(action: "idle" | "sip", variant = 0) {
  const w = emptyWorld(config, 2);
  setTable(w.things);
  w.ui.screen = "seated";
  w.game.started = true;
  const s = w.men.Vince;
  const span = action === "idle" ? 8 : SIPS[`vince.action.sip.${variant + 1}`]!.steps * k;
  Object.assign(s, { action, actionSince: start, actionUntil: start + span, variant });
  Object.defineProperty(s, "headDrawn", { configurable: true, get: () => headDrawnAt(w, w.tick, config) });
  Object.defineProperty(s, "own", { get: () => ownAt(own as unknown as OwnTable, ownDrawnAt(s, w.tick, k)) });
  return w;
}
