#!/bin/bash
# B4925 (2): tests/men.sipcuts read ALONE four times on the same scratch (h19t = merge cbce4b47), in the order A B A B:
# A = the tree as it is (the laugh's mend ab14c7dc in: src/scenes/sal/puppet/system.ts blob 057ef3ea);
# B = the same tree with that one file as at a97378a6 (the mend out, blob 5b26e9b8). The file is swapped between runs
# only (tmp + mv), and the scratch's own file is put back at the end and its blob printed. Nothing else runs beside.
O=/tmp/gen/wr/sipapart; cd /tmp/gen/h19t || exit 1
F=src/scenes/sal/puppet/system.ts; K=$O/keep.system.ts
want=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
echo "START $(TZ=America/Boise date); the scratch's file blob $want" >> $O/times
for n in A1 B1 A2 B2; do
  case $n in
    B*) mv "$F" "$K" && cp $O/system.out.ts "$F.tmp" && mv -f "$F.tmp" "$F";;
  esac
  have=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
  s=$(date +%s); npx vitest run --project unit tests/men.sipcuts.test.ts > $O/$n.log 2>&1
  echo "$n (file blob $have) exit $? $(( $(date +%s)-s )) s (ended $(TZ=America/Boise date +%T))" >> $O/times
  case $n in
    B*) rm -f "$F"; mv -f "$K" "$F";;
  esac
done
got=$(git -C /home/user/workspace/VR-Poker hash-object "$PWD/$F")
[ "$want" = "$got" ] && echo "scratch file back, blob $got" >> $O/times || echo "SCRATCH FILE NOT BACK" >> $O/times
touch $O/done
