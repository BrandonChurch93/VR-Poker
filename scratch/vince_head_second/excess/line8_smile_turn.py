#!/usr/bin/env python3
"""line8_smile_turn.py <tier> -- run in the head's tree after line8_by_shape.py. A READ BY FILES ALONE for the lead's B5851 (5):
at each place of the points of line 8's band that stand over 20 degrees, WHICH TRIANGLES TURN, with the whole still and with
mouthSmile's two moves alone at the still's weight. No make, no draw, no file written, NO BAR. The band, the line, the still and
the laugh's own surface are line8_by_shape.py's (the row's own code carried there); this tool takes them by running that file.
For each place: its points; degrees at the still and with mouthSmile alone; the own surface's normal at rest and at the still; the
triangles at the place: how many turn over 20 degrees (their own face, rest against the still; rest against mouthSmile alone), the
one that turns most; mouthSmile's move at the place and the corner of its triangles whose mouthSmile move differs most from it.
"""
import sys, io, contextlib
sys.dont_write_bytecode = True
import numpy as np
ns = {'__name__': 'carried'}; src = open(sys.argv[2]).read()
with contextlib.redirect_stdout(io.StringIO()) as carried: exec(compile(src, sys.argv[2], 'exec'), ns)
print(carried.getvalue().splitlines()[1].strip())
P, T, D, grp, band, full, still, posed, own, between, part, name, behindPlace, under_mm, tier = (ns[k] for k in 'P T D grp band full still posed own between part name behindPlace under_mm tier'.split())
smile = {k: still[k] for k in still if k.startswith('mouthSmile')}
Q0 = P.astype(np.float64); Q1 = posed(still); Q2 = posed(smile)
def faces(Q): return np.cross(Q[T[:, 1]] - Q[T[:, 0]], Q[T[:, 2]] - Q[T[:, 0]])
F0, F1, F2 = faces(Q0), faces(Q1), faces(Q2); t1 = between(F0, F1); t2 = between(F0, F2)
alone = between(ns['N'][band], own(Q2)[grp[band]]); o0 = own(Q0); o1 = own(Q1)
unit = lambda v: v / max(np.linalg.norm(v), 1e-12)
S = sum(D[k].astype(np.float64) * w for k, w in smile.items()) * 1000
ov = [k for k in np.argsort(-full) if full[k] > 20]; seen = []; cnt = [0, 0, 0, 0]
print('  %d points over 20 degrees; by place, greatest first. mouthSmile alone at the still\'s weight: %d of them over 20' % (len(ov), int((alone[ov] > 20).sum())))
for k in ov:
    i = int(band[k]); gp = int(grp[i])
    if gp in seen: continue
    seen.append(gp); pts = [int(band[q]) for q in ov if grp[band[q]] == gp]; tr = np.nonzero((grp[T] == gp).any(1))[0]
    w = int(tr[np.argmax(t1[tr])]); c = T[w]; kind = '+'.join(sorted({name[int(part[x])] for x in c})) + (' (a corner behind the lips)' if behindPlace[grp[c]].any() else '')
    cs = np.unique(T[tr]); cs = cs[grp[cs] != gp]; d = np.linalg.norm(S[cs] - S[i], axis=1); far = int(cs[np.argmax(d)])
    n20 = int((t1[tr] > 20).sum()); s20 = int((t2[tr] > 20).sum()); cnt[0] += len(tr); cnt[1] += n20; cnt[2] += s20; cnt[3] += int(alone[k] > 20)
    print('   place of %s (%.1f mm under the line): %.1f at the still, %.1f with mouthSmile alone' % (pts, under_mm[i], full[k], alone[k]))
    print('      own surface at rest (%.2f, %.2f, %.2f), at the still (%.2f, %.2f, %.2f); %d triangles at the place: %d turn over 20 with the still, %d with mouthSmile alone; their turns with the still: %s' % (*unit(o0[gp]), *unit(o1[gp]), len(tr), n20, s20, ' '.join('%.0f' % v for v in sorted(t1[tr], reverse=True))))
    print('      turns most: triangle %d, %s, points %s: %.1f with the still, %.1f with mouthSmile alone; area %.2f mm2 at rest, %.2f at the still' % (w, kind, [int(x) for x in c], t1[w], t2[w], np.linalg.norm(F0[w]) * 5e5, np.linalg.norm(F1[w]) * 5e5))
    print('      mouthSmile moves the place (%.1f, %.1f, %.1f) mm; the corner whose mouthSmile move differs most: %d, by %.1f mm, %.1f mm from the place at rest, %.1f mm at the still' % (*S[i], far, d.max(), np.linalg.norm(Q0[far] - Q0[i]) * 1000, np.linalg.norm(Q1[far] - Q1[i]) * 1000))
print('  COUNTS, the %d places: %d triangles, %d turn over 20 with the still, %d with mouthSmile alone; places over 20 with mouthSmile alone: %d' % (len(seen), cnt[0], cnt[1], cnt[2], cnt[3]))
