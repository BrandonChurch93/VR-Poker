#!/bin/sh
cd /home/user/workspace/VR-Poker || exit 9
O=/tmp/look/mend/b3223
for t in join.shaderconsole engine.headset; do
  b=$(TZ=America/Boise date '+%-I:%M:%S %p MT')
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run tests/$t.test.ts > $O/closes-$t.log 2>&1
  x=$?
  echo "$t | exit $x | $b | $(TZ=America/Boise date '+%-I:%M:%S %p MT') | now $(node -e 'console.log(Date.now())')" >> $O/closes.done
  sleep 30
done
echo done > $O/closes.end
