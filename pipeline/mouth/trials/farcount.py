#!/usr/bin/env python3
"""farcount.py <trace json of the same face and view> <far still> [erode px, default 3] [the piece's first point, default 5657 (Vince rough)]: the far sheet's green inside the head.
The head's own outline is drawn again from the trace (every triangle of the head that shows its front, at px middles), its
holes filled, and taken in by <erode> px (the outline's own edge px are part sheet by the game's smoothing). Green by
green.py's rule inside that is a line of sight that went through the head. Counted apart: the green that also lies over the piece's own picture (every
triangle of the piece, front or back, filled and grown by 4 px): the mouth. Prints the counts, the box and the pieces."""
import sys, json, numpy as np
sys.path.insert(0, '/home/user/workspace/VR-Poker/pipeline/mouth')
from green import green_mask, rgb
from scipy import ndimage
T = json.load(open(sys.argv[1])); still = sys.argv[2]; er = int(sys.argv[3]) if len(sys.argv) > 3 else 3
xy = np.array(T['xy']).reshape(-1, 6); F = np.array(T['index']).reshape(-1, 3); N = 1080
X, Y = xy[:, 0] - 0.5, xy[:, 1] - 0.5; a, b, c = F[:, 0], F[:, 1], F[:, 2]
area = (X[b] - X[a]) * (Y[c] - Y[a]) - (Y[b] - Y[a]) * (X[c] - X[a])
cov = np.zeros((N, N), bool); mouth = np.zeros((N, N), bool); skin = np.zeros((N, N), bool); first = int(sys.argv[4]) if len(sys.argv) > 4 else 5657      # the first POINT of the piece (the head's points before it are the skin's)
lo_x = np.floor(np.minimum(np.minimum(X[a], X[b]), X[c])); hi_x = np.ceil(np.maximum(np.maximum(X[a], X[b]), X[c]))
lo_y = np.floor(np.minimum(np.minimum(Y[a], Y[b]), Y[c])); hi_y = np.ceil(np.maximum(np.maximum(Y[a], Y[b]), Y[c]))
for t in np.nonzero((area != 0) & (hi_x >= 0) & (lo_x < N) & (hi_y >= 0) & (lo_y < N))[0]:
    ax, bx = int(max(lo_x[t], 0)), int(min(hi_x[t], N - 1)); ay, by = int(max(lo_y[t], 0)), int(min(hi_y[t], N - 1))
    gx, gy = np.meshgrid(np.arange(ax, bx + 1), np.arange(ay, by + 1))
    w0 = (X[b[t]] - gx) * (Y[c[t]] - gy) - (Y[b[t]] - gy) * (X[c[t]] - gx); w1 = (X[c[t]] - gx) * (Y[a[t]] - gy) - (Y[c[t]] - gy) * (X[a[t]] - gx); w2 = area[t] - w0 - w1
    sg = np.sign(area[t]); ins = (w0 * sg >= 0) & (w1 * sg >= 0) & (w2 * sg >= 0)
    if area[t] < 0: cov[ay:by + 1, ax:bx + 1] |= ins
    if area[t] < 0 and (F[t] < first).all(): skin[ay:by + 1, ax:bx + 1] |= ins     # the skin's own fronts: the lips and the face round the opening
    if (F[t] >= first).any(): mouth[ay:by + 1, ax:bx + 1] |= ins       # the piece's own picture, front or back: where the mouth's inside stands
holes = ndimage.binary_fill_holes(cov) & ~cov
inside = ndimage.binary_erosion(ndimage.binary_fill_holes(cov), structure=np.ones((3, 3)), iterations=er) if er else ndimage.binary_fill_holes(cov)
# B2438 (1): bar 1's box is cut at the lips. The opening between the lips is every px of the piece's picture that no front of the skin covers (the piece
# seen through the lips), less specks under 4 px; its box is the opening's bounding box grown by MARGIN px. MARGIN is 4: the game's smoothing mixes the
# lip's edge over up to 2 px a side and the trace's px middles stand up to 1 px off the still's, and 4 is the grow the piece's picture already carries
# here. The older box (the piece's whole picture, down to the piece's own lowest point behind the chin) is still printed, as `piecesBox`.
MARGIN = 4; op = mouth & ~skin & ndimage.binary_fill_holes(cov); ol, ok_ = ndimage.label(op, structure=np.ones((3, 3)))
if ok_: op = np.isin(ol, 1 + np.nonzero(np.bincount(ol.ravel())[1:] >= 4)[0])
oy, ox = np.nonzero(op); obox = [max(int(ox.min()) - MARGIN, 0), max(int(oy.min()) - MARGIN, 0), min(int(ox.max()) + MARGIN, N - 1), min(int(oy.max()) + MARGIN, N - 1)] if len(oy) else None
mouth = ndimage.binary_dilation(ndimage.binary_fill_holes(mouth), structure=np.ones((3, 3)), iterations=4)
gm = green_mask(rgb(still)); g = gm & inside; gmo = g & mouth
lab, k = ndimage.label(g, structure=np.ones((3, 3))); ys, xs = np.nonzero(g)
pieces = sorted([(int((lab == i).sum()),) + tuple(int(v) for v in (np.nonzero(lab == i)[1].min(), np.nonzero(lab == i)[0].min(), np.nonzero(lab == i)[1].max(), np.nonzero(lab == i)[0].max())) for i in range(1, k + 1)], reverse=True)
# the body painted blue (body_probe.py --colour 0,0,1) in the same still, by count_body.py's rule: over the piece's picture, and in the box round it
R_ = rgb(still).astype(int); blue = (R_[..., 2] > R_[..., 0] + 60) & (R_[..., 2] > R_[..., 1] + 60)
my, mx = np.nonzero(mouth & inside); mbox = [int(mx.min()), int(my.min()), int(mx.max()), int(my.max())] if len(my) else None
bbox_m = np.zeros((N, N), bool)
if mbox: bbox_m[mbox[1]:mbox[3] + 1, mbox[0]:mbox[2] + 1] = True
by_, bx_ = np.nonzero(blue & bbox_m)
obm = np.zeros((N, N), bool)
if obox: obm[obox[1]:obox[3] + 1, obox[0]:obox[2] + 1] = True
BODY = {'openingPx': int(op.sum()), 'openingsBox': obox, 'bodyBlueInTheOpeningsBox': int((blue & obm).sum()), 'bodyBlueInTheOpening': int((blue & ndimage.binary_dilation(op, structure=np.ones((3, 3)), iterations=MARGIN)).sum()),
        'bodyBlueInTheWholeStill': int(blue.sum()), 'bodyBlueOverThePiecesPicture': int((blue & mouth & inside).sum()), 'bodyBlueInsideTheHead': int((blue & inside).sum()), 'piecesBox': mbox,
        'bodyBlueInThePiecesBox': int((blue & bbox_m).sum()), 'boxOfThatBlue': [int(bx_.min()), int(by_.min()), int(bx_.max()), int(by_.max())] if len(by_) else None}
print(json.dumps({'still': still.split('/')[-1], 'greenInTheWholeStill': int(gm.sum()), 'headPx': int(cov.sum()), 'pxOfTheHeadsOutlineWithNoFrontDrawn': int(holes.sum()),
                  'greenInsideTheHead': int(g.sum()), 'greenInsideTheHeadOverThePiecesPicture': int(gmo.sum()), 'piecesPicturePx': int((mouth & inside).sum()), 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(ys) else None, 'pieces': pieces[:6], 'takenInPx': er, **BODY}))
