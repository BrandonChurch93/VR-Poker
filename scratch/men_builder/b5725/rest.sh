#!/bin/bash
# B5725 (3): the four files of the NOT MET list not run tonight, one at a time on the merge line's head; reading only.
cd /home/user/workspace/VR-Poker
H=out/work/men/holds
for f in men.headcost men.wriststeps men.reachjoins men.siprelease; do
  (echo "HEAD $(git rev-parse HEAD)"; echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit tests/$f.test.ts 2>&1; echo "END $? $(TZ=America/Boise date '+%-I:%M:%S %p')") > $H/b5725.$f.c999a1d6.raw.txt
  echo "RAN $f $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $H/b5725.rest.ran.txt
done
echo "ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > $H/b5725.rest.done.txt
