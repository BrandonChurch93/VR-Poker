"""f2_rows_read.py -- a read by kept prints alone (text; no picture of any kind is opened, no approved picture touched): the redness q by row about the
lips' line, of the copy of F2's rest panel (STATED by my kept print skin_paint/lips_rest_outline.out.txt on scratch, its third block, whose q table is
printed in whole numbers), beside the placed pair's lit stills (the same print's first two blocks) and the placed pair's OWN PICTURE at the join's C
rest (own_picture_read.py's kept outputs). It rules nothing, has no bar and offers none.
THE RULE, written before any number of this read is read: in each block of the kept print, the q table's 28 rows (the line's row - 14 to + 13) and its
first 28 columns (the columns free of the stick); for each row the middle value over the 28 columns; and the middle over the 28 columns of the lines
"skin q over", "peak q over", "skin q under", "peak q under" and "UPPER LIP px", with the count of columns where peak less skin is 2 or more.
The own picture's rows are copied from own_picture_read's outputs as printed (one decimal). No line is cut."""
import sys, re, numpy as np
sys.dont_write_bytecode = True
L = open("/tmp/vh/u1/lro.out.txt").read().split("\n"); heads = [i for i, l in enumerate(L) if "; the line's row is y " in l]; assert len(heads) == 3, heads
print("f2_rows_read.py: the kept print /tmp/vh/u1/lro.out.txt (git show of scratch's skin_paint/lips_rest_outline.out.txt), %d lines, %d blocks" % (len(L), len(heads)))
for bi, i in enumerate(heads):
    name = L[i].split(":")[0]; row = int(re.search(r"the line's row is y (\d+)", L[i]).group(1)); tab = {}; j = i + 1
    while j < len(L) and not L[j].startswith("  skin q over"):
        m = re.match(r"\s+y\s+(\d+)\s+(.*)", L[j])
        if m: tab[int(m.group(1))] = [float(v) for v in m.group(2).replace("<- the line's row", "").split()]
        j += 1
    assert len(tab) == 28 and all(len(v) == 40 for v in tab.values()), (name, len(tab)); get = lambda key: [float(v) for v in next(l for l in L[j:j + 10] if l.startswith("  " + key)).replace("  " + key, "").split()][:28]
    sk = np.array(get("skin q over")); pk = np.array(get("peak q over")); sl = np.array(get("skin q under")); pl = np.array(get("peak q under")); up = np.array(get("UPPER LIP px"))
    print("===== block %d: %s | the line's row y %d" % (bi + 1, name, row))
    print("   q by row from the line's row, -14 to +13, the middle over the first 28 columns: " + " ".join("%.1f" % np.median(tab[y][:28]) for y in range(row - 14, row + 14)))
    print("   the middle over the 28 columns: skin q over %.1f, peak q over %.1f, skin q under %.1f, peak q under %.1f; columns where the peak over less the skin over is 2 or more: %d of 28; the middle of that difference %.1f; upper lip px: middle %.1f, columns with none %d" % (np.median(sk), np.median(pk), np.median(sl), np.median(pl), int((pk - sk >= 2).sum()), float(np.median(pk - sk)), float(np.median(up)), int((up == 0).sum())))
for t in ("rough", "film"):
    o = open("/tmp/vh/u1/opr_%s.out" % t).read().split("\n"); a = next(l for l in o if "q by row from the line's row" in l); b = next(l for l in o if "the rule on the head's OWN PICTURE" in l)
    print("===== the placed %s's OWN PICTURE at the join's C rest (own_picture_read's own lines)" % t); print("   " + a.strip()); print("   " + b.strip())
print("ended")
