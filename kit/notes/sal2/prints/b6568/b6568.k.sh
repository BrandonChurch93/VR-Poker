#!/bin/bash
# B6568 (3a): after rough 27 ends, stop the runner before film 27 (film 14 was killed at 600 s; the film pages go after the mail), put the tree back.
cd /home/user/workspace/vr; S=/tmp/k/b6013/state; F=src/scenes/table/keysend.ts
until grep -q "B6568-d rough night 27" $S; do sleep 0.3; done
pkill -f b6568.d.sh; pkill -f draw3.mjs; sleep 1; pkill -f 'bin/vite'; pkill -f 'chrome-linux64/chrome'; sleep 1
git checkout -q -- $F; git checkout -q agent/sal2-wrist-trial
echo "B6568-k runner stopped before film 27; procs left $(pgrep -fc 'vitest|chrome|chromium|vite'); tree $(git rev-parse --short=8 HEAD) status $(git status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S
echo "B6568-d DONE (by b6568.k.sh: rough 14, rough 27 drawn; film 14 killed at 600 s; film 27 not started) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $S
