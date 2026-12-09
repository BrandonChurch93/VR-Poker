#!/usr/bin/env python3
"""hold_opening_by_points.py: a READER on a fitted head file's own points (numpy; no render, nothing judged). Written for B4288 (4).

    python3 -B second_builder/hold_opening_by_points.py --head film=FITTED.glb --head rough=FITTED.glb [--lot NAME=JAW,LIFT ...] [--standing JAW,LIFT --tip COMMIT] [--says "..."] --out OUT.json

WHY: four blind readers of sheets m313 and m314 (the lead's B4288 (3)): at the laugh's hold between its bursts the mouth does not open
under the upper teeth in any cell (the lower lip lies on the teeth's foot; no dark inside, no lower teeth), where the copy of F3 has a
dark opening of 0.12 to 0.21 W there; and mouthUpperUp at the hold brings a band between lip and teeth that the copy has not. The lead
asks a trial of the hold's JAW (in two steps, each with the upper lip as it stands and at 0.25) and, before any print, the second
builder's own bars by points. This reader gives the numbers those bars are held against.

THE FILE is the head file as the join's fit lays the mouth in it (draws head, teeth_upper, teeth_lower in one frame). THE FACES: the
hold as src/faces/live.ts on the join's tip 01cede1a lays it (smile 0.75, cheekSquint 0.5, mouthLowerDown 0.4), the peak (hold + pulse:
jawOpen 0.6, smile 1, cheekSquint 0.75, mouthLowerDown 1, mouthUpperUp 0.25), and each --lot: the hold with jawOpen JAW and mouthUpperUp
LIFT laid beside its shapes. Each draw's points are put where its own shapes at those weights put them (mm, the head's frame), and at
face x 0 (points within 2.5 mm of x 0 in that face):
  THE UPPER TEETH'S FOOT   the lowest point of teeth_upper.
  THE LOWER TEETH'S TOP    the highest point of teeth_lower.
  THE LOWER LIP'S TOP      of the head's skin (_PART 0) that jawOpen at 1 moves down by 15 mm or more, rest z over 0, rest y over -125,
                           within 14 mm (z) of the foremost such point: the highest.
  THE UPPER LIP'S FOOT     lip_foot_by_points.py's rule (the skin that jawOpen at 1 moves down by under 15 mm, rest y -93 to -66, rest z
                           over 0, within 14 mm of the foremost point within 2.5 mm of its x: the lowest).
  openingUnderTheUpperTeethMm = the upper teeth's foot - the higher of the lower lip's top and the lower teeth's top (under 0: the lip
                           or the lower teeth stand over the upper teeth's foot, no opening).
  lowerTeethOverTheLowerLipMm = the lower teeth's top - the lower lip's top (over 0: lower teeth stand bare over the lip).
  upperTeethBareUnderTheLipMm = the upper lip's foot - the upper teeth's foot (how high the lip's foot stands over the teeth's foot).
--standing JAW,LIFT (0,0) and --tip (01cede1a): the hold's jawOpen and mouthUpperUp as the faces' file lays them on the join's commit
named (said by the one who runs it from that commit's src/faces/live.ts; this reader does not open that file).
It reads points, not px: a point it takes may be hidden in a picture, and it does not say what a px between lip and teeth is."""
import argparse, hashlib, json, os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.dirname(HERE))
import glbio
HOLD = {"mouthSmileLeft": 0.75, "mouthSmileRight": 0.75, "cheekSquintLeft": 0.5, "cheekSquintRight": 0.5, "mouthLowerDownLeft": 0.4, "mouthLowerDownRight": 0.4}
PEAK = {"jawOpen": 0.6, "mouthSmileLeft": 1, "mouthSmileRight": 1, "cheekSquintLeft": 0.75, "cheekSquintRight": 0.75, "mouthLowerDownLeft": 1, "mouthLowerDownRight": 1, "mouthUpperUpLeft": 0.25, "mouthUpperUpRight": 0.25}
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--lot', action='append', default=[]); ap.add_argument('--standing', default='0,0'); ap.add_argument('--tip', default='01cede1a'); ap.add_argument('--says', default=''); ap.add_argument('--out', required=True); a = ap.parse_args()
git = lambda *c: subprocess.run(('git', '-C', HERE) + c, capture_output=True, text=True).stdout.strip(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def lot(v):
    j, u = [float(x) for x in v.split(',')]; f = dict(HOLD)
    if j: f['jawOpen'] = j
    if u: f['mouthUpperUpLeft'] = u; f['mouthUpperUpRight'] = u
    return dict(holdsJawOpen=j, holdsMouthUpperUp=u, shapes=f, pulseThatKeepsThePeak={k: round(PEAK[k] - f.get(k, 0), 6) for k in PEAK})
lots = {l.split('=', 1)[0]: lot(l.split('=', 1)[1]) for l in a.lot}; standing = lot(a.standing)
def read(spec):
    tier, path = spec.split('=', 1); assert '/references/' not in os.path.abspath(path); J, B = glbio.load(path); M = {m['name']: m for m in J['meshes']}
    def mesh(n):
        pr = M[n]['primitives'][0]; P = glbio.acc(J, B, pr['attributes']['POSITION']).astype(np.float64) * 1000; names = (M[n].get('extras') or {}).get('targetNames') or []
        return P, {k: glbio.acc(J, B, pr['targets'][i]['POSITION']).astype(np.float64) * 1000 for i, k in enumerate(names)}, pr
    Pu, Su, _ = mesh('teeth_upper'); Pl, Sl, _ = mesh('teeth_lower'); Ph, Sh, pr = mesh('head'); part = glbio.acc(J, B, pr['attributes']['_PART']).reshape(-1).round().astype(int); jo = Sh['jawOpen'][:, 1]
    at = lambda P, S, f: P + sum(w * S[n] for n, w in f.items() if n in S)
    def one(f):
        U = at(Pu, Su, f); L = at(Pl, Sl, f); H = at(Ph, Sh, f); tf = U[np.abs(U[:, 0]) <= 2.5, 1].min(); lt = L[np.abs(L[:, 0]) <= 2.5, 1].max()
        s = np.nonzero((part == 0) & (jo <= -15) & (np.abs(H[:, 0]) <= 2.5) & (Ph[:, 2] > 0) & (Ph[:, 1] > -125))[0]; s = s[H[s, 2] >= H[s, 2].max() - 14]; k = s[np.argmax(H[s, 1])]; ll = H[k, 1]
        up = np.nonzero((part == 0) & (jo > -15) & (Ph[:, 1] >= -93) & (Ph[:, 1] <= -66) & (Ph[:, 2] > 0))[0]; zz = np.array([H[up[np.abs(H[up, 0] - H[i, 0]) <= 2.5], 2].max() for i in up]); up = up[H[up, 2] >= zz - 14]
        near = up[np.abs(H[up, 0]) <= 2.5]; j = near[np.argmin(H[near, 1])]; uf = H[j, 1]; r2 = lambda v: round(float(v), 2)
        return dict(upperTeethsFootYMm=r2(tf), lowerTeethsTopYMm=r2(lt), lowerLipsTopYMm=r2(ll), lowerLipsPoint=int(k), upperLipsFootYMm=r2(uf), upperLipsPoint=int(j),
                    openingUnderTheUpperTeethMm=r2(tf - max(lt, ll)), lowerTeethOverTheLowerLipMm=r2(lt - ll), upperTeethBareUnderTheLipMm=r2(uf - tf))
    r = dict(file=os.path.basename(path), sha256=sha(path), bytes=os.path.getsize(path), tier=tier, theHoldAsTheJoinsTipLaysIt=one(standing['shapes']), thePeak=one(PEAK), lots={n: one(l['shapes']) for n, l in lots.items()})
    for n, v in [('the hold as it stands', r['theHoldAsTheJoinsTipLaysIt']), ('the peak', r['thePeak'])] + list(r['lots'].items()):
        print('%s %s %s: opening under the upper teeth %.2f mm; lower teeth over the lower lip %.2f; upper teeth bare under the lip %.2f' % (tier, r['sha256'][:8], n, v['openingUnderTheUpperTeethMm'], v['lowerTeethOverTheLowerLipMm'], v['upperTeethBareUnderTheLipMm']))
    return tier, r
rep = dict(tool='pipeline/heads/donnie/tripo/second_builder/hold_opening_by_points.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, faces=dict(hold=HOLD, peak=PEAK), theHoldAsTheJoinsTipLaysIt=dict(joinsCommit=a.tip, **standing), faceXMm=0, lots=lots,
           checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--short').splitlines() if l.strip()])), heads=dict(read(h) for h in a.head))
json.dump(rep, open(a.out, 'w'), indent=1)
