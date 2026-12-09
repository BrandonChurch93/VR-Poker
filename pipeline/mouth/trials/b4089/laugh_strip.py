#!/usr/bin/env python3
"""laugh_strip.py <dir of sal-head.{film,rough}.glb> <out.json>: B4038, no draw. Sal's lower teeth's seen strip at the laugh's peak, read from the pair
by lowstrip.py's lines (each column of 0.5 mm: the upper lip's rim, the lower lip's crest, the upper row's tips, the lower row's tops), level and from
the seat's +0.44 degree over the head's level. The pose (K4) is the face the page holds at the peak of the take F1.03, frame 124 on night.first,
on the trial tree (the faces' dafddb6ae; read back from the page). That face carries no sal_laughUpperLip (read back 2:17 PM MT, Dec 8: absent), so none
is set here; where the file carries sal_laughLowerRow it is set to 1 (B4038: driven by the weight sal_laughUpperLip has at the peak, 0.65 + 0.35).
Written for each tier and view: widthShare = the strip's seen columns over the upper row's seen columns; greatestShare = the strip's greatest seen height
over the upper teeth's greatest seen height; medianShare = the strip's median height over the upper row's median. The copy's bars (B4002): width 0.50 to
0.70, greatest 0.25 to 0.40. The json names each file's sha256, so a row that reads it can tell whether it speaks of the pair that stands."""
import sys, os, json, subprocess, tempfile, hashlib, struct, numpy as np
here = os.path.dirname(os.path.abspath(__file__)); D, out = sys.argv[1], sys.argv[2]; H = 0.2
K4 = {"eyeLookDownLeft": 0.038, "eyeLookInLeft": 0.034, "eyeLookDownRight": 0.038, "eyeLookOutRight": 0.032, "jawOpen": 0.3, "mouthSmileLeft": 0.78, "mouthSmileRight": 0.78, "mouthFrownLeft": 0.4, "mouthFrownRight": 0.4, "mouthShrugLower": 0.6, "mouthLowerDownLeft": 0.08, "mouthLowerDownRight": 0.08, "mouthUpperUpLeft": 0.12, "mouthUpperUpRight": 0.12, "browInnerUp": 0.12, "browOuterUpLeft": 0.52, "browOuterUpRight": 0.11, "cheekSquintLeft": 0.6, "cheekSquintRight": 0.6, "noseSneerLeft": 0.14, "noseSneerRight": 0.14, "sal_cigarClench": 1.0}
if os.environ.get('LAUGH_WTS'): K4 = {k: float(v) for k, v in (kv.split('=') for kv in open(os.environ['LAUGH_WTS']).read().strip().split(','))}
def names(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; g = json.loads(b[20:20 + n])
    return next(m['extras']['targetNames'] for m in g['meshes'] if m.get('extras', {}).get('targetNames'))
R = {"pose": "the laugh's peak (take F1.03 frame 124, the trial tree's live.ts at k4)", "seenFromMm": H, "bars": {"widthShare": [0.50, 0.70], "greatestShare": [0.25, 0.40]}, "tiers": {}}
for t in ('film', 'rough'):
    p = os.path.join(D, f'sal-head.{t}.glb'); nm = names(p); w = dict(K4)
    if 'sal_laughLowerRow' in nm: w['sal_laughLowerRow'] = 1.0
    w = {k: v for k, v in w.items() if k in nm}; T = {"sha256": hashlib.sha256(open(p, 'rb').read()).hexdigest(), "weights": w, "views": {}}
    for label, e in (('level', 0.0), ('seat', 0.44)):
        with tempfile.NamedTemporaryFile(suffix='.txt') as f:
            subprocess.run([sys.executable, os.path.join(here, 'lowstrip.py'), p, ','.join(f'{k}={v}' for k, v in w.items()), '--step', '0.25', '--to', '0.25', '--elev', str(e), '--lines', f.name], check=True, capture_output=True)
            x, rim, crest, tipU, topL = np.genfromtxt(f.name, skip_header=1).T
        hasU = ~np.isnan(tipU); hasL = ~np.isnan(topL)
        seenU = hasU & (rim - tipU >= H) & (rim > crest) & (rim - np.maximum(np.where(hasU, tipU, -1e9), crest) >= H); hu = (rim - np.maximum(tipU, crest))[seenU]
        win = np.where(hasU & (tipU < rim), np.maximum(tipU, crest), rim); seen = hasL & (rim > crest) & (np.minimum(topL, win) - crest >= H); hl = (np.minimum(topL, win) - crest)[seen]
        T["views"][label] = {"degreesOverLevel": e, "upperColumns": int(seenU.sum()), "stripColumns": int(seen.sum()), "widthShare": round(float(seen.sum() / seenU.sum()), 3),
                             "greatestMm": round(float(hl.max()), 2) if seen.any() else 0.0, "upperGreatestMm": round(float(hu.max()), 2),
                             "greatestShare": round(float(hl.max() / hu.max()), 3) if seen.any() else 0.0, "medianShare": round(float(np.median(hl) / np.median(hu)), 3) if seen.any() else 0.0}
        # B4089 (a) to (d), the same columns: the slant of the strip's middle line (a line fitted through the seen columns' middles, degrees over the
        # head's level, + = falling toward +x, the picture's right; the upper row's tips beside it), the greatest step of the strip's top between columns
        # 0.5 mm apart, the part left of the tall part (the tall part: the columns at least half the greatest height) as a share of the upper row's seen
        # width with the count of its pieces, and the strip's height at its last column toward +x and 5 mm before it
        V = T["views"][label]; cs = np.nonzero(seen)[0]
        if len(cs) > 2:
            top = np.minimum(topL, win); sl = lambda a, b: round(float(np.degrees(np.arctan(-np.polyfit(a, b, 1)[0]))), 2); ht = top - crest
            tall = cs[ht[cs] >= hl.max() / 2]; left = cs[cs < tall[0]]; uc = np.nonzero(seenU)[0]
            V.update({"slantDeg": sl(x[cs], ((top + crest) / 2)[cs]), "topSlantDeg": sl(x[cs], top[cs]), "crestSlantDeg": sl(x[cs], crest[cs]), "upperTipsSlantDeg": sl(x[uc], tipU[uc]),
                      "topStepMm": round(float(np.abs(np.diff(top[cs]))[np.diff(cs) == 1].max()), 2), "stripXMm": [round(float(x[cs[0]]), 1), round(float(x[cs[-1]]), 1)],
                      "tallXMm": [round(float(x[tall[0]]), 1), round(float(x[tall[-1]]), 1)], "upperXMm": [round(float(x[uc[0]]), 1), round(float(x[uc[-1]]), 1)],
                      "leftTailShare": round(float((x[tall[0]] - x[cs[0]]) / (x[uc[-1]] - x[uc[0]])), 3), "leftTailPieces": int(1 + (np.diff(left) > 1).sum()) if len(left) else 0,
                      "rightEndMm": round(float(ht[cs[-1]]), 2), "rightEnd5mmBeforeMm": round(float(ht[cs[max(len(cs) - 11, 0)]]), 2), "mmPerFilmPx": 0.256})
    R["tiers"][t] = T
json.dump(R, open(out, 'w'), indent=1); open(out, 'a').write('\n')
for t, T in R["tiers"].items():
    for v, V in T["views"].items():
        if "slantDeg" in V: print(f"{t} {v}: slant {V['slantDeg']:+.1f} deg (top {V['topSlantDeg']:+.1f}, crest {V['crestSlantDeg']:+.1f}, upper tips {V['upperTipsSlantDeg']:+.1f}), top's greatest step {V['topStepMm']:.2f} mm, left of the tall part {V['leftTailShare']:.3f} of the upper row in {V['leftTailPieces']} piece(s), right end {V['rightEndMm']:.2f} mm ({V['rightEnd5mmBeforeMm']:.2f} mm 5 mm before); strip x {V['stripXMm']}, tall {V['tallXMm']}, upper row {V['upperXMm']}")
    for v, V in T["views"].items(): print(f"{t} {v}: width share {V['widthShare']:.3f} (bar 0.50 to 0.70), greatest share {V['greatestShare']:.3f} (bar 0.25 to 0.40), median share {V['medianShare']:.3f}; strip {V['stripColumns']} of {V['upperColumns']} columns")
