import { readFileSync } from "node:fs";
const a = JSON.parse(readFileSync(process.argv[2], "utf8"));
const ang = (p, q) => { const d = Math.abs(p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3]); return (2 * Math.acos(Math.min(1, d)) * 180) / Math.PI; };
const say = (d) => (d ? `${d.name.replace("donnie.action.", "").replace("donnie.", "")}@${d.step}${d.as === "HOLD" ? "h" : ""}${d.mix !== undefined ? ` mix ${d.mix.toFixed(3)}` : ""}${d.over ? ` over ${d.over.name.replace("donnie.action.", "")}@${d.over.step}` : ""}${d.ahead ? ` ahead ${d.ahead}` : ""}${d.arm ? ` arm ${d.arm.side}:${d.arm.name.replace("donnie.action.", "")}@${d.arm.step}` : ""}${d.from ? ` <= [${say(d.from)}]` : ""}` : "-");
let prev = null;
for (const r of a.rows) {
  if ((r.tick - 56572) % 4 !== 0 || r.tick < 56552 || r.tick > 56592) { continue; }
  const turns = prev ? r.chain.map((b, i) => `${b.name} ${ang(b.local, prev.chain[i].local).toFixed(1)}/${ang(b.world, prev.chain[i].world).toFixed(1)}`).join(", ") : "";
  console.log(`${r.tick} ${r.action}.${r.variant}(${r.actionSince}..${r.until}) cut ${r.cut} | ${say(r.drawn)} | local/world turn deg: ${turns} | ${JSON.stringify(r.things)}`);
  prev = r;
}
