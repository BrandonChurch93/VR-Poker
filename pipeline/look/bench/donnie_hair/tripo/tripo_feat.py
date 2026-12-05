"""per-triangle features of a head file: welded points, the colour / roughness / metal at the triangle (mean of its three corners' and its middle's texel), its middle and its normal"""
import numpy as np, os
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
def tex(img, uv):
    h, w = img.shape[:2]
    x = np.clip((uv[:, 0] * w).astype(np.int32), 0, w - 1); y = np.clip((uv[:, 1] * h).astype(np.int32), 0, h - 1)
    return img[y, x]
def features(D):
    P = np.load(D + 'P.npy'); UV = np.load(D + 'UV.npy'); I = np.load(D + 'I.npy').astype(np.int64)
    col = np.asarray(Image.open(D + 'image0.jpg').convert('RGB')); rm = np.asarray(Image.open(D + 'image1.jpg').convert('RGB'))
    uvc = (UV[I[:, 0]] + UV[I[:, 1]] + UV[I[:, 2]]) / 3
    c = np.zeros((len(I), 3), np.float32); r = np.zeros((len(I), 3), np.float32)
    for uv in (uvc, UV[I[:, 0]], UV[I[:, 1]], UV[I[:, 2]]):
        c += tex(col, uv); r += tex(rm, uv)
    c /= 4; r /= 4
    mid = (P[I[:, 0]] + P[I[:, 1]] + P[I[:, 2]]) / 3
    n = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); area = np.linalg.norm(n, axis=1) / 2; n /= np.maximum(2 * area[:, None], 1e-20)
    # weld: the same place is one point (the unwrapping's seams split points)
    key = np.ascontiguousarray(P).view([('', P.dtype)] * 3).ravel()
    _, first, inv = np.unique(key, return_index=True, return_inverse=True)
    W = inv[I]
    return dict(P=P, UV=UV, I=I, W=W.astype(np.int64), nweld=len(first), col=c, rm=r, mid=mid.astype(np.float32), n=n.astype(np.float32), area=area.astype(np.float32), uvc=uvc.astype(np.float32))
