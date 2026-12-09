#!/bin/bash
# The collar's read at the shop's frame on h19t (merge cbce4b47 = fc8bc43c with the join's top cc321ab3): a plain still of each
# tier, then one of each with the collar's triangles lit by wall and quarter (mkid.py); the scratch's own file is put back.
O=/tmp/gen/wr/collar; cd /tmp/gen/h19t || exit 1
until [ -f /tmp/gen/wr/follow4/g35/glassnight.done ] && grep -q "^h19t exit" /tmp/gen/wr/follow4/e3/times 2>/dev/null; do sleep 5; done
still() { # <tier> <out>
  s=$(date +%s); timeout 400 node tools/still.mjs --tier $1 --format 1360x765 --preset gag.use.flare.strike --frame 475 --out "$2" > "$2.log" 2>&1
  echo "still $1 $(basename $2) exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times
}
for t in film rough; do still $t $O/$t.plain.png; done
for t in film rough; do
  F=public/assets/men/donnie-body.$t.glb; K=$O/keep.$t.glb
  want=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
  mv "$F" "$K" && cp $O/$t.id.glb "$F.tmp" && mv -f "$F.tmp" "$F"
  still $t $O/$t.id.png
  rm -f "$F"; mv -f "$K" "$F"; got=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
  [ "$want" = "$got" ] && echo "$t: scratch file back, blob $got" >> $O/times || echo "$t: SCRATCH FILE NOT BACK" >> $O/times
done
touch $O/done
