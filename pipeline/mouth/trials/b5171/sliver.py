"""B5171 (4): the sliver right of the lower teeth that the second reader named on sheet 11 (16 px in the row from the seat, 55 px in the close row): ONE
look by part masks, which rows lie there. usage: sliver.py <stills dir of the level trial>. The boxes are the reader's place carried from the sheet's
cells to the still by the sheet's own crops (key: row 1 crop (355,512,655,647), row 5 crop (170,485,770,755)): 26.3 degrees x 553..559, y 610..614;
13.3 degrees x 566..580, y 681..689. In each box, on the parts' still: every px named by the pure paint it is nearest to (the five parts' paints of
lowertop.py's PAL; 'no part' = the head's flat paint, here taken as the commonest colour of the still's four corners' 40 px squares... printed), with
its distance (greatest channel), and counted as PURE (within 6 summed) or BLEND. The film still is a mean of 16 samples a px, so a blend names two or
more parts under one px; which two is said by the nearest pure paint and by the second nearest. Beside it the lit px's mean RGB."""
import sys, numpy as np
from collections import Counter
from PIL import Image
d = sys.argv[1]
PAL = {'upper row': (255, 15, 19), 'lower row': (156, 221, 86), 'tongue': (242, 219, 102), 'gums': (255, 39, 221), 'hollow': (239, 219, 219)}
for s, (x0, x1, y0, y1) in (('vince_film_seat_laugh', (553, 559, 610, 614)), ('vince_film_seat6_laugh', (566, 580, 681, 689))):
    P = np.array(Image.open(f"{d}/{s}.parts.png").convert('RGB')).astype(int); L = np.array(Image.open(f"{d}/{s}.png").convert('RGB')).astype(int)
    full = Counter(map(tuple, P.reshape(-1, 3))); head = full.most_common(3)
    PL = dict(PAL); print(f"{s}: box x {x0}..{x1}, y {y0}..{y1} ({(x1 - x0 + 1) * (y1 - y0 + 1)} px); the still's commonest colours {head}")
    for i, (c, n) in enumerate(head):
        if all(max(abs(a - b) for a, b in zip(c, v)) > 14 for v in PAL.values()): PL[f'not the piece #{i + 1}'] = c
    pure = Counter(); blend = Counter(); lit = {}
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            p = P[y, x]; ds = sorted((int(np.abs(p - np.array(v)).sum()), k) for k, v in PL.items())
            if ds[0][0] <= 6: pure[ds[0][1]] += 1; k = ('pure', ds[0][1])
            else: blend[(ds[0][1], ds[1][1])] += 1; k = ('blend', ds[0][1], ds[1][1])
            lit.setdefault(k, []).append(L[y, x])
    print("   PURE:", dict(pure)); print("   BLEND (nearest, second nearest):", dict(blend))
    for k, v in sorted(lit.items(), key=lambda t: -len(t[1])): print(f"   {k}: {len(v)} px, lit mean RGB {[int(c) for c in np.mean(v, 0)]}, darkest Lum {int(min(0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2] for a in v))}")
    print("   the box's parts px by row (letters: U upper row, L lower row, T tongue, G gums, H hollow, . not the piece; small letter = blend whose nearest is that):")
    for y in range(y0 - 2, y1 + 3):
        row = ''
        for x in range(x0 - 4, x1 + 5):
            p = P[y, x]; ds = sorted((int(np.abs(p - np.array(v)).sum()), k) for k, v in PL.items()); c = {'upper row': 'U', 'lower row': 'L', 'tongue': 'T', 'gums': 'G', 'hollow': 'H'}.get(ds[0][1], '.')
            row += c if ds[0][0] <= 6 else c.lower() if c != '.' else ','
        print(f"   y {y}: {row}")
