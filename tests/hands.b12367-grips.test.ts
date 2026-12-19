import { expect, it } from "vitest";
import { HAND_SIDES } from "../src/core/world";
import { measureFan, measureChain } from "../tools/lib/grip-routes";
import { kinds, loop } from "./grip-loop";

for (const side of HAND_SIDES) {
  it.each(kinds)("B12367: %s by "+side+" controller", kind => {
    const row=loop(kind,side);
    console.log("ROW", JSON.stringify(row));
    expect(row.errors).toEqual({});
  }, 30_000);
  it("B12367: fan (scripted), chain (mouse), "+side, ()=>{
    for (const measure of [measureFan,measureChain]) {
      const row=measure(side);
      console.log("OTHER", JSON.stringify(row));
      expect(row.why).toEqual([]);
      expect(row.pass).toBe(true);
    }
  }, 30_000);
}
