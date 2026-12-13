#!/usr/bin/env bash
# find_b7529.sh (B7529 (4); WORDS_b7529.md pushed with it; pushed before it runs; run ONCE). By file alone: the pair's src by number in the scratch clone (no lazy fetch). Opens no head's file. Changes nothing.
set -u; C=/dev/shm/c79; P=0743e0b4e5e8990add0835022de9bcdd1b7c9ec5; export GIT_NO_LAZY_FETCH=1; g() { git -C $C "$@"; }; strip() { sed "s|^$P:||"; }
echo "$(TZ=America/Boise date '+%-I:%M:%S %p'); the clone HEAD $(g rev-parse --short=8 HEAD); the pair read by number"
echo "==== src/faces ON THE PAIR"; g ls-tree -r --name-only $P -- src/faces | tr '\n' ' ' | cut -c1-1500; echo
for f in src/faces/head.ts src/faces/headcast.ts; do echo "$f: $(g show $P:$f | wc -l) lines, blob $(g rev-parse --short=8 $P:$f)"; done
echo "==== (R1) lines of the two that hold rough, film or tier: $(g grep -n -i -E 'rough|film|tier' $P -- src/faces/head.ts src/faces/headcast.ts | wc -l)"
g grep -n -i -E 'rough|film|tier' $P -- src/faces/head.ts src/faces/headcast.ts | strip | cut -c1-250 | awk 'NR<=110'
echo "==== (R2) lines of the two that throw: $(g grep -n -E 'throw ' $P -- src/faces/head.ts src/faces/headcast.ts | wc -l); that warn: $(g grep -n -E 'console\.(warn|error)' $P -- src/faces/head.ts src/faces/headcast.ts | wc -l)"
g grep -n -E 'throw |console\.(warn|error)' $P -- src/faces/head.ts src/faces/headcast.ts | strip | cut -c1-300 | awk 'NR<=50'
echo "==== names, counts and limits asked of the file in the two"
g grep -n -E 'getObjectByName|\.name ===|\.name !==|name\.startsWith|name\.includes|morphTargetDictionary|_part|attributes\.|\.length [<>!=]|count [<>!=]|MAX_|LIMIT|limit|budget' $P -- src/faces/head.ts src/faces/headcast.ts | strip | cut -c1-260 | awk 'NR<=90'
echo "==== lines under src that name the head's file or its set"
g grep -n -E 'vince-head|-head\.\$|headSetOf|headFile|HEAD_FILE|head\.(rough|film)' $P -- src | strip | grep -v '\.md:' | cut -c1-260 | awk 'NR<=50'
echo "==== src/faces/headcast.ts 55 to 80"; g show $P:src/faces/headcast.ts | awk 'NR>=55 && NR<=80 {print NR": "$0}' | cut -c1-260
echo "==== src/world/lights.ts 1086 to 1112"; g show $P:src/world/lights.ts | awk 'NR>=1086 && NR<=1112 {print NR": "$0}' | cut -c1-260
echo "==== src/world/lights.ts 690 to 710"; g show $P:src/world/lights.ts | awk 'NR>=690 && NR<=710 {print NR": "$0}' | cut -c1-260
echo "==== src/world/lights.ts 1326 to 1356"; g show $P:src/world/lights.ts | awk 'NR>=1326 && NR<=1356 {print NR": "$0}' | cut -c1-260
echo "==== WHAT FILM'S HEAD HOLDS, BY MY PRINTS OF FILM PAGES"
W=/home/user/workspace/VR-Poker/pipeline/mouth/trials
grep -n -E '^  the head:|rows a part|the page.s notes' $W/b7511/out/stage_draw.out | cut -c1-330
echo "rough, b7419's print of what casts (heads, eyeballs):"; grep -n -o -E '[0-9]+ heads? and [0-9]+ eyeballs?[^;.]{0,60}|"meshes[^}]{0,200}' $W/b7419/out/stage_draw.out | awk 'NR<=4' | cut -c1-300
grep -n -E 'eyeball|made to cast' $W/b7419/sdraw_b7419.mjs | cut -c1-420 | awk 'NR<=6'
