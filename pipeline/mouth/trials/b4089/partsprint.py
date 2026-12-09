#!/usr/bin/env python3
"""partsprint.py <lit still> <its .parts.png> <x0,x1,y0,y1 of the still> [name]: B4146's print by part masks. Each px of the box is given to what the parts
picture (proofP.mjs --parts: the head's meshes drawn again through the same camera, unlit, one flat colour a part of the file's _PART; all else as lit) shows
at the same px: the head's skin (part 0, grey), the skin's points on which the piece's first ring lies (orange), the piece's first ring (part 5 points lying on
a skin point, cyan), upper teeth 1 (red), lower teeth 2 (green), tongue 3 (yellow), gums 4 (magenta), the mouth's inside 5 (white), or not the head (the cigar,
the body, the room: the px is the same in both pictures within 12). The flat colours as the page's still gives them are read from the picture itself (the
nearest of the list). Prints, for the whole box and for the px the readers' red rule takes (R > 60 and G/R <= 0.33 on the lit still), the count a class, and the
lit px' median colour a class. Writes nothing."""
import sys, numpy as np
from PIL import Image
lit = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(int); pa = np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(int)
x0, x1, y0, y1 = [int(v) for v in sys.argv[3].split(',')]; name = sys.argv[4] if len(sys.argv) > 4 else ''
PAL = (("the head's skin (part 0)", (209, 184, 184)), ("upper teeth (part 1)", (250, 10, 20)), ("lower teeth (part 2)", (20, 250, 20)), ("tongue (part 3)", (250, 250, 20)), ("gums (part 4)", (250, 10, 250)),
       ("the mouth's inside (part 5)", (236, 218, 218)), ("skin points under the piece's first ring", (250, 140, 20)), ("the piece's first ring (part 5 on the lips' edge)", (20, 250, 250)))
L = lit[y0:y1 + 1, x0:x1 + 1]; P = pa[y0:y1 + 1, x0:x1 + 1]; same = abs(L - P).max(-1) <= 12
d = np.stack([np.sqrt(((P - np.array(c)) ** 2).sum(-1)) for _, c in PAL], -1); k = d.argmin(-1); far = d.min(-1) > 60
kind = np.where(same, 8, np.where(far, 9, k)); names = [n for n, _ in PAL] + ["not the head (the same px in both pictures)", "a mix at an edge of two colours"]
red = (L[..., 0] > 60) & (L[..., 1] / np.maximum(L[..., 0], 1) <= 0.33); dark = (0.2126 * L[..., 0] + 0.7152 * L[..., 1] + 0.0722 * L[..., 2]) < 40
print("%s box x %d to %d, y %d to %d of the still: %d px; red by the rule %d; under Lum 40 %d" % (name, x0, x1, y0, y1, kind.size, int(red.sum()), int(dark.sum())))
for label, m in (("all px", np.ones_like(red)), ("red px", red), ("px under Lum 40", dark)):
    print("  %s:" % label)
    for j in sorted(range(10), key=lambda j: -int((m & (kind == j)).sum())):
        n = int((m & (kind == j)).sum())
        if n: print("     %-52s %5d px (%.3f), lit median colour %s" % (names[j], n, n / max(m.sum(), 1), np.median(L[m & (kind == j)], 0).astype(int).tolist()))
