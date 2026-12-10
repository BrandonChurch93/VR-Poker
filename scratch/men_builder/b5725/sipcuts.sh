#!/bin/bash
# B5725 (3): tests/men.sipcuts whole on the merge line's head; reading only.
cd /home/user/workspace/VR-Poker
H=out/work/men/holds
(echo "HEAD $(git rev-parse HEAD)"; echo "START $(TZ=America/Boise date '+%-I:%M:%S %p')"; NO_COLOR=1 npx vitest run --project unit tests/men.sipcuts.test.ts 2>&1; echo "END $? $(TZ=America/Boise date '+%-I:%M:%S %p')") > $H/b5725.men.sipcuts.c999a1d6.raw.txt
echo "ALL DONE $(TZ=America/Boise date '+%-I:%M:%S %p')" > $H/b5725.sipcuts.done.txt
