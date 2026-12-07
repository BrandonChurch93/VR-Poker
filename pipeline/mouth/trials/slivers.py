#!/usr/bin/env python3
"""slivers.py <trace json of the probe's own draw> <its png> <first piece row> [least height mm]: the piece's thin triangles and the
shell's green px. A triangle is thin when its least height (twice its area over its longest side, in the world's mm) is under the
bar (0.3 mm). Prints the thin rows of the head's draw from the first piece row on, how many green px lie within 1.0 px of a thin
row's picture, and how many lie within 1.0 px of any other piece row's edge that is no thin row's (for comparison)."""
import sys, json, numpy as np
from PIL import Image
T = json.load(open(sys.argv[1])); first = int(sys.argv[3]); bar = float(sys.argv[4]) if len(sys.argv) > 4 else 0.3
a = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(int); g = (a[..., 1] >= 70) & (a[..., 1] >= a[..., 0] + 35) & (a[..., 1] >= a[..., 2] + 35)
X = np.array(T['xy']).reshape(-1, 6); S, W = X[:, :2], X[:, 3:] * 1000.0; F = np.array(T['index']).reshape(-1, 3)
A, B, C = W[F[:, 0]], W[F[:, 1]], W[F[:, 2]]; ar2 = np.linalg.norm(np.cross(B - A, C - A), axis=1)
longest = np.maximum(np.maximum(np.linalg.norm(B - A, axis=1), np.linalg.norm(C - B, axis=1)), np.linalg.norm(A - C, axis=1)); h = ar2 / np.maximum(longest, 1e-12)
piece = np.arange(len(F)) >= first; thin = piece & (h < bar)
print('piece rows %d; thin (least height under %.2f mm): %d; their least heights mm: %s' % (piece.sum(), bar, thin.sum(), np.round(np.sort(h[thin]), 3).tolist()[:40]))
print('thin rows:', np.nonzero(thin)[0].tolist()[:60])
def segdist(p, a, b):
    ab = b - a; t = np.clip(((p - a) @ ab) / max(ab @ ab, 1e-12), 0, 1); return np.linalg.norm(p - (a + t * ab))
ys, xs = np.nonzero(g); P = np.c_[xs + 0.5, ys + 0.5]
def near(rows):
    segs = [(S[F[r, i]], S[F[r, (i + 1) % 3]]) for r in rows for i in range(3)]
    return np.array([min(segdist(p, a, b) for a, b in segs) for p in P]) if segs else np.full(len(P), np.inf)
dt = near(np.nonzero(thin)[0]); print('green px %d; within 1.0 px of a thin row\'s picture: %d; their distances px: median %.2f, most %.2f' % (len(P), (dt <= 1.0).sum(), np.median(dt), dt.max()))
# how long are the thin rows in the picture, and how many px do they pass
tot = sum(np.linalg.norm(S[F[r, i]] - S[F[r, (i + 1) % 3]]) for r in np.nonzero(thin)[0] for i in range(3)) / 2
print('the thin rows\' picture is about %.0f px long in all' % tot)
