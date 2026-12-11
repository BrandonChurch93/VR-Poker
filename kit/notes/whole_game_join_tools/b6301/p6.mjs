// B6340 (3): the print made from what a5.mjs brought back (got), the clocks, and the CPU profile. Outside the repo.
import { readFileSync, readdirSync } from "node:fs";
const f1 = (v) => (v == null || Number.isNaN(v) ? "?" : v.toFixed(1));
export const report = (got, clock, profile, distDir = "/home/user/workspace/VR-Poker/dist/assets", bundleText = null) => {
  const L = []; const b = got.b6340; const f0 = b.f0;
  const r1 = (o) => (o ? Object.entries(o).map(([k, v]) => `${k} ${k.endsWith("#") ? v : v.toFixed(1)}`).join(", ") : "none");
  const miss = b.cap.filter((c) => c.op === "get-miss"); const sets = b.cap.filter((c) => c.op === "set");
  const P = got.plate ? got.plate.turn : null; const M = miss.length ? miss[0].frame - f0 : null;
  L.push(`B6340 (i) THE 2D CANVAS WORK after the press, by turn (name ms, name# calls); turns with none are left out:`);
  const turns2d = Object.keys(b.c2d).map(Number).sort((x, y) => x - y);
  for (const k of turns2d.slice(0, 12)) L.push(`      turn ${k - f0}: ${r1(b.c2d[k])}`);
  if (turns2d.length > 12) L.push(`      (${turns2d.length - 12} more turns with 2D calls: ${turns2d.slice(12).map((k) => k - f0).join(" ").slice(0, 300)})`);
  if (!turns2d.length) L.push(`      none on any turn after the press`);
  for (const [label, n] of [["the turn the card is made on", M], ["the turn the plate is first drawn on", P]]) if (n != null) L.push(`   2D canvas work on turn ${n} (${label}): ${r1(b.c2d[f0 + n])}; fonts' status/loads open at its start: ${b.fontStatus[f0 + n] ?? "?"}`);
  const fa = b.fontCalls.filter((c) => c.afterPress);
  L.push(`   a font's load: ${b.fontCalls.length} calls in all, ${fa.length} after the press${fa.length ? ": " + fa.slice(0, 6).map((c) => `${c.what}(${c.arg}) turn ${c.turn}, ${c.t1 == null ? "STILL OPEN" : (c.t1 - c.t0).toFixed(1) + " ms"}`).join("; ") : ""}; before the press: ${b.fontCalls.filter((c) => !c.afterPress).slice(0, 6).map((c) => `${c.what}(${c.arg}) ${c.t1 == null ? "STILL OPEN" : (c.t1 - c.t0).toFixed(1) + " ms"}`).join("; ") || "none"}; open at the read's end: ${b.fontOpen}`);
  L.push(`B6340 (ii) THE KEPT-CARD MAP, keys that begin "caption|": ${miss.length} asked and not held (the card is then made), ${sets.length} set; asked and held on ${Object.keys(b.capHits).length} turns (first on turn ${b.capFirstHit ? b.capFirstHit.frame - f0 : "none"})`);
  for (const m of miss.slice(0, 6)) {
    const st = sets.find((x) => x.key === m.key && x.t >= m.t); const k = m.frame; const c0 = b.cb0[k], c1 = b.cb1[k];
    L.push(`   CARD ASKED on turn ${k - f0}: key "${m.key}"; the turn's callbacks begin -> the ask ${f1(m.t - c0)} ms; the ask -> the card set (captionCard + textureOf) ${st ? f1(st.t - m.t) : "NOT SET"} ms${st ? ` (${st.w}x${st.h}, texture ${st.hasTexture})` : ""}; the set -> the callbacks' end ${st ? f1(c1 - st.t) : "?"} ms; callbacks begin -> end ${f1(c1 - c0)} ms; page-thread ms of the turn ${f1((got.turns.find((t) => t.n === k - f0) || {}).work)}`);
    const arr = b.bigArr.filter((a) => a.frame === k);
    for (const a of arr.slice(0, 14)) L.push(`      ${f1(a.t0 - m.t)} ms after the ask: ${a.op}${a.from ? " from " + a.from : ""}, ${a.bytes} B${a.srcLen != null ? ", source length " + a.srcLen : ""}, took ${f1(a.t1 - a.t0)} ms`);
    if (!arr.length) L.push(`      no typed array of 1,000,000 B or over was made, set, sliced or filled on that turn after the ask (hooked: Uint8ClampedArray made; set, slice, fill, copyWithin of any typed array)`);
  }
  if (!profile) { L.push(`B6340 (iii) NO PROFILE`); return L; }
  // clocks
  const offA = clock.nav * 1000; const offB = ((clock.ts1 + clock.ts2) / 2) * 1000 - clock.pn;
  const off = Math.abs(offA - offB) < 50 ? offA : offB;
  const nodes = new Map(); const parent = new Map();
  for (const n of profile.nodes) nodes.set(n.id, n);
  for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const N = profile.samples.length; const ts = new Float64Array(N); let t = profile.startTime;
  for (let i = 0; i < N; i++) { t += profile.timeDeltas[i]; ts[i] = t / 1000 - off; }
  L.push(`B6340 (iii) THE PROFILE: ${N} samples, ${((profile.endTime - profile.startTime) / 1e6).toFixed(1)} s; clocks: the page's time origin by NavigationStart and by a bracketed performance.now() differ by ${(offA - offB).toFixed(1)} ms (${off === offA ? "NavigationStart used" : "the bracket used"})`);
  let text = bundleText; let bundleName = null;
  try { if (!text) { bundleName = readdirSync(distDir).find((f) => /^index-.*\.js$/.test(f)); text = readFileSync(`${distDir}/${bundleName}`, "utf8"); } } catch (e) { L.push(`   bundle not read: ${String(e).slice(0, 100)}`); }
  let lineStart = [0]; if (text) for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) lineStart.push(i + 1);
  const offOf = (cf) => (text && /index-.*\.js$/.test(cf.url) ? lineStart[cf.lineNumber] + cf.columnNumber : -1);
  const head = (cf) => { const o = offOf(cf); return o >= 0 ? text.slice(Math.max(0, o - 28), o + 70).replace(/\s+/g, " ") : ""; };
  const nameOf = (cf) => `${cf.functionName || "(anonymous)"} ${cf.url ? cf.url.split("/").pop().slice(0, 22) : "(no file)"}:${cf.lineNumber}:${cf.columnNumber}`;
  const keyOf = (cf) => `${cf.functionName}|${cf.url}|${cf.lineNumber}|${cf.columnNumber}`;
  // the arrow that holds the second "caption|" of the bundle: the function of the profile that starts nearest before it
  let capKey = null; let capOff = -1;
  if (text) { const i1 = text.indexOf("caption|${"); const i2 = text.indexOf("caption|${", i1 + 1); capOff = i2 >= 0 ? i2 : i1; let best = -1; for (const n of profile.nodes) { const o = offOf(n.callFrame); if (o >= 0 && o <= capOff && o > best) { best = o; capKey = keyOf(n.callFrame); } } L.push(`   the caption branch's own function (the arrow given to u.captions.forEach, src/ui/words3d.ts lines 433-460): the bundle's function that starts nearest before the key's text, ${capOff - best} chars before it: ...${text.slice(Math.max(0, best - 30), best + 50).replace(/\s+/g, " ")}...`); }
  const windowOf = (n, label) => { const k = f0 + n; const c0 = b.cb0[k], c1 = b.cb1[k]; if (c0 === undefined || c1 === undefined) { L.push(`   turn ${n}: no callback times`); return; } windowAt(c0, c1, `TURN ${n} (${label}): callbacks begin -> end`); };
  const windowAt = (c0, c1, title) => {
    const self = new Map(); const incl = new Map(); let total = 0; let capFirst = null, capLast = null, capMs = 0;
    for (let i = 0; i < N - 1; i++) {
      if (ts[i] < c0 || ts[i] >= c1) continue;
      const d = Math.min(ts[i + 1], c1) - ts[i]; total += d;
      let id = profile.samples[i]; const leaf = nodes.get(id).callFrame; const lk = keyOf(leaf);
      const sv = self.get(lk) || { ms: 0, cf: leaf }; sv.ms += d; self.set(lk, sv);
      const seen = new Set(); let hasCap = false;
      while (id !== undefined) { const cf = nodes.get(id).callFrame; const kk = keyOf(cf); if (!seen.has(kk)) { seen.add(kk); const iv = incl.get(kk) || { ms: 0, cf }; iv.ms += d; incl.set(kk, iv); } if (kk === capKey) hasCap = true; id = parent.get(id); }
      if (hasCap) { if (capFirst === null) capFirst = ts[i]; capLast = Math.min(ts[i + 1], c1); capMs += d; }
    }
    const idle = [...self.values()].filter((v) => ["(idle)", "(program)", "(garbage collector)"].includes(v.cf.functionName)).map((v) => `${v.cf.functionName} ${f1(v.ms)}`).join(", ");
    L.push(`   ${title} ${f1(c1 - c0)} ms; sampled inside ${f1(total)} ms; of that ${idle || "no idle, program or collector time"}`);
    L.push(`      THE CAPTION BRANCH on this turn (samples whose stack holds that arrow): first sample ${capFirst === null ? "NONE" : f1(capFirst - c0) + " ms after the callbacks begin"}, last ends ${capLast === null ? "?" : f1(capLast - c0)} ms; first to last ${capFirst === null ? "?" : f1(capLast - capFirst)} ms; sampled inside it ${f1(capMs)} ms`);
    L.push(`      by function, time in the function itself (ms | name file:line:col | the bundle's text there):`);
    for (const v of [...self.values()].sort((x, y) => y.ms - x.ms).slice(0, 14)) L.push(`         ${f1(v.ms)} | ${nameOf(v.cf)} | ${head(v.cf)}`);
    L.push(`      by function, time in it and in all it calls (ms | name file:line:col | the bundle's text there):`);
    for (const v of [...incl.values()].filter((v) => v.cf.functionName !== "(root)").sort((x, y) => y.ms - x.ms).slice(0, 18)) L.push(`         ${f1(v.ms)} | ${nameOf(v.cf)}${keyOf(v.cf) === capKey ? " [THE CAPTION ARROW]" : ""} | ${head(v.cf)}`);
  };
  if (M != null) windowOf(M, "the turn the card is made on");
  if (P != null && P !== M) windowOf(P, "the turn the plate is first drawn on");
  { const others = got.turns.filter((t) => t.work > 5 && t.n !== M && t.n !== P && M != null && t.n < M).slice(-1)[0]; if (others) windowOf(others.n, "the drawing turn before, for a side by side"); }
  // B6359 (2)
  L.push(`B6359 (2) PROGRAMS LINKED AFTER THE PRESS, each (turn | s after the press | name kind [marks] | links of the same two sources in all): ${(got.againKeys || []).map((l) => `${l.turn} | ${l.s.toFixed(2)} | ${l.name} ${l.kind} [${l.marks}] | ${got.linkCount[l.key]}`).join("; ") || "none"}`);
  L.push(`B6359 (2) DRAWER CALLS OF 50 ms OR OVER: ${(got.slow || []).length}`);
  for (const c of (got.slow || []).slice(0, 30)) L.push(`   ${c.afterPress ? "turn " + (c.frame - f0) + ", " + c.sAfterPress.toFixed(2) + " s after the press" : "before the press (turn " + c.frame + " of the page)"}: ${c.name}${c.arg != null ? "(0x" + c.arg.toString(16) + ")" : ""} ${f1(c.ms)} ms; its program: ${c.prog ? `${c.prog.name} ${c.prog.kind} [${c.prog.marks}], linked on ${c.prog.linkedAfter ? "turn " + (c.prog.linkedFrame - f0) + " after the press" : "the page's turn " + c.prog.linkedFrame + ", before the press"}, links of the same two sources in all ${got.linkCount[c.prog.key]}` : "none known"}${c.defines ? "; its marks in full: " + c.defines : ""}`);
  { const pStart = profile.startTime / 1000 - off; const t1 = b.cb0[f0 + 1]; L.push(`B6359 (2) FROM SEATED TO THE FIRST TURN: the press at ${f1(b.press)} ms of the page's clock; the profile begins ${((pStart - b.press) / 1000).toFixed(2)} s after the press; turn 1's callbacks begin ${((t1 - b.press) / 1000).toFixed(2)} s after the press`); windowAt(pStart, t1, "THE STRETCH from the profile's start to turn 1's callbacks:"); }
  { const big = got.turns.filter((t) => t.work > 1000).slice(0, 3); for (const t of big) if (t.n !== M && t.n !== P) windowOf(t.n, "a turn of over 1,000 ms"); L.push(`   turns of over 1,000 ms on the page's thread: ${big.map((t) => `${t.n}: ${t.work} ms`).join("; ") || "none"}; the turns' callbacks begin, s after the press (1 to 6): ${[1, 2, 3, 4, 5, 6].map((n) => ((b.cb0[f0 + n] - b.press) / 1000).toFixed(2)).join(", ")}`); }
  return L;
};
if (process.argv[1] && process.argv[1].endsWith("p6.mjs") && process.argv[2]) {
  const g = JSON.parse(readFileSync(`/tmp/b6301/${process.argv[2]}.got.json`, "utf8")); const p = JSON.parse(readFileSync(`/tmp/b6301/${process.argv[2]}.profile.json`, "utf8"));
  const text = process.argv[3] ? readFileSync(process.argv[3], "utf8") : null;
  for (const l of report(g.got, g.clock, p, undefined, text)) console.log(l);
}
