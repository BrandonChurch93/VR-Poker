#!/usr/bin/env python3
"""pale_rim_at_the_hairs_foot.py: a READER (B2571 (6)): the hair's builder's row of the pale rim on the skin at the front edge of the
hair's stem before the ear (his Report 155; his tools at his commit 757c94cdc042a1a1103624a1a8fe0db46c062b5c on agent/head-donnie-hair,
copied into from_the_hairs_builder/), run on stills of this folder's head file and of Brandon's file in the head's frame, per drawer.

    python3 pale_rim_at_the_hairs_foot.py --draws "ss:LITDIR:GREYDIR;gl:LITDIR:GREYDIR" [--tier rough] [--name file] --out r.json

Each DIR holds his.TIER.x3.rest.rest.png and NAME.TIER.x3.rest.rest.png with their .record.json, drawn by
from_the_hairs_builder/game_three_views.mjs (--views rest:0:0 --cams x3:26.3:0.698:1.320:0.041, 1920x1080, --his HIS --hisShader):
LITDIR as the page lights and paints them, GREYDIR with --paint grey (every colour picture one mid grey, so a lum is the light's and
the normals' alone). The row is from_the_hairs_builder/stem_1x_rows.py --box 1190,730,1280,790 --near 1,3 --far 4,8 --footWithin 3
with each still given as name=grey.png@lit.png: the hair's and the skin's px and the edges are the lit still's, every lum told is the
grey still's at the same px. STF, the front rim: on the lines where the px 4 to 8 out to the left of the hair's front edge are all
skin, the mean lum of the px 1 to 3 out less the mean lum of the px 4 to 8 out. This reader counts nothing in a picture itself: it
runs his tool as it stands and writes beside its numbers what each still's record says (head file's sha256, the page's commit, the
drawer, the camera) and this checkout's commit. It sets no bar; the row in shapes.test.mjs holds the bar.
What it cannot say: how the rim looks, what another camera, turn or face shows, or which of shape and picture makes a lum.
"""
import sys, os, json, argparse, subprocess, hashlib, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROW = os.path.join(HERE, 'from_the_hairs_builder', 'stem_1x_rows.py')
sha = lambda f: hashlib.sha256(open(f, 'rb').read()).hexdigest()
def rec(png):
    r = json.load(open(png + '.record.json')); c = r.get('camera') or {}
    return dict(tool=r.get('tool'), drawer=r.get('drawer'), pagesCommit=r['checkout']['commit'], pagesFilesThatDifferFromTheCommit=r['checkout']['filesThatDifferFromTheCommit'],
                headSha256=r['head']['sha256'], headBytes=r['head']['bytes'], format=r.get('format'), cameraPlaceM=c.get('placeM'), cameraAimM=c.get('aimM'), fovDeg=c.get('fovDeg'),
                painted=(r.get('asDrawn') or {}).get('painted', {}).get('how') if (r.get('asDrawn') or {}).get('painted') else None, lookJsonSha256=r.get('lookJsonSha256'), pageErrors=r.get('pageErrors'), stillSha256=sha(png))
if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('--draws', required=True); ap.add_argument('--tier', default='rough'); ap.add_argument('--name', default='file'); ap.add_argument('--out', required=True)
    a = ap.parse_args(); git = lambda *c: subprocess.check_output(('git',) + c, cwd=HERE).decode().strip()
    doc = dict(tool='pipeline/heads/donnie/tripo/pale_rim_at_the_hairs_foot.py', rowTool=dict(file='pipeline/heads/donnie/tripo/from_the_hairs_builder/stem_1x_rows.py', sha256=sha(ROW)),
               rowAsked='--box 1190,730,1280,790 --near 1,3 --far 4,8 --footWithin 3', checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').splitlines() if l.strip()])), tier=a.tier, drawers={})
    for d in a.draws.split(';'):
        drawer, lit, grey = d.split(':'); st = []; out = {}
        for n in ('his', a.name):
            f = '%s.%s.x3.rest.rest.png' % (n, a.tier); st.append('%s=%s@%s' % (n, os.path.join(grey, f), os.path.join(lit, f)))
            out[n] = dict(lit=rec(os.path.join(lit, f)), grey=rec(os.path.join(grey, f)))
        t = tempfile.mktemp(suffix='.json')
        subprocess.check_output([sys.executable, '-B', ROW, '--stills', ','.join(st), '--box', '1190,730,1280,790', '--near', '1,3', '--far', '4,8', '--footWithin', '3', '--json', t])
        r = json.load(open(t)); os.remove(t)
        for n in out:
            s = r['stills'][n]; out[n].update(STF=s['STF'], STB=s['STB'], STN=s['STN'], STL=s['STL'])
            assert out[n]['lit']['drawer'] == out[n]['grey']['drawer'] == {'ss': 'swiftshader', 'gl': 'gl'}[drawer], (drawer, out[n]['lit']['drawer'])
            assert out[n]['grey']['painted'] == 'grey' and out[n]['lit']['painted'] is None
        doc['drawers'][drawer] = out
        print('%s: his file (sha256 %s) rim less skin %+.2f on %d lines | %s (sha256 %s) %+.2f on %d lines' % (drawer, out['his']['lit']['headSha256'][:8], out['his']['STF']['rimLessSkin_mean'], out['his']['STF']['linesRead'],
              a.name, out[a.name]['lit']['headSha256'][:8], out[a.name]['STF']['rimLessSkin_mean'], out[a.name]['STF']['linesRead']))
    json.dump(doc, open(a.out, 'w'), indent=1)
