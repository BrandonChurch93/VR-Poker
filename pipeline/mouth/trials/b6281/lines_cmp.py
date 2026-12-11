#!/usr/bin/env python3
"""lines_cmp.py <dir>: reads lowstrip.py's --lines files and prints of B6281 (2) (lines.<today|made>.<elev>.txt, lowstrip.<today|made>.<elev>.txt) and
says, for each view: N (the skin's triangles taken) on each side; the upper row's seen columns by laugh_strip.py line 27's own rule on each side; the
columns where that differs, with rim, crest, upper tips, lower tops on each side and what today's column was (shut: rim = crest; no gap: nan; open);
where the upper row's greatest seen height stands on each side; how many columns' rim or crest differ at all. Reads only."""
import sys, re, numpy as np
D = sys.argv[1]; H = 0.2
def load(k, e):
    x, rim, crest, tipU, topL = np.genfromtxt(f"{D}/lines.{k}.{e}.txt", skip_header=1).T
    txt = open(f"{D}/lowstrip.{k}.{e}.txt").read(); m = re.search(r"the skin's triangles taken: (\d+)", txt)
    hasU = ~np.isnan(tipU)
    with np.errstate(invalid='ignore'):
        seenU = hasU & (rim - tipU >= H) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= H)
        hu = rim - np.maximum(tipU, crest)
    return dict(x=x, rim=rim, crest=crest, tipU=tipU, topL=topL, N=int(m.group(1)) if m else None, seenU=seenU, hu=hu)
def kind(r, c):
    if np.isnan(r) or np.isnan(c): return "no gap found (nan)"
    return "shut (rim = crest)" if r == c else "open"
f = lambda v: "  nan" if np.isnan(v) else f"{v:7.2f}"
for e, label in (("0", "level"), ("0.44", "seat")):
    a, b = load("today", e), load("made", e)
    print(f"== {label} (+{e} degrees): N, the skin's triangles taken: today {a['N']}, the make {b['N']}, the make less today {b['N'] - a['N']}")
    print(f"   upper columns seen: today {int(a['seenU'].sum())}, the make {int(b['seenU'].sum())}; greatest seen height: today {np.nanmax(a['hu'][a['seenU']]):.2f} mm at x {a['x'][a['seenU']][np.argmax(a['hu'][a['seenU']])]:+.2f}, the make {np.nanmax(b['hu'][b['seenU']]):.2f} mm at x {b['x'][b['seenU']][np.argmax(b['hu'][b['seenU']])]:+.2f}")
    same = lambda p, q: (np.isnan(p) & np.isnan(q)) | (p == q)
    dr, dc, dt, dl = ~same(a['rim'], b['rim']), ~same(a['crest'], b['crest']), ~same(a['tipU'], b['tipU']), ~same(a['topL'], b['topL'])
    print(f"   columns {len(a['x'])}; those whose rim differs {int(dr.sum())}, crest {int(dc.sum())}, upper tips {int(dt.sum())}, lower tops {int(dl.sum())}")
    if (dr | dc).any(): print(f"   rim or crest differ at x: " + ", ".join(f"{v:+.2f}" for v in a['x'][dr | dc]))
    diff = a['seenU'] != b['seenU']
    print(f"   columns whose upper row is seen on one side only: {int(diff.sum())} (new in the make {int((~a['seenU'] & b['seenU']).sum())}, lost in the make {int((a['seenU'] & ~b['seenU']).sum())})")
    print("   x | today: rim crest tips tops, what | the make: rim crest tips tops, what | seen height today, the make")
    for i in np.nonzero(diff | dr | dc)[0]:
        print(f"   {a['x'][i]:+6.2f} | {f(a['rim'][i])} {f(a['crest'][i])} {f(a['tipU'][i])} {f(a['topL'][i])}, {kind(a['rim'][i], a['crest'][i])} | {f(b['rim'][i])} {f(b['crest'][i])} {f(b['tipU'][i])} {f(b['topL'][i])}, {kind(b['rim'][i], b['crest'][i])} | {f(a['hu'][i]) if a['seenU'][i] else '   not'} {f(b['hu'][i]) if b['seenU'][i] else '   not'}")
