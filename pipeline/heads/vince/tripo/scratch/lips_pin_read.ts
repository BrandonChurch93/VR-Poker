// lips_pin_read.ts <tree>: READS, and writes nothing. In <tree> (a scratch tree with a pair laid in its
// public/assets/men), what the men's tool reads from Vince's head and body files now (measureLips of
// src/scenes/men/holds.tool.ts, as tests/scene.men.holds.test.ts calls it) against that tree's
// src/scenes/men/lips.measured.json, figure by figure, on both tiers. The test stops at the first tier that
// differs (rough), so it does not say what film reads; this does.
// Neither the tool nor the file is this branch's (lead's B4004): nothing of them is changed.
// Run from <tree>: npx tsx <this file> <tree>
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
const tree = process.argv[2]!;
const { glassFileOf, LIPS_FILE, measureLips } = await import(`${tree}/src/scenes/men/holds.tool.ts`);
const onDisk = JSON.parse(readFileSync(LIPS_FILE, "utf8"));
const rows = JSON.parse(readFileSync(glassFileOf("Vince"), "utf8")).performances;
const flat = (o: any, p = ""): Record<string, string> =>
  Object.entries(o).reduce((a: any, [k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? Object.assign(a, flat(v, p + k + ".")) : ((a[p + k] = JSON.stringify(v)), a)), {});
for (const set of ["rough", "film"] as const) {
  const sha = createHash("sha256").update(readFileSync(`${tree}/public/assets/men/vince-head.${set}.glb`)).digest("hex");
  const now = flat(JSON.parse(JSON.stringify(await measureLips("Vince", set, rows))));
  const was = flat(onDisk.Vince[set]);
  const keys = [...new Set([...Object.keys(now), ...Object.keys(was)])];
  const d = keys.filter((k) => now[k] !== was[k]);
  console.log(`${set}: the head file laid has sha256 ${sha}; ${keys.length} figures; ${d.length} differ`);
  for (const k of d) console.log(`   ${k}: the file ${was[k]}, read now ${now[k]}`);
}
