#!/bin/bash
# thru.sh <tier> <trial.glb> [ticks]: a reckoning: the landed pose with the trial head's points carried into it (posed_trial.py), then iddraw.py's names in the two
# corner boxes: px whose nearest triangle is no part of the head or teeth (another draw, or none) would be a see-through at the corner.
T=$1; G=$2; shift 2; cd /tmp/far
for t in ${@:-71 100}; do
  if [ $T = film ]; then B=/tmp/hd/g1.film.glb; D=/tmp/far/my/landedfilm/pose$t/plain; [ $t = 125 ] && D=/tmp/far/my/treefilm/pose125/plain; else B=/tmp/hd/c2.rough.glb; D=/tmp/far/my/landedrough/pose$t/plain; fi
  O=/tmp/far/thru.$$.json; python3 -B posed_trial.py $D/$T.pose.json $B $G $O > /dev/null
  python3 -B - $D/$T.pose.json $O /tmp/far/thru.$$.pose.json <<'PY'
import sys, json
J = json.load(open(sys.argv[1])); O = json.load(open(sys.argv[2])); by = {m['name']: m for m in (O['meshes'] if isinstance(O, dict) else O)}
for m in J['pose']:
    if m['name'] in by: m['world'], m['index'] = by[m['name']]['world'], by[m['name']]['index']; m['part'] = by[m['name']]['part'] if by[m['name']]['part'] is not None else m.get('part')
json.dump(J, open(sys.argv[3], 'w'))
PY
  python3 -B iddraw.py /tmp/far/thru.$$.pose.json $D/donnie_${T}_cam13.3.png /tmp/far/thru.$$ $T $t | rg -v "picture" | sed -E 's/; the game.s still there.*//' | cut -c1-200; rm -f /tmp/far/thru.$$.*
done
