#!/bin/bash
# SCRATCH l8_make.sh <label> <fit json> <in film glb> <from commit>: B5957 (4). Donnie's film head alone, by the copy of bcbbbe7c's
# mouth tool in /tmp/l8/tool (bcbbbe7c's pipeline/mouth, nothing changed; the fit must be its own), the same steps as pipeline/mouth/build.sh:
# make_piece.py, fit_mouth.py, teeth_nodes.py. Out: /tmp/l8/<label>.film.glb, its reports. Nothing in the clone is touched. Disk printed first.
n=$1; F=$2; I=$3; C=$4; H=/tmp/l9/tool; O=/tmp/l9; L=$O/$n.log; rm -f $O/$n.done; export PYTHONDONTWRITEBYTECODE=1
M=$(free -m | awk 'NR==2{print $7}'); D=$(df -m /tmp | awk 'NR==2{print $4}')
echo "start $n disk $D memory $M $(TZ=America/Boise date '+%-I:%M:%S %p'); fit $(sha256sum $F | cut -c1-8); in $(sha256sum $I | cut -c1-8); from $C; tool fit_mouth.py $(sha256sum $H/fit_mouth.py | cut -c1-8)" > $L
[ $M -ge 1500 ] && [ $D -ge 2000 ] || { echo "STOPPED under a floor" >> $L; echo stop > $O/$n.done; exit 1; }
cmp -s $F $H/fit/donnie.json || { echo "the fit is not the tool's own" >> $L; echo stop > $O/$n.done; exit 1; }
timeout 120 python3 -B $H/make_piece.py $H/built > $O/$n.piece.log 2>&1; echo "make_piece exit $?" >> $L
timeout 280 python3 -B $H/fit_mouth.py --man donnie --tier ${T:-film} --in $I --out $O/$n.raw.glb --report $O/$n.${T:-film}.json --from $C > $O/$n.fit.log 2>&1; echo "fit exit $?" >> $L
timeout 60 python3 -B $H/teeth_nodes.py $O/$n.raw.glb $O/$n.${T:-film}.glb --material donnie_clay_teeth --report $O/$n.nodes.json > /dev/null 2>>$L; echo "nodes exit $?" >> $L
echo "$n ${T:-film} $(sha256sum $O/$n.${T:-film}.glb | cut -c1-8) $(stat -c %s $O/$n.${T:-film}.glb) B; disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; rm -f $O/$n.raw.glb; echo done > $O/$n.done
