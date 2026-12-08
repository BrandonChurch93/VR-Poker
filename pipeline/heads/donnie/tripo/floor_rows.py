#!/usr/bin/env python3
"""floor_rows.py: the near eye's numbers of each still of seat_men.mjs, one row a still (pipeline/heads/donnie/tripo; B1575). No score.

   python3 floor_rows.py --dir DIR [--dir DIR2 ...] [--dark 50] --report rows.json

   For each NAME.png with NAME.noballs.png and NAME.png.record.json in a DIR: eye_seen.py reads the openings (the px where the still with
   and without the eyeballs differ by over 8 levels) and the dark in them (luminance under --dark). The NEAR eye is the one of the
   record's two balls that stands nearer the seat; its opening is the piece of the opening whose box's middle lies within 60 px of where
   that ball's middle falls in the picture (none: 0 px open). A row: the opening's px, its tallest column in px, the dark's px and share,
   and the not-dark px above the disc's body (eye_seen.py: the dark's largest joined piece, the columns where it is at least half as tall
   as at its tallest; sum, and the most in one column). The same for the far eye where it is seen.
"""
import argparse, glob, json, os, subprocess, sys, tempfile
ap = argparse.ArgumentParser(); ap.add_argument('--dir', action='append', required=True); ap.add_argument('--dark', type=float, default=50); ap.add_argument('--report'); a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__)); rows = []
for d in a.dir:
    for f in sorted(glob.glob(os.path.join(d, '*.png'))):
        if f.endswith('.noballs.png'): continue
        rec = json.load(open(f + '.record.json')); nb = f[:-4] + '.noballs.png'
        with tempfile.NamedTemporaryFile(suffix='.json') as t:
            p = subprocess.run([sys.executable, os.path.join(here, 'eye_seen.py'), '--ours', f, '--noballs', nb, '--his', f, '--dark', str(a.dark), '--report', t.name], capture_output=True, text=True)
            eyes = json.load(open(t.name))['eyes'] if p.returncode == 0 and os.path.getsize(t.name) else []
        balls = sorted(rec['ballsSeen'].items(), key=lambda kv: kv[1]['fromTheSeatM']); row = {'still': os.path.basename(f), 'man': rec['man'], 'tier': rec['tier'], 'frame': rec['frame'], 'cell': rec['cell']['name'], 'lidFloorCap': rec['cell']['lidFloorCap'], 'commit': rec['commitLabel'], 'headSha256': rec['head']['sha256'],
               'thePageSet': {k: rec['eyeShapesThePageSet'].get(k, 0) for k in ('eyeBlinkLeft', 'eyeBlinkRight', 'eyeLookDownLeft', 'eyeLookDownRight')}, 'eyeBlinkDrawn': rec['eyeBlinkDrawn'], 'headMountPitchDownDeg': rec['headMountPitchDownDeg']}
        for which, (name, b) in zip(('nearEye', 'farEye'), balls):
            best = None
            for e in eyes:
                x0, y0, x1, y1 = e['box']; dist = ((0.5 * (x0 + x1) - b['px'][0]) ** 2 + (0.5 * (y0 + y1) - b['px'][1]) ** 2) ** 0.5
                if dist <= 60 and (best is None or dist < best[0]): best = (dist, e)
            if best is None: row[which] = {'ball': name, 'ballPx': b['px'], 'openPx': 0, 'tallPx': 0, 'darkPx': 0, 'darkShare': None, 'whiteAboveTheDiscPx': 0, 'whiteAboveTheDiscMostInOneColumnPx': 0}
            else:
                e = best[1]; ab = e['ours']['aboveTheDiscsBody']
                row[which] = {'ball': name, 'ballPx': b['px'], 'box': e['box'], 'openPx': e['openingPx'], 'tallPx': e['tallestColumnPx'], 'widePx': e['widestRowPx'], 'darkPx': e['ours']['darkPx'], 'darkShare': e['ours']['darkShare'], 'whiteAboveTheDiscPx': ab['notDarkPxAbove'], 'whiteAboveTheDiscMostInOneColumnPx': ab['mostInOneColumnPx'], 'restsMeanLuminance': e['ours'].get('restsMeanLuminance')}
        rows.append(row); n = row['nearEye']; print(row['man'], row['tier'], row['cell'], 'blink drawn', row['eyeBlinkDrawn'].get('eyeBlinkLeft'), '| near', n['ball'], 'open', n['openPx'], 'tall', n['tallPx'], 'dark', n['darkPx'], n['darkShare'], 'white above', n['whiteAboveTheDiscPx'], n['whiteAboveTheDiscMostInOneColumnPx'], '| far open', row['farEye']['openPx'], 'tall', row['farEye']['tallPx'])
if a.report: json.dump({'tool': 'pipeline/heads/donnie/tripo/floor_rows.py', 'darkIsLuminanceUnder': a.dark, 'rows': rows}, open(a.report, 'w'), indent=1)
