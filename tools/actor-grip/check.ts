// Run from the repository root. Stdout: one JSON document. Exit 1:
// witnessed crossing. Exit 2: incomplete or unavailable. Never a gate pass.
import { parseArgs } from "node:util";
import { config } from "../../src/core/config";
import { probe, result } from "./probe";

try {
  const { values } = parseArgs({ options: {
    ticks: { type:"string", default:"6840" },
    seed: { type:"string", default:String(config.seed) },
    tier: { type:"string", default:"both" },
  }});
  const ticks = Number(values.ticks), seed = Number(values.seed);
  if (!Number.isSafeInteger(ticks) || ticks < 0 || !Number.isSafeInteger(seed) ||
      !["rough","film","both"].includes(values.tier))
    throw Error("Use --tier rough|film|both --seed INTEGER --ticks NONNEGATIVE_INTEGER (0: bench only)");
  const runs = [], unavailable = [];
  for (const tier of ["rough","film"] as const) {
    if (values.tier !== tier && values.tier !== "both") continue;
    try { runs.push(await probe(tier,seed,ticks)); }
    catch (e) { unavailable.push({ tier, status:"NOT MEASURED", reason:e instanceof Error ? e.message : String(e) }); }
  }
  const out = result(runs);
  console.log(JSON.stringify({ ...out, unavailable }));
  process.exitCode = out.status === "FAIL" ? 1 : 2;
} catch (e) {
  console.log(JSON.stringify({ status:"NOT MEASURED", reason:e instanceof Error ? e.message : String(e) }));
  process.exitCode = 2;
}
