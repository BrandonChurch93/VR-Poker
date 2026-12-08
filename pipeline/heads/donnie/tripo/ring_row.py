"""ring_row.py: the iris ring's reading on the page, written down for the head's test (no render; it runs the light's builder's reader).

    python3 ring_row.py rough=STILL.png film=STILL.png --reader /tmp/read_eye_ring.py --out eye_ring_on_the_page.json

Each STILL.png is ring_still.mjs's (the light's builder's closeup, 640 x 640, the upright angle 6.0 degrees) and has its STILL.png.record.json
beside it, which names the head file's sha256, the checkout and the camera. The reader is the light's builder's pipeline/look/read_eye_ring.py
(origin/agent/b1515-hair-and-sal, ff7d6d88a), run from a copy with `--man donnie --json`; its sha256 goes into the file. What is written per
tier: the head file's sha256, the still's sha256, the checkout, the ring's L, the pupil's L, the step (ring less pupil), the ring's pixels the
reader counted. The head's test (shapes.test.mjs) holds the bar and reads this file; it also asks that the sha256 here is the head file's own,
so a head file that changes without a new still fails the row.
--box-on-the-eye TIER=y0,y1,x0,x1 runs the same reader once more with that box in place of its own and writes it beside the first reading
(withABoxLaidOnTheEyeAgainstNoBar); the row reads the first.
"""
import argparse, json, os, subprocess, sys, hashlib

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('stills', nargs='+'); ap.add_argument('--reader', required=True); ap.add_argument('--out', required=True); ap.add_argument('--box-on-the-eye', default='', help='TIER=y0,y1,x0,x1[;...]: the same reader once more with this box in place of its own, written beside the first reading, against no bar'); ap.add_argument('--keep-other-tiers', action='store_true', help='tiers not given keep their reading in --out, if it was made with this same reader'); a = ap.parse_args()
    sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
    out = dict(tool='pipeline/heads/donnie/tripo/ring_row.py', reader=dict(path='pipeline/look/read_eye_ring.py', of='origin/agent/b1515-hair-and-sal ff7d6d88ad1f72167afc6246d93afe8d8af14668', sha256=sha(a.reader), asked='--man donnie --json'), tiers={})
    if a.keep_other_tiers and os.path.exists(a.out):
        old = json.load(open(a.out)); assert old['reader']['sha256'] == out['reader']['sha256'], 'the reading that stands was made with another reader'
        out['tiers'] = {t: v for t, v in old['tiers'].items() if t not in [x.split('=', 1)[0] for x in a.stills]}
    for spec in a.stills:
        tier, png = spec.split('=', 1); rec = json.load(open(png + '.record.json')); assert rec['tier'] == tier and rec['pngSha256'] == sha(png) and rec['checkout']['filesThatDifferFromTheCommit'] == 0
        r = json.loads(subprocess.run([sys.executable, a.reader, png, '--man', 'donnie', tier, '--json'], capture_output=True, text=True, check=True).stdout)
        out['tiers'][tier] = dict(headSha256=rec['head']['sha256'], stillSha256=rec['pngSha256'], checkout=rec['checkout']['commit'], lookJsonSha256=rec['lookJsonSha256'], camera=rec['camera'], state=rec['state'],
                                  ringL=r['ring_lab'][0], ringLab=r['ring_lab'], ringRgb=r['ring_rgb'], pupilL=r['pupil_L'], step=r['dL_ring_minus_pupil'], ringPx=r['ring_px'], radiusPx=r['radius_px'])
        for bx in [x for x in a.box_on_the_eye.split(';') if x.startswith(tier + '=')]:
            y0, y1, x0, x1 = bx.split('=', 1)[1].split(','); r2 = json.loads(subprocess.run([sys.executable, a.reader, png, y0, y1, x0, x1, tier, '--json'], capture_output=True, text=True, check=True).stdout)
            out['tiers'][tier]['withABoxLaidOnTheEyeAgainstNoBar'] = dict(why='the reader\'s own box for Donnie is fixed in the picture (y 140 to 240, x 145 to 265); when the page stands the head otherwise the iris leaves it and the reader reads a part of the disc', boxPxY0Y1X0X1=[int(y0), int(y1), int(x0), int(x1)],
                                                                         ringL=r2['ring_lab'][0], ringLab=r2['ring_lab'], ringRgb=r2['ring_rgb'], pupilL=r2['pupil_L'], step=r2['dL_ring_minus_pupil'], ringPx=r2['ring_px'], radiusPx=r2['radius_px'])
    json.dump(out, open(a.out, 'w'), indent=1); print(json.dumps({t: [v['ringL'], v['step'], v['ringPx']] for t, v in out['tiers'].items()}))

if __name__ == '__main__':
    main()
