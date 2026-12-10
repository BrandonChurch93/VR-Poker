import { readFileSync } from "node:fs";
const lo = Number(process.argv[4] ?? 81786), hi = Number(process.argv[5] ?? 81790);
const d = (p, q) => (p && q ? (1000 * Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])).toFixed(2) : "-");
const dy = (p, q) => (p && q ? (1000 * (p[1] - q[1])).toFixed(2) : "-");
for (const [tag, f] of [["NEW", process.argv[2]], ["OLD", process.argv[3]]]) {
  const a = JSON.parse(readFileSync(f, "utf8"));
  const by = new Map();
  for (const m of a.mw) { if (!by.has(m.tick)) by.set(m.tick, []); by.get(m.tick).push(m); }
  console.log(tag);
  let prevLifts = null, prevTop = null;
  for (let t = lo - 1; t <= hi; t++) {
    const ms = by.get(t) ?? [];
    const top = ms.filter((m) => m.tag === "top").pop();
    const lifts = ms.filter((m) => m.tag === "lift");
    const bm = ms.filter((m) => m.tag === "beforeMoney").pop();
    if (t >= lo) {
      const pb = (by.get(t - 1) ?? []).filter((m) => m.tag === "beforeMoney").pop();
      console.log(`  ${t}${t % 4 === 0 ? " STEP" : "     "} top: standing ${top ? (1000 * (top.standingTop - top.feltY)).toFixed(2) : "-"} mm over the felt, with the way ${top ? (1000 * (top.withWay - top.feltY)).toFixed(2) : "-"} mm (${top && prevTop ? (1000 * (top.withWay - prevTop.withWay)).toFixed(2) : "-"} on the tick), share ${top ? top.share.toFixed(3) : "-"} | hand_R after all lifts against the tick before ${d(bm?.handR, pb?.handR)} mm | lifts: ${lifts.map((l, i) => `#${i} top ${(1000 * (l.top - (top?.feltY ?? 0))).toFixed(1)} stackShare ${l.stackShare.toFixed(3)} rest ${l.rest.toFixed(2)} lays ${d(l.after, l.before)} mm (up ${dy(l.after, l.before)}); its start against the tick before ${d(l.before, prevLifts?.[i]?.before)} mm, its end ${d(l.after, prevLifts?.[i]?.after)} mm`).join(" ; ")}`);
    }
    prevLifts = lifts; prevTop = top;
  }
}
