import { afterAll, expect } from "vitest";
import { appendFileSync } from "node:fs";
import { ShopEngine } from "/home/user/workspace/VR-Poker/src/shop/engine";
const seen = new WeakMap<object, number>();
let taken = 0; let engines = 0; let steps = 0; let tableWaitAsks = 0; const waitOrders = new Set<string>(); const waitItems: Record<string, number> = {};
const items: Record<string, number> = {};
const proto = ShopEngine.prototype as any;
if (!proto.__counted) {
  proto.__counted = true;
  const capOn = proto.capOn;
  proto.capOn = function (list: unknown, itemId: string, headHoldsNothing = false, tablesWait = true) {
    const r = capOn.call(this, list, itemId, headHoldsNothing, tablesWait);
    // The table's wait fired: the whole answer waits, and the cap's own answer (asked without the table's wait) does not.
    if (r.waits && tablesWait && !headHoldsNothing && !capOn.call(this, list, itemId, headHoldsNothing, false).waits) {
      tableWaitAsks += 1; waitItems[itemId] = (waitItems[itemId] ?? 0) + 1;
      waitOrders.add(`${engines}|${itemId}|${this.takeOff.field ? "takeoff:" + this.takeOff.field.thing : "gone:" + this.gone.join(",")}`);
    }
    return r;
  };
  const step = proto.step;
  proto.step = function (...a: unknown[]) {
    const r = step.apply(this, a);
    steps += 1;
    if (!seen.has(this)) engines += 1;
    const n = this.fullOrders.length; const was = seen.get(this) ?? 0;
    const from = n < was ? 0 : was;
    for (let i = from; i < n; i++) { taken += 1; const id = this.fullOrders[i].itemId; items[id] = (items[id] ?? 0) + 1; }
    seen.set(this, n);
    return r;
  };
}
afterAll(() => { appendFileSync(process.env.COUNT_OUT as string, JSON.stringify({ file: String(expect.getState().testPath).replace(/^.*\/tests\//, "tests/"), engines, steps, taken, items, tableWaitAsks, waitItems, why: [...waitOrders].slice(0, 12) }) + "\n"); });
