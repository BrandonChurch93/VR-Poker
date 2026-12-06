"""The row for strand tips at the hair's front edge (B1673 (2); written in ears_tripo/RECORD_sal.md before this reader): a TRIAL copy of a head, whose strands are rows
added after the bound head's own rows (one thin triangle a strand, its THIRD point the tip, the first two its root), read against the BOUND head and against stills.

  python3 -B strands_row.py --bound bound.glb --trial trial.glb --box x0,y0,z0,x1,y1,z1 [--dark 70] [--step 0.3]
        [--boundStill b.png --trialStill t.png --maskStill m.png] [--json out.json] [--marks out.jpg]

By the FILE (mm, the head file's own frame: y up, +x his left). The bound head's rows in --box are sampled every --step mm; a place is DARK when the bound colour picture's
texel under it has a mean of r, g, b under --dark. The dark places within 1.5 steps of each other are joined; THE HAIR'S MASS is the largest joined body.
- R1a. A strand is FREE of the hair's mass when, of 5 places along its root line (each laid on the nearest place of the bound surface), any one has fewer than 90 in 100
  dark places among the places within 1.0 mm, or has no dark place of the largest body within 1.0 mm. Bar: 0 free.
- R3. A strand's LEAN: at the middle of its root (laid on the surface, normal n there), the line square to the hair's edge toward the skin is (the mean of the not-dark
  places within 3 mm) - (the mean of the dark places within 3 mm), laid in the surface's plane; the lean is the angle about n from that line to the strand's own line
  (middle of the root to the tip, laid in the plane); plus = toward his left (+x) where the edge runs level on the forehead. THE BAND: -40 to +40 degrees.
  Bars: no strand outside -50 to +50; the 10th to the 90th hundredth of the leans span 40 degrees or more; in each third of the strands' reach round the head
  (the angle about the upright line through the middle of the box's places) between 30 and 70 in 100 of the strands lean to plus.
By the STILLS (three stills of ONE frame: the bound head, the trial, a mask copy drawn with --paint colour, see clip_flicker.py --mask):
- R1b. A PIECE is a joined set (8 neighbours) of px where the trial is darker than the bound by over 30 (mean of r, g, b). The bound still's dark body: the largest joined
  set of its px with a mean under --dark. A piece is LOOSE when none of its px lies within 2 px of that body. Bar: 0 loose.
- R2. The strands' px: those darker than the bound still by over 80. The hair's own spread: the bound still's px under the mask (magenta) within 40 px of a strand px.
  Bars: the middle of the strands' px (in the trial) lies between the 20th and 80th hundredth of the spread in each of r, g, b; at most 10 in 100 of the strands' px are
  darker (mean of r, g, b) than the spread's 5th hundredth.
--marks: the trial still with the loose pieces boxed in red and the other pieces' px in green, for the eye (not a reading)."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
import scipy.ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

ap = argparse.ArgumentParser(); ap.add_argument('--bound'); ap.add_argument('--trial'); ap.add_argument('--box'); ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--step', type=float, default=0.3)
ap.add_argument('--boundStill'); ap.add_argument('--trialStill'); ap.add_argument('--maskStill'); ap.add_argument('--json'); ap.add_argument('--marks')
a = ap.parse_args(); sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strands_row.py', 'darkIsMeanUnder': a.dark}
pct = lambda v, q: [round(float(x), 2) for x in np.percentile(v, q)]

if a.bound and a.trial:
    J, B = g.load(a.bound); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; N = M['N']; N = N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)
    mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = J['bufferViews'][J['images'][ci]['bufferView']]
    col = np.asarray(Image.open(io.BytesIO(bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]))).convert('RGB')).astype(float); S = col.shape[0]
    J2, B2 = g.load(a.trial); M2 = g.read_mesh(J2, B2, 'head'); P2 = M2['P'] * 1000; T2 = M2['T']; nP = len(P); nT = len(T)
    same = bool(len(P2) >= nP and len(T2) >= nT and np.array_equal(T2[:nT], T) and np.abs(P2[:nP] - P).max() < 1e-4); new = T2[nT:]
    out.update({'bound': os.path.basename(a.bound), 'boundSha256': sha(a.bound), 'trial': os.path.basename(a.trial), 'trialSha256': sha(a.trial), 'box': a.box, 'stepMm': a.step,
                'boundsOwnPointsAndRowsStandFirstInTheTrialUnchanged': same, 'strands': int(len(new)), 'pointsBound_trial': [int(nP), int(len(P2))], 'rowsBound_trial': [int(nT), int(len(T2))]})
    b = [float(x) for x in a.box.split(',')]; cen = P[T].mean(1); rows = np.where(((cen >= b[:3]) & (cen <= b[3:])).all(1))[0]; SPl = []; SNl = []; SDl = []
    for r in rows:
        p = P[T[r]]; nn = int(np.ceil(max(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[0]), np.linalg.norm(p[2] - p[1])) / a.step)) + 1; i, j = np.meshgrid(np.arange(nn + 1), np.arange(nn + 1)); ok = i + j <= nn; w = np.stack([i[ok], j[ok], nn - i[ok] - j[ok]], 1) / nn
        u = w @ UV[T[r]] * S; SPl.append(w @ p); SNl.append(w @ N[T[r]]); SDl.append(col[np.clip(u[:, 1].astype(int), 0, S - 1), np.clip(u[:, 0].astype(int), 0, S - 1)].mean(1) < a.dark)
    SP = np.concatenate(SPl); SN = np.concatenate(SNl); SN /= np.maximum(np.linalg.norm(SN, axis=1, keepdims=True), 1e-12); SD = np.concatenate(SDl); tAll = cKDTree(SP)
    dk = np.where(SD)[0]; tD = cKDTree(SP[dk]); pr = tD.query_pairs(a.step * 1.5, output_type='ndarray'); nc, lab = connected_components(coo_matrix((np.ones(len(pr), bool), (pr[:, 0], pr[:, 1])), shape=(len(dk), len(dk))), directed=False)
    size = np.bincount(lab); big = int(size.argmax()); inBig = lab == big
    out['places'] = {'all': int(len(SP)), 'dark': int(len(dk)), 'joinedBodiesOfDarkPlaces': int(nc), 'theLargestBodysPlaces': int(size[big]), 'theNextThree': [int(x) for x in np.sort(size)[::-1][1:4]]}
    c0 = SP[:, [0, 2]].mean(0); free = []; leans = []; ss = []; noEdge = 0; why = {'fewerThan90In100DarkWithin1mm': 0, 'noPlaceOfTheLargestBodyWithin1mm': 0}; least = []
    for k, t in enumerate(new):
        r1, r2, tip = P2[t[0]], P2[t[1]], P2[t[2]]; bad = [False, False]; sh = []
        for f in (0, 0.25, 0.5, 0.75, 1.0):
            _, i0 = tAll.query(r1 + (r2 - r1) * f); foot = SP[i0]; near = tAll.query_ball_point(foot, 1.0); share = float(SD[near].mean()); sh.append(share)
            nb = tD.query_ball_point(foot, 1.0)
            if share < 0.9: bad[0] = True
            if not len(nb) or not inBig[nb].any(): bad[1] = True
        least.append(min(sh))
        if bad[0]: why['fewerThan90In100DarkWithin1mm'] += 1
        if bad[1]: why['noPlaceOfTheLargestBodyWithin1mm'] += 1
        if bad[0] or bad[1]: free.append(k)
        m = (r1 + r2) / 2; _, i0 = tAll.query(m); foot = SP[i0]; n = SN[i0]; near = np.array(tAll.query_ball_point(foot, 3.0)); d_ = SD[near]
        ss.append(float(np.arctan2(foot[0] - c0[0], foot[2] - c0[1])))
        if d_.sum() < 20 or (~d_).sum() < 20: noEdge += 1; leans.append(np.nan); continue
        ref = SP[near[~d_]].mean(0) - SP[near[d_]].mean(0); ref -= n * (ref @ n); d = tip - m; d -= n * (d @ n)
        if np.linalg.norm(ref) < 1e-6 or np.linalg.norm(d) < 1e-6: noEdge += 1; leans.append(np.nan); continue
        leans.append(float(np.degrees(np.arctan2(np.cross(ref, d) @ n, ref @ d))))
    leans = np.array(leans); ss = np.array(ss); okL = ~np.isnan(leans); L = leans[okL]
    out['R1a_roots_byTheFile'] = {'bar': '0 strands free of the hair\'s mass', 'free': int(len(free)), 'ofStrands': int(len(new)), 'why_aStrandMayCountInBoth': why, 'leastShareOfDarkPlacesRoundARootPlace_least_middle': [round(float(min(least)), 3), round(float(np.median(least)), 3)] if least else None, 'freeStrandsNumbers': free[:400], 'meetsTheBar': len(free) == 0 and len(new) > 0}
    thirds = []
    if len(L):
        lo, hi = ss[okL].min(), ss[okL].max(); e = np.linspace(lo, hi, 4)
        for q in range(3):
            mk = (ss[okL] >= e[q]) & ((ss[okL] < e[q + 1]) if q < 2 else (ss[okL] <= e[q + 1])); thirds.append({'third': ['his right', 'middle', 'his left'][q] if True else q, 'strands': int(mk.sum()), 'leanToPlusIn100': round(float((L[mk] > 0).mean() * 100), 1) if mk.any() else None, 'middleLeanDeg': round(float(np.median(L[mk])), 1) if mk.any() else None})
        p10, p50, p90 = pct(L, [10, 50, 90]); outside = int((np.abs(L) > 50).sum()); span = round(p90 - p10, 2)
        out['R3_lean_byTheFile'] = {'bandNamedDeg': [-40, 40], 'bars': 'none outside -50..+50; 10th to 90th hundredth span 40 or more; each third 30 to 70 in 100 to plus', 'strandsRead': int(len(L)), 'strandsWithNoEdgeWithin3mm': int(noEdge), 'leanDeg_least_10th_middle_90th_most': [round(float(L.min()), 1), p10, p50, p90, round(float(L.max()), 1)],
                                    'outsideMinus50ToPlus50': outside, 'insideTheBandNamed': int((np.abs(L) <= 40).sum()), 'span10thTo90thDeg': span, 'thirdsRoundTheHead_byXOfTheRoot': thirds,
                                    'meetsTheBar': bool(outside == 0 and noEdge == 0 and span >= 40 and all(t['leanToPlusIn100'] is not None and 30 <= t['leanToPlusIn100'] <= 70 for t in thirds))}
    else: out['R3_lean_byTheFile'] = {'strandsRead': 0, 'meetsTheBar': False}

if a.boundStill and a.trialStill:
    Bs = np.asarray(Image.open(a.boundStill).convert('RGB')).astype(float); Ts = np.asarray(Image.open(a.trialStill).convert('RGB')).astype(float); assert Bs.shape == Ts.shape
    rec = lambda f: json.load(open(f + '.record.json')) if os.path.exists(f + '.record.json') else None
    def told(f):
        r = rec(f)
        return {'still': os.path.basename(f), 'sha256': sha(f), 'headSha256': r['head']['sha256'] if r else None, 'camera': r.get('cameraOfThisStill') if r else None, 'view': r.get('view') if r else None, 'turn': r.get('turn') if r else None, 'headsForwardInTheRoom': r['asDrawn']['headsForwardInTheRoom'] if r else None}
    out['stills'] = {'bound': told(a.boundStill), 'trial': told(a.trialStill)}
    st8 = np.ones((3, 3), bool); mb = Bs.mean(2); mt = Ts.mean(2); darker = mb - mt
    bl, nb = nd.label(mb < a.dark, structure=st8); bsz = np.bincount(bl.ravel()); bsz[0] = 0; body = bl == int(bsz.argmax()); nearBody = nd.binary_dilation(body, structure=np.ones((5, 5), bool))
    pl, npc = nd.label(darker > 30, structure=st8); idx = np.arange(1, npc + 1); psz = nd.sum(np.ones_like(pl), pl, idx).astype(int) if npc else np.array([], int); touch = nd.maximum(nearBody, pl, idx).astype(bool) if npc else np.array([], bool)
    loose = idx[~touch] if npc else np.array([], int); sl = nd.find_objects(pl)
    out['R1b_roots_byTheStill'] = {'bar': '0 loose pieces', 'boundStillsLargestDarkBodyPx': int(bsz.max()), 'itsNextThree': [int(x) for x in np.sort(bsz)[::-1][1:4]], 'pxDarkerThanTheBoundByOver30': int((darker > 30).sum()), 'pieces': int(npc), 'loosePieces': int(len(loose)), 'loosePiecesOf4PxOrMore': int((psz[loose - 1] >= 4).sum()) if len(loose) else 0,
                                   'loosePieces_px_and_box_largestFirst': [{'px': int(psz[i - 1]), 'box_x0_y0_x1_y1': [int(sl[i - 1][1].start), int(sl[i - 1][0].start), int(sl[i - 1][1].stop), int(sl[i - 1][0].stop)]} for i in sorted(loose, key=lambda i: -psz[i - 1])[:60]], 'meetsTheBar': bool(len(loose) == 0 and npc > 0)}
    if a.maskStill:
        Ms = np.asarray(Image.open(a.maskStill).convert('RGB')).astype(float); hairPx = (Ms[..., 0] > 200) & (Ms[..., 2] > 200) & (Ms[..., 1] < 80); spx = darker > 80; out['stills']['mask'] = told(a.maskStill)
        band = hairPx & (nd.distance_transform_edt(~spx) <= 40)
        if spx.any() and not band.any(): out['R2_colour_byTheStill'] = {'strandsPx_darkerThanTheBoundByOver80': int(spx.sum()), 'hairPxUnderTheMask': int(hairPx.sum()), 'spreadsPx_maskWithin40PxOfAStrandPx': 0, 'meetsTheBar': False}
        elif spx.any():
            sb = Bs[band]; q20 = np.percentile(sb, 20, axis=0); q80 = np.percentile(sb, 80, axis=0); q5 = float(np.percentile(sb.mean(1), 5)); mid = np.median(Ts[spx], axis=0); share = float((mt[spx] < q5).mean() * 100)
            inside = [bool(q20[c] <= mid[c] <= q80[c]) for c in range(3)]
            out['R2_colour_byTheStill'] = {'bars': 'the middle of the strands\' px between the spread\'s 20th and 80th hundredth in each of r, g, b; at most 10 in 100 of them darker than its 5th hundredth', 'strandsPx_darkerThanTheBoundByOver80': int(spx.sum()), 'hairPxUnderTheMask': int(hairPx.sum()), 'spreadsPx_maskWithin40PxOfAStrandPx': int(band.sum()),
                                           'spread_rgb_20th': [round(float(x), 1) for x in q20], 'spread_rgb_middle': [round(float(x), 1) for x in np.median(sb, axis=0)], 'spread_rgb_80th': [round(float(x), 1) for x in q80], 'spreadsMeanOfRgb_5th_95th': [round(q5, 1), round(float(np.percentile(sb.mean(1), 95)), 1)],
                                           'strandsPx_rgb_middle': [round(float(x), 1) for x in mid], 'strandsPxMeanOfRgb_5th_middle_95th': pct(mt[spx], [5, 50, 95]), 'middleInsideTheSpread_r_g_b': inside, 'strandsPxDarkerThanTheSpreads5thIn100': round(share, 1), 'meetsTheBar': bool(all(inside) and share <= 10)}
        else: out['R2_colour_byTheStill'] = {'strandsPx_darkerThanTheBoundByOver80': 0, 'meetsTheBar': False}
    if a.marks:
        im = Ts.copy(); keep = np.isin(pl, idx[touch]) if npc else np.zeros(pl.shape, bool); im[keep] = im[keep] * 0.4 + np.array([0, 255, 0]) * 0.6; pic = Image.fromarray(im.astype(np.uint8)); d = ImageDraw.Draw(pic)
        for i in loose: d.rectangle([sl[i - 1][1].start - 3, sl[i - 1][0].start - 3, sl[i - 1][1].stop + 2, sl[i - 1][0].stop + 2], outline=(255, 0, 0))
        ys, xs = np.where(darker > 30)
        if len(xs): pic = pic.crop((max(0, xs.min() - 40), max(0, ys.min() - 40), min(pic.width, xs.max() + 40), min(pic.height, ys.max() + 40)))
        pic.save(a.marks, quality=90); out['marks'] = os.path.basename(a.marks)
rows_ = [k for k in out if k.startswith('R')]; out['theRow'] = {k: out[k].get('meetsTheBar') for k in rows_}; out['everyLineMeetsItsBar'] = bool(len(rows_) == 4 and all(out[k].get('meetsTheBar') for k in rows_))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
print(json.dumps({k: (out[k] if k in ('theRow', 'everyLineMeetsItsBar', 'places', 'strands') else None) for k in ('strands', 'places', 'theRow', 'everyLineMeetsItsBar')}))
