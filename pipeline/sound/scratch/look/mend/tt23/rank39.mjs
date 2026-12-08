// SCRATCH (B2197 (3), B2263 (1)): the plan's units with a spoken line never bought, ranked by how often their rows
// were played in the three kept nights (night.first, autoplay, seeds 2, 3, 1987). Reads only; writes where --out says.
import fs from "node:fs";
const R = "/home/user/workspace/VR-Poker/", D = "/tmp/look/mend/tt23/";
const plan = JSON.parse(fs.readFileSync(R + "pipeline/sound/rest/plan.json", "utf8"));
const lines = JSON.parse(fs.readFileSync(R + "script/lines.json", "utf8"));
const L = new Map((Array.isArray(lines) ? lines : lines.lines).map((l) => [l.id, l]));
const T = new Map(JSON.parse(fs.readFileSync(R + "pipeline/sound/rest/voice-plays-by-line.json", "utf8")).rows.map((r) => [r.id, r]));
const nights = { 2: "pmB.night.s2.json", 3: "pm.night.s3.json", 1987: "pmB.night.s1987.json" };
const plays = {};
for (const [seed, f] of Object.entries(nights)) { const j = JSON.parse(fs.readFileSync(D + f, "utf8")); const c = new Map(); for (const r of j.rows) c.set(r.id, (c.get(r.id) ?? 0) + 1); plays[seed] = c; }
const spoken = plan.units.filter((u) => u.ids.some((id) => L.get(id)?.kind === "line"));
const rows = spoken.map((u) => {
  const per = Object.fromEntries(Object.keys(nights).map((s) => [s, u.ids.reduce((a, id) => a + (plays[s].get(id) ?? 0), 0)]));
  const byRow = u.ids.map((id) => `${id} ${Object.keys(nights).map((s) => plays[s].get(id) ?? 0).join("/")}`);
  const tab = ["first", "later", "doing"].map((k) => u.ids.reduce((a, id) => a + (T.get(id)?.playsANight?.[k] ?? 0), 0));
  const share = ["first", "later", "doing"].map((k) => Math.max(...u.ids.map((id) => T.get(id)?.shareOfNights?.[k] ?? 0)));
  return { tab, share, key: u.key, ids: u.ids, credits: u.credits, planPlays: u.plays, per, sum: per[2] + per[3] + per[1987], nights: Object.values(per).filter((x) => x > 0).length, byRow, speakers: [...new Set(u.ids.map((id) => L.get(id)?.speaker))].join("+") };
}).sort((a, b) => b.sum - a.sum || b.nights - a.nights || b.planPlays - a.planPlays || a.credits - b.credits || a.key.localeCompare(b.key));
let run = 0; const out = [];
out.push(`units ${rows.length}; rows ${rows.reduce((a, r) => a + r.ids.length, 0)}; credits planned ${rows.reduce((a, r) => a + r.credits, 0)}; kinds of the plan's other units: ${plan.units.length - rows.length}`);
out.push("rank | unit | who | rows (plays in the kept nights of seed 2/3/1987) | sum of the three | the joiner's table, plays a night first/later/doing (share of nights it plays in) | the plan's plays | credits planned | running sum");
rows.forEach((r, i) => { run += r.credits; out.push(`${String(i + 1).padStart(2)} | ${r.key} | ${r.speakers} | ${r.byRow.join("; ")} | ${r.sum} | ${r.tab.map((x) => x.toFixed(4)).join("/")} (${r.share.map((x) => (100 * x).toFixed(1) + "%").join("/")}) | ${r.planPlays} | ${r.credits} | ${run}`); });
const o = process.argv.indexOf("--out"); if (o > 0) fs.writeFileSync(process.argv[o + 1], out.join("\n") + "\n");
console.log(out.join("\n"));
if (0) console.log(JSON.stringify({ planKeys: Object.keys(plan.sources ?? {}), src: JSON.stringify(plan.sources).slice(0, 700) }));
