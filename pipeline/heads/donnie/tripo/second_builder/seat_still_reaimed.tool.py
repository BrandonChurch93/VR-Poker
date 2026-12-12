#!/usr/bin/env python3
"""A held still redrawn BY FILE as the same eye would draw it when turned
to put a named px in the frame's middle. A pure turn about the eye: exact
for a pinhole picture; nothing of the scene is drawn again. No start.

usage: seat_still_reaimed.tool.py STILL FOV_UPRIGHT_DEG TX TY OUT_W OUT_H OUT.png
prints one json line: the turn, the stretch the frame gave at (TX,TY).
"""
import sys, json, math, hashlib
import numpy as np
from PIL import Image

def main():
    p, fov, tx, ty, ow, oh, out = sys.argv[1:8]
    fov = float(fov); tx = float(tx); ty = float(ty); ow = int(ow); oh = int(oh)
    im = np.asarray(Image.open(p).convert('RGB')).astype(np.float64)
    H, W = im.shape[:2]
    f = (H / 2) / math.tan(math.radians(fov / 2))
    ax, ay = tx - W / 2, ty - H / 2
    yaw = math.atan2(ax, f)
    pitch = math.atan2(ay, math.hypot(ax, f))
    cy, sy, cp, sp = math.cos(yaw), math.sin(yaw), math.cos(pitch), math.sin(pitch)
    Ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Rx = np.array([[1, 0, 0], [0, cp, sp], [0, -sp, cp]])
    R = Ry @ Rx  # new camera's rays into the old camera's axes (y down)
    u, v = np.meshgrid(np.arange(ow) - ow / 2 + 0.5, np.arange(oh) - oh / 2 + 0.5)
    d = np.stack([u, v, np.full_like(u, f)], -1) @ R.T
    x = d[..., 0] / d[..., 2] * f + W / 2 - 0.5
    y = d[..., 1] / d[..., 2] * f + H / 2 - 0.5
    inside = (x >= 0) & (x <= W - 1) & (y >= 0) & (y <= H - 1) & (d[..., 2] > 0)
    x0 = np.clip(np.floor(x).astype(int), 0, W - 2); y0 = np.clip(np.floor(y).astype(int), 0, H - 2)
    fx = np.clip(x - x0, 0, 1)[..., None]; fy = np.clip(y - y0, 0, 1)[..., None]
    o = (im[y0, x0] * (1 - fx) * (1 - fy) + im[y0, x0 + 1] * fx * (1 - fy)
         + im[y0 + 1, x0] * (1 - fx) * fy + im[y0 + 1, x0 + 1] * fx * fy)
    o[~inside] = (255, 0, 255)
    Image.fromarray(np.clip(o + 0.5, 0, 255).astype(np.uint8)).save(out)
    off = math.atan(math.hypot(ax, ay) / f)
    print(json.dumps({
        'still': p, 'stillSha256_8': hashlib.sha256(open(p, 'rb').read()).hexdigest()[:8],
        'px': [W, H], 'fovUprightDeg': fov, 'focalPx': round(f, 2), 'aimedAtPx': [tx, ty],
        'turnDeg': {'yaw': round(math.degrees(yaw), 2), 'pitch': round(math.degrees(pitch), 2)},
        'offTheFramesMiddleDeg': round(math.degrees(off), 2),
        'theFrameDrewItLargerBy': {'alongTheLineFromTheMiddle': round(1 / math.cos(off) ** 2, 3),
                                   'acrossThatLine': round(1 / math.cos(off), 3)},
        'thatLinesSlopeDegFromLevel': round(math.degrees(math.atan2(ay, ax)), 1),
        'out': out, 'outPx': [ow, oh], 'outSha256_8': hashlib.sha256(open(out, 'rb').read()).hexdigest()[:8],
        'pxOutsideTheStill': int((~inside).sum())}))
main()
