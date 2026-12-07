"""pupil_row.py: the round black middle of the eye on the page, written down for the head's test (no render; PIL, numpy, the light's reader).

    python3 pupil_row.py --tier rough --mark-report MK.rough.json --look NAMED.png,MARKED.png --cards MARKED.png \\
                         --tier film  --mark-report MK.film.json  --look NAMED.png,MARKED.png --cards MARKED.png \\
                         --reader /tmp/read_eye_ring.py --out pupil_on_the_page.json

By tier (the lead's B1803 (4)):
  look   two stills of ring_still.mjs with the seat's flags (the seat at 3x, Donnie's look held on the player's eyes at the seat, the page's
         own eye shapes): NAMED with the head file, MARKED with pupil_mark.py's marked copy of that head file, same camera;
  cards  one still of seat_pair.mjs --page-eye-look with the marked copy (the page's frame 33, the look at the cards, the page's own eye shapes).
MK.json is pupil_mark.py mark's report: it ties the marked copy's sha256 to the head file's. The look's stills and the cards' still may be drawn in different checkouts
(the tier's `checkout` is the look's; `cards.checkout` is the cards' own). Each still has its record beside it; the tool stops
if a record's head file is not the one MK.json names, if a still was drawn with changed files, or if NAMED and MARKED differ in camera.
What is written per tier and still, for each eye from the picture's left: the pupil's and the iris's pixels by the marked copy (pupil_mark.py
read's rule), the pupil's box and its width over its height, the pupil's share of the marked pixels; and for `look`, the light's builder's
reader (read_eye_ring.py, a copy; its sha256 is written) on the NAMED still inside the iris's box grown by 10 px: the pupil's L, the body's
(ring's) L and the step. The head's test (shapes.test.mjs) holds the bars and reads this file; it asks that the sha256 here is the head
file's own. What it does not say: how the eye looks.
"""
import argparse, json, subprocess, sys, os, hashlib
import numpy as np
def magenta(R, G, B, iris):
    """The px of a pupil marked magenta (pupil_mark.py mark --pupil magenta): R over 40, R and B each over twice G, B over a third of R and
    under one and a half times R, and joined through such px and the iris's px to a px of the iris's mark (the page holds other px of
    such colours away from the eyes; under a lid the mark is drawn dim and its B falls under 40 before its R does)."""
    from scipy import ndimage
    m = (R > 40) & (R > 2 * G) & (B > 2 * G) & (3 * B > R) & (3 * R > 2 * B); lab, _ = ndimage.label(m | iris, structure=np.ones((3, 3))); keep = np.unique(lab[iris])
    return m & np.isin(lab, keep[keep > 0])
from PIL import Image
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()

def eyes_of(still):
    c = np.asarray(Image.open(still).convert('RGB'), float); R, G, B = c[..., 0], c[..., 1], c[..., 2]
    iri = (B > 40) & (B > 2 * R) & (B > 2 * G); pup = ((G > 40) & (G > 2 * R) & (G > 2 * B)) | magenta(R, G, B, iri); cols = np.where((pup | iri).any(0))[0]; out = []
    if not len(cols): return out
    gaps = np.diff(cols); cut = int(cols[int(np.argmax(gaps))]) + 1 if len(gaps) and gaps.max() > 8 else None
    for (s, e) in ([(0, cut), (cut, c.shape[1])] if cut else [(0, c.shape[1])]):
        row = {}
        for nm, m in (('pupil', pup[:, s:e]), ('iris', iri[:, s:e])):
            ys, xs = np.where(m); row[nm + 'Px'] = int(m.sum()); row[nm + 'Box'] = [int(xs.min()) + s, int(ys.min()), int(xs.max()) + s, int(ys.max())] if len(ys) else None
        b = row['pupilBox']; row['pupilWidthOverHeight'] = round((b[2] - b[0] + 1) / (b[3] - b[1] + 1), 3) if b else None
        row['pupilShareOfTheMarkedPx'] = round(row['pupilPx'] / max(row['pupilPx'] + row['irisPx'], 1), 3); out.append(row)
    return out

def rec(still):
    r = json.load(open(still + '.record.json')); co = r['checkout']; d = co.get('filesThatDifferFromTheCommit', 0)
    assert d in (0, []), 'drawn with changed files: ' + still
    return r

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--tier', action='append'); ap.add_argument('--mark-report', action='append'); ap.add_argument('--look', action='append')
    ap.add_argument('--cards', action='append'); ap.add_argument('--reader', required=True); ap.add_argument('--out', required=True); ap.add_argument('--keep-other-tiers', action='store_true', help='tiers not given keep their reading in --out, if it was made with this same reader'); a = ap.parse_args()
    out = dict(tool='pipeline/heads/donnie/tripo/pupil_row.py', reader=dict(path='pipeline/look/read_eye_ring.py', sha256=sha(a.reader), asked='y0 y1 x0 x1 of the iris box grown by 10 px, --json'),
               marked='pipeline/heads/donnie/tripo/pupil_mark.py mark: pupil green, iris blue, a trial copy for counting', tiers={})
    if a.keep_other_tiers and os.path.exists(a.out):
        old = json.load(open(a.out)); assert old['reader']['sha256'] == out['reader']['sha256'], 'the reading that stands was made with another reader'
        out['tiers'] = {t: v for t, v in old['tiers'].items() if t not in a.tier}
    for tier, mk, look, cards in zip(a.tier, a.mark_report, a.look, a.cards):
        M = json.load(open(mk)); named, marked = look.split(','); rn, rm, rc = rec(named), rec(marked), rec(cards)
        assert rn['head']['sha256'] == M['readSha256'], 'the NAMED still is not of the head file the marked copy was made of'
        assert rm['head']['sha256'] == M['sha256'] and rc['head']['sha256'] == M['sha256'], 'a MARKED still is not of the marked copy'
        assert rn['camera'] == rm['camera'], 'NAMED and MARKED differ in camera'
        le = eyes_of(marked)
        for e in le:
            b = e['irisBox'] or e['pupilBox']; box = [max(b[1] - 10, 0), b[3] + 10, max(b[0] - 10, 0), b[2] + 10]
            p = subprocess.run([sys.executable, a.reader, named] + [str(v) for v in box] + ['--json'], capture_output=True, text=True)
            if p.returncode == 0: r = json.loads(p.stdout.strip().splitlines()[-1]); e['lightsReader'] = dict(boxY0Y1X0X1=box, pupilL=r['pupil_L'], bodyL=r['ring_lab'][0], step=r['dL_ring_minus_pupil'], radiusPx=r['radius_px'])
            else: e['lightsReader'] = dict(boxY0Y1X0X1=box, failed=p.stderr.strip()[-200:])
        out['tiers'][tier] = dict(headSha256=M['readSha256'], markedCopySha256=M['sha256'], checkout=rn['checkout']['commit'],
                                  look=dict(named=dict(still=os.path.basename(named), sha256=sha(named)), marked=dict(still=os.path.basename(marked), sha256=sha(marked)), camera=rn['camera'], state=rn.get('state'),
                                            eyeShapesThePageHadSet=rn.get('eyeShapesThePageHadSetAtTheStill'), eyesFromThePicturesLeft=le),
                                  cards=dict(marked=dict(still=os.path.basename(cards), sha256=sha(cards)), checkout=rc['checkout']['commit'], camera=rc['camera'], page=rc.get('page'),
                                             eyeShapesThePageHadSet=(rc.get('eyeballs') or {}).get('eyeShapesThePageHadSetAtThatFrame'), eyeShapesDrawn=(rc.get('eyeballs') or {}).get('eyeShapesTheStillWasDrawnWith'),
                                             eyesFromThePicturesLeft=eyes_of(cards)))
    json.dump(out, open(a.out, 'w'), indent=1)
    print(json.dumps({t: dict(look=[(e['pupilPx'], e['irisPx'], e['pupilWidthOverHeight'], e['lightsReader'].get('pupilL'), e['lightsReader'].get('step')) for e in v['look']['eyesFromThePicturesLeft']],
                              cards=[(e['pupilPx'], e['irisPx']) for e in v['cards']['eyesFromThePicturesLeft']]) for t, v in out['tiers'].items()}))

if __name__ == '__main__':
    main()
