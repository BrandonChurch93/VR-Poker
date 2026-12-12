#!/bin/bash
# /dev/shm/b7141/c5.sh <tag> <seed> <man> <from> <to> <bound> <commit> <tier>: B7141 (3); c5.sh of B7085 with its prints in /dev/shm/b7141. One read, as a cast, of the wrist's steps and the pad points
# on the commit given with the one untracked probe tests/zz_padpts4.test.ts (copied in, taken out after).
# One process; df before the start; no start under 1,640 MB; a run alive is refused.
cd /home/user/wt
R=$7
tag=$1; out=/dev/shm/b7141/c.$tag.out.txt; rm -f /dev/shm/b7141/c.$tag.done
cp /dev/shm/b7041/zz_padpts4.test.ts tests/zz_padpts4.test.ts
free=$(df -m / | tail -1 | awk '{print $4}')
echo "commit $(git rev-parse HEAD) changes $(git status --short | wc -l) ($(git status --short | tr '\n' ' ')); / free $free MB; START $(TZ=America/Denver date '+%-I:%M:%S %p'); available $(free -m | awk '/Mem/{print $7}') MB" > $out
echo "COMMAND ZZ_TIER=$8 ZZ_SEED=$2 ZZ_MAN=$3 ZZ_FROM=$4 ZZ_TO=$5 NO_COLOR=1 timeout $6 npx vitest run tests/zz_padpts4.test.ts" >> $out
if [ "$(git rev-parse HEAD)" != $R ] || [ "$(git status --short)" != "?? tests/zz_padpts4.test.ts" ]; then echo "NOT STARTED not the named commit with the one probe" >> $out
elif [ "$(pgrep -f "[v]itest|[s]till-file|[c]hrome|[t]sc --noEmit" | wc -l)" != 0 ]; then echo "NOT STARTED a run is alive" >> $out
elif [ "$free" -lt 1640 ]; then echo "NOT STARTED under 1640" >> $out
else
  s=$(date +%s.%N)
  ZZ_TIER=$8 ZZ_SEED=$2 ZZ_MAN=$3 ZZ_FROM=$4 ZZ_TO=$5 NO_COLOR=1 timeout $6 npx vitest run tests/zz_padpts4.test.ts >> $out 2>&1; x=$?
  echo "exit $x seconds $(echo "$(date +%s.%N) - $s" | bc | cut -c1-5); / free $(df -m / | tail -1 | awk '{print $4}') MB; END $(TZ=America/Denver date '+%-I:%M:%S %p'); available $(free -m | awk '/Mem/{print $7}') MB" >> $out
fi
rm -f tests/zz_padpts4.test.ts
echo "status $(git status --short | wc -l)" > /dev/shm/b7141/c.$tag.done
