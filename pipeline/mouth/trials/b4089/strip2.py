#!/usr/bin/env python3
"""strip2.py <head.glb> <tier label> <pitchDeg,axisBehindFrontMm,rollDeg,rollAtXMm[,upMm]> ...: B4075 (1) / B4089, no draw. Sal's lower teeth's seen strip
at the laugh's peak (laugh_strip.py's pose K4 and its rules of what is seen), with the lower row turned as one stiff thing at the pose by lowstrip.py's
--turn (no fit), for each turn named. Printed for the level view and the seat's (+0.44 degree): the strip's width over the upper row's, its greatest
height over the upper teeth's, the slant of the strip's middle line and of the upper row's tips (degrees, a line fitted through the seen columns;
+ = falling toward +x) and their difference, the greatest step of the strip's top line between columns 0.5 mm apart, and the strip's ends in x."""
import sys, os, subprocess, tempfile, numpy as np
here = '/tmp/wtfit/pipeline/mouth' if not os.environ.get('MOUTH_DIR') else os.environ['MOUTH_DIR']; H = 0.2
K4 = {"eyeLookDownLeft": 0.038, "eyeLookInLeft": 0.034, "eyeLookDownRight": 0.038, "eyeLookOutRight": 0.032, "jawOpen": 0.3, "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78, "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "mouthLowerDownLeft": 0.08, "mouthLowerDownRight": 0.08, "mouthUpperUpLeft": 0.12, "mouthUpperUpRight": 0.12, "browInnerUp": 0.12, "browOuterUpLeft": 0.52, "browOuterUpRight": 0.11, "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6, "noseSneerLeft": 0.14, "noseSneerRight": 0.14, "sal_cigarClench": 1.0}
p, tier = sys.argv[1], sys.argv[2]
def slant(x, y): return float(np.degrees(np.arctan(-np.polyfit(x, y, 1)[0]))) if len(x) > 2 else float('nan')
for turn in sys.argv[3:]:
    for label, e in (('level', 0.0), ('seat', 0.44)):
        with tempfile.NamedTemporaryFile(suffix='.txt') as f:
            subprocess.run([sys.executable, os.path.join(here, 'lowstrip.py'), p, ','.join(f'{k}={v}' for k, v in K4.items()), '--step', '0.25', '--to', '0.25', '--elev', str(e), '--lines', f.name, '--turn', turn], check=True, capture_output=True)
            x, rim, crest, tipU, topL = np.genfromtxt(f.name, skip_header=1).T
        hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL)
        seenU = hasU & (rim - tipU >= H) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= H); hu = (rim - np.maximum(tipU, crest))[seenU]
        win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim); top = np.minimum(topL, win); seen = hasL & (rim > crest) & (top - crest >= H); hl = (top - crest)[seen]
        if not seen.any(): print(f'{tier} turn {turn} {label}: no strip'); continue
        xs = x[seen]; mid = ((top + crest) / 2)[seen]; st = np.abs(np.diff(top[seen]))[np.diff(xs) < 0.6]
        tall = seen & (top - crest >= hl.max() / 2); xt = x[tall]
        print(f"{tier} turn {turn} {label}: width {seen.sum() / seenU.sum():.3f} ({seen.sum()} of {seenU.sum()}), greatest {hl.max() / hu.max():.3f} ({hl.max():.2f} of {hu.max():.2f} mm), median {np.median(hl) / np.median(hu):.3f}; slant strip {slant(xs, mid):+.1f}, top {slant(xs, top[seen]):+.1f}, crest {slant(xs, crest[seen]):+.1f}, upper tips {slant(x[seenU], tipU[seenU]):+.1f}; top's greatest step {st.max() if len(st) else 0:.2f} mm; strip x {xs.min():+.1f} to {xs.max():+.1f}, tall part {xt.min():+.1f} to {xt.max():+.1f}, upper row x {x[seenU].min():+.1f} to {x[seenU].max():+.1f}; ends' heights {hl[0]:.2f} / {hl[-1]:.2f} mm")
