"""ring_parted.py: is the iris ring parted from the pupil, and on the picture's left eye from the shade of the nose corner, in a still
from the seat at 26.3 degrees upright with the look held on the player (the camera of sheet e3)? Read as the two blind readers of e3 read it
(B1844 (2), (3)), at the still's own px (numpy, PIL; no render).

    python3 ring_parted.py --tier film --named NAMED.png --marked MARKED.png --mark-report wb.film.json --out ring_parted_on_the_page_26_3.json

NAMED.png is the head file's still (ring_still.mjs, the page's own eye shapes, the number 26.3 handed to the page's camera); MARKED.png the
same still of its whole-ball marked copy (pupil_mark.py mark --whole-ball: pupil green, iris blue). Both carry their record, 0 changed
files, one checkout. The marked still says only WHERE the pupil and the iris are; every lum is read on NAMED.png (lum = 0.2126 R +
0.7152 G + 0.0722 B of the still's 8 bit values).
Per eye, in units of the pupil's radius rp (the green px's area as a disc) from the green px's middle, as the readers took them in e3's
cells (pupil 35 px, ring 44 to 60 px out and 8 to 30 px below, pupil band 12 to 22 px below, corner 72 to 96 px out on the nose side):
  pupil   green px 0.34 to 0.63 rp below the middle: the middle value of their lum.
  ring    blue px 1.26 to 1.71 rp from the middle and 0.23 to 0.86 rp below it: the middle value of their lum, and of the left and the
          right part alone.
  corner  the picture's left eye alone (his right; no white lies on its nose side): the row band within 0.15 rp (at least 1 px) of the
          middle's height; ring = the px 1.03 to 1.71 rp out on the nose side, corner = the px 2.06 to 2.74 rp out on the nose side; the
          mean lum of each.
Bars (the lead, B1844 (3), from the readers' own counts): ring lum 25 or more over the pupil's in both eyes on both tiers; on film the
ring 10 lum or more from the nose corner's shade. The head's test holds them. One tier a call; the json keeps the other tier.
What it does not say: how the eye looks, or how the ring reads at the table's own size (the seat's lens, 70 degrees; B1844 (4)).
"""
import argparse, hashlib, json, os
import numpy as np
def magenta(R, G, B, iris):
    """The px of a pupil marked magenta (pupil_mark.py mark --pupil magenta): R over 40, R and B each over twice G, B over a third of R and
    under one and a half times R, and joined through such px and the iris's px to a px of the iris's mark (the page holds other px of
    such colours away from the eyes; under a lid the mark is drawn dim and its B falls under 40 before its R does)."""
    from scipy import ndimage
    m = (R > 40) & (R > 2 * G) & (B > 2 * G) & (3 * B > R) & (3 * R > 2 * B); lab, _ = ndimage.label(m | iris, structure=np.ones((3, 3))); keep = np.unique(lab[iris])
    return m & np.isin(lab, keep[keep > 0])
from PIL import Image
ap = argparse.ArgumentParser()
for k in ('tier', 'named', 'marked', 'mark-report', 'out'): ap.add_argument('--' + k, required=True)
a = ap.parse_args(); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
rec = lambda p: json.load(open(p + '.record.json')); rn, rm = rec(a.named), rec(a.marked); M = json.load(open(a.mark_report)); assert rn['head']['sha256'] == M['readSha256'] and rm['head']['sha256'] == M['sha256'], 'the stills are not of the head file and its marked copy'; assert rn['camera'] == rm['camera'] and abs(rn['camera']['fovDeg'] - 26.3) < 1e-6 and rn['checkout']['filesThatDifferFromTheCommit'] == 0 and rm['checkout']['filesThatDifferFromTheCommit'] == 0
N = np.asarray(Image.open(a.named).convert('RGB')).astype(np.float64); K = np.asarray(Image.open(a.marked).convert('RGB')).astype(np.float64); assert N.shape == K.shape
lum = N @ np.array([0.2126, 0.7152, 0.0722]); R, G, B = K[..., 0], K[..., 1], K[..., 2]; blue = (B > 40) & (B > 2 * R) & (B > 2 * G); green = ((G > 40) & (G > 2 * R) & (G > 2 * B)) | magenta(R, G, B, blue)
xs = np.nonzero(green.any(0))[0]; gaps = np.diff(xs); cut = xs[int(np.argmax(gaps))] + gaps.max() // 2; Y, X = np.mgrid[0:N.shape[0], 0:N.shape[1]]; eyes = []
for i, side in enumerate((X <= cut, X > cut)):
    g = green & side; n = int(g.sum()); cy, cx = float(Y[g].mean()), float(X[g].mean()); rp = float(np.sqrt(n / np.pi)); dx, dy = X - cx, Y - cy; d = np.hypot(dx, dy)
    pu = g & (dy >= 0.34 * rp) & (dy <= 0.63 * rp); ring = blue & side & (d >= 1.26 * rp) & (d <= 1.71 * rp) & (dy >= 0.23 * rp) & (dy <= 0.86 * rp)
    med = lambda m: round(float(np.median(lum[m])), 1) if m.any() else None
    e = dict(pupilsMiddlePx=[round(cx, 1), round(cy, 1)], pupilPx=n, pupilRadiusPx=round(rp, 2), pupilLum=med(pu), pupilPxRead=int(pu.sum()), ringLum=med(ring), ringPxRead=int(ring.sum()),
             ringLumLeftPart=med(ring & (dx < 0)), ringLumRightPart=med(ring & (dx > 0)))
    e['ringOverPupil'] = None if e['ringLum'] is None or e['pupilLum'] is None else round(e['ringLum'] - e['pupilLum'], 1)
    if i == 0:
        band = np.abs(dy) <= max(1.0, 0.15 * rp); rg = band & (dx >= 1.03 * rp) & (dx <= 1.71 * rp); co = band & (dx >= 2.06 * rp) & (dx <= 2.74 * rp)
        e['noseSide'] = dict(ringLum=round(float(lum[rg].mean()), 1), ringPx=int(rg.sum()), cornerLum=round(float(lum[co].mean()), 1), cornerPx=int(co.sum()), cornerPxThatAreBallInTheMarkedStill=int((co & (green | blue)).sum()))
        e['noseSide']['ringFromCorner'] = round(abs(e['noseSide']['cornerLum'] - e['noseSide']['ringLum']), 1)
    eyes.append(e)
doc = json.load(open(a.out)) if os.path.exists(a.out) else dict(tool='pipeline/heads/donnie/tripo/ring_parted.py', what='the iris ring against the pupil and, on the picture\'s left eye, against the nose corner\'s shade, from the seat at 26.3 degrees upright (the number handed to setCamera, 3.0 times), the look held on the player, the page\'s own eye shapes; read as the readers of sheet e3 read it', bars=dict(ringOverPupilAtLeast=25, onFilmRingFromTheNoseCornersShadeAtLeast=10, from_='the lead, B1844 (3)'), tiers={})
doc['tiers'][a.tier] = dict(headSha256=M['readSha256'], named=dict(still=os.path.basename(a.named), sha256=sha(a.named)), marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked), headSha256=M['sha256']),
                            checkout=rn['checkout'], markedStillsCheckout=rm['checkout'], camera=rn['camera'], page=rn['page'], state=rn['state'], eyeShapesThePageHadSetAtTheStill=rn['eyeShapesThePageHadSetAtTheStill'], lookJsonSha256=rn.get('lookJsonSha256'), namedStillsHeadSha256=rn['head']['sha256'], markedStillsHeadSha256=rm['head']['sha256'], eyesFromThePicturesLeft=eyes)
json.dump(doc, open(a.out, 'w'), indent=1); print(json.dumps({a.tier: [(e['pupilLum'], e['ringLum'], e['ringOverPupil'], e.get('noseSide')) for e in eyes]}))
