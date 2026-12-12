#!/bin/bash
# /dev/shm/b7207/t3.sh <commit> <bound> <tick>: B7207 (2), t2.sh of B7107 with the probe zz_dealtake: hand.whole, seed 21, the list not read,
# one take at the tick given, the head at the seat's eye. Gates: root's free and memory's available each at or over 1,640 MB; no run alive.
cd /home/user/wt || exit 9
R=$1; H=${R:0:8}; out=/dev/shm/b7207/t.$H.out.txt; rm -f /dev/shm/b7207/t.$H.done
cp /dev/shm/b7207/zz_dealtake.test.ts tests/zz_dealtake.test.ts
free=$(df -m / | tail -1 | awk '{print $4}'); mem=$(free -m | awk '/Mem/{print $7}')
echo "commit $(git rev-parse HEAD) changes $(git status --short | wc -l) ($(git status --short | tr '\n' ' ')); / free $free MB; memory available $mem MB; START $(TZ=America/Denver date '+%-I:%M:%S %p'); probe sha256 $(sha256sum /dev/shm/b7207/zz_dealtake.test.ts | cut -c1-64)" > $out
echo "COMMAND ZZ_PRESET=hand.whole ZZ_SEED=21 ZZ_MAN=Sal ZZ_TICKS=$3 ZZ_IDS=card.6,card.17,card.47 ZZ_OUTDIR=/dev/shm/b7207 ZZ_TAG=$H NO_COLOR=1 timeout $2 npx vitest run --project unit tests/zz_dealtake.test.ts" >> $out
if [ "$(git rev-parse HEAD)" != $R ] || [ "$(git status --short)" != "?? tests/zz_dealtake.test.ts" ]; then echo "NOT STARTED not the named commit with the one probe" >> $out
elif [ "$(pgrep -f "[v]itest|[s]till-file|[c]hrome|[t]sc --noEmit" | wc -l)" != 0 ]; then echo "NOT STARTED a run is alive" >> $out
elif [ "$free" -lt 1640 ] || [ "$mem" -lt 1640 ]; then echo "NOT STARTED under 1640" >> $out
else
  s=$(date +%s.%N)
  ZZ_PRESET=hand.whole ZZ_SEED=21 ZZ_MAN=Sal ZZ_TICKS=$3 ZZ_IDS=card.6,card.17,card.47 ZZ_OUTDIR=/dev/shm/b7207 ZZ_TAG=$H NO_COLOR=1 timeout $2 npx vitest run --project unit tests/zz_dealtake.test.ts >> $out 2>&1; x=$?
  echo "exit $x seconds $(echo "$(date +%s.%N) - $s" | bc | cut -c1-5); / free $(df -m / | tail -1 | awk '{print $4}') MB; memory available $(free -m | awk '/Mem/{print $7}') MB; END $(TZ=America/Denver date '+%-I:%M:%S %p')" >> $out
fi
rm -f tests/zz_dealtake.test.ts
echo "status $(git status --short | wc -l)" > /dev/shm/b7207/t.$H.done
