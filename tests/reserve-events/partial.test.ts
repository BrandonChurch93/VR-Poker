// Diagnostic only: same two registered givers as the historical suite.
import { it } from "vitest";
import { audit } from "./audit";
for (const tier of ["rough", "film"] as const) {
  it("partial Donnie seed 3: reserve to pot, " + tier, () => audit("Donnie", 3, tier, "partial"), 600_000);
  it("partial Vince seed 93: reserve to pot, " + tier, () => audit("Vince", 93, tier, "partial"), 600_000);
}
