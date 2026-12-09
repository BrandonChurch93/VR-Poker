#!/bin/bash
# SCRATCH b3s.sh <name> <in film glb> <from commit>: film alone, my copy of the tool (/tmp/pit/mouthP) with the fit /tmp/pit/<name>.fit.json on the named head film. Out /tmp/pit/<name>.film.glb.
n=$1; t=film; H=/tmp/pit/mouthP; cp /tmp/pit/$n.fit.json $H/fit/donnie.json
python3 -B $H/make_piece.py $H/built >/dev/null
MOUTH_RINGS_OUT=/tmp/pit/$n.$t.rings.npz python3 -B $H/fit_mouth.py --man donnie --tier $t --in $2 --out /tmp/pit/$n.$t.raw.glb --report /tmp/pit/$n.$t.json --from $3 >/dev/null 2>/tmp/pit/$n.$t.err || { echo "$n $t fit failed"; tail -3 /tmp/pit/$n.$t.err; exit 1; }
python3 -B $H/teeth_nodes.py /tmp/pit/$n.$t.raw.glb /tmp/pit/$n.$t.glb --material donnie_clay_teeth --report /tmp/pit/$n.$t.nodes.json >/dev/null; rm -f /tmp/pit/$n.$t.raw.glb
echo "$n $t in $(sha256sum $2 | cut -c1-8) out $(sha256sum /tmp/pit/$n.$t.glb | cut -c1-8) $(stat -c %s /tmp/pit/$n.$t.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')"
