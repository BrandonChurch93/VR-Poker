#!/bin/sh
# B3223 (2): each file read alone, one at a time, nothing beside it, on the scratch merge.
cd /home/user/workspace/VR-Poker || exit 9
O=/tmp/look/mend/b3223
for t in faces.eye-disc-drawn scene.men.heads engine.headset join.shaderconsole scene.sal.blink-slit.browser scene.sal.collar.browser scene.sal.eye-glint.browser scene.sal.whole-blink.browser world.donnie.mouthbox; do
  b=$(TZ=America/Boise date '+%-I:%M:%S %p MT')
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run tests/$t.test.ts --reporter=default --reporter=json --outputFile.json=$O/$t.json > $O/$t.log 2>&1
  x=$?
  e=$(TZ=America/Boise date '+%-I:%M:%S %p MT')
  f=$(df -m /home/user | tail -1 | awk '{print $4}')
  echo "$t | exit $x | $b | $e | free $f MiB" >> $O/alone.done
done
git rev-parse HEAD > $O/alone.tip
echo done > $O/alone.end
