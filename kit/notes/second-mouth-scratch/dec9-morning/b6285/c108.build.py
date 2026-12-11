# builds c108's laid copy in /tmp (B6285 (2), the lead's word, 8:41 AM MT Dec 11): c107's laid copy with ONE side print
# added and nothing else: for film row 13, which draw stands (by the parts' picture of the same frame) at each dark px of
# both gaps, and at the px from the right gap's dark end out to 33 px from the row's end column (the bar's ceiling, 0.208
# of this mouth's 157 px, is 32.7 px; its floor is 20.1 px). The walk is the row's own gapAt walk, as in c107's print.
# Names are by the code as mended on the lead's word (R over 200); the totals are given at the old cut (R over 127) too.
# A print, not a mend: read by no row, in a try of its own. No rule, bar, cut or word of a row is changed.
# The test file itself is not opened for writing. This build draws nothing.
src = open('/tmp/l99/c107lay/mp.ts').read()
out = src


def after(text, anchor_start, new_line):
    lines = text.split('\n')
    hits = [k for k, l in enumerate(lines) if l.lstrip().startswith(anchor_start)]
    assert len(hits) == 1, (anchor_start, len(hits))
    lines.insert(hits[0] + 1, new_line)
    return '\n'.join(lines)


def swap(text, old, new, times=1):
    assert text.count(old) == times, (old, text.count(old))
    return text.replace(old, new)


G = r'''          const gapPartsScratch: string[] = []; // SCRATCH c108, print lines only, read by no row
          try {
            const NM8 = ["none", "hollow", "gums", "lower teeth", "tongue", "another draw", "upper teeth", "skin"];
            const FL8: number[][] = [[0, 0, 0], [0, 0, 220], [156, 221, 86], [162, 220, 219], [255, 15, 19], [255, 39, 221], [242, 219, 102], [239, 219, 219]];
            const two8 = (i: number): boolean => !FL8.some((f) => Math.abs(partsPic[i]! - f[0]!) <= 6 && Math.abs(partsPic[i + 1]! - f[1]!) <= 6 && Math.abs(partsPic[i + 2]! - f[2]!) <= 6);
            const cd8 = (i: number, cut: number): number => (partsPic[i]! >= cut ? 4 : 0) + (partsPic[i + 1]! >= 128 ? 2 : 0) + (partsPic[i + 2]! >= 128 ? 1 : 0);
            const far8 = 33;
            for (const [nm, xe, d] of [["the picture's left", rf, -1], ["the picture's right", rl, 1]] as [string, number, number][]) {
              const runs8 = (xa: number, xb: number, y: number, withLum: boolean): string => {
                const o8: string[] = []; let k = -1, s = xa, prev = xa, lo = 255, hi = 0;
                const put = (): void => { if (k >= 0) o8.push(`${NM8[k]} x ${Math.min(s, prev) - x0} to ${Math.max(s, prev) - x0}${withLum ? ` (Lum ${lo.toFixed(0)} to ${hi.toFixed(0)})` : ""}`); };
                for (let x = xa; (d > 0 ? x <= xb : x >= xb) && x >= x0 && x < x1; x += d) {
                  const q = cd8((y * WW + x) * 4, 201), L = lum(lamps, x, y);
                  if (q !== k) { put(); k = q; s = x; lo = 255; hi = 0; }
                  lo = Math.min(lo, L); hi = Math.max(hi, L); prev = x;
                }
                put(); return o8.join(", ") || "none";
              };
              let ya = -1, yb = -1;
              for (let y = y0; y < y1; y++) if (inRow[(y - y0) * bw + (xe - x0)]) { if (ya < 0) ya = y; yb = y; }
              const byNew = new Array<number>(8).fill(0), byOld = new Array<number>(8).fill(0), twoBy = new Array<number>(8).fill(0); let tot = 0, two = 0; const rws: string[] = [];
              for (let y = Math.max(y0, ya - 1); y <= Math.min(y1 - 1, yb + 1); y++) {
                let x = xe + d, skip = 0;
                while (x >= x0 && x < x1 && lum(lamps, x, y) >= a.dark && skip < a.cornerSkip) { x += d; skip++; }
                if (x < x0 || x >= x1 || lum(lamps, x, y) >= a.dark) { rws.push(`y ${y - y0}: no dark px`); continue; }
                const from = x; while (x >= x0 && x < x1 && lum(lamps, x, y) < a.dark) x += d;
                const last = x - d;
                for (let xx = from; d > 0 ? xx <= last : xx >= last; xx += d) { const i = (y * WW + xx) * 4; tot++; byNew[cd8(i, 201)]!++; byOld[cd8(i, 128)]!++; if (two8(i)) { two++; twoBy[cd8(i, 201)]!++; } }
                rws.push(`y ${y - y0}: ${skip ? `lit before the dark: ${runs8(xe + d, from - d, y, true)}; ` : ""}dark: ${runs8(from, last, y, false)}${d > 0 ? `; beyond the dark to x ${xe + far8 - x0}: ${runs8(last + d, xe + d * far8, y, true)}` : ""}`);
              }
              const say8 = (v: number[]): string => v.map((n, k) => (n ? `${NM8[k]} ${n}` : "")).filter((t) => t).join(", ") || "none";
              gapPartsScratch.push(`${nm}: ${tot} dark px; by the code at the new cut: ${say8(byNew)}; at the old cut: ${say8(byOld)}; px more than 6 from every flat colour ${two} (${say8(twoBy)}): ${rws.join("; ")}`);
            }
          } catch (e) { gapPartsScratch.push(`the print failed: ${String(e)}`); }'''
lines = out.split('\n')
hits = [k for k, l in enumerate(lines) if l.lstrip().startswith("return { gapPxScratch, /* SCRATCH c107 */ tenth, rowFirst: rf, rowLast: rl, rowPx,")]
assert len(hits) == 1, len(hits)
lines.insert(hits[0], G)
out = '\n'.join(lines)
out = swap(out, "          return { gapPxScratch, /* SCRATCH c107 */ tenth,", "          return { gapPartsScratch, /* SCRATCH c108 */ gapPxScratch, /* SCRATCH c107 */ tenth,")
out = after(out, "console.log(`[mouthpage SCRATCH c107]",
            "      console.log(`[mouthpage SCRATCH c108] ${tier} row 13's dark gaps by parts, no bar (box x and y; which draw stands at each px by the parts' picture): ${((c as unknown as { gapPartsScratch?: string[] }).gapPartsScratch ?? []).join(' | ')}`); // SCRATCH c108")

import os
os.makedirs('/tmp/l99/c108lay', exist_ok=True)
open('/tmp/l99/c108lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
