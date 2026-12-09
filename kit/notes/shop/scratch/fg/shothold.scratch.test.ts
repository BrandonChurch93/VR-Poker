// SCRATCH, NOT COMMITTED TO THE LINE (the lead's B5226 (3): a print with no build): the NOT MET line "a shot holds
// an order's taking by up to 16 ticks; UNKNOWN by measure which of the two holds it" (a level-1 line said, or Sal
// dealing: src/shop/system.ts computeServeGate, src/shop/buying.ts line 528). The whole night through every system
// (startNight, preset night.later): the camera bought, shot every 210 ticks; an order of a second thing pressed
// the tick before, on and after the 7th shot's tick, and the same press in a night with no 7th shot. Each tick
// from the press on: the lines being said with their moment and its level, Sal's action, the view's stage, the
// order's phase. No src line is changed; this file is copied into tests/, run and taken out.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { MOMENT } from "../src/talk/data";

const HZ = config.clock.tickHz;
const use = (action: Record<string, unknown>): string => `shop.use:${JSON.stringify(action)}`;
const SNAP = use({ item: "camera", kind: "snap", centerMan: null });
const EVERY = Math.round(config.shop.cameraRechargeSeconds * HZ) + 30;
const SHOT = 600 + 6 * EVERY;

const night = (second: string, press: number, shots: number, name: string, camera = true): void => {
  const script: { tick: number; presses: string[] }[] = camera ? [{ tick: 30, presses: ["shop.buy:camera"] }] : [];
  for (let i = 0; i < shots; i++) script.push({ tick: 600 + i * EVERY, presses: [SNAP] });
  const at = script.find((s) => s.tick === press);
  if (at) at.presses.push(`shop.buy:${second}`); else script.push({ tick: press, presses: [`shop.buy:${second}`] });
  script.sort((a, b) => a.tick - b.tick);
  const n = startNight({ preset: "night.later", script });
  const w = n.engine.world;
  const rows: string[] = []; let last = ""; let taken: number | null = null; let from = 0;
  let level1 = 0, deal = 0, both = 0, neither = 0;
  while (w.tick < press + 40) {
    n.engine.step(1);
    const t = w.tick;
    if (t < press - 2) continue;
    const said = w.talk.speaking.map((l) => `${l.momentId ?? "no moment"}${l.momentId !== null ? ` L${MOMENT.get(l.momentId)?.level ?? "?"}` : ""}`);
    const l1 = w.talk.speaking.some((l) => l.momentId !== null && MOMENT.get(l.momentId)?.level === 1);
    const dealing = w.men.Sal.action === "deal" || w.game.view?.stage === "deal";
    const order = w.shop.orders.find((o) => o.item === second);
    const serve = w.shop.serve && w.shop.serve.item === second ? w.shop.serve.phase : null;
    if (order && taken === null && serve === null) { if (from === 0) from = t; if (l1 && dealing) both++; else if (l1) level1++; else if (dealing) deal++; else neither++; }
    if (serve !== null && taken === null) taken = t;
    const row = `said [${said.join("; ") || "nothing"}] level-1 ${l1}; Sal ${w.men.Sal.action}, stage ${w.game.view?.stage ?? "?"}, dealing ${dealing}; order ${order ? "asked" : "none"}, serve ${serve ?? "none"}; flashTick ${w.shop.flashTick ?? "null"}`;
    if (row !== last) { rows.push(`  tick ${t}: ${row}`); last = row; }
  }
  console.log(`PRINT ${name} (${second} pressed at tick ${press}, ${shots} shots${shots > 0 ? `, the last at ${600 + (shots - 1) * EVERY}` : ""}): the order asked and not yet taken from tick ${from}; its serve begun at tick ${taken ?? "never in the print"}${taken !== null ? ` (${taken - press} ticks after the press)` : ""}; of the ticks it waited: a level-1 line alone on ${level1}, Sal dealing alone on ${deal}, both on ${both}, neither on ${neither}\n${rows.join("\n")}`);
};

describe("SCRATCH PRINT, NO BAR: what holds an order's taking about a shot", () => {
  it("lighter pressed about the 7th shot, and with no 7th shot", () => {
    for (const second of ["lighter", "beer"]) {
      night(second, SHOT - 1, 7, "the press the tick before the shot");
      night(second, SHOT, 7, "the press on the shot's tick");
      night(second, SHOT + 1, 7, "the press the tick after the shot");
      night(second, SHOT, 6, "the same press, no 7th shot");
      night(second, SHOT, 0, "the same press, the camera bought and never shot");
      night(second, SHOT, 0, "the same press, no camera bought", false);
      night(second, SHOT + 600, 7, "the press 600 ticks after the shot");
    }
    expect(true).toBe(true);
  }, 600_000);
});
