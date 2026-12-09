#!/bin/bash
# SCRATCH two.sh (the lead's mail of 4:27 PM, Dec 9): ONE read of each of the two red rows off the joiner's list, alone, in the unit project:
# on the joiner's tip J b8802e5d (without the piece) and on the scratch merge S 57f50911a (with it). The rough row of tests/scene.donnie.mouth-inside is not in J's
# test file (the piece brings it): on J it is read with S's test file laid in, untracked change, put back after. A third cell for the lips row alone: the newer head
# without the piece (708fd2123), to split head from fit. A scratch print test (lipsprint.test.ts) writes what measureLips reads beside the file. No build. wtJ put back.
J=b8802e5d0a104063ec30605b29b1f86af05ce748; S=57f50911acc45875f7f8eefc5b3d2de307e2a9b9; H=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; D=/tmp/s103; P=$D/two.prog; rm -f $D/two.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $P; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/two.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/two.done; exit 1; }
cd /tmp/wtJ
back(){ rm -f tests/zz.lipsprint.scratch.test.ts; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; rm -rf pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
V(){ timeout 300 npx vitest run --project unit "$@" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g'; }
for cell in J:$J S:$S H:$H; do
  tag=${cell%%:*}; C=${cell##*:}
  git checkout -q --detach $C || { echo "NOCHECKOUT $tag" >> $P; continue; }
  git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
  echo "$tag tree $(git rev-parse HEAD) donnie rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8) lips.measured.json blob $(git rev-parse HEAD:src/scenes/men/lips.measured.json | cut -c1-8) $(T)" >> $P
  V tests/scene.men.holds.test.ts -t "Donnie: lips.measured.json" > $D/two.$tag.lips.log
  echo "$tag lips row: $(rg -m1 ' Tests ' $D/two.$tag.lips.log) | $(rg -m1 '^AssertionError' $D/two.$tag.lips.log | cut -c1-200) $(T)" >> $P
  cp $D/lipsprint.test.ts tests/zz.lipsprint.scratch.test.ts
  OUT=$D/lips.$tag V tests/zz.lipsprint.scratch.test.ts > $D/two.$tag.print.log
  rm -f tests/zz.lipsprint.scratch.test.ts
  if [ $tag != H ]; then
    [ $tag = J ] && git show $S:tests/scene.donnie.mouth-inside.test.ts > tests/scene.donnie.mouth-inside.test.ts
    echo "$tag differs before the mouth row: $(git status --short | tr '\n' ' ')" >> $P
    V tests/scene.donnie.mouth-inside.test.ts -t "rough: inside his upper row" > $D/two.$tag.cols.log
    echo "$tag columns row: $(rg -m1 ' Tests ' $D/two.$tag.cols.log) | $(rg -m1 '^AssertionError' $D/two.$tag.cols.log | cut -c1-200) $(T)" >> $P
  fi
  back
done
git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short=9 HEAD) $(T)" > $D/two.done
