import { it } from "vitest";
import { audit } from "./audit";
for (const tier of ["rough", "film"] as const) {
  it("full Donnie seed 3: reserve to pot, " + tier, () => audit("Donnie", 3, tier, "full"), 600_000);
  it("full Vince seed 93: reserve to pot, " + tier, () => audit("Vince", 93, tier, "full"), 600_000);
}
