#!/bin/bash
# SCRATCH wt.sh <name> <fit json> <tier> (B5640 (3)): one tier, the tool of bcbbbe7ce with the scratch knob upperEdgeTips (the copy in /tmp/s110/mouth),
# the fit file named, on Donnie's newer head (708fd212). Out: /tmp/s110/<name>.<tier>.glb and its records. Nothing in the clone is touched.
n=$1; FIT=$2; t=$3; H=/tmp/s110/mouth; D=/tmp/s110; cp "$FIT" $H/fit/donnie.json
/usr/local/bin/python3 -B $H/make_piece.py $H/built >/dev/null
/usr/local/bin/python3 -B $H/fit_mouth.py --man donnie --tier $t --in /tmp/pit/in/donnie-head.$t.glb --out $D/$n.$t.raw.glb --report $D/$n.$t.json --from 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a >/dev/null 2>$D/$n.$t.err || { echo "$n $t fit failed"; tail -3 $D/$n.$t.err; exit 1; }
/usr/local/bin/python3 -B $H/teeth_nodes.py $D/$n.$t.raw.glb $D/$n.$t.glb --material donnie_clay_teeth --report $D/$n.$t.nodes.json >/dev/null; rm -f $D/$n.$t.raw.glb
echo "$n $t $(sha256sum $D/$n.$t.glb | cut -c1-8) $(stat -c %s $D/$n.$t.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')"
