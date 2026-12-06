"""lids_close.py: the lids close as far in the laugh and the smile as the sheet asks, read the measurer's way (eye_rows.py). numpy.

    python3 lids_close.py --glb TIER.glb --out OUT.glb [--faces faces_of_the_tests.json] [--report x.json]

WHY (B1252, B1277 (2)): on the picture column through the ball's centre the laugh left 0.76 to 0.89 of the rest opening showing (the bar is
0.495 to 0.695) and the smile 84 to 96 percent (65 to 83). The laugh and the smile of the game close the lids only through cheekSquint
(0.75 and 0.48) and mouthSmile; those two shapes' moves at the lids came over from the old head and close too little on this head's ball.

WHAT IT DOES. Each side's cheekSquint takes, on top of what it has, a part of the same side's eyeBlink move: a_up times the blink's move at
the points the blink takes DOWN (the upper lid, its rim and its lining), a_low times the blink's move at the points the blink takes UP (the
lower lid). The blink's move slides the lids over the ball, so the added move does too. a_up and a_low are found for each eye so that, in
the laugh of --faces, read at a 0.1 mm step, the upper lid's drop is --laugh-up and the lower lid's rise --laugh-low of the rest opening
(0.17 and 0.23: the opening 0.60, the sheet's 0.619; the lower lid's rise the greater, B1231 (3)(b)).
--scowl-over R: where an eye's scowl still shows more than R of the rest opening, the same side's browDown takes the upper part of the
blink's move until it shows --scowl-to.
Nothing else is touched: no rest place, no other shape, no picture.
"""
import argparse, hashlib, json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit, eye_rows

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report')
ap.add_argument('--faces', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'faces_of_the_tests.json'))
ap.add_argument('--laugh-up', type=float, default=0.17); ap.add_argument('--laugh-low', type=float, default=0.23); ap.add_argument('--soft', type=float, default=0.3, help='mm of the blink\'s up or down move over which a point comes into its lid\'s part')
ap.add_argument('--scowl-over', type=float, default=0.885); ap.add_argument('--scowl-to', type=float, default=0.86); ap.add_argument('--rounds', type=int, default=8)
a = ap.parse_args()

faces = json.load(open(a.faces)); M = eye_rows.load(a.glb); H = M['head']; names = H['names']; S = H['S']; rep = dict(tool='lids_close.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), laughUpperDrop=a.laugh_up, laughLowerRise=a.laugh_low, eyes={})


def reading(E, rt, rb, w):
    t, b = eye_rows.column(E, M, eye_rows.posed(H, w)); ro = rt - rb
    return (rt - t) / ro, (b - rb) / ro, (t - b) / ro


for side, word in (('L', 'Left'), ('R', 'Right')):
    E = eye_rows.eye(M, side, 0.0001, whole=False); rt, rb = eye_rows.column(E, M, H['P']); ro = rt - rb
    ib, ic, ibr = names.index('eyeBlink' + word), names.index('cheekSquint' + word), names.index('browDown' + word); blink = S[ib].copy(); dy = blink[:, 1] * 1000.0
    U = blink * np.clip(-dy / a.soft, 0, 1)[:, None]; L = blink * np.clip(dy / a.soft, 0, 1)[:, None]; c0 = S[ic].copy(); wl = faces['laugh'].get('cheekSquint' + word, 0)
    before = {f: [round(float(v), 4) for v in reading(E, rt, rb, faces[f])] for f in ('laugh', 'smile', 'scowl')}; au = al = 0.0; up0, low0, _ = reading(E, rt, rb, faces['laugh'])
    S[ic] = c0 + 0.1 * U + 0.1 * L; up1, low1, _ = reading(E, rt, rb, faces['laugh']); gu = max((up1 - up0) / 0.1, 0.05); gl = max((low1 - low0) / 0.1, 0.05)
    for _ in range(a.rounds):
        S[ic] = c0 + au * U + al * L; up, low, _r = reading(E, rt, rb, faces['laugh'])
        if abs(up - a.laugh_up) < 0.004 and abs(low - a.laugh_low) < 0.004: break
        au += (a.laugh_up - up) / gu; al += (a.laugh_low - low) / gl
    S[ic] = c0 + au * U + al * L; d = dict(restOpenMm=round(ro * 1000, 2), partOfTheBlinkUpperLid=round(au, 4), partOfTheBlinkLowerLid=round(al, 4), pointsUpper=int((np.linalg.norm(U, axis=1) > 1e-6).sum()), pointsLower=int((np.linalg.norm(L, axis=1) > 1e-6).sum()),
                                               cheekSquintMostMoveMm=[round(float(np.linalg.norm(c0, axis=1).max()) * 1000, 3), round(float(np.linalg.norm(S[ic], axis=1).max()) * 1000, 3)],
                                               mostAddedMm=round(float(np.linalg.norm(S[ic] - c0, axis=1).max()) * 1000, 3))
    sc = reading(E, rt, rb, faces['scowl'])[2]
    if sc > a.scowl_over:
        b0 = S[ibr].copy(); wb = faces['scowl'].get('browDown' + word, 0); lo, hi = 0.0, 0.6
        for _ in range(14):
            mid = (lo + hi) / 2; S[ibr] = b0 + mid * U
            if reading(E, rt, rb, faces['scowl'])[2] > a.scowl_to: lo = mid
            else: hi = mid
        S[ibr] = b0 + hi * U; d['browDownTakesOfTheBlinkUpperLid'] = round(hi, 4); d['browDownMostMoveMm'] = [round(float(np.linalg.norm(b0, axis=1).max()) * 1000, 3), round(float(np.linalg.norm(S[ibr], axis=1).max()) * 1000, 3)]
    d['upperDrop_lowerRise_ratio_at0.1mm'] = dict(before=before, after={f: [round(float(v), 4) for v in reading(E, rt, rb, faces[f])] for f in ('laugh', 'smile', 'scowl')}); rep['eyes'][side] = d

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); m2 = dict(m); m2['S'] = S.astype(np.asarray(m['S']).dtype); J, B = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J, B)
rep['rowsAfter'] = eye_rows.rows(eye_rows.load(a.out), faces); rep['bytes'] = os.path.getsize(a.out); rep['sha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps({k: v for k, v in rep.items() if k != 'rowsAfter'}))
