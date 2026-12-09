#!/bin/bash
# One more still of the film tier on h19t with the collar lit by mesh and wall (mkid2.py); the scratch's own file is put back.
O=/tmp/gen/wr/collar; cd /tmp/gen/h19t || exit 1
t=film; F=public/assets/men/donnie-body.$t.glb; K=$O/keep.$t.glb
want=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
mv "$F" "$K" && cp $O/$t.id2.glb "$F.tmp" && mv -f "$F.tmp" "$F"
s=$(date +%s); timeout 400 node tools/still.mjs --tier $t --format 1360x765 --preset gag.use.flare.strike --frame 475 --out $O/film.id2.png > $O/film.id2.png.log 2>&1
echo "still $t film.id2.png exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times
rm -f "$F"; mv -f "$K" "$F"; got=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
[ "$want" = "$got" ] && echo "$t: scratch file back, blob $got" >> $O/times || echo "$t: SCRATCH FILE NOT BACK" >> $O/times
touch $O/done2
