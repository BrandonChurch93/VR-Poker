#!/bin/bash
# SCRATCH mn.sh <name> <fit json> <tier> (B5736): the changed tool (/tmp/s111/mouth = bcbbbe7ce's tool with the knob upperRow.midNotchMm, mn1.tool.patch) with the fit named,
# on Donnie's newer head. Out: /tmp/s111/<name>.<tier>.glb and its report. Nothing in the clone is touched. One call at a time (the tool's fit file is laid per call).
n=$1; F=$2; t=$3; H=/tmp/s111/mouth; D=/tmp/s111; cp $F $H/fit/donnie.json
/usr/local/bin/python3 -B $H/make_piece.py $H/built >/dev/null
/usr/local/bin/python3 -B $H/fit_mouth.py --man donnie --tier $t --in /tmp/pit/in/donnie-head.$t.glb --out $D/$n.$t.raw.glb --report $D/$n.$t.json --from 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a >/dev/null 2>$D/$n.$t.err || { echo "$n $t fit failed"; tail -3 $D/$n.$t.err; exit 1; }
/usr/local/bin/python3 -B $H/teeth_nodes.py $D/$n.$t.raw.glb $D/$n.$t.glb --material donnie_clay_teeth --report $D/$n.$t.nodes.json >/dev/null; rm -f $D/$n.$t.raw.glb
echo "$n $t $(sha256sum $D/$n.$t.glb | cut -c1-8) $(stat -c %s $D/$n.$t.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')"
