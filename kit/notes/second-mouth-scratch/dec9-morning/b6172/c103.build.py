# builds c103's laid copy in /tmp: c102's laid copy (the page's file at bcbbbe7c with c99's and c102's print lines) plus print lines.
# No rule, bar, cut or count of the test is touched: lists, pushes, fields and console.logs only. The test file itself is not opened
# for writing. This build draws nothing.
src = open('/tmp/l99/c102lay/mp.ts').read()
out = src

def after(text, anchor_start, new_line):
    lines = text.split('\n')
    hits = [k for k, l in enumerate(lines) if l.lstrip().startswith(anchor_start)]
    assert len(hits) == 1, (anchor_start, len(hits))
    lines.insert(hits[0] + 1, new_line)
    return '\n'.join(lines)

def swap(text, old, new):
    assert text.count(old) == 1, (old, text.count(old))
    return text.replace(old, new)

# (ii) the peak: the outline's columns at the cut of 127 (the test's) and at 194, column by column and by bands, side by side, no bar.
# At 194 a column is the px of the test's own column run that stand over 194, from the first of them down while they hang together.
out = after(out, "const leftOuter = band(0, outer), rightOuter = band(cols.length - outer, cols.length);",
    "        const cutScratch: string[] = [], cutColsScratch: string[] = []; for (const cut of [127, 194]) { const cc: { x: number; n: number; s: number }[] = []; const saidCols: string[] = []; for (const c of cols) { let top = -1, over = 0; for (let y = c.top; y <= c.end; y++) if (lum(mask, c.x, y) > cut) { over++; if (top < 0) top = y; } if (top < 0) continue; let end = top; while (end + 1 <= c.end && lum(mask, c.x, end + 1) > cut) end++; let s = 0; for (let y = top; y <= end; y++) s += lum(lamps, c.x, y); let from = end + 1; for (let y = top; y <= end; y++) if (lum(lamps, c.x, y) >= a.lit) { from = y; break; } let dk = 0; for (let y = from - 1; y > 0 && lum(lamps, c.x, y) < a.dark; y--) dk++; let st = 0; for (let y = top; y <= end; y++) { const i = (y * WW + c.x) * 4; if (Math.abs(mask[i]! - noTeeth[i]!) <= a.stray && Math.abs(mask[i + 1]! - noTeeth[i + 1]!) <= a.stray && Math.abs(mask[i + 2]! - noTeeth[i + 2]!) <= a.stray) st++; } cc.push({ x: c.x, n: end - top + 1, s }); saidCols.push(`${c.x} ${top} ${end} ${s.toFixed(1)} ${dk} ${st} ${over}`); } const six = Math.round(cc.length / 6), thr = Math.round(cc.length / 3), out8 = Math.max(1, Math.round(cc.length * 0.08)); const bd = (from: number, to: number): string => { let n = 0, s = 0; for (const c of cc.slice(from, to)) { n += c.n; s += c.s; } return `${(n / Math.max(1, to - from)).toFixed(2)} px tall, Lum ${(s / Math.max(1, n)).toFixed(1)}`; }; cutScratch.push(`cut ${cut}: ${cc.length} columns, x ${cc.length ? cc[0]!.x : -1} to ${cc.length ? cc[cc.length - 1]!.x : -1}, ${cc.reduce((p, c) => p + c.n, 0)} px; left sixth ${bd(0, six)}; right sixth ${bd(cc.length - six, cc.length)}; middle third ${bd(thr, cc.length - thr)}; outermost 8 in 100: left ${bd(0, out8)}, right ${bd(cc.length - out8, cc.length)}; end columns ${cc.length ? cc[0]!.n : 0} and ${cc.length ? cc[cc.length - 1]!.n : 0} px`); cutColsScratch.push(`cut ${cut}: ${saidCols.join(', ')}`); } // SCRATCH c103, prints added, no rule changed")
out = after(out, "darkPxScratch, // SCRATCH c102",
    "          cutScratch, cutColsScratch, // SCRATCH c103")
out = after(out, "console.log(`[mouthpage SCRATCH c102]",
    "      console.log(`[mouthpage SCRATCH c103] ${tier} the outline at two cuts of the flat white picture, no bar (the lights are Lum as lit): ${((r as unknown as { cutScratch?: string[] }).cutScratch ?? []).join(' | ')}`); console.log(`[mouthpage SCRATCH c103 columns] ${tier} column by column (x, top y, end y, the sum of Lum as lit, dark px over the top, px outside his head's draws, px over the cut in the test's own run): ${((r as unknown as { cutColsScratch?: string[] }).cutColsScratch ?? []).join(' | ')}`); // SCRATCH c103")

# (i) the hold: the line's px by the three channels of the parts' picture (B6188 (3)); the corner boxes' px are NOT printed
out = after(out, "const piece = (k: number): boolean => k === 1 || k === 2 || k === 3 || k === 4 || k === 6;",
    "        const linePxScratch: string[] = []; // SCRATCH c103, a print added, no rule changed")
out = after(out, "for (let y = top - 4; y < top; y++) if (lum(x, y) < a.dark) { here++; lineBy[partAt(x, y)]!++; }",
    "          for (let y = top - 4; y < top; y++) if (lum(x, y) < a.dark) { const i = (y * a.W + x) * 4; linePxScratch.push(`${x},${y}: parts ${parts[i]} ${parts[i + 1]} ${parts[i + 2]}; lit ${Math.round(lum(x, y))}; the tooth's top y ${top}`); } // SCRATCH c103")
out = swap(out, "return { loopPoints, shapesSet, pits, line: { box: [bx0, by0, bx1, by1],",
    "return { linePxScratch, /* SCRATCH c103 */ loopPoints, shapesSet, pits, line: { box: [bx0, by0, bx1, by1],")
out = after(out, "console.log(`[mouthhold] ${tier}, ${head}, the hold, the line above the tooth tops: box x",
    "      console.log(`[mouthhold SCRATCH c103] ${tier} the hold, px by px, no bar: the line's px (${((h as unknown as { linePxScratch?: string[] }).linePxScratch ?? []).length}): ${((h as unknown as { linePxScratch?: string[] }).linePxScratch ?? []).join(' | ')}`); // SCRATCH c103")
import os
os.makedirs('/tmp/l99/c103lay', exist_ok=True)
open('/tmp/l99/c103lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
