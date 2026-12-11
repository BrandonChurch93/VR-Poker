#!/bin/bash
# SCRATCH l18_make.sh <label> <tool dir> <tier> <in glb> <from commit>: B5995 (4c). Donnie's head of one tier by a copy of the mouth tool,
# the same steps as pipeline/mouth/build.sh (make_piece.py, fit_mouth.py, teeth_nodes.py). Out: /tmp/l18/<label>.<tier>.glb and its reports.
# Nothing in the clone is touched. Disk printed first; stops under the floors.
n=$1; H=$2; T=$3; I=$4; C=$5; O=/tmp/l18; L=$O/$n.$T.log; rm -f $O/$n.$T.done; export PYTHONDONTWRITEBYTECODE=1
M=$(free -m | awk 'NR==2{print $7}'); D=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $n $T disk $D memory $M $(TZ=America/Boise date '+%-I:%M:%S %p'); fit $(sha256sum $H/fit/donnie.json | cut -c1-8); in $(sha256sum $I | cut -c1-8); from $C; tool fit_mouth.py $(sha256sum $H/fit_mouth.py | cut -c1-8)" > $L
[ $M -ge 1500 ] && [ $D -ge 3000 ] || { echo "STOPPED under a floor" >> $L; echo stop > $O/$n.$T.done; exit 1; }
timeout 120 python3 -B $H/make_piece.py $H/built > $O/$n.$T.piece.log 2>&1; echo "make_piece exit $?; piece.$T.npz $(sha256sum $H/built/piece.$T.npz | cut -c1-8)" >> $L
timeout 280 python3 -B $H/fit_mouth.py --man donnie --tier $T --in $I --out $O/$n.$T.raw.glb --report $O/$n.$T.json --from $C > $O/$n.$T.fit.log 2>&1; echo "fit exit $?" >> $L
timeout 60 python3 -B $H/teeth_nodes.py $O/$n.$T.raw.glb $O/$n.$T.glb --material donnie_clay_teeth --report $O/$n.$T.nodes.json > /dev/null 2>>$L; echo "nodes exit $?" >> $L
echo "$n $T $(sha256sum $O/$n.$T.glb | cut -c1-8) $(stat -c %s $O/$n.$T.glb) B; disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; rm -f $O/$n.$T.raw.glb; echo done > $O/$n.$T.done
