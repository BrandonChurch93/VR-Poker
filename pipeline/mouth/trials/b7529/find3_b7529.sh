#!/usr/bin/env bash
# find3_b7529.sh (B7529 (4); a THIRD reader, pushed before it runs, run ONCE: the second showed Vince's loader hands the head to joinVince; the files that join and draw his head were not read).
# By file alone: the pair's src by number in the scratch clone (no lazy fetch). Opens no head's file. Changes nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; export GIT_NO_LAZY_FETCH=1; g() { git -C $C "$@"; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p')"
for f in src/scenes/vince/built/man.ts src/scenes/vince/built/headdrawn.ts src/scenes/vince/built/wear.ts src/scenes/vince/built/load.ts; do
  echo "==== $f: $(g show $P:$f | wc -l) lines; throws $(g show $P:$f | grep -c 'throw '); lines holding tier, rough or film $(g show $P:$f | grep -c -i -E 'tier|rough|film')"
  g show $P:$f | grep -n -E 'throw |\.set ===|\.set !==|userData\.set|tier ===|tier !==|=== "rough"|=== "film"|head\.(root|skins|set|names|missing)|getObjectByName|\.name ===|\.name !==|name\.startsWith' | cut -c1-270 | awk 'NR<=40'
done
echo "==== src/scenes/vince/built/load.ts 44 to 70"; g show $P:src/scenes/vince/built/load.ts | awk 'NR>=44 && NR<=70 {print NR": "$0}' | cut -c1-240
