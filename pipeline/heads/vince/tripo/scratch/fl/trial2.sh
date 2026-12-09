#!/bin/bash
# trial2.sh <name>: paints /tmp/vh/fl/<name>.{film,rough}.glb, draws the painted stills, counts the four boxes and the dark line (lit stills must be in /tmp/vh/fl/<name>/)
n=$1; cd /tmp/vh/fl; export PYTHONDONTWRITEBYTECODE=1
for t in film rough; do python3 -B /home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/lip_crest_paint.py $n.$t.glb /tmp/vh/fl/$n.$t.paint.glb >/dev/null; done
rm -rf ${n}_p; ./draw.sh film /tmp/vh/fl/$n.film.paint.glb ${n}_p & ./draw.sh rough /tmp/vh/fl/$n.rough.paint.glb ${n}_p & wait
rm -rf w$n; mkdir -p w$n/lit w$n/paint; cp $n/*.png w$n/lit/; cp ${n}_p/*.png w$n/paint/
python3 -B /home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/lip_crest_lit.py w$n /tmp/vh/fl/w$n.json trial 0 b09bcdfe5 x /tmp/vh/fl/crops$n >/dev/null
python3 -c "
import json; r=json.load(open('/tmp/vh/fl/w$n.json'))
for t in r['rows']: print('$n', t, [v['litOverLum'] for v in r['rows'][t].values()])" > $n.out
python3 -B darkline.py $n,${n}_p,film $n,${n}_p,rough | cut -c1-330 >> $n.out
rm -rf /home/user/workspace/VR-Poker/pipeline/heads/vince/tripo/__pycache__; echo 0 > $n.trialdone
