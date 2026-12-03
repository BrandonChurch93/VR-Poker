# pipeline/blender/look/end_seen.py <head.glb> ... [--mix=name:shape=v,shape=v ...] : how much of the cigar's HELD END is
# seen from the front, with no eyes: a number for "the inner end is seen whole in front of the mouth corner".
#
# A read only: it changes nothing, holds no bar and is part of no test. No Blender (numpy; cigar_hold.py's reader and
# its front view: a grid of 0.5 mm, straight from the front, every part of the head and the cigar drawn, the nearest wins).
# The held end is the part of the cigar behind its node's place (along under 0: where the lips are to hold it).
#   held end seen mm2 : the area of the held end (its wall from the end to the node's place, and its flat end) that
#                       nothing covers, straight from the front
#   of its own        : that area over what the held end shows with the head taken away (1 = seen whole, 0 = hidden)
#   bare wall begins  : the least "along" at which the cigar's wall is seen at all (the end's own along = bare to the end;
#                       0 or more = the lips cover the cigar up to its node's place or further)
#   flat end seen mm2 : the flat end's own share of it (it faces the back, so it is seen only through an open mouth)
#   across, tall mm   : the widest run of the bare held end along one row of the grid, the tallest along one column
# The clench is 1 in every row. Rows: rest, jawOpen 1, then every --mix. The straight front is not the player's eye
# (8 degrees above): a still is still needed to say what is SEEN.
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
    hz = np.cross([0, 1.0, 0], ax); hz /= np.linalg.norm(hz)
    up = np.cross(ax, hz)
    # a fine sleeve on the cigar's own wall from its end to 8 mm outside the node, in rings of 0.5 mm: each ring carries its "along"
    al = np.arange(float(prof_t[0]), 0.0080001, 0.0005)
    ang = np.arange(72) * (2 * np.pi / 72)
    ring = np.cos(ang)[:, None] * hz[None] + np.sin(ang)[:, None] * up[None]
    S = np.vstack([(a0 + off)[None] + x * ax[None] + (np.interp(x, prof_t, prof_r) + 5e-5) * ring for x in al])
    ST, SL = [], []
    for i in range(len(al) - 1):
        for j in range(72):
            p, q, r, u = i * 72 + j, i * 72 + (j + 1) % 72, (i + 1) * 72 + j, (i + 1) * 72 + (j + 1) % 72
            ST += [(p, q, r), (q, u, r)]
            SL += [100 + i, 100 + i]
    ST, SL = np.array(ST), np.array(SL)
    cap = (t[g['CT']] <= prof_t[0] + 1e-6).all(1)       # the flat end itself
    print('\n%s\nthe held end: along %.1f to 0 mm (rings of the cigar at %s mm)' % (path, t.min() * 1000, [round(float(x) * 1000, 1) for x in prof_t[:3]]))
    print('| pose | held end seen mm2 | of its own | bare wall begins at along mm | flat end seen mm2 | across mm | tall mm |')
    print('|---|---|---|---|---|---|---|')
    out = {}
    for label, w in poses:
        w = dict(w, sal_cigarClench=w.get('sal_cigarClench', 1.0))
        if any(k not in g['names'] for k in w):
            print('| %s | not on this head | | | | | |' % label)
            continue
        X, mv = g['V'].copy(), np.zeros(3)
        for k, x in w.items():
            X = X + x * g['D'][k]
            mv = mv + x * np.array(g['ride'].get(k, [0, 0, 0]))
        X = CH.tf(g['Mh'], X)
        allX = np.vstack([X, Cg + mv, S + mv])
        allT = np.vstack([g['TA'], g['CT'] + len(X), ST + len(X) + len(Cg)])
        labs = np.concatenate([g['TAp'], np.where(cap, 8, 9), SL])
        full = CH.front_view(allX, allT, labs, a0 + mv)
        alone = CH.front_view(allX[len(X):], allT[len(g['TA']):] - len(X), labs[len(g['TA']):], a0 + mv)
        n0 = int(np.searchsorted(al, -1e-9))             # sleeve rings behind the node
        s = ((full >= 100) & (full < 100 + n0)) | (full == 8)
        own = ((alone >= 100) & (alone < 100 + n0)) | (alone == 8)
        seen = full[(full >= 100)]
        runs = lambda m: max((len(r) for row in m for r in ''.join('1' if v else ' ' for v in row).split()), default=0)
        row = dict(seen_mm2=round(float(s.sum()) * 0.25, 1), of_its_own=round(float(s.sum()) / max(int(own.sum()), 1), 2),
                   bare_from_along_mm=round(float(al[seen.min() - 100]) * 1000, 1) if len(seen) else None,
                   flat_end_mm2=round(float((full == 8).sum()) * 0.25, 1), across_mm=round(runs(s) * 0.5, 1), tall_mm=round(runs(s.T) * 0.5, 1))
        out[label] = row
        print('| %s | %s | %s | %s | %s | %s | %s |' % (label, row['seen_mm2'], row['of_its_own'], row['bare_from_along_mm'], row['flat_end_mm2'], row['across_mm'], row['tall_mm']))
    return out


if __name__ == '__main__':
    files = [a for a in sys.argv[1:] if not a.startswith('--')]
    poses = [('rest', {}), ('jawOpen 1', {'jawOpen': 1.0})]
    for a in sys.argv[1:]:
        if a.startswith('--mix='):
            name, mix = a[6:].split(':', 1)
            poses.append((name, {kv.split('=')[0]: float(kv.split('=')[1]) for kv in mix.split(',')}))
    for f in files:
        table(f, poses)
