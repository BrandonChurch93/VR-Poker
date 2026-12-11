# builds c106's laid copy in /tmp (B6253 (2), the lead's word, 7:42 AM MT Dec 11): c105's laid copy with
#   (A) THE MEND OF THE MEASURE: the R cut of the parts' picture's code from 127 to 200 at the five lines that read a code
#       (the test's lines 516, 520, 590, 668 and 1062); G and B stay at 127. No bar, floor or ceiling is touched. The cut at
#       Lum 127 of rows 10 and 11 (the outline's cut) is not touched.
#   (B) THREE PRINTS for B6253 (4), each in a try, none read by any row:
#       two6Scratch: the outline's runs: px, px that hold two draws, px by code at the old cut and at the new;
#       box6Scratch: the lip's top band, the lip's box and the outline's px: px, px that hold two draws, the mean Lum with
#                    and without them (readers' weights);
#       pitPxScratch: the hold's two corner boxes px by px (the parts' picture's three channels; Lum as lit).
# A px "holds two draws" when its colour on the parts' picture stands more than 6 of 255 on some channel from every one of
# the eight flat colours as the still's last step reads them back (laststep.py's sum, pushed).
# The test file itself is not opened for writing. This build draws nothing.
src = open('/tmp/l99/c105lay/mp.ts').read()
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


# (A) the mend: five lines
out = swap(out, "(partsPic[i]! > 127 ? 4 : 0)", "(partsPic[i]! > 200 ? 4 : 0)", 4)
out = swap(out, "(parts[i]! > 127 ? 4 : 0)", "(parts[i]! > 200 ? 4 : 0)", 1)
assert out.count("> 200 ? 4 : 0") == 5

FL = "[[0, 0, 0], [0, 0, 220], [156, 221, 86], [162, 220, 219], [255, 15, 19], [255, 39, 221], [242, 219, 102], [239, 219, 219]]"
TWO = "(i: number): boolean => !FL6.some((f) => Math.abs(partsPic[i]! - f[0]!) <= 6 && Math.abs(partsPic[i + 1]! - f[1]!) <= 6 && Math.abs(partsPic[i + 2]! - f[2]!) <= 6)"

# (B1) the outline's runs
M = r'''        const two6Scratch: string[] = []; // SCRATCH c106, print lines only, read by no row
        try {
          const FL6: number[][] = ''' + FL + r''';
          const two6 = ''' + TWO + r''';
          let n6 = 0, t6 = 0; const old6 = new Array<number>(8).fill(0), new6 = new Array<number>(8).fill(0), twoNew6 = new Array<number>(8).fill(0);
          for (const c of cols) for (let y = c.top; y <= c.end; y++) {
            const i = (y * WW + c.x) * 4, gb = (partsPic[i + 1]! >= 128 ? 2 : 0) + (partsPic[i + 2]! >= 128 ? 1 : 0), qo = (partsPic[i]! >= 128 ? 4 : 0) + gb, qn = (partsPic[i]! >= 201 ? 4 : 0) + gb;
            n6++; old6[qo]!++; new6[qn]!++; if (two6(i)) { t6++; twoNew6[qn]!++; }
          }
          two6Scratch.push(`the outline's runs: ${n6} px in ${cols.length} columns; px that hold two draws ${t6}; by code at the old cut ${old6.join(",")}; at the new cut ${new6.join(",")}; the two-draw px by code at the new cut ${twoNew6.join(",")}`);
        } catch (e) { two6Scratch.push(`the print failed: ${String(e)}`); }'''
out = after(out, "const cutScratch: string[] = [], cutColsScratch: string[] = [];", M)
out = swap(out, "          cutScratch, cutColsScratch, // SCRATCH c103", "          two6Scratch, // SCRATCH c106\n          cutScratch, cutColsScratch, // SCRATCH c103")

# (B2) the lip's band, the lip's box, the outline's px
T = r'''          const box6Scratch: string[] = []; // SCRATCH c106, print lines only, read by no row
          try {
            const FL6: number[][] = ''' + FL + r''';
            const two6 = ''' + TWO + r''';
            const rows6 = Math.max(1, Math.round(0.05 * wide)), ya6 = top + 2, yb6 = ya6 + rows6 - 1;
            const cnt6 = (xa: number, xb: number, ya: number, yb: number): string => {
              let n = 0, t = 0, s = 0, s2 = 0;
              for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const i = (y * WW + x) * 4, L = lumR(lamps, x, y); n++; s += L; if (two6(i)) t++; else s2 += L; }
              return `x ${xa} to ${xb}, y ${ya} to ${yb}: ${n} px, two draws at ${t}; mean Lum ${(s / Math.max(1, n)).toFixed(2)}, without them ${(s2 / Math.max(1, n - t)).toFixed(2)}`;
            };
            box6Scratch.push(`the lip's top band ${cnt6(bx0, bx1, ya6, yb6)}`);
            box6Scratch.push(`the lip's box ${cnt6(bx0, bx1, by0, by1)}`);
            let tn = 0, tt = 0, ts = 0, ts2 = 0;
            for (const c of cols) for (let y = c.top; y <= c.end; y++) { const i = (y * WW + c.x) * 4, L = lumR(lamps, c.x, y); tn++; ts += L; if (two6(i)) tt++; else ts2 += L; }
            box6Scratch.push(`the upper teeth's outline: ${tn} px, two draws at ${tt}; mean Lum ${(ts / Math.max(1, tn)).toFixed(2)}, without them ${(ts2 / Math.max(1, tn - tt)).toFixed(2)}`);
          } catch (e) { box6Scratch.push(`the print failed: ${String(e)}`); }'''
out = after(out, "const lipRowsScratch: string[] = []; // SCRATCH c104", T)
out = swap(out, "          return { topPxScratch, /* SCRATCH c105 */", "          return { box6Scratch, /* SCRATCH c106 */ topPxScratch, /* SCRATCH c105 */")
out = after(out, "console.log(`[mouthpage SCRATCH c105]",
            "      console.log(`[mouthpage SCRATCH c106] ${tier} px that hold two draws, no bar (a px whose colour on the parts' picture stands more than 6 from every flat colour as read back): ${((r as unknown as { two6Scratch?: string[] }).two6Scratch ?? []).join(' | ')} | ${((r.teethLip as unknown as { box6Scratch?: string[] }).box6Scratch ?? []).join(' | ')}`); // SCRATCH c106")

# (B3) the hold's corner boxes px by px
H = r'''        const pitPxScratch: string[] = []; // SCRATCH c106, print lines only, read by no row
        try { for (const p of pits) for (let y = p.box[1]!; y <= p.box[3]!; y++) for (let x = p.box[0]!; x <= p.box[2]!; x++) { const i = (y * a.W + x) * 4; pitPxScratch.push(`${p.side === "the picture's right" ? "R" : "L"} ${x},${y}: parts ${parts[i]} ${parts[i + 1]} ${parts[i + 2]}; lit ${lum(x, y).toFixed(1)} ${lum(x, y) < a.dark ? "dark" : "light"}`); } } catch (e) { pitPxScratch.push(`the print failed: ${String(e)}`); }'''
lines = out.split('\n')
hits = [k for k, l in enumerate(lines) if l.lstrip().startswith("return { linePxScratch, /* SCRATCH c103 */")]
assert len(hits) == 1, len(hits)
lines.insert(hits[0], H)
out = '\n'.join(lines)
out = swap(out, "        return { linePxScratch, /* SCRATCH c103 */", "        return { pitPxScratch, /* SCRATCH c106 */ linePxScratch, /* SCRATCH c103 */")
out = after(out, "console.log(`[mouthhold SCRATCH c103]",
            "      console.log(`[mouthhold SCRATCH c106] ${tier} the hold's two corner boxes, px by px, no bar (side x,y: the parts' picture's three channels; Lum as lit and whether it stands under the row's own dark cut): ${((h as unknown as { pitPxScratch?: string[] }).pitPxScratch ?? []).join(' | ')}`); // SCRATCH c106")

import os
os.makedirs('/tmp/l99/c106lay', exist_ok=True)
open('/tmp/l99/c106lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
