#!/usr/bin/env python3
"""roughrows.py <sal-head.rough.glb> <dir of lowstrip.py> [--raise a,b,c]: B4038's two red rough rows (greatest height share 0.207 level, 0.226 from the
seat, bar 0.25 to 0.40), a print and no draw, no fit. At the laugh's peak (laugh_strip.py's K4 with sal_laughLowerRow at 1) lowstrip.py's lines are read
level and from the seat's +0.44 degree, and laugh_strip.py's own reckoning is done again on them (the same lines, the same 0.2 mm, columns of 0.25 mm):
which columns are seen, each one's seen height and what stops it at its top (the lower row's own tops, or the window's top: the upper tips or the rim),
where the greatest stands; then the same reckoning with the lower row's tops raised straight up by each of --raise mm (a stiff rise of the row in the
laugh's shape, the crest and the upper row as they are). The raised table is a reckoning on the lines, not a fit: a fit turns the row about an axis
and the tops do not all rise alike."""
import sys, os, subprocess, tempfile, hashlib, numpy as np
p, tools = sys.argv[1], sys.argv[2]; H = 0.2
rs = [float(v) for v in sys.argv[sys.argv.index('--raise') + 1].split(',')] if '--raise' in sys.argv else [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.5]
K4 = "eyeLookDownLeft=0.038,eyeLookInLeft=0.034,eyeLookDownRight=0.038,eyeLookOutRight=0.032,jawOpen=0.3,mouthSmileLeft=0.78,mouthSmileRight=0.78,mouthFrownLeft=0.4,mouthFrownRight=0.4,mouthShrugLower=0.6,mouthLowerDownLeft=0.08,mouthLowerDownRight=0.08,mouthUpperUpLeft=0.12,mouthUpperUpRight=0.12,browInnerUp=0.12,browOuterUpLeft=0.52,browOuterUpRight=0.11,cheekSquintLeft=0.6,cheekSquintRight=0.6,noseSneerLeft=0.14,noseSneerRight=0.14,sal_cigarClench=1.0,sal_laughLowerRow=1.0"
print(f"{p}: sha256 {hashlib.sha256(open(p, 'rb').read()).hexdigest()}"); print("bars (B4002): width share 0.50 to 0.70, greatest height share 0.25 to 0.40")
def reckon(x, rim, crest, tipU, topL, d):
    hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL); top = topL + d
    seenU = hasU & (rim - tipU >= H) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= H); hu = (rim - np.maximum(tipU, crest))[seenU]
    win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim); seen = hasL & (rim > crest) & (np.minimum(top, win) - crest >= H); hl = np.where(seen, np.minimum(top, win) - crest, np.nan)
    return seenU, hu, win, seen, hl, top
for label, e in (('level', 0.0), ('seat', 0.44)):
    with tempfile.NamedTemporaryFile(suffix='.txt') as f:
        subprocess.run([sys.executable, os.path.join(tools, 'lowstrip.py'), p, K4, '--step', '0.25', '--to', '0.25', '--elev', str(e), '--lines', f.name], check=True, capture_output=True)
        x, rim, crest, tipU, topL = np.genfromtxt(f.name, skip_header=1).T
    seenU, hu, win, seen, hl, top = reckon(x, rim, crest, tipU, topL, 0.0); i = int(np.nanargmax(hl)); xs = x[seen]
    print(f"\n== {label} (+{e} degrees over the level): columns {len(x)} of {x[1] - x[0]:.2f} mm; the upper row seen in {int(seenU.sum())}, x {x[seenU].min():+.2f} to {x[seenU].max():+.2f}; its greatest seen height {hu.max():.2f} mm, median {np.median(hu):.2f}")
    print(f"the lower strip seen in {int(seen.sum())} columns, x {xs.min():+.2f} to {xs.max():+.2f}; width share {seen.sum() / seenU.sum():.3f}; greatest {np.nanmax(hl):.2f} mm at x {x[i]:+.2f} = share {np.nanmax(hl) / hu.max():.3f}; median {np.nanmedian(hl):.2f} mm = share {np.nanmedian(hl) / np.median(hu):.3f}")
    capped = seen & (top > win); print(f"seen columns stopped at their top by the window (the upper tips or the rim) and not by the lower row's own tops: {int(capped.sum())} of {int(seen.sum())}" + (f", x {x[capped].min():+.2f} to {x[capped].max():+.2f}" if capped.any() else ""))
    print("by 4 mm of x: the mean of the crest, the lower tops, the window's top, the seen height (mm; '-' where no column is seen); v is up")
    for a in np.arange(-36, 36, 4):
        m = (x >= a) & (x < a + 4); s = m & seen
        if not (m & ~np.isnan(topL)).any(): continue
        print(f"  x {a:+3.0f} to {a + 4:+3.0f}: crest {np.nanmean(crest[m]):7.2f}  lower tops {np.nanmean(topL[m]):7.2f}  window's top {np.nanmean(win[m]):7.2f}  seen in {int(s.sum()):2d} of {int(m.sum())}  height " + (f"mean {np.nanmean(hl[s]):.2f} greatest {np.nanmax(hl[s]):.2f}" if s.any() else "-") + f"  tops under the crest by {np.nanmean((crest - topL)[m & ~seen & ~np.isnan(topL)]):.2f}" * int((m & ~seen & ~np.isnan(topL)).any()))
    print("the lower row's tops raised straight up by d mm (a reckoning on the lines, not a fit):")
    for d in rs:
        sU, hu2, w2, s2, hl2, t2 = reckon(x, rim, crest, tipU, topL, d); ws = s2.sum() / sU.sum(); gs = np.nanmax(hl2) / hu2.max(); room = np.nanmin((tipU - t2)[~np.isnan(tipU) & ~np.isnan(t2)])
        print(f"  d {d:.2f}: strip {int(s2.sum())} columns, width share {ws:.3f} ({'in' if 0.5 <= ws <= 0.7 else 'OUT'}), greatest {np.nanmax(hl2):.2f} mm = share {gs:.3f} ({'in' if 0.25 <= gs <= 0.4 else 'OUT'}), median share {np.nanmedian(hl2) / np.median(hu2):.3f}; least room between the lower tops and the upper tips {room:.2f} mm")
