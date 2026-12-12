#!/bin/bash
# /dev/shm/b7207/p3.sh <full commit> <bound s> <seed> <ids> <windows a-b,c-d> <last tick> <tag>: one rough print of the drawn places and Sal's
# two holds of the things named, night.first with the sound's list read, on the checked-out commit (which must be the one named, clean).
# The probe zz_listmen is outside the tree and is taken out after. Gates: root's free and memory's available each at or over 1,640 MB; no run alive.
# NOT STARTED by this file's being written: a start wants the lead's word and a forecast pushed first.
cd /home/user/wt || exit 9
R=$1; H=${R:0:8}; out=/dev/shm/b7207/p.$7.$H.out.txt; rm -f /dev/shm/b7207/p.$7.$H.done
cp /dev/shm/b7207/zz_listmen.test.ts tests/zz_listmen.test.ts
free=$(df -m / | tail -1 | awk '{print $4}'); mem=$(free -m | awk '/Mem/{print $7}')
echo "commit $(git rev-parse HEAD) changes $(git status --short | wc -l) ($(git status --short | tr '\n' ' ')); / free $free MB; memory available $mem MB; START $(TZ=America/Denver date '+%-I:%M:%S %p'); probe sha256 $(sha256sum /dev/shm/b7207/zz_listmen.test.ts | cut -c1-64)" > $out
echo "COMMAND ZZ_PRESET=night.first ZZ_LIST=read ZZ_SEED=$3 ZZ_ID=$4 ZZ_WIN=$5 ZZ_TO=$6 NO_COLOR=1 timeout $2 npx vitest run --project unit --project nights tests/zz_listmen.test.ts" >> $out
if [ "$(git rev-parse HEAD)" != $R ] || [ "$(git status --short)" != "?? tests/zz_listmen.test.ts" ]; then echo "NOT STARTED not the named commit with the one probe" >> $out
elif [ "$(pgrep -f "[v]itest|[s]till-file|[c]hrome|[t]sc --noEmit" | wc -l)" != 0 ]; then echo "NOT STARTED a run is alive" >> $out
elif [ "$free" -lt 1640 ] || [ "$mem" -lt 1640 ]; then echo "NOT STARTED under 1640" >> $out
else
  s=$(date +%s.%N)
  ZZ_PRESET=night.first ZZ_LIST=read ZZ_SEED=$3 ZZ_ID=$4 ZZ_WIN=$5 ZZ_TO=$6 NO_COLOR=1 timeout $2 npx vitest run --project unit --project nights tests/zz_listmen.test.ts >> $out 2>&1; x=$?
  echo "exit $x seconds $(echo "$(date +%s.%N) - $s" | bc | cut -c1-6); / free $(df -m / | tail -1 | awk '{print $4}') MB; memory available $(free -m | awk '/Mem/{print $7}') MB; END $(TZ=America/Denver date '+%-I:%M:%S %p')" >> $out
fi
rm -f tests/zz_listmen.test.ts
echo "status $(git status --short | wc -l)" > /dev/shm/b7207/p.$7.$H.done
