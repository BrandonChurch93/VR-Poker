"""Two rows for a hairline read from stills of one frame (B1823 (5), Vince): the saw edge of the skin's top and the dark px in the hairline's band, a head's still
against Brandon's file's still of the same camera and pose. A reading; nothing is made.

  python3 -B skin_top_rows.py --his his.png --stills bound=bound.png[,name=still.png...] --box x0,y0,x1,y1 --json out.json
        [--run 3] [--jump 2] [--band 17] [--dark 12] [--skinLum 105] [--skinRed 150] [--marks out.jpg]

Lum = 0.299 r + 0.587 g + 0.114 b on the still's own 8-bit values. A SKIN PX: lum over --skinLum and red over --skinRed (the reader mo2's rule, his mail of 2:42 PM MT).
THE SKIN'S TOP of a column of --box: the first y from the box's top where --run px running downward are skin (mo2 took 8 px running on stills of 9.6 degrees
upright; 3 px is that scaled to 26.3 degrees: tan 4.8 / tan 13.15 = 0.36). A column with no such y has no top and is left out (counted).
THE SAW EDGE: the JUMPS are the changes of the skin's top between two neighbour columns that both have one; counted: jumps of --jump px or more (mo2 counted 6 px or
more at 9.6 degrees: 2.2 px at 26.3), and of twice and four times that beside it. THE ROW: no more such jumps than Brandon's file has in the same columns.
THE HAIRLINE'S BAND of a still: in every column with a top, the --band px straight above the top (the reader ka7's wedge boxes were 47 px high at 9.6 degrees: 17 px).
A DARK PX: lum under --dark. THE WEDGES' COUNT: the dark px of the still's own band at which Brandon's still, at the same px, is NOT dark (what the still
shows dark beyond what his file shows there). THE ROW: 0. Told beside: the still's band's dark px in all, his file's own band's dark px, the dark px of the
still's band that lie on his file's skin (under his skin's top), and the mean step of lum between neighbour columns in each band (stripes read high, a flat band low).
--marks: the first named still with its skin's top drawn green, his top blue, the wedges' count's px magenta, at twice the size.
"""
import os, json, argparse, hashlib
import numpy as np
from PIL import Image

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--his', required=True); ap.add_argument('--stills', required=True); ap.add_argument('--box', required=True); ap.add_argument('--json'); ap.add_argument('--run', type=int, default=3); ap.add_argument('--jump', type=int, default=2)
    ap.add_argument('--band', type=int, default=17); ap.add_argument('--dark', type=float, default=12.0); ap.add_argument('--skinLum', type=float, default=105.0); ap.add_argument('--skinRed', type=float, default=150.0); ap.add_argument('--marks')
    a = ap.parse_args(); x0, y0, x1, y1 = [int(v) for v in a.box.split(',')]
    def rd(p):
        full = np.asarray(Image.open(p).convert('RGB')).astype(np.float64); im = full[y0:y1, x0:x1]; Y = im @ np.array([0.299, 0.587, 0.114]); skin = (Y > a.skinLum) & (im[..., 0] > a.skinRed); H, W = skin.shape
        run = np.ones((H - a.run + 1, W), bool)
        for k in range(a.run): run &= skin[k:H - a.run + 1 + k]
        top = np.where(run.any(0), run.argmax(0), -1); rec = p + '.record.json'; r = json.load(open(rec)) if os.path.exists(rec) else {}
        band = np.zeros((H, W), bool)
        for x in np.nonzero(top >= 0)[0]: band[max(top[x] - a.band, 0):top[x], x] = True
        return {'im': im, 'Y': Y, 'top': top, 'band': band, 'dark': Y < a.dark, 'rec': {'still': os.path.basename(p), 'stillSha256': hashlib.sha256(open(p, 'rb').read()).hexdigest(), 'record': {k: (r[k] if k != 'head' else {q: r[k][q] for q in ('file', 'sha256', 'bytes') if q in r[k]}) for k in ('head', 'checkout', 'view', 'camera') if k in r}}}
    def jumps(top, cols):
        ok = (top[:-1] >= 0) & (top[1:] >= 0) & cols[:-1] & cols[1:]; d = np.abs(np.diff(top))[ok]; return {'pairsOfColumns': int(ok.sum()), 'jumpsOf%dPxOrMore' % a.jump: int((d >= a.jump).sum()), 'jumpsOf%dPxOrMore' % (2 * a.jump): int((d >= 2 * a.jump).sum()), 'jumpsOf%dPxOrMore' % (4 * a.jump): int((d >= 4 * a.jump).sum()), 'largestJumpPx': int(d.max()) if len(d) else 0}
    def step(S):
        both = S['band'][:, :-1] & S['band'][:, 1:]; return round(float(np.abs(np.diff(S['Y'], axis=1))[both].mean()), 2) if both.any() else None
    h = rd(a.his); key = 'jumpsOf%dPxOrMore' % a.jump
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/skin_top_rows.py', 'box_x0_y0_x1_y1': [x0, y0, x1, y1], 'skinPx': 'lum over %g and red over %g' % (a.skinLum, a.skinRed), 'runPx': a.run, 'jumpPx': a.jump, 'bandPx': a.band, 'darkUnderLum': a.dark, 'his': {**h['rec'], 'columnsWithNoTop': int((h['top'] < 0).sum()), 'bandPx': int(h['band'].sum()), 'darkPxInItsOwnBand': int((h['band'] & h['dark']).sum()), 'meanStepOfLumBetweenColumnsInTheBand': step(h)}, 'kinds': {}}
    for i, kv in enumerate(a.stills.split(',')):
        n, p = kv.split('='); s = rd(p); cols = (s['top'] >= 0) & (h['top'] >= 0); jh = jumps(h['top'], cols); js = jumps(s['top'], cols); wedge = s['band'] & s['dark'] & ~h['dark']; yy = np.arange(s['band'].shape[0])[:, None]; onHisSkin = s['band'] & s['dark'] & (h['top'][None, :] >= 0) & (yy >= h['top'][None, :])
        out['kinds'][n] = {**s['rec'], 'columnsWithNoTop': int((s['top'] < 0).sum()), 'columnsRead_bothHaveATop': int(cols.sum()), 'sawEdge': {'his': jh, 'this': js, 'rowMet': bool(js[key] <= jh[key])},
                           'wedges': {'bandPx': int(s['band'].sum()), 'darkPxInItsOwnBand': int((s['band'] & s['dark']).sum()), 'darkPxWhereHisIsNotDark_theCount': int(wedge.sum()), 'darkPxOnHisSkin': int(onHisSkin.sum()), 'meanStepOfLumBetweenColumnsInTheBand': step(s), 'rowMet': bool(wedge.sum() == 0)},
                           'topMinusHisTopPx_mean_middle_p95abs': [round(float((s['top'] - h['top'])[cols].mean()), 2), float(np.median((s['top'] - h['top'])[cols])), float(np.percentile(np.abs((s['top'] - h['top'])[cols]), 95))] if cols.any() else None}
        print(n, '| saw edge: jumps of', a.jump, 'px or more: his', jh[key], 'this', js[key], 'met', js[key] <= jh[key], '| wedges: dark px in its band', int((s['band'] & s['dark']).sum()), 'of', int(s['band'].sum()), '; where his is not dark', int(wedge.sum()), '; on his skin', int(onHisSkin.sum()), '; his own band dark', out['his']['darkPxInItsOwnBand'], 'of', out['his']['bandPx'], '| met', bool(wedge.sum() == 0))
        if a.marks and i == 0:
            m = s['im'].copy().astype(np.uint8); m[wedge] = (255, 0, 255)
            for x in range(m.shape[1]):
                if s['top'][x] >= 0: m[s['top'][x], x] = (0, 255, 0)
                if h['top'][x] >= 0: m[h['top'][x], x] = (0, 0, 255)
            Image.fromarray(m).resize((m.shape[1] * 2, m.shape[0] * 2), Image.NEAREST).save(a.marks, quality=92)
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
