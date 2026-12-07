#!/usr/bin/env python3
"""pale_rim_line_by_line.py: a READER (B2660 (1)): the pale rim at the hair's front edge before the ear, line by line of the picture, so
that its lum near the edge, the far skin's lum and the line's steps along the edge are each told apart, for his file and for a head file.

    python3 pale_rim_line_by_line.py --draws "ss:LITDIR:GREYDIR;gl:LITDIR:GREYDIR" [--tier rough] [--name file] --out r.json

The stills, the box (1190,730,1280,790), the hair's px (lum under 60 in the lit still), the skin's px (red over 110, red less blue over
30, green over 90 in the lit still) and the front edge of each line (the first hair px from the left with 2 more hair px behind it) are
those of from_the_hairs_builder/stem_1x_rows.py, written again here because his tool tells only means; this reader stops if its lines
read are not his tool's count (pale_rim_at_the_hairs_foot.py's json is not read; his tool is run again on the same stills).
Every lum is the grey still's (every colour picture one mid grey). On each line where the px 4 to 8 out to the left of the edge are
all skin:  rim1, rim2, rim3 = the lum 1, 2 and 3 px out;  far = the mean lum 4 to 8 px out;  line = mean(rim1..3) less far.
Told per drawer and per head: the mean of rim1, rim2, rim3 and far over the lines; the lines read; THE LINES THAT CARRY THE PALE LINE
(line at least half of his file's mean line on the same drawer) and their share of HIS lines read; THE STEP (the mean over neighbouring
read lines, y and y+1, of the absolute change of line); the px out (1 to 6) of the brightest px of each line and how many lines have
it at each px out; and, from his tool, the columns read under the foot (STB) and the foot's line.
It sets no bar; the rows in shapes.test.mjs hold the bars. What it cannot say: how the rim looks, what another camera, turn or face
shows, or whether a lum is the shape's, the normal picture's, a cast shadow's or the lamp's.
"""
import sys, os, json, argparse, subprocess, hashlib, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROW = os.path.join(HERE, 'from_the_hairs_builder', 'stem_1x_rows.py'); BOX = (1190, 730, 1280, 790)
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest(); W = np.array([0.2126, 0.7152, 0.0722])
def lines(lit, grey):
    im = np.asarray(Image.open(lit).convert('RGB')).astype(float); L = im @ W; G = np.asarray(Image.open(grey).convert('RGB')).astype(float) @ W
    hair = L < 60; skin = (im[..., 0] > 110) & (im[..., 0] - im[..., 2] > 30) & (im[..., 1] > 90); x0, y0, x1, y1 = BOX; out = []
    for y in range(y0, y1):
        h = hair[y, x0:x1]; run = h[:-2] & h[1:-1] & h[2:]; ix = np.nonzero(run)[0]
        if not len(ix): continue
        xf = x0 + int(ix[0])
        if xf - 8 >= 0 and skin[y, xf - 8:xf - 3].all():
            out.append(dict(y=y, edgeX=xf, rim=[float(G[y, xf - k]) for k in (1, 2, 3)], far=float(G[y, xf - 8:xf - 3].mean()), brightestPxOut=1 + int(np.argmax([G[y, xf - k] for k in range(1, 7)]))))
    for l in out: l['line'] = float(np.mean(l['rim'])) - l['far']
    return out
def tell(ls, hisMeanLine, hisLines):
    r2 = lambda v: round(float(v), 2); by = {l['y']: l['line'] for l in ls}; st = [abs(by[y + 1] - by[y]) for y in by if y + 1 in by]
    carry = [l for l in ls if l['line'] >= 0.5 * hisMeanLine]
    return dict(linesRead=len(ls), rimLumAtPx1Out_mean=r2(np.mean([l['rim'][0] for l in ls])), rimLumAtPx2Out_mean=r2(np.mean([l['rim'][1] for l in ls])), rimLumAtPx3Out_mean=r2(np.mean([l['rim'][2] for l in ls])),
                farSkinLumPx4To8Out_mean=r2(np.mean([l['far'] for l in ls])), line_mean=r2(np.mean([l['line'] for l in ls])), linesThatCarryThePaleLine=len(carry), theirShareOfHisLinesRead=round(len(carry) / hisLines, 4),
                step_meanAbsChangeOfLineBetweenNeighbouringLines=r2(np.mean(st)) if st else None, neighbouringPairsRead=len(st), linesByPxOutOfTheirBrightestPx={str(k): sum(1 for l in ls if l['brightestPxOut'] == k) for k in range(1, 7)},
                byLine=[dict(y=l['y'], edgeX=l['edgeX'], rim=[r2(v) for v in l['rim']], far=r2(l['far']), line=r2(l['line']), brightestPxOut=l['brightestPxOut']) for l in ls])
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--tier', default='rough'); ap.add_argument('--name', default='file'); ap.add_argument('--out', required=True)
    a = ap.parse_args(); git = lambda *c: subprocess.check_output(('git',) + c, cwd=HERE).decode().strip()
    doc = dict(tool='pipeline/heads/donnie/tripo/pale_rim_line_by_line.py', box=list(BOX), checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])), tier=a.tier, drawers={})
    for d in a.draws.split(';'):
        drawer, lit, grey = d.split(':'); f = lambda n, D: os.path.join(D, '%s.%s.x3.rest.rest.png' % (n, a.tier)); rec = lambda p: json.load(open(p + '.record.json'))
        t = tempfile.mktemp(suffix='.json')
        subprocess.check_output([sys.executable, '-B', ROW, '--stills', ','.join('%s=%s@%s' % (n, f(n, grey), f(n, lit)) for n in ('his', a.name)), '--box', '%d,%d,%d,%d' % BOX, '--near', '1,3', '--far', '4,8', '--footWithin', '3', '--json', t])
        his_tool = json.load(open(t))['stills']; os.remove(t); L = {n: lines(f(n, lit), f(n, grey)) for n in ('his', a.name)}; hm = float(np.mean([l['line'] for l in L['his']])); out = {}
        for n in ('his', a.name):
            assert len(L[n]) == his_tool[n]['STF']['linesRead'], (n, len(L[n]), his_tool[n]['STF']['linesRead'])
            assert abs(float(np.mean([l['line'] for l in L[n]])) - his_tool[n]['STF']['rimLessSkin_mean']) < 0.02
            rl, rg = rec(f(n, lit)), rec(f(n, grey)); assert rl['drawer'] == rg['drawer'] == {'ss': 'swiftshader', 'gl': 'gl'}[drawer] and rl['head']['sha256'] == rg['head']['sha256']
            out[n] = dict(headSha256=rl['head']['sha256'], headBytes=rl['head']['bytes'], pagesCommit=rl['checkout']['commit'], pagesFilesThatDifferFromTheCommit=rl['checkout']['filesThatDifferFromTheCommit'] + rg['checkout']['filesThatDifferFromTheCommit'],
                          fovDeg=(rl.get('camera') or {}).get('fovDeg'), greyPainted=((rg.get('asDrawn') or {}).get('painted') or {}).get('how'), pageErrors=(rl.get('pageErrors') or []) + (rg.get('pageErrors') or []), litStillSha256=sha(f(n, lit)), greyStillSha256=sha(f(n, grey)),
                          columnsReadUnderTheFoot=his_tool[n]['STB']['columnsRead'], footsLineY=his_tool[n]['STN']['footsLineY'], **tell(L[n], hm, len(L['his'])))
        doc['drawers'][drawer] = out
        for n in out:
            o = out[n]; print(drawer, n, o['headSha256'][:8], '| px 1,2,3 out', o['rimLumAtPx1Out_mean'], o['rimLumAtPx2Out_mean'], o['rimLumAtPx3Out_mean'], '| far', o['farSkinLumPx4To8Out_mean'], '| lines', o['linesRead'], 'carry', o['linesThatCarryThePaleLine'], o['theirShareOfHisLinesRead'],
                             '| step', o['step_meanAbsChangeOfLineBetweenNeighbouringLines'], '| brightest at', o['linesByPxOutOfTheirBrightestPx'], '| foot cols', o['columnsReadUnderTheFoot'], 'footY', o['footsLineY'])
    json.dump(doc, open(a.out, 'w'), indent=1)
