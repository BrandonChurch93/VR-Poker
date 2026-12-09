#!/bin/bash
# SCRATCH b3.sh (the tool of c72fe573a itself, a copy in /tmp/pit/mouthP) <name> <tier>: one tier alone, the branch's tool (a copy of pipeline/mouth at cand/rows-film's tip in /tmp/pit/mouth) with the fit
# /tmp/pit/<name>.fit.json, on Donnie's second's head of 47ee8bddd (film ecafd11e, rough 0ede6f9a). Out: /tmp/pit/<name>.<tier>.glb, its report. Nothing in the clone is touched.
n=$1; t=$2; H=/tmp/pit/mouthP; cp /tmp/pit/$n.fit.json $H/fit/donnie.json
python3 -B $H/make_piece.py $H/built >/dev/null
MOUTH_RINGS_OUT=/tmp/pit/$n.$t.rings.npz python3 -B $H/fit_mouth.py --man donnie --tier $t --in /tmp/pit/in/donnie-head.$t.glb --out /tmp/pit/$n.$t.raw.glb --report /tmp/pit/$n.$t.json --from 47ee8bddd2060d87542e61af85031f98cf38040c >/dev/null 2>/tmp/pit/$n.$t.err || { echo "$n $t fit failed"; tail -3 /tmp/pit/$n.$t.err; exit 1; }
python3 -B $H/teeth_nodes.py /tmp/pit/$n.$t.raw.glb /tmp/pit/$n.$t.glb --material donnie_clay_teeth --report /tmp/pit/$n.$t.nodes.json >/dev/null
echo "$n $t $(sha256sum /tmp/pit/$n.$t.glb | cut -c1-8) $(stat -c %s /tmp/pit/$n.$t.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')"
