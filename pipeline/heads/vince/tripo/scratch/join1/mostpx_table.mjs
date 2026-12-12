// mostpx_table.mjs -- reads /dev/shm/join1/mostpx_stills/px.jsonl alone (the px read after each still of the ONE start of B7028 (2)) and
// prints the table and the forecast lines X2 to X6 of mostpx_words.txt, each HELD or FELL. It draws nothing and writes no file.
// use: node /dev/shm/join1/mostpx_table.mjs      No line of this print is cut.
import { readFileSync } from "node:fs";
const F = "/dev/shm/join1/mostpx_stills/px.jsonl";
const rows = readFileSync(F, "utf8").split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l));
const say = (s) => console.log(s);
const f2 = (v) => (v === null || v === undefined ? "--" : v.toFixed(2)); const pxs = (p) => (p ? `(${p[0].toFixed(2)}, ${p[1].toFixed(2)})` : "--");
const TENTHS = ["own00", "own01", "own02", "own03", "own04", "own05", "own06", "own07", "own08", "own09", "own10"]; const FOUR = ["rest", "scowl", "sideEye", "smile"];
const POSES = [...TENTHS, ...FOUR]; const SIDES = ["placed", "scratch"];
const box = (r) => { const xs = r.placesPx.map((p) => p[0]), ys = r.placesPx.map((p) => p[1]); return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };
const get = (side, view, pose) => rows.find((r) => r.side === side && r.view === view && r.pose === pose);
say(`mostpx_table.mjs: ${F}: ${rows.length} lines | in error ${rows.filter((r) => r.error).length} | the page's head mesh is the file's in ${rows.filter((r) => r.sameMesh).length} | lips read in ${rows.filter((r) => r.lips).length}`);
say(`   the meshes a line to the camera may meet (first line's): ${rows[0] && rows[0].walls ? rows[0].walls.join(" ") : "--"} | the camera's place (first line's): ${rows[0] && rows[0].eye ? rows[0].eye.map((v) => v.toFixed(4)).join(", ") : "--"} | the head mesh's world scale: ${rows[0] ? rows[0].scale : "--"}`);
for (const side of SIDES) for (const view of ["seat", "close"]) {
  say(`######## rough ${side}, ${view}: pose | OPEN of 13 (met by) | inner end px | the 13 places' box px | ring mm | stick mm long, mm thick (radius) | upper lip: mm, at mm from the inner end, stick px, lip px, px apart | lower lip: the same`);
  for (const r of rows.filter((x) => x.side === side && x.view === view)) {
    if (r.error) { say(`   ${r.pose}: NOT READ: ${r.error}`); continue; }
    const b = box(r); const lip = (l) => (l && l.mm !== null && l.mm !== undefined ? `${f2(l.mm)} mm at ${l.atMm.toFixed(1)}, stick ${pxs(l.stickPx)}, lip ${pxs(l.lipPx)}, ${f2(l.pxApart)} px` : "NOT READ");
    say(`   ${r.pose} | ${r.open} (${Object.entries(r.metBy).map(([k, v]) => `${k} ${v}`).join(", ") || "none met"}) | ${pxs(r.innerPx)} | ${f2(b[0])} by ${f2(b[1])} | ${r.innerRadiusMm.toFixed(3)} (${r.ringPoints} points) | ${f2(r.lengthMm)}, ${f2(r.radiusMm)} | ${lip(r.lips && r.lips.upper)} | ${lip(r.lips && r.lips.lower)} | outer end ${pxs(r.outerPx)}`);
  }
}
const held = (ok) => (ok ? "HELD" : "FELL");
say(`X2 (the px read after every still: 64 of 64, none in error, the page's head mesh the file's in all 64): lines ${rows.length}, in error ${rows.filter((r) => r.error).length}, the file's mesh in ${rows.filter((r) => r.sameMesh).length} : ${held(rows.length === 64 && rows.every((r) => !r.error && r.sameMesh))}`);
let same = 0, pairs = 0; const off = [];
for (const side of SIDES) for (const p of POSES) { const a = get(side, "close", p), b = get(side, "seat", p); if (!a || !b || a.error || b.error) { off.push(`${side} ${p} not read`); continue; } pairs += 1; if (a.open === b.open) same += 1; else off.push(`${side} ${p} close ${a.open} seat ${b.open}`); }
say(`X3 (OPEN of the close still is OPEN of the seat still, 30 of 30): pairs read ${pairs}, the same ${same}${off.length ? ` | ${off.join("; ")}` : ""} : ${held(pairs === 30 && same === 30)}`);
const openOf = (side) => TENTHS.map((p) => { const r = get(side, "seat", p); return r && !r.error ? r.open : null; });
const oP = openOf("placed"), oS = openOf("scratch"); const want = []; for (const k of [0, 1, 2]) want.push(["placed", k, 0]); for (const k of [5, 6, 7, 8, 9, 10]) want.push(["placed", k, 13]); for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) want.push(["scratch", k, 13]);
const miss = want.filter(([s, k, w]) => (s === "placed" ? oP : oS)[k] !== w).map(([s, k, w]) => `${s} ${TENTHS[k]} forecast ${w} read ${(s === "placed" ? oP : oS)[k]}`);
say(`X4 (OPEN of 13 at the seat by tenths): the page's read: placed ${oP.join(",")} | scratch ${oS.join(",")} || my sums of row 665 on the files' points: placed 0,0,0,5,9,13,13,13,13,13,13 | scratch 10,13,13,13,13,13,13,13,13,13,13`);
say(`   the 19 cells forecast: as forecast ${want.length - miss.length} of ${want.length}${miss.length ? ` | ${miss.join("; ")}` : ""} | placed own03 not more than own04: ${oP[3]} and ${oP[4]} : ${held(miss.length === 0 && oP[3] !== null && oP[4] !== null && oP[3] <= oP[4])}`);
say(`   OPEN at the seat of the four faces of row 719 (no forecast): ${SIDES.map((s) => `${s} ${FOUR.map((p) => { const r = get(s, "seat", p); return `${p} ${r && !r.error ? r.open : "--"}`; }).join(", ")}`).join(" | ")}`);
const seat = rows.filter((r) => r.view === "seat" && POSES.includes(r.pose) && !r.error), close = rows.filter((r) => r.view === "close" && POSES.includes(r.pose) && !r.error);
const mx = (a) => (a.length ? Math.max(...a) : null), mn = (a) => (a.length ? Math.min(...a) : null);
const sb = seat.map(box), cb = close.map(box); const ring = [...seat, ...close].map((r) => r.innerRadiusMm); const ix = seat.map((r) => r.innerPx[0]), iy = seat.map((r) => r.innerPx[1]);
const x5 = seat.length === 30 && close.length === 30 && mx(sb.map((b) => Math.max(b[0], b[1]))) <= 2.0 && mn(ring) >= 1.0 && mx(ring) <= 1.85 && mn(ix) >= 620 && mx(ix) <= 680 && mn(iy) >= 350 && mx(iy) <= 390 && mx(cb.map((b) => Math.max(b[0], b[1]))) <= 10.0;
say(`X5 (the px at the inner end): seat stills read ${seat.length}: the 13 places' box at most ${f2(mx(sb.map((b) => b[0])))} by ${f2(mx(sb.map((b) => b[1])))} px (forecast at most 2.0 by 2.0) | the ring ${mn(ring) === null ? "--" : mn(ring).toFixed(3)} to ${mx(ring) === null ? "--" : mx(ring).toFixed(3)} mm (forecast 1.00 to 1.85) | the end's middle x ${f2(mn(ix))} to ${f2(mx(ix))}, y ${f2(mn(iy))} to ${f2(mx(iy))} (forecast x 620 to 680, y 350 to 390) | close stills read ${close.length}: box at most ${f2(mx(cb.map((b) => b[0])))} by ${f2(mx(cb.map((b) => b[1])))} px (forecast at most 10.0 by 10.0) : ${held(x5)}`);
for (const s of SIDES) say(`   ${s}: the end's middle at the seat x ${f2(mn(seat.filter((r) => r.side === s).map((r) => r.innerPx[0])))} to ${f2(mx(seat.filter((r) => r.side === s).map((r) => r.innerPx[0])))}, y ${f2(mn(seat.filter((r) => r.side === s).map((r) => r.innerPx[1])))} to ${f2(mx(seat.filter((r) => r.side === s).map((r) => r.innerPx[1])))} | ring ${f2(mn(seat.filter((r) => r.side === s).map((r) => r.innerRadiusMm)))} to ${f2(mx(seat.filter((r) => r.side === s).map((r) => r.innerRadiusMm)))} mm`);
const SUMS = { placed: { rest: [2.34, 0.11], scowl: [0.76, 0.10], sideEye: [0.11, 0.08], smile: [2.22, 0.12] }, scratch: { rest: [0.16, 3.40], scowl: [4.27, 4.16], sideEye: [0.04, 3.40], smile: [0.10, 3.49] } };
let inA = 0, nA = 0, inB = 0, nB = 0, worstMm = 0, worstPx = 0; const offA = [];
for (const s of SIDES) for (const p of FOUR) { const r = get(s, "seat", p); if (!r || r.error || !r.lips) { offA.push(`${s} ${p} not read`); continue; }
  [["upper", 0], ["lower", 1]].forEach(([lipName, k]) => { const l = r.lips[lipName]; nA += 1; nB += 1; if (l.mm === null || l.mm === undefined) { offA.push(`${s} ${p} ${lipName} not read`); return; }
    const d = Math.abs(l.mm - SUMS[s][p][k]); worstMm = Math.max(worstMm, d); if (d <= 0.5) inA += 1; else offA.push(`${s} ${p} ${lipName}: the page ${f2(l.mm)} mm, my sum ${f2(SUMS[s][p][k])} mm`);
    worstPx = Math.max(worstPx, l.pxApart); if (l.pxApart <= 2.5) inB += 1; else offA.push(`${s} ${p} ${lipName}: ${f2(l.pxApart)} px apart`); }); }
say(`X6 (the px at the lips' place, the four faces of row 719, at the seat): (a) the page's mm within 0.50 mm of my sum: ${inA} of ${nA} (forecast 16 of 16), the furthest ${f2(worstMm)} mm | (b) the stick's place and the lip's place at most 2.5 px apart: ${inB} of ${nB} (forecast 16 of 16), the most ${f2(worstPx)} px${offA.length ? ` | ${offA.join("; ")}` : ""} : ${held(nA === 16 && inA === 16 && inB === 16)}`);
const tl = seat.filter((r) => TENTHS.includes(r.pose) && r.lips);
say(`   the 11 tenths at the seat (no forecast): upper lip ${f2(mn(tl.map((r) => r.lips.upper.mm)))} to ${f2(mx(tl.map((r) => r.lips.upper.mm)))} mm, ${f2(mn(tl.map((r) => r.lips.upper.pxApart)))} to ${f2(mx(tl.map((r) => r.lips.upper.pxApart)))} px apart | lower lip ${f2(mn(tl.map((r) => r.lips.lower.mm)))} to ${f2(mx(tl.map((r) => r.lips.lower.mm)))} mm, ${f2(mn(tl.map((r) => r.lips.lower.pxApart)))} to ${f2(mx(tl.map((r) => r.lips.lower.pxApart)))} px apart (stills read ${tl.length})`);
const sl = seat.filter((r) => r.lengthMm); say(`   px a mm at the seat, by the stick's two ends' px and its length on the page (a SUM over a line not square to the eye, so a floor): ${f2(mn(sl.map((r) => Math.hypot(r.innerPx[0] - r.outerPx[0], r.innerPx[1] - r.outerPx[1]) / r.lengthMm)))} to ${f2(mx(sl.map((r) => Math.hypot(r.innerPx[0] - r.outerPx[0], r.innerPx[1] - r.outerPx[1]) / r.lengthMm)))} | by the 13 places' box and the ring (the box's longer side over twice the ring): ${f2(mn(seat.map((r) => Math.max(...box(r)) / (2 * r.innerRadiusMm))))} to ${f2(mx(seat.map((r) => Math.max(...box(r)) / (2 * r.innerRadiusMm))))}`);
