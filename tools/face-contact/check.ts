// npx tsx tools/face-contact/check.ts [Sal|Vince|Donnie] [film|rough]
import { MEN } from "../../src/faces/names";
import { loadContactHead } from "./mesh";
import { measure } from "./measure";

const args = process.argv.slice(2);
const sets = ["film", "rough"] as const;
const actors = MEN.filter(m => !args[0] || m === args[0]);
const tiers = sets.filter(s => !args[1] || s === args[1]);
if (args.length > 2 || !actors.length || !tiers.length)
  throw new Error("Expected [Sal|Vince|Donnie] [film|rough]");

const rows = [];
for (const man of actors) for (const tier of tiers) {
  try {
    rows.push(measure(await loadContactHead(man, tier)));
  } catch (err) {
    rows.push({ man, tier, status: "NOT MEASURED", error: String(err) });
  }
}
const failed = rows.some(r => r.status === "FAIL");
console.log(JSON.stringify({
  status: failed ? "FAIL" : "NOT MEASURED",
  scope: "Shipped heads: base, between lines, each named slider, matching turns, baked mood mixes and row strengths.",
  test: "Strict 3D crossings; FAIL only at exposed forward motion cores (eyes only at full blink). Segment length is NOT penetration depth.",
  incomplete: "No exact anatomy labels, mixed tongue/gum faces, containment, open socket verdict, continuous movement or speech overlays. Never a whole gate PASS.",
  rows,
}));
process.exitCode = failed ? 1 : 2;
