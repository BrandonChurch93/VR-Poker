"""lid_edge.py: the edge the lids draw across the eyeball in a seat still, read with a whole-ball marked copy (numpy, PIL; no render).

    python3 lid_edge.py NAMED.png MARKED.png --mark-report MK.json [--report x.json]

NAMED is a still of ring_still.mjs with the head file; MARKED the same still with pupil_mark.py mark --whole-ball's copy of that head file
(pupil green, iris blue, every other point of the two balls red; a counting copy, never a head file). Both carry their record; the tool
stops if the cameras differ, if NAMED is not of the head file MK.json names or MARKED not of its marked copy, or if a still was drawn with
changed files. A pixel is the ball's where MARKED has one channel under 0.08 of its greatest and the greatest over 24 (pure red, green, blue
and their mixes; skin and hair never read so here: the tool counts ball pixels outside the two eyes' boxes grown by 12 px and says the number),
or where MARKED is the lamp's highlight (all channels over 150) with ball pixels on both sides in its row. The two eyes are parted at
the widest empty gap of columns. For each eye, from the picture's left:
  lowerEdge, upperEdge   for every column of the eye, the lowest and the highest ball pixel; a column is a STEP where that edge stands
                         --step px (3) or more from the median of the edge over the 11 columns around it. Said: the columns, the steps'
                         count, the greatest step in px and its column.
  crossed                columns where pixels that are not the ball's lie between the highest and the lowest ball pixel (the lid or
                         something else crossing the ball), and how many such pixels.
  darkBeside             pixels of NAMED that are not the ball's, lie within --near px (4) of a ball pixel and have L (CIE) under
                         --dark-L (12): black beside the opening (a gap between lid and ball, or a black line on the lid's edge), with
                         the part of them that lies under the ball's lowest pixel of its column.
  darkOnTheLowerLid      in the band of NAMED from 3 to 14 px under the lower edge: pixels whose luma is under 0.6 of the band's median.
What it says: counts in px of this still. What it does not say: how the eye looks, or what draws a counted pixel.
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('named'); ap.add_argument('marked'); ap.add_argument('--mark-report', required=True); ap.add_argument('--report', default='')
ap.add_argument('--step', type=float, default=3); ap.add_argument('--near', type=int, default=4); ap.add_argument('--dark-L', type=float, default=12); a = ap.parse_args()
rn, rm = json.load(open(a.named + '.record.json')), json.load(open(a.marked + '.record.json')); M = json.load(open(a.mark_report))
for r in (rn, rm): assert r['checkout'].get('filesThatDifferFromTheCommit', 0) in (0, []), 'a still was drawn with changed files'
assert rn['camera'] == rm['camera'] and rn['px'] == rm['px'], 'the cameras differ'
assert rn['head']['sha256'] == M['readSha256'] and rm['head']['sha256'] == M['sha256'] and M.get('wholeBallMarkedRed'), 'the stills are not of the head file and its whole-ball marked copy'
N = np.asarray(Image.open(a.named).convert('RGB'), float); K = np.asarray(Image.open(a.marked).convert('RGB'), float); H, W = K.shape[:2]
mx, mn = K.max(2), K.min(2); ball = (mx > 24) & (mn < 0.08 * mx); hi = K.min(2) > 150
for y in range(H):  # the lamp's highlight on the ball: white with ball pixels on both sides in its row
    xs = np.where(ball[y])[0]
    if len(xs): row = hi[y].copy(); row[:xs.min()] = False; row[xs.max():] = False; ball[y] |= row
lin = np.where(N / 255 <= 0.04045, N / 255 / 12.92, ((N / 255 + 0.055) / 1.055) ** 2.4); Y = lin @ np.array([0.2126, 0.7152, 0.0722]); L = np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)
ys, xs = np.where(ball); big = np.zeros(W, bool)
for x in range(W): big[x] = ball[:, x].sum() >= 3
cols = np.where(big)[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; eyes = []; inside = np.zeros_like(ball)
def edge(v, cs):
    v = np.asarray(v, float); med = np.array([np.median(v[max(0, i - 5):i + 6]) for i in range(len(v))]); d = v - med; st = np.abs(d) >= a.step
    return dict(steps=int(st.sum()), greatestStepPx=round(float(np.abs(d).max()), 1), atColumn=int(cs[int(np.argmax(np.abs(d)))]), stepColumns=[int(c) for c in cs[st]])
for s, e in ((0, cut), (cut, W)):
    cs = np.array([x for x in range(s, e) if big[x]]); top = np.array([np.where(ball[:, x])[0].min() for x in cs]); bot = np.array([np.where(ball[:, x])[0].max() for x in cs])
    x0, x1, y0, y1 = int(cs.min()), int(cs.max()), int(top.min()), int(bot.max()); inside[max(y0 - 12, 0):y1 + 13, max(x0 - 12, 0):x1 + 13] = True
    crossed = [(int(x), int((~ball[t:b + 1, x]).sum())) for x, t, b in zip(cs, top, bot) if (~ball[t:b + 1, x]).any()]
    near = np.zeros_like(ball); n = a.near
    for dy in range(-n, n + 1):
        for dx in range(-n, n + 1):
            if dy * dy + dx * dx <= n * n: near[max(dy, 0):H + min(dy, 0), max(dx, 0):W + min(dx, 0)] |= ball[max(-dy, 0):H + min(-dy, 0), max(-dx, 0):W + min(-dx, 0)]
    box = np.zeros_like(ball); box[max(y0 - n, 0):y1 + n + 1, max(x0 - n, 0):x1 + n + 1] = True; dark = near & ~ball & box & (L < a.dark_L); dy_, dx_ = np.where(dark)
    botOf = dict(zip(cs.tolist(), bot.tolist())); under = int(sum(1 for y, x in zip(dy_, dx_) if x in botOf and y > botOf[x]))
    band = np.zeros_like(ball)
    for x, b in zip(cs, bot): band[b + 3:b + 15, x] = True
    band &= ~ball; lum = N @ np.array([0.2126, 0.7152, 0.0722]); med = float(np.median(lum[band])); dl = band & (lum < 0.6 * med); ly, lx = np.where(dl)
    eyes.append(dict(boxPx=[x0, y0, x1, y1], columns=len(cs), ballPx=int(ball[:, s:e].sum()), lowerEdge=edge(bot, cs), upperEdge=edge(top, cs), crossed=dict(columns=len(crossed), px=int(sum(c[1] for c in crossed)), atColumns=[c[0] for c in crossed]),
                     darkBeside=dict(px=int(dark.sum()), underTheBallsLowestPx=under, boxPx=[int(dx_.min()), int(dy_.min()), int(dx_.max()), int(dy_.max())] if len(dx_) else None),
                     darkOnTheLowerLid=dict(px=int(dl.sum()), bandsMedianLuma=round(med, 1), boxPx=[int(lx.min()), int(ly.min()), int(lx.max()), int(ly.max())] if len(lx) else None)))
out = dict(tool='pipeline/heads/donnie/tripo/lid_edge.py', named=dict(still=os.path.basename(a.named), sha256=sha(a.named)), marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked)), tier=rn.get('tier'), headSha256=M['readSha256'], markedCopySha256=M['sha256'],
           checkout=rn['checkout']['commit'], camera=rn['camera'], px=rn['px'], state=rn.get('state'), eyeShapesThePageHadSet=rn.get('eyeShapesThePageHadSetAtTheStill'), stepPx=a.step, nearPx=a.near, darkL=a.dark_L,
           ballPxOutsideTheEyesBoxes=int((ball & ~inside).sum()), eyesFromThePicturesLeft=eyes)
print(json.dumps(out))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
