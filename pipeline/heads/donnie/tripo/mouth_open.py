"""mouth_open.py: the lower lip goes farther down in mouthLowerDownLeft and mouthLowerDownRight, so that the laugh's lip gap and mouth opening
grow (numpy). The rest places are not touched; no other shape is touched.

    python3 mouth_open.py --glb TIER.glb --out OUT.glb --down 5.5 [--crease 0.27] [--report x.json]

WHY (B1231 (3)(c), B1245): at the laugh's peak the opening must be +0.295 D or more and the gap 0.326 D or more; the pair before this read less.
In the laugh both mouthLowerDown shapes stand at 1 and jawOpen at 0.5; the old head's mouthLowerDown moves were carried over point by point
and take the lower lip's upper edge down 4 to 5 mm a side at the middle.

WHAT IT DOES. A point of the head draw that the jaw carries (its jawOpen move goes down more than --jaw mm) takes, shared between the two
shapes by how much each already moves it, one more move straight down of
    --down  x  across(x)  x  along(y)  [x  deep(z) for a point of the lining]
across(x): 1 to --flat mm either side of the middle, falling to 0 at --wide mm (the corners keep what they have);
along(y):  1 from the lips' line down to --top mm under it, falling to --crease at the crease under the lip (--crease-y), to 0 at --chin-y;
deep(z):   1 at the lip (--front mm), falling to --back-part at --rear mm (the floor of the mouth follows less).
--down is the sum over both shapes at the middle. A point whose move would pass --cap mm in one shape (1.5 times the old head's most move for
that shape is the rule; give a little less) takes only as much as stays under it; the count is in the report.
"""
import argparse, hashlib, json, os, sys
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import glbedit

ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); ap.add_argument('--report'); ap.add_argument('--own', type=int, required=True)
ap.add_argument('--down', type=float, required=True); ap.add_argument('--crease', type=float, default=0.27); ap.add_argument('--jaw', type=float, default=20.0)
ap.add_argument('--flat', type=float, default=10.0); ap.add_argument('--wide', type=float, default=32.0); ap.add_argument('--top', type=float, default=2.5); ap.add_argument('--line-y', type=float, default=-90.0)
ap.add_argument('--crease-y', type=float, default=-114.0); ap.add_argument('--chin-y', type=float, default=-136.0); ap.add_argument('--front', type=float, default=22.0); ap.add_argument('--rear', type=float, default=-10.0)
ap.add_argument('--back-part', type=float, default=0.4); ap.add_argument('--cap', type=float, default=10.5)
a = ap.parse_args()

J, B = glbedit.load(a.glb); m = glbedit.read(J, B, 'head'); P = np.asarray(m['P'], np.float64) * 1000.0; T = np.asarray(m['T']).reshape(-1, 3); S = np.asarray(m['S'], np.float64).copy() * 1000.0; names = list(m['names'])
iL, iR, iJ = names.index('mouthLowerDownLeft'), names.index('mouthLowerDownRight'), names.index('jawOpen')
skin = np.zeros(len(P), bool); skin[T[:a.own].ravel()] = True
carried = (S[iJ][:, 1] < -a.jaw) & (P[:, 1] < a.line_y + 6.0) & (P[:, 1] > a.chin_y)
x, y, z = P[:, 0], P[:, 1], P[:, 2]
across = np.clip((a.wide - np.abs(x)) / (a.wide - a.flat), 0, 1); across = across * across * (3 - 2 * across)
along = np.where(y >= a.line_y - a.top, 1.0, np.where(y >= a.crease_y, a.crease + (1 - a.crease) * (y - a.crease_y) / (a.line_y - a.top - a.crease_y), a.crease * np.clip((y - a.chin_y) / (a.crease_y - a.chin_y), 0, 1)))
deep = np.where(skin, 1.0, a.back_part + (1 - a.back_part) * np.clip((z - a.rear) / (a.front - a.rear), 0, 1)); along = np.where(skin, along, np.maximum(along, 1.0 * (y > a.crease_y)))
f = a.down * across * along * deep * carried
nL, nR = np.linalg.norm(S[iL], axis=1), np.linalg.norm(S[iR], axis=1); tot = nL + nR; pL = np.where(tot > 0.05, nL / np.maximum(tot, 1e-9), 0.5); pR = 1 - pL
before = dict(L=float(nL.max()), R=float(nR.max())); cut = 0
for i_, part in ((iL, pL), (iR, pR)):
    d = S[i_].copy(); add = f * part; d[:, 1] -= add; n_ = np.linalg.norm(d, axis=1); over = n_ > a.cap
    if over.any():      # as much as stays under the cap: the largest part of the added move for which the whole move is --cap long
        for k in np.nonzero(over)[0]:
            lo, hi = 0.0, 1.0
            for _ in range(30):
                mid = (lo + hi) / 2; v = S[i_][k].copy(); v[1] -= add[k] * mid
                if np.linalg.norm(v) > a.cap: hi = mid
                else: lo = mid
            d[k] = S[i_][k]; d[k, 1] -= add[k] * lo
        cut += int(over.sum())
    S[i_] = d
m2 = dict(m); m2['S'] = (S / 1000.0).astype(np.asarray(m['S']).dtype); J, B = glbedit.replace(J, B, 'head', m2); glbedit.save(a.out, J, B)
rep = dict(tool='mouth_open.py', file=os.path.basename(a.out), sha256Before=hashlib.sha256(open(a.glb, 'rb').read()).hexdigest(), downMm=a.down, creasePart=a.crease, flatMm=a.flat, wideMm=a.wide, capMm=a.cap,
           points=int((f > 1e-6).sum()), ofTheSkin=int(((f > 1e-6) & skin).sum()), ofTheLining=int(((f > 1e-6) & ~skin).sum()), mostAddedMm=round(float(f.max()), 3), pointsHeldUnderTheCap=cut,
           mostMoveBeforeMm=dict(mouthLowerDownLeft=round(before['L'], 3), mouthLowerDownRight=round(before['R'], 3)),
           mostMoveAfterMm=dict(mouthLowerDownLeft=round(float(np.linalg.norm(S[iL], axis=1).max()), 3), mouthLowerDownRight=round(float(np.linalg.norm(S[iR], axis=1).max()), 3)),
           bytes=os.path.getsize(a.out), sha256=hashlib.sha256(open(a.out, 'rb').read()).hexdigest())
if a.report: json.dump(rep, open(a.report, 'w'), indent=1)
print(json.dumps(rep))
