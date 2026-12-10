#!/bin/bash
# SCRATCH b4.sh <name> (B5485 (4)): film alone, the tool of bcbbbe7ce (a copy in /tmp/s104/mouth; with the scratch knob cornerFill when the fit names it) with the fit
# /tmp/s104/<name>.fit.json, on Donnie's newer head (film ecafd11e). Out: /tmp/s104/<name>.film.glb and its report. Nothing in the clone is touched.
n=$1; t=${2:-film}; H=/tmp/s104/mouth; D=/tmp/s104; cp $D/$n.fit.json $H/fit/donnie.json
/usr/local/bin/python3 -B $H/make_piece.py $H/built >/dev/null
/usr/local/bin/python3 -B $H/fit_mouth.py --man donnie --tier $t --in /tmp/pit/in/donnie-head.$t.glb --out $D/$n.$t.raw.glb --report $D/$n.$t.json --from 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a >/dev/null 2>$D/$n.$t.err || { echo "$n $t fit failed"; tail -3 $D/$n.$t.err; exit 1; }
/usr/local/bin/python3 -B $H/teeth_nodes.py $D/$n.$t.raw.glb $D/$n.$t.glb --material donnie_clay_teeth --report $D/$n.$t.nodes.json >/dev/null
echo "$n $t $(sha256sum $D/$n.$t.glb | cut -c1-8) $(stat -c %s $D/$n.$t.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')"
