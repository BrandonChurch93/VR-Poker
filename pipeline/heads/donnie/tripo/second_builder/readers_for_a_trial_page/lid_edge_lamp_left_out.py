"""lid_edge_lamp_left_out.py: a READER, a copy of lid_edge.py (B3884 (5)) whose edge find leaves the lamp highlight's px out: no edge
is found where the ball's px end against the highlight. Everything else is lid_edge.py's, word for word below.

    python3 lid_edge_lamp_left_out.py NAMED.png MARKED.png --mark-report MK.json [--report x.json]

WHERE THE BALL SHOWS: the ball's px by colour (lid_edge.py's rule) and every px joined to them, through 8 neighbours, where MARKED
stands off NAMED at all in a channel (the two files differ in the balls' colours alone, and the two stills read px for px alike
away from the eyes; the tool says how many px differ outside the eyes' boxes grown by 20 px, and stops if any does).
THE LAMP'S HIGHLIGHT: of those px, the ones that are not the ball's by colour and have all 8 neighbours among them (so the one px
wide fringe along the lids, where a px is part ball and part lid, is not taken), in patches joined through 8 neighbours that hold a
px with every channel of MARKED over 200 (lid_edge.py's own test of the lamp). No threshold of its own is in it.
For the edge find, the crossing count and the dark-beside count the highlight's px stand with the ball's, so each column's edge is
the first px that is neither; ballPx stays the count of the ball's px by colour as lid_edge.py counts it, and the highlight's px
are said beside it (lampsHighlightPxLeftOutOfTheEdgeFind, lampsHighlightBoxesPx). The second reading
(withEveryPxWhereTheTwoStillsDifferTakenAsBall) is lid_edge.py's own, on the ball by colour.
Why: where the highlight touches the lid's edge it is not enclosed by the ball; lid_edge.py's first reading puts the upper edge
under it and counts a step where it ends, and its second reading leaves the white middle as a crossing.
What it does not do: it does not read a px of the highlight that lies on the fringe (there the edge stands up to 1 px inside
the place a ray through the px's middle gives), and a patch that holds no px over 200 is left as lid_edge.py reads it.
Below, lid_edge.py's own words:

    python3 lid_edge.py NAMED.png MARKED.png --mark-report MK.json [--report x.json]

NAMED is a still of ring_still.mjs with the head file; MARKED the same still with pupil_mark.py mark --whole-ball's copy of that head file
(pupil green, iris blue, every other point of the two balls red; a counting copy, never a head file). Both carry their record; the tool
stops if the cameras differ, if NAMED is not of the head file MK.json names or MARKED not of its marked copy, or if a still was drawn with
changed files (numpy, PIL, scipy.ndimage). A pixel is the ball's where MARKED has one channel under 0.08 of its greatest and the greatest
over 24 (pure red, green, blue and their mixes) and it is joined, through such pixels, to a pixel of the pupil's or the iris's mark; such
pixels not joined to an eye are left out and counted. A patch enclosed by the ball that holds a pixel with every channel over 200 is the
lamp's highlight and is taken as the ball. The two eyes are parted at
(withEveryPxWhereTheTwoStillsDifferTakenAsBall: the same reading once more, beside the first and against no bar, with every pixel taken as
the ball's too where MARKED stands over 40 in a channel from NAMED and that is joined to the ball. The two files differ in the balls'
colours alone, so where the stills differ the ball is what shows; lid, skin or lining standing across the ball reads alike in both and
stays counted, unless it is an island wholly enclosed by the ball (taken as the highlight's middle, where both stills go to white; the
first reading still counts such an island). Why: a highlight that is dimmer than 200 in a channel, or one that touches the lid's edge and so is not enclosed, is
counted by the first reading as pixels crossing the ball and as a step of the upper edge. The rows of shapes.test.mjs read the first.)
the widest empty gap of columns. For each eye, from the picture's left:
  lowerEdge, upperEdge   for every column of the eye, the lowest and the highest ball pixel; a column is a STEP where that edge stands
                         --step px (3) or more from the median of the edge over the 11 columns around it (the eye's first and last 3 columns left out). Said: the columns, the steps'
                         count, the greatest step in px and its column.
  crossed                columns where pixels that are not the ball's lie between the highest and the lowest ball pixel (the lid or
                         something else crossing the ball), and how many such pixels. Left out and said (pxOfTheHighlightsRimLeftOut):
                         pixels that are not the ball's by colour where MARKED stands over 40 in a channel from NAMED, joined to the
                         ball: the rim of the lamp's highlight on the counting copy, where the ball shows (B2947 (1)). A lid, skin or
                         lining crossing the ball reads alike in both stills and stays counted; so does the highlight's white middle
                         where the ball does not enclose it.
  twoPxInsideTheEnds     the same eye read only in the columns 2 px or more inside each end of its opening: how many such columns, each
                         edge's greatest distance in px from the straight line through its two neighbour columns (a slope from the
                         eye's turn is then no step), and the crossing pixels in those columns. For a narrow, turned eye (B1844 (7)).
  darkBeside             pixels of NAMED that are not the ball's, lie within --near px (4) of a ball pixel and have L (CIE) under
                         --dark-L (12): black beside the opening (a gap between lid and ball, or a black line on the lid's edge), with
                         the part of them that lies under the ball's lowest pixel of its column.
  darkOnTheLowerLid      in the band of NAMED from 3 to 14 px under the lower edge: pixels whose luma is under 0.8 of the median of the
                         9 by 9 px around them (a thin dark line or speck on the lid; a broad shade does not count).
What it says: counts in px of this still. What it does not say: how the eye looks, or what draws a counted pixel.
"""
import argparse, json, os, hashlib
import numpy as np
from PIL import Image
from scipy import ndimage
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
ap = argparse.ArgumentParser(); ap.add_argument('named'); ap.add_argument('marked'); ap.add_argument('--mark-report', required=True); ap.add_argument('--report', default='')
ap.add_argument('--step', type=float, default=3); ap.add_argument('--near', type=int, default=4); ap.add_argument('--dark-L', type=float, default=12); a = ap.parse_args()
rn, rm = json.load(open(a.named + '.record.json')), json.load(open(a.marked + '.record.json')); M = json.load(open(a.mark_report))
trialFiles = [r['checkout'].get('filesThatDifferFromTheCommit', 0) for r in (rn, rm)]  # second builder, B5926 (2): the row's reader refuses a still drawn with changed files; this copy reads it and writes what differed
assert rn['camera'] == rm['camera'] and rn['px'] == rm['px'], 'the cameras differ'
assert rn['head']['sha256'] == M['readSha256'] and rm['head']['sha256'] == M['sha256'] and M.get('wholeBallMarkedRed'), 'the stills are not of the head file and its whole-ball marked copy'
N = np.asarray(Image.open(a.named).convert('RGB'), float); K = np.asarray(Image.open(a.marked).convert('RGB'), float); H, W = K.shape[:2]
mx, mn = K.max(2), K.min(2); raw = (mx > 24) & (mn < 0.08 * mx); R_, G_, B_ = K[..., 0], K[..., 1], K[..., 2]
marks = ((G_ > 40) & (G_ > 2 * R_) & (G_ > 2 * B_)) | ((B_ > 40) & (B_ > 2 * R_) & (B_ > 2 * G_))
lab, n_ = ndimage.label(raw, structure=np.ones((3, 3))); keep = np.unique(lab[marks]); ball = np.isin(lab, keep[keep > 0]); strays = int(raw.sum() - ball.sum())
holes = ndimage.binary_fill_holes(ball) & ~ball; hl, hn = ndimage.label(holes, structure=np.ones((3, 3))); lamp = 0
for i in range(1, hn + 1):  # the lamp's highlight on the ball: an enclosed patch that holds a pixel with every channel over 200
    if (K.min(2)[hl == i] > 200).any(): ball |= hl == i; lamp += int((hl == i).sum())
# B3884 (5), the lamp's highlight left out of the edge find: px where the stills differ at all, joined to the ball, not the ball's by colour, with all 8 neighbours among them, in patches that hold a px with every channel over 200
byColour = ball.copy(); _any = np.abs(K - N).max(2) > 0; _sl, _ = ndimage.label(ball | _any, structure=np.ones((3, 3))); _sk = np.unique(_sl[ball]); shows = np.isin(_sl, _sk[_sk > 0])
_ys, _xs = np.where(shows); _far = np.ones_like(ball); _far[max(_ys.min() - 20, 0):_ys.max() + 21, max(_xs.min() - 20, 0):_xs.max() + 21] = False; differFar = int((_any & _far).sum())
assert differFar == 0, 'the two stills differ in %d px away from the eyes: they are not one pose of one head and its counting copy' % differFar
_cl, _cn = ndimage.label(ndimage.binary_erosion(shows, structure=np.ones((3, 3))) & ~ball, structure=np.ones((3, 3))); lampOut = np.zeros_like(ball); lampBoxes = []
for i in range(1, _cn + 1):
    if (K.min(2)[_cl == i] > 200).any(): lampOut |= _cl == i; _y, _x = np.where(_cl == i); lampBoxes.append([int(_x.min()), int(_y.min()), int(_x.max()), int(_y.max())])
ball = ball | lampOut
# the highlight's rim on the counting copy (B2947 (1)): px that are not the ball's by colour, where MARKED stands over 40 in a channel from NAMED, joined to the ball. There the ball
# shows through the lamp's highlight (a blend of the mark with white). Such px are left out of the first reading's crossing count and said; the edges and the ball's px are as before.
_d = np.abs(K - N).max(2) > 40; _l, _ = ndimage.label(ball | _d, structure=np.ones((3, 3))); _k = np.unique(_l[ball]); RIM = np.isin(_l, _k[_k > 0]) & ~ball
lin = np.where(N / 255 <= 0.04045, N / 255 / 12.92, ((N / 255 + 0.055) / 1.055) ** 2.4); Y = lin @ np.array([0.2126, 0.7152, 0.0722]); L = np.where(Y > 0.008856, 116 * np.cbrt(Y) - 16, 903.3 * Y)
def read(ball, rim=None, count=None):
    rim = np.zeros_like(ball) if rim is None else rim; count = ball if count is None else count
    big = np.zeros(W, bool)
    for x in range(W): big[x] = ball[:, x].sum() >= 3
    cols = np.where(big)[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; eyes = []
    def edge(v, cs):
        v = np.asarray(v, float); med = np.array([np.median(v[max(0, i - 5):i + 6]) for i in range(len(v))]); d = v - med; d[:3] = 0; d[-3:] = 0; st = np.abs(d) >= a.step
        return dict(steps=int(st.sum()), greatestStepPx=round(float(np.abs(d).max()), 1), atColumn=int(cs[int(np.argmax(np.abs(d)))]), stepColumns=[int(c) for c in cs[st]])
    for s, e in ((0, cut), (cut, W)):
        cs = np.array([x for x in range(s, e) if big[x]]); top = np.array([np.where(ball[:, x])[0].min() for x in cs]); bot = np.array([np.where(ball[:, x])[0].max() for x in cs])
        x0, x1, y0, y1 = int(cs.min()), int(cs.max()), int(top.min()), int(bot.max())
        crossed = [(int(x), int((~ball[t:b + 1, x] & ~rim[t:b + 1, x]).sum())) for x, t, b in zip(cs, top, bot) if (~ball[t:b + 1, x] & ~rim[t:b + 1, x]).any()]; rimOut = int(sum((~ball[t:b + 1, x] & rim[t:b + 1, x]).sum() for x, t, b in zip(cs, top, bot)))
        near = np.zeros_like(ball); n = a.near
        for dy in range(-n, n + 1):
            for dx in range(-n, n + 1):
                if dy * dy + dx * dx <= n * n: near[max(dy, 0):H + min(dy, 0), max(dx, 0):W + min(dx, 0)] |= ball[max(-dy, 0):H + min(-dy, 0), max(-dx, 0):W + min(-dx, 0)]
        box = np.zeros_like(ball); box[max(y0 - n, 0):y1 + n + 1, max(x0 - n, 0):x1 + n + 1] = True; dark = near & ~ball & box & (L < a.dark_L); dy_, dx_ = np.where(dark)
        botOf = dict(zip(cs.tolist(), bot.tolist())); under = int(sum(1 for y, x in zip(dy_, dx_) if x in botOf and y > botOf[x]))
        band = np.zeros_like(ball)
        for x, b in zip(cs, bot): band[b + 3:b + 15, x] = True
        band &= ~ball; lum = N @ np.array([0.2126, 0.7152, 0.0722]); med = float(np.median(lum[band])); dl = band & (lum < 0.8 * ndimage.median_filter(lum, size=9)); ly, lx = np.where(dl)
        ins = [i for i in range(1, len(cs) - 1) if cs[i] - cs[0] >= 2 and cs[-1] - cs[i] >= 2 and cs[i + 1] - cs[i - 1] == 2]
        def off(v): d = [abs(float(v[i]) - (float(v[i - 1]) + float(v[i + 1])) / 2) for i in ins]; return dict(greatestPx=round(max(d), 1), atColumn=int(cs[ins[int(np.argmax(d))]])) if d else None
        inside = dict(columnsRead=len(ins), lowerEdgeFromTheLineThroughItsTwoNeighbours=off(bot), upperEdgeFromTheLineThroughItsTwoNeighbours=off(top), crossedPx=int(sum(n_ for x, n_ in crossed if any(cs[i] == x for i in ins))))
        eyes.append(dict(boxPx=[x0, y0, x1, y1], columns=len(cs), ballPx=int(count[:, s:e].sum()), lowerEdge=edge(bot, cs), upperEdge=edge(top, cs), crossed=dict(columns=len(crossed), px=int(sum(c[1] for c in crossed)), atColumns=[c[0] for c in crossed], pxOfTheHighlightsRimLeftOut=rimOut), twoPxInsideTheEnds=inside,
                         darkBeside=dict(px=int(dark.sum()), underTheBallsLowestPx=under, boxPx=[int(dx_.min()), int(dy_.min()), int(dx_.max()), int(dy_.max())] if len(dx_) else None),
                         darkOnTheLowerLid=dict(px=int(dl.sum()), bandsMedianLuma=round(med, 1), boxPx=[int(lx.min()), int(ly.min()), int(lx.max()), int(ly.max())] if len(lx) else None)))
    return eyes
eyes = read(ball, RIM, byColour)
# beside it, against no bar: every px where MARKED stands over 40 in a channel from NAMED is taken as the ball too, when joined to the ball
ball = byColour; differ = np.abs(K - N).max(2) > 40; lab2, _ = ndimage.label(ball | differ, structure=np.ones((3, 3))); keep2 = np.unique(lab2[ball]); ball2 = np.isin(lab2, keep2[keep2 > 0])
encl = ndimage.binary_fill_holes(ball2) & ~ball2; ball2 |= encl   # the highlight's middle reads alike in both stills (both go to white): a patch wholly enclosed by the ball is taken as the ball here
two = dict(rule='a px is the ball\'s also where MARKED stands over 40 in a channel from NAMED and it is joined to the ball: the two files differ in the balls\' colours alone', pxAdded=int(ball2.sum() - ball.sum()), ofThemEnclosedPxWhereTheStillsReadAlike=int(encl.sum()), eyesFromThePicturesLeft=[{k: e[k] for k in ('boxPx', 'columns', 'ballPx', 'lowerEdge', 'upperEdge', 'crossed', 'twoPxInsideTheEnds')} for e in read(ball2)])
out = dict(tool='pipeline/heads/donnie/tripo/lid_edge_lamp_left_out.py', pxThatDifferAwayFromTheEyes=differFar, lampsHighlightPxLeftOutOfTheEdgeFind=int(lampOut.sum()), lampsHighlightBoxesPx=lampBoxes, named=dict(still=os.path.basename(a.named), sha256=sha(a.named)), marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked)), tier=rn.get('tier'), headSha256=M['readSha256'], markedCopySha256=M['sha256'],
           checkout=rn['checkout']['commit'], camera=rn['camera'], px=rn['px'], state=rn.get('state'), eyeShapesThePageHadSet=rn.get('eyeShapesThePageHadSetAtTheStill'), stepPx=a.step, nearPx=a.near, darkL=a.dark_L,
           markedColouredPxNotJoinedToAnEyeAndLeftOut=strays, lampsHighlightPxTakenAsBall=lamp, eyesFromThePicturesLeft=eyes, withEveryPxWhereTheTwoStillsDifferTakenAsBall=two)
out['readerIs'] = 'second_builder/readers_for_a_trial_page: a copy of the row\'s reader that reads a still of a trial page (B5926 (2)); not a row\'s record'; out['stillsFilesThatDifferFromTheirCommit'] = trialFiles
print(json.dumps(out))
if a.report: json.dump(out, open(a.report, 'w'), indent=1)
