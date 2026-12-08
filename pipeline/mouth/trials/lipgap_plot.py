#!/usr/bin/env python3
"""lipgap_plot.py <stem> <labelA> <labelB> <out.png>: the two front sets of lipgap.mts (the points tests/faces.sheet-reader.ts's measureMouth reads for the
lip gap) of two heads, x against y in mm, at rest (rings) and at the laugh's pose (dots); the lowest upper and the highest lower point at the pose are ringed
in black and the gap between them written. A plot of read numbers, no drawing of a head."""
import sys, json
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
stem, A, B, out = sys.argv[1:5]; fig, ax = plt.subplots(1, 2, figsize=(13, 6), sharey=True)
for a, lab in zip(ax, (A, B)):
    d = json.load(open(f'{stem}.{lab}.json'))
    for k, c in (('u', 'tab:red'), ('l', 'tab:blue')):
        x = [p[0] * 1000 for p in d[k]]; r = [p[1] * 1000 for p in d[k]]; p_ = [p[2] * 1000 for p in d[k]]
        a.scatter(x, r, s=22, facecolors='none', edgecolors=c, linewidths=0.8, label=('upper' if k == 'u' else 'lower') + ' lip at rest'); a.scatter(x, p_, s=14, color=c, label=('upper' if k == 'u' else 'lower') + ' lip at the pose')
    u = min(d['u'], key=lambda p: p[2]); l = max(d['l'], key=lambda p: p[2]); g = (u[2] - l[2]) * 1000
    for p in (u, l): a.scatter([p[0] * 1000], [p[2] * 1000], s=120, facecolors='none', edgecolors='k', linewidths=1.6)
    a.axhline(u[2] * 1000, color='k', lw=0.6, ls=':'); a.axhline(l[2] * 1000, color='k', lw=0.6, ls=':')
    a.set_title(f'{lab}: gap {g:.2f} mm = {g / d["iod"]:.4f} IOD (bar 0.19)\nupper point {int(u[3])} rest {u[1]*1000:.2f} pose {u[2]*1000:.2f}; lower point {int(l[3])} rest {l[1]*1000:.2f} pose {l[2]*1000:.2f}', fontsize=10)
    a.set_xlabel('x, mm'); a.grid(alpha=0.3); a.legend(fontsize=8, loc='upper center', bbox_to_anchor=(0.5, -0.09), ncol=4)
ax[0].set_ylabel('y, mm'); fig.suptitle("Sal, film, the laugh's pose (F1.03, jawOpen 0.240): the points the lip-gap reading uses, |x| < 8 mm", fontsize=11); fig.tight_layout(); fig.savefig(out, dpi=90)
