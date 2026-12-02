# pipeline/blender/look/cigar_inside.py <head.glb> [--mix=name:shape=v,shape=v ...] : which points of the skin and of the
# mouth's inner wall sit inside the cigar, pose by pose: how many, how deep, and where round the cigar.
#
# A read only: it changes nothing, holds no bar and is part of no test. No Blender (numpy; it uses cigar_hold.py's reader).
# The cigar is read as its own rings: a point is inside when its distance from the cigar's middle line is under the
# cigar's radius at that place along it, with the cigar moved by the file's own ride (rideM). The clench is 1 in every row.
# Angle round the cigar: 0 = toward the mouth's corner (his left), 90 = up, 180 = toward the middle of the face, 270 = down.
# Along: millimetres along the cigar from its node's place; under 0 is inside the mouth.
# Limit: a point that is inside is covered by the cigar. The read does not say what is seen: where the cigar's surface
# passes through a lip that the eye sees has to be looked at in a still.
# Rows: rest, jawOpen 1, viseme_U 1, then every --mix.
import os
import sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cigar_hold as CH


def table(path, poses):
    g = CH.read(path)
    Cg, a0 = g['Cg'], g['a0']
    ax = np.linalg.svd(Cg - Cg.mean(0))[2][0]
    if ax[2] < 0:
        ax = -ax
    t = (Cg - a0) @ ax
    radial = (Cg - a0) - t[:, None] * ax
    off = np.median(radial, axis=0)
    rad = np.linalg.norm(radial - off, axis=1)
    prof_t = np.array(sorted(set(np.round(t, 4))))
    prof_r = np.array([rad[np.abs(t - x) < 2e-4].max() for x in prof_t])
    hz = np.cross([0, 1.0, 0], ax)
    hz /= np.linalg.norm(hz)
    if hz[0] < 0:
        hz = -hz
    up = np.cross(ax, hz)
    up /= np.linalg.norm(up)
    if up[1] < 0:
        up = -up
    soft = np.isin(g['part'], (0, 5))
    print('\n%s' % path)
    print('the cigar\'s rings, along mm: %s; radius mm: %s' % ([round(float(x) * 1000, 1) for x in prof_t], [round(float(x) * 1000, 2) for x in prof_r]))
    print('| pose | points inside | deepest mm | by angle, eight parts of 45 degrees from 0: points (deepest mm) | along mm, least to most | the 5 deepest: angle, along mm, depth mm |')
    print('|---|---|---|---|---|---|')
    for label, w in poses:
        w = dict(w, sal_cigarClench=w.get('sal_cigarClench', 1.0))
        miss = [k for k in w if k not in g['names']]
        if miss:
            print('| %s | not on this head: %s | | | | |' % (label, ', '.join(miss)))
            continue
        X, mv = g['V'].copy(), np.zeros(3)
        for k, x in w.items():
            X = X + x * g['D'][k]
            mv = mv + x * np.array(g['ride'].get(k, [0, 0, 0]))
        P = CH.tf(g['Mh'], X) - (a0 + off + mv)
        tt = P @ ax
        r3 = P - tt[:, None] * ax
        r = np.linalg.norm(r3, axis=1)
        Rt = np.interp(tt, prof_t, prof_r, left=0, right=0)
        ii = np.where(soft & (tt >= prof_t[0]) & (tt <= prof_t[-1]) & (r < Rt))[0]
        dep = (Rt - r) * 1000
        ang = (np.degrees(np.arctan2(r3 @ up, r3 @ hz)) + 360) % 360
        parts = []
        for a in range(0, 360, 45):
            m = (ang[ii] >= a) & (ang[ii] < a + 45)
            parts.append('%d (%.1f)' % (m.sum(), dep[ii][m].max() if m.any() else 0))
        top = ii[np.argsort(-dep[ii])[:5]]
        print('| %s | %d | %.2f | %s | %s | %s |' % (label, len(ii), dep[ii].max() if len(ii) else 0, ' '.join(parts),
              ('%.1f to %.1f' % (tt[ii].min() * 1000, tt[ii].max() * 1000)) if len(ii) else '-',
              '; '.join('%.0f, %.1f, %.2f' % (ang[i], tt[i] * 1000, dep[i]) for i in top)))


if __name__ == '__main__':
    mixes = [a.split('=', 1)[1] for a in sys.argv[1:] if a.startswith('--mix=')]
    poses = [('rest', {}), ('jawOpen 1', {'jawOpen': 1.0}), ('viseme_U 1', {'viseme_U': 1.0})]
    poses += [(x.split(':', 1)[0], {k: float(v) for k, v in (kv.split('=') for kv in x.split(':', 1)[1].split(','))}) for x in mixes]
    for path in [a for a in sys.argv[1:] if not a.startswith('--')]:
        table(path, poses)
