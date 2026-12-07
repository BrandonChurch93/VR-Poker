#!/usr/bin/env python3
# x5_rule.mo2.py -- reader mo2's rule for sheet x5 (Vince's hairline), written out so the
# numbers in /tmp/blind193/answers/mo2_b2039_x5.txt can be had again from the sheet's file.
# Use: python3 x5_rule.mo2.py [/tmp/blind208/x5.jpg]
# Needs PIL, numpy, scipy. Opens the sheet only.
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

SHEET = sys.argv[1] if len(sys.argv) > 1 else '/tmp/blind208/x5.jpg'
NAMES = ['file', 'A', 'B', 'C', 'D']          # order of the cells in every row, left to right

# cell origin (sheet px) and size, by row; i = 0..4 across
def origin(row, i):
    if row == 1: return (i * 326, 52)
    if row == 3: return (i * 326, 438)
    if row == 2: return (i * 206, 281)
    return (i * 206, 667)                      # row 4
def size(row):
    return (320, 209) if row in (1, 3) else (200, 138)

# hairline box inside the cell: x0, y0, x1, y1 (x1 and y1 not included)
BOX = {1: (89, 70, 207, 135), 2: (46, 52, 112, 95), 3: (0, 55, 228, 132), 4: (49, 44, 123, 82)}

HAIR_LUM = 60          # hair = lum under 60
GREY_CHROMA = 30       # crumb/grey px: max(R,G,B) - min(R,G,B) under 30 ...
GREY_LO, GREY_HI = 75, 230   # ... and lum over 75 and under 230
HALF_LO, HALF_HI = 60, 140   # half-dark px: lum 60..139 in the 8 px under the edge

A = np.asarray(Image.open(SHEET).convert('RGB')).astype(float)
def lum(a): return 0.299 * a[..., 0] + 0.587 * a[..., 1] + 0.114 * a[..., 2]
def cell(row, i):
    x, y = origin(row, i); w, h = size(row)
    return A[y:y + h, x:x + w]

def comps(mask, minpx, top, x0, y0):
    lab, k = ndimage.label(mask, structure=np.ones((3, 3)))      # 8-connected
    out = []
    for j, sl in enumerate(ndimage.find_objects(lab)):
        n = int((lab[sl] == j + 1).sum())
        if n >= minpx:
            out.append((n, 'x%d-%d,y%d-%d' % (sl[1].start + x0, sl[1].stop - 1 + x0, sl[0].start + y0, sl[0].stop - 1 + y0)))
    out.sort(reverse=True)
    return out[:top]

def read(row, i):
    x0, y0, x1, y1 = BOX[row]
    c = cell(row, i)[y0:y1, x0:x1]
    L = lum(c)
    chroma = c.max(2) - c.min(2)
    hair = L < HAIR_LUM
    lab, k = ndimage.label(hair)                                  # 4-connected
    sz = np.bincount(lab.ravel()); sz[0] = 0
    blob = lab == sz.argmax()                                     # the largest dark blob in the box
    # edge = the LOWEST px of the hair blob in each px column (the hair's dark edge, not the skin's top)
    edge = np.array([np.where(blob[:, x])[0].max() if blob[:, x].any() else -1
                     for x in range(x1 - x0)], float) + y0        # y inside the cell
    d = np.abs(np.diff(edge))
    smooth = ndimage.median_filter(edge, size=21, mode='nearest')
    res = edge - smooth
    half = 0
    for k2 in range(x1 - x0):
        yy = int(edge[k2]) - y0 + 1
        seg = L[yy:yy + 8, k2]
        half += int(((seg >= HALF_LO) & (seg < HALF_HI)).sum())
    grey = (chroma < GREY_CHROMA) & (L > GREY_LO) & (L < GREY_HI)   # counted over the whole box
    return dict(edge=edge, hair_px=int(blob.sum()),
                steps2=int((d >= 2).sum()), steps3=int((d >= 3).sum()), steps4=int((d >= 4).sum()),
                largest=int(d.max()), sd=float(res.std()), over3=int((np.abs(res) > 3).sum()),
                half=half, grey=int(grey.sum()), grey_boxes=comps(grey, 5, 3, x0, y0),
                empty_cols=int((edge < y0).sum()))

for row in (1, 2, 3, 4):
    x0, y0, x1, y1 = BOX[row]
    print('ROW %d  box in the cell x%d-%d,y%d-%d (%d px columns)' % (row, x0, x1 - 1, y0, y1 - 1, x1 - x0))
    for i in range(5):
        ox, oy = origin(row, i)
        print('   %-4s box in the sheet x%d-%d,y%d-%d' % (NAMES[i], ox + x0, ox + x1 - 1, oy + y0, oy + y1 - 1))
    R = [read(row, i) for i in range(5)]
    for i in range(5):
        r = R[i]
        print('   %-4s hair px %d | steps>=2: %d, >=3: %d, >=4: %d, largest %d | off own smooth line sd %.2f, px over 3: %d | half-dark %d | grey (crumb) px %d %s | columns without hair %d'
              % (NAMES[i], r['hair_px'], r['steps2'], r['steps3'], r['steps4'], r['largest'], r['sd'], r['over3'], r['half'], r['grey'], r['grey_boxes'], r['empty_cols']))
    for i in range(1, 5):
        dd = R[i]['edge'] - R[0]['edge']          # same px column of the cell, no shift, all columns of the box
        print('   %s edge minus file: mean %.1f, mean distance %.1f, largest %d' % (NAMES[i], dd.mean(), np.abs(dd).mean(), np.abs(dd).max()))
    for a in range(1, 5):
        for b in range(a + 1, 5):
            dd = R[a]['edge'] - R[b]['edge']
            print('   %s-%s edge: mean distance %.2f, largest %d, columns differing %d' % (NAMES[a], NAMES[b], np.abs(dd).mean(), np.abs(dd).max(), int((dd != 0).sum())))
