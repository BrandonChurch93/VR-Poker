#!/bin/bash
# SCRATCH rr.sh <name> <piece npz or -> (B5027): rough alone, the tool of bcbbbe7ce (the copy in /tmp/s104/mouth) with the fit's own knobs (base.fit.json) on Donnie's
# newer head (rough 0ede6f9a); a piece file named is handed to the tool's own --piece. Out: /tmp/s108/<name>.rough.glb. With - it must write 695d329a.
n=$1; P=$2; H=/tmp/s104/mouth; D=/tmp/s108; cp /tmp/s104/base.fit.json $H/fit/donnie.json
/usr/local/bin/python3 -B $H/make_piece.py $H/built >/dev/null
X=""; [ "$P" != "-" ] && X="--piece $P"
/usr/local/bin/python3 -B $H/fit_mouth.py --man donnie --tier rough --in /tmp/pit/in/donnie-head.rough.glb --out $D/$n.raw.glb --report $D/$n.rough.json --from 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a $X >/dev/null 2>$D/$n.err || { echo "$n fit failed"; tail -3 $D/$n.err; exit 1; }
/usr/local/bin/python3 -B $H/teeth_nodes.py $D/$n.raw.glb $D/$n.rough.glb --material donnie_clay_teeth --report $D/$n.nodes.json >/dev/null; rm -f $D/$n.raw.glb
echo "$n rough $(sha256sum $D/$n.rough.glb | cut -c1-8) $(stat -c %s $D/$n.rough.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')"
