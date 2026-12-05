"""Which way up a delivered man stands in his file, and the turn that puts him in our frame.

Our frame (the glb frame of our own files): +x his left, +y up, +z the way he faces. A delivered file may have another
axis up. find_turn(points) reads it from the mesh alone:

  up      the box's longest axis (a standing man is taller than his arm span in the A-pose);
  feet    the end of that axis near which the outline, seen across the wider of the other two axes, falls into two
          runs (two legs) on more rows than near the other end (one head);
  front   along the narrower of the other two axes, the side the feet stand ahead of the trunk's middle (toes).

Returns (M, record): M is a whole-number rotation (determinant +1, so nothing is mirrored); a point p of the file is
M @ p in our frame. For a file already in our frame M is the identity and nothing is touched.
"""
import numpy as np
AX = "xyz"

def _two_run_rows(v, up, side, lo, H, t0, t1, flip):
    t = (v[:, up] - lo[up]) / H; t = 1.0 - t if flip else t; rows = 0; cell = H / 100.0
    for a in np.arange(t0, t1, 0.03):
        s = v[(t >= a) & (t < a + 0.03), side]
        if len(s) < 8: continue
        occ = np.zeros(int((v[:, side].max() - v[:, side].min()) / cell) + 2, bool); occ[((s - v[:, side].min()) / cell).astype(int)] = True
        d = np.diff(np.concatenate([[0], occ.astype(np.int8), [0]])); starts = np.where(d == 1)[0]; ends = np.where(d == -1)[0]
        gaps = starts[1:] - ends[:-1]; rows += int((gaps >= 2).sum() == 1)        # one gap of 2 % of the height or more: two runs
    return rows

def find_turn(v):
    v = np.asarray(v, float); lo, hi = v.min(0), v.max(0); ext = hi - lo
    up = int(np.argmax(ext)); rest = [a for a in range(3) if a != up]; side = rest[int(np.argmax(ext[rest]))]; fwd = [a for a in rest if a != side][0]; H = float(ext[up])
    low = _two_run_rows(v, up, side, lo, H, 0.05, 0.26, False); high = _two_run_rows(v, up, side, lo, H, 0.05, 0.26, True)
    feet_low = low >= high; how = "two-leg rows near the low end %d, near the high end %d" % (low, high)
    if low == high: how += ": no difference, the low end is taken as the feet (UNKNOWN; look at the fit's debug picture)"
    t = (v[:, up] - lo[up]) / H; t = t if feet_low else 1.0 - t
    toe = float(v[t < 0.035, fwd].mean() - v[(t > 0.45) & (t < 0.6), fwd].mean())
    y = np.zeros(3); y[up] = 1.0 if feet_low else -1.0; z = np.zeros(3); z[fwd] = 1.0 if toe > 0 else -1.0; x = np.cross(y, z)
    M = np.stack([x, y, z]).astype(int); assert round(float(np.linalg.det(M))) == 1
    rec = dict(upAxisInFile=("+" if feet_low else "-") + AX[up], frontInFile=("+" if toe > 0 else "-") + AX[fwd], hisLeftInFile=("+" if x[side] > 0 else "-") + AX[side],
               feetRead=how, toesAheadOfTrunkShareOfHeight=round(abs(toe) / H, 4), matrix=M.tolist(), isOurFrame=bool((M == np.eye(3, dtype=int)).all()))
    return M, rec

def apply(M, v):
    M = np.asarray(M); return v if (M == np.eye(3, dtype=int)).all() else np.asarray(v, float) @ M.T.astype(float)
