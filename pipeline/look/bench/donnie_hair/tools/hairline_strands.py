"""A trial on a COPY of a bound head (B1637 (6), Vince): the strands at the hair's front edge painted into the head's own pictures. No point, row or unwrapping changes;
only texels of the colour picture (and, with --flatNormal, of the normal picture) under the rows of --box. The output glb is a trial copy, not a bound file.

  python3 -B hairline_strands.py --head head.glb --box x0,y0,z0,x1,y1,z1 --out trial.glb [--seed 7] [--only flatNormal] [--flatNormal] [--json out.json]

Every texel whose middle lies under a row of the box gets its place on the head (mm) and three numbers there: s (mm along the head's round: the angle about the upright
line through the middle of the head's points, times the middle distance of the box's texels from that line), the height y, the distance from the line.
HAIR texels: those under rows whose three points are all hair (_PART 6), and those under rows of hair and skin points where more than half of the row's texels within
--blend mm are dark (mean of r, g, b under --dark). SKIN-SIDE texels: every other texel under rows of hair and skin points, and those under all-skin rows.
The strands: s is cut into strands by lot (--seed): a width 0.6 to 1.4 mm, then a gap 0 to 1.0 mm, each strand with a length by lot 0.8 to 4.5 mm (short ones likelier)
and a tone by lot (0.6 to 1.9 times the hair's dark colour: the middle colour of the dark texels under the box's all-hair rows).
- a HAIR texel that is pale (not dark) takes the dark colour times its strand's tone (in a gap: that of the strand before, times 0.8): the pink stripes become hair;
  a dark one within --reach mm of the skin side is moved towards that colour by up to 0.6, less the farther in (a black patch gets strands).
- a SKIN-SIDE texel first takes a skin colour if its own is not one (farther than --skinOff from the middle colour of the box's all-skin rows that are not stretched, or
  under a row with fewer than --stretched texels a mm one way): the mean of its 6 nearest texels that are skin-coloured and under unstretched all-skin rows;
  then, if it lies in a strand and nearer than the strand's length to the nearest HAIR texel (nearest with s counted 4 times: the hair over it, not beside it), it is
  mixed with the strand's colour, wholly at the root, fading over the last 0.8 mm to the tip.
--flatNormal: the normal picture's texels under the box's all-hair rows that have fewer than --stretched texels a mm one way are laid flat (128, 128, 255).
--flatEdge (with --flatNormal): also those under the rows of hair and skin points and under the all-skin rows that are as stretched.
--widths a,b and --gap g: the strands' widths by lot a to b mm and the gaps 0 to g mm (defaults 0.6,1.4 and 1.0). A tip's end is set aside by lot (bell 0.1 mm + 0.12 of its length).
--only flatNormal: nothing but that (to read what the normal texels do to a still). --only flatNormalAll: the normal texels under EVERY row of the box flat, nothing else.
--paintTips 0: no strand tip is painted on the skin side (the hair and skin colours are still set).
--flatMixed (with --flatNormal): also the normal texels under the rows of hair and skin points flat (not the stretched all-skin rows, which --flatEdge takes too).
--sideReach mm: a skin-side texel nearer than this to any hair texel (plain distance, so the skin beside the hair's side too) is also looked at for a skin colour.
--tonePow p: every strand's tone to the power p after the lot (1 = as drawn; 2.5 spreads 0.6 to 1.9 to 0.28 to 5.0); the strands' places and lengths stay.
--mark: a reading copy, not a look: every colour texel under the box's rows painted by its row's kind: stretched all-hair rows blue 0,0,255, other all-hair rows cyan 0,255,255,
  hair texels of rows of hair and skin points green 0,255,0, their skin-side texels yellow 255,255,0, stretched all-skin rows red 255,0,0, other all-skin rows magenta 255,0,255
  (read a still of it with still_box_compare.py --marks).
--skinNormalFill: the normal texel of every skin-side texel that is given a skin colour becomes the mean of the normal texels of the same --fillK nearest skin texels the colour comes from.
--skinNormalBlur R: instead, it becomes the mean of the normal texels of every skin-side texel within R mm of it on the head (the baked trend stays, the texel steps go).
--fillK n: how many nearest skin texels a skin colour is the mean of (6).
--markDown t: a reading copy: the all-hair rows painted by where their flat face looks (its normal's upward part n): n under -t red 255,0,0 (it faces down: an underside),
  -t to t yellow 255,255,0, over t cyan 0,255,255; rows of hair and skin points green, all-skin rows magenta (read with still_box_compare.py --marks2).
--wedge streaks: every hair texel under a row of hair and skin points takes the colour of the nearest texel of a stretched all-hair row (nearest with s counted 4 times: the
  streak over it runs on into it). --wedge skin: it takes a skin colour instead (the mean of its --fillK nearest skin texels): the hair ends where the all-hair rows end.
  --wedge fade: it takes the streak's colour (as --wedge streaks) mixed with the skin's (as --wedge skin) by how far it lies from the nearest skin texel: wholly skin at 0 mm,
  wholly streak from a length on, the length drawn anew every --fadeBin mm round the head between 0.5 and 1.5 times --fadeMm (smoothstep); --wedgeNormal skin mixes its normal texel the same way.
  --fadeBy both: the share of streak is instead (its distance to the skin's texels / (that + its distance to the all-hair rows' texels)) x --fadeMm / the length, to the power --fadePow: the whole
  breadth of the rows fades, wholly streak only where they meet the all-hair rows. --wedgeNormal skinAll: the skin's normal on all of them; streaks: the nearest streak's normal texel mixed with the skin's by the same share.
  With --keepHair --keepSkin --paintTips 0 and no --tips nothing else changes. --wedgeNormal flat|skin (with --wedge skin, and without --flatNormal or the skin-side
  normal switches): those texels' normal texels flat, or the mean of the normal texels of the same nearest skin texels.
--keepHair: no texel under a hair row is recoloured (the bound picture's own streaks at the hair's edge stay).
--keepSkin: no skin-side texel is given a skin colour either (with --keepHair and --paintTips 0 the colour picture is the bound one, byte for byte unless a texel changes).
--tips ((c), the lip as a piece): the strand tips are built as rows of their own, one thin triangle a strand: the box's rows are sampled every --step mm; a strand's
place is a skin sample at the hair's edge (within 1.5 steps of a hair sample) by lot within 0.25 mm of its s; its two root points lie --rootIn mm up the surface from
there (against the downward line along the surface), the strand's width apart: the hair samples nearest those two places, none farther than 2 mm; its tip is the skin
sample 0.4 mm or more from hair that is nearest the place the strand's length down the surface, not farther than 1 mm from it; all three stand --lift mm off the surface along its normal. The three new points take every other value and every shape from
the nearest hair point of the head, their unwrapping a dark place of the colour picture (a texel whose 5 x 5 neighbours are all dark; of those the 8 whose normal
texel is nearest flat), their normal the mean of the two root samples' normals, or with --tipNormalDown D the skin's normal at the strand's place turned D degrees towards the downward line
along the surface (a tip that faces the lamp draws grey, not dark: SEEN in the trials s3 and s4). The head's own points and rows stay."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
from scipy.spatial import cKDTree
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head'); ap.add_argument('--box'); ap.add_argument('--out'); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--only'); ap.add_argument('--flatNormal', action='store_true')
    ap.add_argument('--dark', type=float, default=70.0); ap.add_argument('--blend', type=float, default=1.5); ap.add_argument('--reach', type=float, default=14.0); ap.add_argument('--skinOff', type=float, default=45.0); ap.add_argument('--stretched', type=float, default=0.2155)
    ap.add_argument('--lengths', default='0.8,4.5'); ap.add_argument('--widths', default='0.6,1.4'); ap.add_argument('--gap', type=float, default=1.0); ap.add_argument('--flatEdge', action='store_true'); ap.add_argument('--tipNormalDown', type=float, default=0.0); ap.add_argument('--paintTips', type=int, default=1); ap.add_argument('--tips', action='store_true'); ap.add_argument('--lift', type=float, default=0.35); ap.add_argument('--step', type=float, default=0.3); ap.add_argument('--rootIn', type=float, default=1.2); ap.add_argument('--keepHair', action='store_true'); ap.add_argument('--wedge', choices=['streaks', 'skin', 'fade']); ap.add_argument('--fadeMm', type=float, default=6.0); ap.add_argument('--fadeBin', type=float, default=2.5); ap.add_argument('--wedgeNormal', choices=['flat', 'skin', 'skinAll', 'streaks']); ap.add_argument('--fadeBy', choices=['skin', 'both'], default='skin'); ap.add_argument('--fadePow', type=float, default=1.0); ap.add_argument('--skinOfMixedRowsOnly', action='store_true', help='of the skin-side texels only those under rows of hair and skin points whose colour is off the skin\'s middle colour by --skinOff or more take a skin colour (with or without --keepSkin)'); ap.add_argument('--fadeColour', choices=['streak', 'dark'], default='streak', help='dark: the hair\'s dark colour times a tone drawn anew every --fadeBin mm round the head, in place of the nearest streak texel\'s colour (which may be one of the pale ones)'); ap.add_argument('--fadeSpread', type=float, default=0.5, help='the lengths are drawn between (1 - this) and (1 + this) times --fadeMm'); ap.add_argument('--markDown', type=float); ap.add_argument('--skinNormalFill', action='store_true'); ap.add_argument('--skinNormalBlur', type=float, default=0.0); ap.add_argument('--fillK', type=int, default=6); ap.add_argument('--mark', action='store_true'); ap.add_argument('--flatMixed', action='store_true'); ap.add_argument('--sideReach', type=float, default=0.0); ap.add_argument('--tonePow', type=float, default=1.0); ap.add_argument('--keepSkin', action='store_true'); ap.add_argument('--json'); a = ap.parse_args(); rng = np.random.default_rng(a.seed)
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); P = M['P'] * 1000; T = M['T']; UV = M['UV']; part = M['part'].ravel(); V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hairline_strands.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'box': a.box, 'seed': a.seed, 'only': a.only, 'flatNormal': bool(a.flatNormal)}
    mat = J['materials'][pr['material']]; tex = lambda t: J['textures'][t['index']]['source']
    def picture(ii): im = Image.open(io.BytesIO(raws[J['images'][ii]['bufferView']])); return im, np.asarray(im.convert('RGB')).copy()
    def store(ii, im0, arr, was, changed):
        bio = io.BytesIO(); jpg = J['images'][ii]['mimeType'] == 'image/jpeg'
        if not changed.any(): return {'name': J['images'][ii].get('name'), 'size': int(arr.shape[0]), 'format': 'the picture\'s own bytes kept, not encoded anew (no texel written)', 'bytesWas': len(raws[J['images'][ii]['bufferView']]), 'bytesNow': len(raws[J['images'][ii]['bufferView']]), 'texelsWritten': 0}
        if jpg: Image.fromarray(arr).save(bio, 'JPEG', qtables=im0.quantization, subsampling=JpegImagePlugin.get_sampling(im0), optimize=True)
        else: Image.fromarray(arr).save(bio, 'PNG', optimize=True)
        r = {'name': J['images'][ii].get('name'), 'size': int(arr.shape[0]), 'format': 'JPEG, the picture\'s own tables' if jpg else 'PNG', 'bytesWas': len(raws[J['images'][ii]['bufferView']]), 'bytesNow': len(bio.getvalue()), 'texelsWritten': int(changed.sum())}
        raws[J['images'][ii]['bufferView']] = bio.getvalue(); return r
    ci = tex(mat['pbrMetallicRoughness']['baseColorTexture']); im0, col = picture(ci); S = col.shape[0]; was = col.copy()
    b = [float(v) for v in a.box.split(',')]; cen = P[T].mean(1); rows = np.where(((cen >= b[:3]) & (cen <= b[3:])).all(1))[0]
    # each row: its kind and its least texels a mm
    kind = np.where((part[T] == 6).all(1), 2, np.where((part[T] == 6).any(1), 1, 0)); least = np.zeros(len(T))
    for r in rows:
        p = P[T[r]]; e1 = p[1] - p[0]; e2 = p[2] - p[0]; x = e1 / max(np.linalg.norm(e1), 1e-9); n = np.cross(e1, e2); y = np.cross(n / max(np.linalg.norm(n), 1e-12), x); L = np.array([[e1 @ x, e2 @ x], [e1 @ y, e2 @ y]])
        u = UV[T[r]] * S; U = np.array([[u[1, 0] - u[0, 0], u[2, 0] - u[0, 0]], [u[1, 1] - u[0, 1], u[2, 1] - u[0, 1]]])
        if abs(np.linalg.det(L)) > 1e-9: least[r] = np.linalg.svd(U @ np.linalg.inv(L), compute_uv=False)[-1]
    seen = np.zeros((S, S), bool); X = []; Y = []; PL = []; K = []; LE = []; NY = []
    for r in rows:
        xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S)
        if not ok.any(): continue
        xs, ys, w = xs[ok], ys[ok], w[ok]; new = ~seen[ys, xs]; xs, ys, w = xs[new], ys[new], w[new]; seen[ys, xs] = True
        X.append(xs); Y.append(ys); PL.append(w @ P[T[r]]); K.append(np.full(len(xs), kind[r])); LE.append(np.full(len(xs), least[r])); fn = np.cross(P[T[r][1]] - P[T[r][0]], P[T[r][2]] - P[T[r][0]]); NY.append(np.full(len(xs), fn[1] / (np.linalg.norm(fn) + 1e-12)))
    X = np.concatenate(X); Y = np.concatenate(Y); PL = np.concatenate(PL); K = np.concatenate(K); LE = np.concatenate(LE); NY = np.concatenate(NY); own = col[Y, X].astype(float); mean = own.mean(1)
    out['rowsInTheBox'] = {'all': int(len(rows)), 'allHair': int((kind[rows] == 2).sum()), 'hairAndSkin': int((kind[rows] == 1).sum()), 'allSkin': int((kind[rows] == 0).sum()), 'stretched_allHair': int(((kind[rows] == 2) & (least[rows] < a.stretched)).sum()), 'stretched_allSkin': int(((kind[rows] == 0) & (least[rows] < a.stretched)).sum())}
    out['texelsUnderThem'] = int(len(X)); out['picture'] = S
    if a.flatNormal or a.only in ('flatNormal', 'flatNormalAll'):
        ni = tex(mat['normalTexture']); imn, nrm = picture(ni); k = nrm.shape[0] / S; nwas = nrm.copy(); nch = np.zeros(nrm.shape[:2], bool); m = ((K == 2) & (LE < a.stretched)) if a.only != 'flatNormalAll' else np.ones(len(K), bool)
        if a.flatEdge: m = m | (K == 1) | ((K == 0) & (LE < a.stretched))
        if a.flatMixed: m = m | (K == 1)
        for dy in range(int(np.ceil(k))):
            for dx in range(int(np.ceil(k))): nch[np.clip((Y[m] * k).astype(int) + dy, 0, nrm.shape[0] - 1), np.clip((X[m] * k).astype(int) + dx, 0, nrm.shape[0] - 1)] = True
        nrm[nch] = (128, 128, 255); out['normalTexelsThatWereNotFlat'] = int((nwas[nch] != (128, 128, 255)).any(1).sum())
        if a.only or not (a.skinNormalFill or a.skinNormalBlur > 0): out['normalPicture'] = store(ni, imn, nrm, nwas, nch)
    if not a.only:
        c0 = (P[:, [0, 2]].min(0) + P[:, [0, 2]].max(0)) / 2; rad = np.linalg.norm(PL[:, [0, 2]] - c0, axis=1); R = float(np.median(rad)); s = np.arctan2(PL[:, 0] - c0[0], PL[:, 2] - c0[1]) * R; Q = np.stack([s, PL[:, 1], rad], 1); Q4 = Q * [4, 1, 1]
        dark = mean < a.dark; hair = K == 2; mx = np.where(K == 1)[0]
        if len(mx):
            t = cKDTree(PL[mx]); nb = t.query_ball_point(PL[mx], a.blend); hair[mx] = np.array([dark[mx[i]].mean() for i in nb]) > 0.5
        skin = ~hair; ref = (K == 0) & (LE >= a.stretched); skinC = np.median(own[ref], 0); hairC = np.median(own[(K == 2) & dark], 0); out['hairsDarkColour'] = [round(float(v), 1) for v in hairC]; out['skinsMiddleColour'] = [round(float(v), 1) for v in skinC]
        mr = [r for r in rows if kind[r] == 1]; ar = np.array([0.5 * np.linalg.norm(np.cross(P[T[r][1]] - P[T[r][0]], P[T[r][2]] - P[T[r][0]])) for r in mr]); ls = np.array([max(np.linalg.norm(P[T[r][i]] - P[T[r][(i + 1) % 3]]) for i in range(3)) for r in mr]); lmh = lambda v: [round(float(q), 2) for q in (np.min(v), np.median(v), np.max(v))]
        ah = [r for r in rows if kind[r] == 2 and least[r] < a.stretched]; aa = np.array([0.5 * np.linalg.norm(np.cross(P[T[r][1]] - P[T[r][0]], P[T[r][2]] - P[T[r][0]])) for r in ah]); mh = (K == 1) & hair; sh = (K == 2) & (LE < a.stretched)
        out['hairAndSkinRows'] = {'n': len(mr), 'rowNumbersInTheHeadsDraw': [int(r) for r in mr], 'areaMm2_ofEach': [round(float(x), 1) for x in ar], 'areaMm2_least_middle_most': lmh(ar), 'areaMm2_sum': round(float(ar.sum()), 1), 'longestSideMm_least_middle_most': lmh(ls), 'hairTexels': int(mh.sum()), 'skinSideTexels': int(((K == 1) & skin).sum()), 'hairTexelsAMm2': round(float(mh.sum() / max(ar.sum(), 1e-9)), 3),
                                  'hairTexels_meanOfRgb_middle_spread': [round(float(np.median(mean[mh])), 1), round(float(mean[mh].std()), 1)] if mh.any() else None}
        fnr = lambda r: (lambda v: v / (np.linalg.norm(v) + 1e-12))(np.cross(P[T[r][1]] - P[T[r][0]], P[T[r][2]] - P[T[r][0]])); cen = lambda rr: np.array([P[T[r]].mean(0) for r in rr]); sk = [r for r in rows if kind[r] == 0]; hr = [r for r in rows if kind[r] == 2]
        if len(mr) and len(sk) and len(hr):
            _, js = cKDTree(cen(sk)).query(cen(mr)); _, jh = cKDTree(cen(hr)).query(cen(mr)); ang = lambda r, q: float(np.degrees(np.arccos(np.clip(fnr(r) @ fnr(q), -1, 1))))
            out['hairAndSkinRows']['angleOfItsFaceToTheNearestAllSkinRowsDeg_least_middle_most'] = lmh([ang(r, sk[j]) for r, j in zip(mr, js)]); out['hairAndSkinRows']['angleOfItsFaceToTheNearestAllHairRowsDeg_least_middle_most'] = lmh([ang(r, hr[j]) for r, j in zip(mr, jh)])
            out['hairAndSkinRows']['facesUpwardPart_least_middle_most'] = lmh([fnr(r)[1] for r in mr]); big = np.argsort(-ar)[:6]; out['hairAndSkinRows']['theSixLargest_areaMm2_angleToSkinDeg_angleToHairDeg'] = [[round(float(ar[i]), 1), round(ang(mr[i], sk[js[i]]), 1), round(ang(mr[i], hr[jh[i]]), 1)] for i in big]
        out['stretchedAllHairRows'] = {'n': len(ah), 'areaMm2_least_middle_most': lmh(aa) if len(aa) else None, 'areaMm2_sum': round(float(aa.sum()), 1), 'texels': int(sh.sum()), 'texels_meanOfRgb_middle_spread': [round(float(np.median(mean[sh])), 1), round(float(mean[sh].std()), 1)] if sh.any() else None, 'paleTexels': int((sh & ~dark).sum())}
        # the strands along s
        lo, hi = [float(v) for v in a.lengths.split(',')]; w0, w1 = [float(v) for v in a.widths.split(',')]; st = []; x = float(s.min()) - 2
        while x < s.max() + 2:
            w = rng.uniform(w0, w1); st.append((x, x + w, lo + (hi - lo) * rng.uniform() ** 2, float(np.clip(np.exp(rng.normal(0, 0.35)), 0.6, 1.9)))); x += w + rng.uniform(0, a.gap)
        st = np.array(st); st[:, 3] = st[:, 3] ** a.tonePow; k = np.clip(np.searchsorted(st[:, 0], s, side='right') - 1, 0, len(st) - 1); inS = s < st[k, 1]; tone = np.where(inS, st[k, 3], st[k, 3] * 0.8); length = st[k, 2]
        out['strands'] = {'n': int(len(st)), 'over_s_mm': [round(float(s.min()), 1), round(float(s.max()), 1)], 'roundsMiddleDistanceMm': round(R, 1), 'lengthsMm_least_middle_most': [round(float(v), 2) for v in (st[:, 2].min(), np.median(st[:, 2]), st[:, 2].max())]}
        new = own.copy(); n = {}
        # hair texels
        tS = cKDTree(Q[skin]); dS, _ = tS.query(Q[hair]); hi_ = np.where(hair)[0]; target = hairC[None] * tone[hi_, None]
        pale = ~dark[hi_] & (not a.keepHair); new[hi_[pale]] = target[pale]; n['hairTexelsPaleMadeDark'] = int(pale.sum())
        near = dark[hi_] & (dS < a.reach) & (not a.keepHair); f = 0.6 * np.clip(1 - (dS - 6) / (a.reach - 6), 0, 1)[:, None]; new[hi_[near]] = (own[hi_] * (1 - f) + target * f)[near]; n['hairTexelsDarkGivenAStrandsTone'] = int(near.sum())
        # skin-side texels
        tH = cKDTree(Q4[hair]); _, j = tH.query(Q4[skin]); si = np.where(skin)[0]; depth = np.linalg.norm(PL[si] - PL[hi_[j]], axis=1); close = depth < hi + 4
        if a.sideReach > 0: dP, _ = cKDTree(PL[hair]).query(PL[si]); close = close | (dP < a.sideReach)
        good = ref & (np.linalg.norm(own - skinC, axis=1) < a.skinOff); tG = cKDTree(PL[good]); gi = np.where(good)[0]
        bad = close & ((np.linalg.norm(own[si] - skinC, axis=1) >= a.skinOff) | (LE[si] < a.stretched) | (K[si] == 1)) & (not a.keepSkin)
        if a.skinOfMixedRowsOnly: bad = close & (K[si] == 1) & (np.linalg.norm(own[si] - skinC, axis=1) >= a.skinOff)
        if True: _, nn = tG.query(PL[si[bad]], k=a.fillK); new[si[bad]] = own[gi[nn]].mean(1); n['skinSideTexelsGivenASkinColour'] = int(bad.sum())
        if a.skinNormalFill or a.skinNormalBlur > 0:
            if not a.flatNormal: ni = tex(mat['normalTexture']); imn, nrm = picture(ni); nwas = nrm.copy(); nch = np.zeros(nrm.shape[:2], bool)
            kk = nrm.shape[0] / S; N = nrm.shape[0]; at = lambda idx: nwas[np.clip((Y[idx] * kk).astype(int), 0, N - 1), np.clip((X[idx] * kk).astype(int), 0, N - 1)].astype(float) / 127.5 - 1; b = si[bad]
            if a.skinNormalFill: v = at(gi[nn]).mean(1)
            else: tB = cKDTree(PL[si]); nbs = tB.query_ball_point(PL[b], a.skinNormalBlur); all_ = at(si); v = np.array([all_[q].mean(0) for q in nbs])
            v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9; enc = np.clip(np.round((v + 1) * 127.5), 0, 255).astype(np.uint8)
            for dy in range(int(np.ceil(kk))):
                for dx in range(int(np.ceil(kk))): yy = np.clip((Y[b] * kk).astype(int) + dy, 0, N - 1); xx = np.clip((X[b] * kk).astype(int) + dx, 0, N - 1); nrm[yy, xx] = enc; nch[yy, xx] = True
            out['normalPicture'] = store(ni, imn, nrm, nwas, nch); n['skinSideNormalTexels_' + ('filledFromSkin' if a.skinNormalFill else 'blurred')] = int(bad.sum())
        if a.wedge:
            mh_ = np.where((K == 1) & hair)[0]; n['wedge'] = a.wedge; n['hairTexelsOfHairAndSkinRows'] = int(len(mh_))
            if a.wedge == 'streaks': src = np.where((K == 2) & (LE < a.stretched))[0]; _, j2 = cKDTree(Q4[src]).query(Q4[mh_]); new[mh_] = own[src[j2]]; n['theirNewColours_meanOfRgb_middle_spread'] = [round(float(np.median(new[mh_].mean(1))), 1), round(float(new[mh_].mean(1).std()), 1)]
            elif a.wedge == 'fade':
                src = np.where((K == 2) & (LE < a.stretched))[0]; _, j3 = cKDTree(Q4[src]).query(Q4[mh_]); cst = own[src[j3]]; _, j2 = tG.query(PL[mh_], k=a.fillK);
                if a.fadeColour == 'dark': e2 = np.arange(Q[mh_, 0].min() - a.fadeBin, Q[mh_, 0].max() + 2 * a.fadeBin, a.fadeBin); cst = hairC[None] * np.interp(Q[mh_, 0], e2, np.clip(np.exp(rng.normal(0, 0.35, len(e2))), 0.6, 1.9))[:, None]
                csk = own[gi[j2]].mean(1); sk_ = np.where(skin)[0]; dS, _ = cKDTree(PL[sk_]).query(PL[mh_])
                s0 = Q[mh_, 0]; edges = np.arange(s0.min() - a.fadeBin, s0.max() + 2 * a.fadeBin, a.fadeBin); ln = a.fadeMm * (1 - a.fadeSpread + 2 * a.fadeSpread * rng.uniform(0, 1, len(edges))); Ls = np.interp(s0, edges, ln); hr_ = np.where((K == 2))[0]; dH, _ = cKDTree(PL[hr_]).query(PL[mh_]); wF = np.clip(dS / Ls, 0, 1) if a.fadeBy == 'skin' else np.clip((dS / (dS + dH + 1e-9)) * a.fadeMm / Ls, 0, 1) ** a.fadePow; wF = wF * wF * (3 - 2 * wF); new[mh_] = csk * (1 - wF[:, None]) + cst * wF[:, None]
                n['fade'] = {'overMm_least_most': [round(float(ln.min()), 2), round(float(ln.max()), 2)], 'aNewLengthEveryMmRoundTheHead': a.fadeBin, 'texelsWhollyHair': int((wF >= 0.999).sum()), 'texelsBetween': int(((wF > 0.001) & (wF < 0.999)).sum()), 'texelsWhollySkin': int((wF <= 0.001).sum()), 'distanceToTheSkinsTexelsMm_least_middle_most': [round(float(v), 2) for v in (dS.min(), np.median(dS), dS.max())], 'newColours_meanOfRgb_middle_spread': [round(float(np.median(new[mh_].mean(1))), 1), round(float(new[mh_].mean(1).std()), 1)]}
            else: _, j2 = tG.query(PL[mh_], k=a.fillK); new[mh_] = own[gi[j2]].mean(1)
            if a.wedgeNormal and a.wedge in ('skin', 'fade'):
                ni = tex(mat['normalTexture']); imn, nrm = picture(ni); nwas = nrm.copy(); nch = np.zeros(nrm.shape[:2], bool); kk = nrm.shape[0] / S; N = nrm.shape[0]
                if a.wedgeNormal == 'flat': enc = np.tile(np.array([128, 128, 255], np.uint8), (len(mh_), 1))
                else:
                    v = (nwas[np.clip((Y[gi[j2]] * kk).astype(int), 0, N - 1), np.clip((X[gi[j2]] * kk).astype(int), 0, N - 1)].astype(float) / 127.5 - 1).mean(1); v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9
                    if a.wedgeNormal == 'streaks': cur = nwas[np.clip((Y[src[j3]] * kk).astype(int), 0, N - 1), np.clip((X[src[j3]] * kk).astype(int), 0, N - 1)].astype(float) / 127.5 - 1; v = v * (1 - wF[:, None]) + cur * wF[:, None]; v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9
                    elif a.wedge == 'fade' and a.wedgeNormal == 'skin': cur = nwas[np.clip((Y[mh_] * kk).astype(int), 0, N - 1), np.clip((X[mh_] * kk).astype(int), 0, N - 1)].astype(float) / 127.5 - 1; v = v * (1 - wF[:, None]) + cur * wF[:, None]; v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9
                    enc = np.clip(np.round((v + 1) * 127.5), 0, 255).astype(np.uint8)
                for dy in range(int(np.ceil(kk))):
                    for dx in range(int(np.ceil(kk))): yy = np.clip((Y[mh_] * kk).astype(int) + dy, 0, N - 1); xx = np.clip((X[mh_] * kk).astype(int) + dx, 0, N - 1); nrm[yy, xx] = enc; nch[yy, xx] = True
                out['normalPicture'] = store(ni, imn, nrm, nwas, nch); n['wedgeNormalTexels'] = a.wedgeNormal
        al = np.where(inS[si], np.clip((length[si] - depth) / 0.8, 0, 1), 0)[:, None] * (1 if a.paintTips else 0); new[si] = new[si] * (1 - al) + hairC[None] * tone[si, None] * al; n['skinSideTexelsUnderAStrandTip'] = int((al[:, 0] > 0).sum())
        if a.mark:
            for mk, cl in (((K == 2) & (LE < a.stretched), (0, 0, 255)), ((K == 2) & (LE >= a.stretched), (0, 255, 255)), ((K == 1) & hair, (0, 255, 0)), ((K == 1) & skin, (255, 255, 0)), ((K == 0) & (LE < a.stretched), (255, 0, 0)), ((K == 0) & (LE >= a.stretched), (255, 0, 255))): new[mk] = cl
        if a.markDown is not None:
            for mk, cl in (((K == 2) & (NY < -a.markDown), (255, 0, 0)), ((K == 2) & (NY >= -a.markDown) & (NY < a.markDown), (255, 255, 0)), ((K == 2) & (NY >= a.markDown), (0, 255, 255)), (K == 1, (0, 255, 0)), (K == 0, (255, 0, 255))): new[mk] = cl
            n['allHairTexels_facingDown_level_up'] = [int(((K == 2) & (NY < -a.markDown)).sum()), int(((K == 2) & (NY >= -a.markDown) & (NY < a.markDown)).sum()), int(((K == 2) & (NY >= a.markDown)).sum())]
        new8 = np.clip(np.round(new), 0, 255).astype(np.uint8); ch = np.zeros((S, S), bool); d = (new8 != col[Y, X]).any(1); ch[Y[d], X[d]] = True; col[Y, X] = new8; out['texels'] = n; out['texelsAMm_skinSideUnderTips_middle'] = round(float(np.median(LE[si][al[:, 0] > 0])), 3) if (al > 0).any() else None
        out['colourPicture'] = store(ci, im0, col, was, ch)
    if a.tips and not a.only:
        # (c) the lip as a piece: strand tips as thin rows of their own, rooted in the hair and standing --lift mm over the skin
        Nn = M['N'] / np.maximum(np.linalg.norm(M['N'], axis=1, keepdims=True), 1e-12); hairTex = np.zeros((S, S), bool); hairTex[Y[hair], X[hair]] = True; SPl = []; SNl = []; SHl = []
        for r in rows:
            p = P[T[r]]; nn = int(np.ceil(max(np.linalg.norm(p[1] - p[0]), np.linalg.norm(p[2] - p[0]), np.linalg.norm(p[2] - p[1])) / a.step)) + 1; i, j = np.meshgrid(np.arange(nn + 1), np.arange(nn + 1)); ok = i + j <= nn; w = np.stack([i[ok], j[ok], nn - i[ok] - j[ok]], 1) / nn
            u = w @ UV[T[r]] * S; SPl.append(w @ p); SNl.append(w @ Nn[T[r]]); SHl.append(hairTex[np.clip(u[:, 1].astype(int), 0, S - 1), np.clip(u[:, 0].astype(int), 0, S - 1)] if kind[r] == 1 else np.full(len(w), kind[r] == 2))
        SP = np.concatenate(SPl); SN = np.concatenate(SNl); SN /= np.maximum(np.linalg.norm(SN, axis=1, keepdims=True), 1e-12); SH = np.concatenate(SHl); Ss = np.arctan2(SP[:, 0] - c0[0], SP[:, 2] - c0[1]) * R
        tHs = cKDTree(SP[SH]); dH, _ = tHs.query(SP); edge = np.where(~SH & (dH < a.step * 1.5))[0]; tAll = cKDTree(SP); hs = np.where(SH)[0]; ks = np.where(~SH & (dH >= 0.4))[0]; tSk = cKDTree(SP[ks]); order = np.argsort(Ss[edge]); es = Ss[edge][order]; eo = edge[order]
        # a dark place in the picture for the tips' colour: dark texels whose 5 x 5 neighbours are all dark
        dk = col.astype(float).mean(2) < a.dark * 0.8; import scipy.ndimage as nd; blk = nd.minimum_filter(dk, 5) & hairTex; by, bx = np.where(blk)
        if 'normalTexture' in mat:                                                                          # of those, the 8 whose normal texel is nearest flat: the tip is shaded by its own normal
            nrmNow = np.asarray(Image.open(io.BytesIO(raws[J['images'][tex(mat['normalTexture'])]['bufferView']])).convert('RGB')).astype(float); kk = nrmNow.shape[0] / S; off = np.abs(nrmNow[(by * kk).astype(int), (bx * kk).astype(int)] - (128, 128, 255)).max(1); o8 = np.argsort(off, kind='stable')[:8]; pick = o8; out_flat = [float(off[o8].min()), float(off[o8].max())]
        else: pick = rng.choice(len(by), size=min(8, len(by)), replace=False); out_flat = None
        newP = []; newN = []; newUV = []; newT = []; skipped = {'noEdgeAtItsPlace': 0, 'tipNotOverSkin': 0, 'rootNotInHair': 0}; lens = []
        for (sa, sb, L, tone) in st:
            c = (sa + sb) / 2; lo_i, hi_i = np.searchsorted(es, [c - 0.25, c + 0.25])
            if hi_i <= lo_i: skipped['noEdgeAtItsPlace'] += 1; continue
            e = eo[rng.integers(lo_i, hi_i)]; b0 = SP[e]; n0 = SN[e]; down = np.array([0, -1.0, 0]) - n0 * (-n0[1]); down /= max(np.linalg.norm(down), 1e-9); lat = np.cross(n0, down); wd = sb - sa
            dt_, it = tSk.query(b0 + down * L + lat * rng.normal(0, 0.1 + 0.12 * L)); it = ks[it]; d1, i1 = tHs.query(b0 - down * a.rootIn - lat * wd / 2); d2, i2 = tHs.query(b0 - down * a.rootIn + lat * wd / 2); i1 = hs[i1]; i2 = hs[i2]
            if dt_ > 1.0: skipped['tipNotOverSkin'] += 1; continue
            if max(d1, d2) > 2.0 or i1 == i2: skipped['rootNotInHair'] += 1; continue
            tri = [i1, i2, it]; pp = SP[tri] + SN[tri] * a.lift
            if np.cross(pp[1] - pp[0], pp[2] - pp[0]) @ n0 < 0: tri = [i2, i1, it]; pp = SP[tri] + SN[tri] * a.lift
            q = pick[rng.integers(len(pick))]; cu = np.array([bx[q] + 0.5, by[q] + 0.5]); hn = SN[i1] + SN[i2]; hn /= max(np.linalg.norm(hn), 1e-9)
            if a.tipNormalDown: ang = np.radians(a.tipNormalDown); hn = n0 * np.cos(ang) + down * np.sin(ang)
            newP.append(pp); newN.append(np.tile(hn, (3, 1))); newUV.append((cu + np.array([[-0.5, -0.3], [0.5, -0.3], [0, 0.5]])) / S); newT.append(lat); lens.append(float(np.linalg.norm(pp[2] - (pp[0] + pp[1]) / 2)))
        newP = np.concatenate(newP); newN = np.concatenate(newN); newUV = np.concatenate(newUV); nT = len(newP) // 3; nP = len(P); hp = np.where(part == 6)[0]; _, jj = cKDTree(P[hp]).query(newP); src = hp[jj]; at = pr['attributes']
        users = {}
        for i, A in enumerate(J['accessors']):
            for v in [A.get('bufferView')] + ([A['sparse']['indices']['bufferView'], A['sparse']['values']['bufferView']] if 'sparse' in A else []):
                if v is not None: users.setdefault(v, []).append(i)
        assert all(len(u) == 1 for u in users.values()) and not any('byteStride' in v for v in V) and not any(A.get('byteOffset') for A in J['accessors']), 'this tool wants one view an accessor'
        for name, ai in at.items():
            A = J['accessors'][ai]; arr = g.acc(J, B, ai); arr2 = np.concatenate([arr, arr[src]])
            if name == 'POSITION': arr2[nP:] = newP / 1000
            if name == 'NORMAL': arr2[nP:] = newN
            if name == 'TEXCOORD_0': arr2[nP:] = newUV
            if name == 'TANGENT': arr2[nP:, :3] = np.repeat(np.array(newT), 3, axis=0) - newN * (np.repeat(np.array(newT), 3, axis=0) * newN).sum(1, keepdims=True); arr2[nP:, :3] /= np.linalg.norm(arr2[nP:, :3], axis=1, keepdims=True); arr2[nP:, 3] = 1.0
            raws[A['bufferView']] = np.ascontiguousarray(arr2.astype(arr.dtype)).tobytes(); A['count'] = int(len(arr2))
            if 'min' in A: A['min'] = arr2.min(0).tolist(); A['max'] = arr2.max(0).tolist()
        Ai = J['accessors'][pr['indices']]; dt = g.CT[Ai['componentType']]; T2 = np.concatenate([T, nP + np.arange(nT * 3).reshape(-1, 3)]); assert T2.max() < (65536 if Ai['componentType'] == 5123 else 2 ** 32); raws[Ai['bufferView']] = T2.reshape(-1).astype(dt).tobytes(); Ai['count'] = int(T2.size)
        added = 0
        for tg in pr.get('targets', []):
            for name, ai in tg.items():
                A = J['accessors'][ai]
                if 'sparse' in A:
                    sp_ = A['sparse']; assert 'bufferView' not in A; idt = np.dtype(g.CT[sp_['indices']['componentType']]); idx = np.frombuffer(raws[sp_['indices']['bufferView']], idt).astype(np.int64); val = np.frombuffer(raws[sp_['values']['bufferView']], '<f4').reshape(len(idx), -1)
                    pos = np.minimum(np.searchsorted(idx, src), len(idx) - 1); hit = idx[pos] == src; idx2 = np.concatenate([idx, nP + np.where(hit)[0]]); val2 = np.concatenate([val, val[pos[hit]]]); assert (np.diff(idx2) > 0).all() and idx2.max() <= np.iinfo(idt).max
                    raws[sp_['indices']['bufferView']] = idx2.astype(idt).tobytes(); raws[sp_['values']['bufferView']] = np.ascontiguousarray(val2.astype('<f4')).tobytes(); sp_['count'] = int(len(idx2)); added += int(hit.sum())
                elif 'bufferView' in A:
                    arr = g.acc(J, B, ai); raws[A['bufferView']] = np.ascontiguousarray(np.concatenate([arr, arr[src]])).tobytes()
                A['count'] = int(nP + len(src))
        out['tips'] = {'strandsByLot': int(len(st)), 'tipsBuilt': int(nT), 'skipped': skipped, 'pointsMore': int(nT * 3), 'rowsMore': int(nT), 'pointsBefore': int(nP), 'rowsBefore': int(len(T)), 'liftMm': a.lift, 'rootInTheHairMm': a.rootIn, 'lengthsMm_least_middle_most': [round(float(v), 2) for v in (min(lens), np.median(lens), max(lens))], 'surfaceSamples': int(len(SP)), 'sampleStepMm': a.step, 'shapeEntriesAdded': added, 'darkPlacesInThePictureUsed': int(len(pick)), 'theirNormalTexelsOffFlat_least_most': out_flat, 'tipsNormal': 'the mean of its two root samples (hair)' if not a.tipNormalDown else 'the skin\'s at the strand\'s place turned %g degrees towards the downward line along the surface' % a.tipNormalDown}
    B2 = bytearray()
    for v, raw in zip(V, raws):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); out['out'] = os.path.basename(a.out); out['outSha256'] = hashlib.sha256(open(a.out, 'rb').read()).hexdigest(); out['outBytes'] = os.path.getsize(a.out)
    M1 = g.read_mesh(*g.load(a.out), 'head'); n0 = len(M['P']); t0 = len(M['T']); out['everyOldPointRowAndUnwrappingAsBefore'] = bool((M1['P'][:n0] == M['P']).all() and (M1['T'][:t0] == M['T']).all() and (M1['UV'][:n0] == M['UV']).all()); out['shapesOfTheOldPointsAsBefore'] = bool(np.array_equal(np.asarray(M1['S'])[:, :n0], np.asarray(M['S']))); out['pointsAfter'] = int(len(M1['P'])); out['rowsAfter'] = int(len(M1['T']))
    if len(M1['P']) > n0: out['newPointsMostMoveByAShapeMm'] = round(float(np.linalg.norm(np.asarray(M1['S'])[:, n0:], axis=2).max() * 1000), 3)
    print(json.dumps(out, indent=1))
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
