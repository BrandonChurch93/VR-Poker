#!/bin/bash
# writes the three draws of rough_lid_probe_three_draws.sh down with lid_specks_page.py (the row's own tool) and adds what was
# read before (the reading of fa1c1f2c on a7e0ab51) under readAgain. Nothing is drawn here.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/probe; cd $T || exit 1
python3 -B - <<'PY' > $R/before.json
import json; r = json.load(open('lid_specks_on_the_page.json'))
print(json.dumps(dict(headSha256=r['headSha256'], checkout=r['checkout']['commit'], totals=r['threeDraws']['totals'], standingInTwoDrawsOfThree=r['standingInTwoDrawsOfThree']['total'])))
PY
python3 -B lid_specks_page.py --probe-json $R/P1.json --more-draws $R/P2.json,$R/P3.json --probe /tmp/w/j2/tools/donnie-lid-probe.mjs --probe-commit e28cb2754b3f8a498796a5831259277569f64c5e --root /tmp/w/j2 --out lid_specks_on_the_page.json | cut -c1-400
python3 -B - <<'PY'
import json; R = '/dev/shm/rr3/probe'; d = json.load(open('lid_specks_on_the_page.json')); b = json.load(open(R + '/before.json'))
d['readAgain'] = dict(says="the second builder's machine, Dec 8: the page's builder's probe three times, one draw after another, on the rough of the pair in hand on the scratch page tree named under checkout (never pushed: 2e3f4fe7 with the pair of a6d55268, 0 changed files). Before: the reading named under before.", before=b)
json.dump(d, open('lid_specks_on_the_page.json', 'w'), indent=1); print(json.dumps(d['readAgain']['before'])[:300])
PY
rm -rf __pycache__
