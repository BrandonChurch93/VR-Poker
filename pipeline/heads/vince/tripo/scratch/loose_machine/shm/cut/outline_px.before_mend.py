"""outline_px.py <work of lip_crest_lit.sh on the pair before> <work of lip_crest_lit.sh on the trial> <out json> <commit> <changes> [<json list of boxes [x0, y0, x1, y1] in the picture's px>]

The lips' outline at the laugh's still, from the seat's eye at 13.3 degrees (lead's B3084 (2): it shifts by no more than
2 px anywhere). Read on the two paints, in the cut x 300-880, y 330-690 (x 400-880 till the lead's B4975 (1): the
opening runs on to x 349 on film and 358 on rough, and the outline left of x 400 was read by nothing): the opening is the px of the mouth's own parts
(upper row, lower row, parts 3, 4 and 5 in the paint's colours). Two outlines, both written: the edge of that opening
(the edge of all the head's skin against the mouth's parts, the skin behind the line counted as skin), and the edge of
the opening with the px that have blue in them (the edge of the skin BEFORE the line). The shift is the greatest
distance in px from a px of one still's edge to the nearest px of the other still's edge, both ways; the px of the edge
that lie on the cut's rim are left out. The bar is the lead's: no more than barPx on either outline, both tiers.
With a sixth word (lead's B3121 (7): a corner trial with the limit lifted inside the two corner boxes alone) the bar is
read on the px of the edges outside the boxes named, and the shift inside the boxes is written beside it with no bar;
the boxes are written into the record.
With a seventh word, a JSON of {outline's name: px} (lead's B3316 (1): where a point of the line hangs and the mend is
meant to move it, the outline of the skin before the line may read up to 6.0 px inside the box x 557 to 576 of the still,
on both tiers; outside it 2.0 stands; the first outline stays 2.0 everywhere): an outline named there is read outside
the boxes against the bar and inside the boxes against the px named; an outline not named there is read whole against
the bar, the boxes or no.
With an eighth word, the work of lip_crest_lit.sh on the base in hand (lead's B3422 (2): the second outline stays NOT MET
by name against the pair before and is waited for from no trial; the same line is printed against the base in hand beside
it), both outlines are read once more against that base, whole and (with boxes) outside and inside them, and written
under againstTheBaseInHand with no bar of their own: no bar and no box moves.
With OUTLINE_BY_FACE=1 (lead's B3669 (1)) the cut and the boxes are not carried to another game's still as they were
laid: each is cut again, a tier, by the face's own place on the still of the pair before (face_place.py: the mouth's
corners and the upper row's ends found on that tier's paint), and the places and the cut and boxes as cut are written
into the record. No bar moves. Without it nothing changes.
With OUTLINE_BAND_ON_BEFORE=1 (lead's B3730 (2): "on c the outline's first line is read over the band, the band's px
counted as inside the mouth, so a step that takes the band away is not read as the lip moving") the px of the band on
the still of the pair before (band_px.py: over the upper row, the head's skin behind the lips, on the loop and seen
from behind, with the mixed px of the edges between) are counted into the opening of the FIRST outline on that still
alone. The second outline, the trial's still and the base in hand's are read as before. No bar moves. Without it
nothing changes."""
import sys, os, json, numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt, binary_erosion
CUT = (300, 330, 880, 690); BAR = 2.0
before, trial, outp, commit, changes = sys.argv[1:6]
BOXES = json.loads(sys.argv[6]) if len(sys.argv) > 6 else []
INBAR = json.loads(sys.argv[7]) if len(sys.argv) > 7 and sys.argv[7] not in ('', '-') else None
BASE = sys.argv[8] if len(sys.argv) > 8 else None
BYFACE = os.environ.get('OUTLINE_BY_FACE') == '1'; CUT0, BOXES0 = CUT, BOXES; ASCUT = {}; BAND = os.environ.get('OUTLINE_BAND_ON_BEFORE') == '1'; BANDPX = {}
if BAND: sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import band_px as BP
if BYFACE: sys.dont_write_bytecode = True; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import face_place as FP


def masks(work, tier):
    M = np.asarray(Image.open('%s/paint/vince_%s_cam_laugh.png' % (work, tier)).convert('RGB')).astype(int)[CUT[1]:CUT[3], CUT[0]:CUT[2]]; r, g, b = M[..., 0], M[..., 1], M[..., 2]
    tint = (b - r > 16) & (b - g > 8); red = (r - g > 110) & (r - b > 110) & ~((r > 150) & (b > 150)); green = (g - r > 40) & (g - b > 60); mag = (r > 150) & (b > 150) & (g < 110) & ~tint
    yel = (r > 180) & (g > 170) & (b < 140); white = (r > 225) & (g > 205) & (b > 205) & (abs(g - b) < 12)
    op = red | green | mag | yel | white
    return op, op | tint


def shift(a, b, where=None):
    rim = np.zeros(a.shape, bool); rim[0, :] = rim[-1, :] = rim[:, 0] = rim[:, -1] = True
    ea = a & ~binary_erosion(a) & ~rim; eb = b & ~binary_erosion(b) & ~rim
    if not ea.any() or not eb.any(): return None
    da = distance_transform_edt(~eb); db = distance_transform_edt(~ea)      # the nearest px of the other still's whole edge
    if where is not None:
        if not (ea & where).any() and not (eb & where).any(): return 0.0
        return round(float(max(da[ea & where].max() if (ea & where).any() else 0.0, db[eb & where].max() if (eb & where).any() else 0.0)), 2)
    return round(float(max(da[ea].max(), db[eb].max())), 2)


def inside(shape):
    m = np.zeros(shape, bool)
    for x0, y0, x1, y1 in BOXES: m[max(y0 - CUT[1], 0):max(y1 - CUT[1], 0), max(x0 - CUT[0], 0):max(x1 - CUT[0], 0)] = True
    return m


rows = {}; over = []
for t in ('film', 'rough'):
    if BYFACE:
        here = FP.places('%s/paint/vince_%s_cam_laugh.png' % (before, t)); CUT = tuple(FP.cut(list(CUT0), here, FP.FIRST[t])); BOXES = [FP.cut(bx, here, FP.FIRST[t]) for bx in BOXES0]; ASCUT[t] = {'places': here, 'cutPx': list(CUT), 'boxesPx': BOXES}
    a0, b0 = masks(before, t); a1, b1 = masks(trial, t)
    if BAND:
        bm = BP.band('%s/paint/vince_%s_cam_laugh.png' % (before, t))[CUT[1]:CUT[3], CUT[0]:CUT[2]]; BANDPX[t] = {'pxOfTheBandInTheCut': int(bm.sum()), 'columnsThatHoldIt': int(bm.any(0).sum()), 'ofThemNotInTheOpeningBefore': int((bm & ~a0).sum())}; a0 = a0 | bm
        bt = BP.band('%s/paint/vince_%s_cam_laugh.png' % (trial, t))[CUT[1]:CUT[3], CUT[0]:CUT[2]]; BANDPX[t]['printedBesideWithNoBar'] = {'says': "the trial's own band px, which the rule does not count into the trial's opening, and what the first outline would read with them counted in on both stills", 'pxOfTheBandOnTheTrialsStill': int(bt.sum()), 'columnsThatHoldIt': int(bt.any(0).sum()), 'firstOutlinesShiftPxWithTheBandCountedOnBothStills': shift(a0, a1 | bt), **({'outsideTheBoxes': shift(a0, a1 | bt, ~inside(a0.shape)), 'insideTheBoxes': shift(a0, a1 | bt, inside(a0.shape))} if BOXES else {})}
    rows[t] = {'allTheSkinAgainstTheMouthsParts': {'shiftPx': shift(a0, a1), 'pxOfTheOpeningBeforeAndAfter': [int(a0.sum()), int(a1.sum())], 'pxThatDiffer': int((a0 ^ a1).sum())},
               'theSkinBeforeTheLine': {'shiftPx': shift(b0, b1), 'pxBeforeAndAfter': [int(b0.sum()), int(b1.sum())], 'pxThatDiffer': int((b0 ^ b1).sum())}}
    if BOXES:
        box = inside(a0.shape)
        for k, (m0, m1) in (('allTheSkinAgainstTheMouthsParts', (a0, a1)), ('theSkinBeforeTheLine', (b0, b1))):
            if INBAR is None: rows[t][k]['shiftPxOfTheWholeOutline'] = rows[t][k]['shiftPx']; rows[t][k]['shiftPxInsideTheBoxesNoBar'] = shift(m0, m1, box); rows[t][k]['shiftPx'] = shift(m0, m1, ~box)
            elif k in INBAR: rows[t][k]['shiftPxOfTheWholeOutline'] = rows[t][k]['shiftPx']; rows[t][k]['shiftPxInsideTheBoxes'] = shift(m0, m1, box); rows[t][k]['barPxInsideTheBoxes'] = INBAR[k]; rows[t][k]['shiftPx'] = shift(m0, m1, ~box)
    if BASE:
        q0, q1 = masks(BASE, t); box = inside(a0.shape) if BOXES else None
        for k, (m0, m1) in (('allTheSkinAgainstTheMouthsParts', (q0, a1)), ('theSkinBeforeTheLine', (q1, b1))):
            rows[t][k]['againstTheBaseInHand'] = {'shiftPxOfTheWholeOutline': shift(m0, m1), 'pxThatDiffer': int((m0 ^ m1).sum()), **({'shiftPxOutsideTheBoxes': shift(m0, m1, ~box), 'shiftPxInsideTheBoxes': shift(m0, m1, box)} if BOXES else {}), 'bar': 'none: printed beside the line against the pair before'}
    for k, v in rows[t].items():
        if v['shiftPx'] is None or v['shiftPx'] > BAR: over.append('%s %s: %s px against %s' % (t, k, v['shiftPx'], BAR))
        if 'barPxInsideTheBoxes' in v and (v['shiftPxInsideTheBoxes'] is None or v['shiftPxInsideTheBoxes'] > v['barPxInsideTheBoxes']): over.append('%s %s inside the boxes: %s px against %s' % (t, k, v['shiftPxInsideTheBoxes'], v['barPxInsideTheBoxes']))
rec = {'what': __doc__.split('\n', 2)[2].strip().replace('\n', ' '), 'commit': commit, 'changes': 'zero +changes' if str(changes) == '0' else '%s +changes' % changes, 'headMirrored': False, 'cutPx': CUT0, 'barPx': BAR, **({'theBarIsReadOutsideTheseBoxesPx': BOXES0} if BOXES0 else {}), **({'theCutAndTheBoxesCutAgainByTheFacesOwnPlaceOnTheStillOfThePairBefore': {'why': "lead's B3669 (1); face_place.py; cutPx and the boxes above are as laid on the first still, these are the ones read", 'firstPlaces': FP.FIRST, **ASCUT}} if BYFACE else {}), **({'barsPxInsideTheBoxesByOutline': INBAR} if INBAR is not None else {}),
       **({'theBandOnTheStillOfThePairBeforeCountedIntoTheFirstOutlinesOpening': {'why': "lead's B3730 (2); band_px.py; the first outline's pxOfTheOpeningBeforeAndAfter and pxThatDiffer are counted with it", **BANDPX}} if BAND else {}), 'laugh': os.environ.get('OUTLINE_LAUGH_SAYS') or 'starts at tick 1,200, the still stands 60 ticks on; a blink of 0.053 stands in it (eyeBlinkLeft and Right 0.0534, read from the head on the page of heads\' b09bcdfe5)', **({'theBaseInHandsWork': BASE} if BASE else {}), 'rows': rows, 'notMet': over}
json.dump(rec, open(outp, 'w'), indent=1)
print('outline_px:', 'NOT MET: ' + '; '.join(over) if over else 'MET', {t: {k: [v['shiftPx']] + ([v['shiftPxInsideTheBoxes']] if 'shiftPxInsideTheBoxes' in v else []) for k, v in rows[t].items()} for t in rows}, {t: {k: v['againstTheBaseInHand']['shiftPxOfTheWholeOutline'] for k, v in rows[t].items()} for t in rows} if BASE else '')
