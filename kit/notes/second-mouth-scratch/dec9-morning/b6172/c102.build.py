# builds c102's laid copy: c101's laid copy (the page's file at bcbbbe7c with c99's four print lines) plus four more print lines.
# No rule, bar, cut or count of the test is touched: one list, one push, one field, one console.log.
src = open('/tmp/l99/c101lay/mp.ts').read()
out = src

def after(text, anchor_start, new_line):
    lines = text.split('\n')
    hits = [k for k, l in enumerate(lines) if l.lstrip().startswith(anchor_start)]
    assert len(hits) == 1, (anchor_start, len(hits))
    lines.insert(hits[0] + 1, new_line)
    return '\n'.join(lines)

out = after(out, "const darkColsScratch: string[] = []; // SCRATCH c99",
            "        const darkPxScratch: string[] = []; // SCRATCH c102, one print added, no rule changed")
out = after(out, "darkBy[q]!++; darkPaintBy[q]! += lum(paint, c.x, y);",
            "            darkPxScratch.push(`${c.x},${y}: parts ${partsPic[i]} ${partsPic[i + 1]} ${partsPic[i + 2]}; outline ${Math.round(lum(mask, c.x, y))}; lit ${Math.round(lum(lamps, c.x, y))}; paint ${Math.round(lum(paint, c.x, y))} (${paint[i]} ${paint[i + 1]} ${paint[i + 2]})`); // SCRATCH c102")
out = after(out, "darkColsScratch, // SCRATCH c99",
            "          darkPxScratch, // SCRATCH c102")
out = after(out, "console.log(`[mouthpage SCRATCH c99]",
            "      console.log(`[mouthpage SCRATCH c102] ${tier} the dark over the tooth tops, px by px (${((r as unknown as { darkPxScratch?: string[] }).darkPxScratch ?? []).length} px; x,y: the parts' picture's three channels; the outline picture's Lum; Lum as lit; Lum with the paint alone and the paint's three channels): ${((r as unknown as { darkPxScratch?: string[] }).darkPxScratch ?? []).join(\" | \")}`);")
import os
os.makedirs('/tmp/l99/c102lay', exist_ok=True)
open('/tmp/l99/c102lay/mp.ts', 'w').write(out)
print('lines', src.count('\n'), '->', out.count('\n'))
