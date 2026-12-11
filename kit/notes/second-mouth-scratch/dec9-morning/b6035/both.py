#!/usr/bin/env python3
"""SCRATCH both.py <label>=<folder of kept records> ... (B6035 (5)): the mended piece_before_skin.py (scratch commit e0c48f1b, /tmp/l33/tree/pipeline/mouth) run on
each kept record <tier>.pose.on.<tick>.json of a folder; per tick, side by side: the old rule's count and its near class (the skin's front under 50 mm behind), and the
count by what the page draws with its near class; the px the two near classes differ by. By files; no draw. Judges no look."""
import sys, json, glob, os, re, subprocess
T = '/tmp/l33/tree/pipeline/mouth/piece_before_skin.py'
for kv in sys.argv[1:]:
    lab, d = kv.split('=', 1)
    fs = sorted(glob.glob(os.path.join(d, '*.pose.on.*.json')), key=lambda f: int(re.findall(r'\.(\d+)\.json$', f)[0]))
    for f in fs:
        o = json.loads(subprocess.run(['python3', '-B', T, f], capture_output=True, text=True, check=True).stdout)
        near = [p for p in o['at'] if p['mm'] < 50]; nd = [p for p in near if not p['backBefore']]; gone = [f"{p['x']},{p['y']}" for p in near if p['backBefore']]
        print(f"{lab} {os.path.basename(f)}: read {o['read']} px; OLD RULE {o['px']} px, near class {len(near)}; BY WHAT THE PAGE DRAWS {o['drawn']['px']} px, near class {len(nd)}; in the old near class alone: {' '.join(gone) or 'none'}")
