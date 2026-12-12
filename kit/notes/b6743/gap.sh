#!/bin/bash
# gap.sh (B6743 (6)): one file, one process, once, on a detached checkout of the joined line 0743e0b4; the tool untracked beside.
cd /home/user/wt || exit 1
[ "$(git status --short | wc -l)" = 0 ] || { echo "tree not clean"; exit 1; }
free=$(df -m / | tail -1 | awk '{print $4}'); [ "$free" -ge 1640 ] || { echo "NOT STARTED: / at $free MB, under 1,640"; exit 1; }
[ "$(pgrep -f 'vitest' | wc -l)" = 0 ] || { echo "a run is alive"; exit 1; }
git checkout -q --detach 0743e0b4e5e8990add0835022de9bcdd1b7c9ec5 || exit 1
D=/dev/shm/b6743; mkdir -p $D; f=$D/gap.on0743e0b4.raw.txt
cp /tmp/b6743/zz_gap.test.ts tests/zz_gap.test.ts
s=$(date +%s)
{ echo "commit $(git rev-parse HEAD), the tool tests/zz_gap.test.ts untracked beside (sha256 $(sha256sum tests/zz_gap.test.ts | cut -c1-16)); / free $free MB; START $(TZ=America/Denver date '+%-I:%M:%S %p')"; ZZ_NIGHTS="1987:200000,2:200000" ZZ_STOP_S=240 ZZ_OUT=$D/gap.on0743e0b4.out.txt NO_COLOR=1 timeout 295 npx vitest run --project unit tests/zz_gap.test.ts 2>&1; echo "exit $? seconds $(( $(date +%s) - s )) END $(TZ=America/Denver date '+%-I:%M:%S %p') / free $(df -m / | tail -1 | awk '{print $4}') MB"; } > $f
rm -f tests/zz_gap.test.ts; echo "after: status $(git status --short | wc -l)" >> $f
git checkout -q scratch/stamp0743; touch $D/done
