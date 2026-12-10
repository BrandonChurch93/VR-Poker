#!/bin/bash
# B5706 (7): today's numbers of the NOT MET rows of men.emptyhold and men.moneyfar on the merge line's head; reading only.
cd /home/user/workspace/VR-Poker
H=out/work/men/holds
for f in men.emptyhold men.moneyfar; do
  (echo "HEAD $(git rev-parse HEAD)"; echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts 2>&1; echo "END $? $(TZ=America/Boise date '+%-I:%M:%S %p')") > $H/b5706.$f.c999a1d6.raw.txt
done
echo "ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > $H/b5706.notmet.done.txt
