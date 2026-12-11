# builds c107's laid copy in /tmp (B6271 (1), the lead's word, 8:22 AM MT Dec 11): c106's laid copy with ONE side print
# added and nothing else: the px of film row 13's dark gaps (the dark between each end of the upper row as lit and the
# mouth's corner), row of px by row of px: the count and the places. The print walks the picture exactly as the row's own
# gapAt does (same start, same skip, same dark cut) and is read by no row. It stands in a try of its own.
# No rule, bar, cut or word of a row is changed. The test file itself is not opened for writing. This build draws nothing.
src = open('/tmp/l99/c106lay/mp.ts').read()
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


G = r'''          const gapPxScratch: string[] = []; // SCRATCH c107, print lines only, read by no row
          try {
            for (const [nm, xe, d] of [["the picture's left", rf, -1], ["the picture's right", rl, 1]] as [string, number, number][]) {
              let ya = -1, yb = -1;
              for (let y = y0; y < y1; y++) if (inRow[(y - y0) * bw + (xe - x0)]) { if (ya < 0) ya = y; yb = y; }
              let tot = 0; const rws: string[] = [], gps: number[] = [];
              for (let y = Math.max(y0, ya - 1); y <= Math.min(y1 - 1, yb + 1); y++) {
                let x = xe + d, skip = 0;
                while (x >= x0 && x < x1 && lum(lamps, x, y) >= a.dark && skip < a.cornerSkip) { x += d; skip++; }
                if (x < x0 || x >= x1 || lum(lamps, x, y) >= a.dark) { gps.push(0); rws.push(`y ${y - y0}: no dark px after ${skip} lit px, gap 0`); continue; }
                const from = x; while (x >= x0 && x < x1 && lum(lamps, x, y) < a.dark) x += d;
                const n = Math.abs(x - from), last = x - d; tot += n; gps.push(Math.abs(x - xe) - 1);
                rws.push(`y ${y - y0}: ${skip} lit px, then dark x ${Math.min(from, last) - x0} to ${Math.max(from, last) - x0} (${n} px), gap ${Math.abs(x - xe) - 1}, ended by ${x >= x0 && x < x1 ? `Lum ${lum(lamps, x, y).toFixed(1)}` : "the box's side"}`);
              }
              gps.sort((p, q) => p - q);
              gapPxScratch.push(`${nm}: the row's end column x ${xe - x0}, its run y ${ya - y0} to ${yb - y0}; ${tot} dark px in ${rws.length} rows of px; the middle gap ${gps.length ? (gps[(gps.length - 1) >> 1]! + gps[gps.length >> 1]!) / 2 : 0} px: ${rws.join("; ")}`);
            }
          } catch (e) { gapPxScratch.push(`the print failed: ${String(e)}`); }'''
lines = out.split('\n')
hits = [k for k, l in enumerate(lines) if l.lstrip().startswith("return { tenth, rowFirst: rf, rowLast: rl, rowPx,")]
assert len(hits) == 1, len(hits)
lines.insert(hits[0], G)
out = '\n'.join(lines)
out = swap(out, "          return { tenth, rowFirst: rf, rowLast: rl, rowPx,", "          return { gapPxScratch, /* SCRATCH c107 */ tenth, rowFirst: rf, rowLast: rl, rowPx,")
out = after(out, "console.log(`[mouthpage] ${tier} corners on ${head}:",
            "      console.log(`[mouthpage SCRATCH c107] ${tier} row 13's dark gaps px by px, no bar (box x and y; the dark cut and the skip are the row's own): ${((c as unknown as { gapPxScratch?: string[] }).gapPxScratch ?? []).join(' | ')}`); // SCRATCH c107")

import os
os.makedirs('/tmp/l99/c107lay', exist_ok=True)
open('/tmp/l99/c107lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
