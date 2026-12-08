#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /home/user/workspace/VR-Poker
for t in film rough; do
  ( python3 pipeline/mouth/sweep.py --man donnie --tier $t --glb public/assets/men/donnie-head.$t.glb --out pipeline/mouth/built/donnie.$t.sweep.json > /dev/null
    python3 pipeline/mouth/look.py --man donnie --tier $t --glb public/assets/men/donnie-head.$t.glb --faces rest,smile,laugh,aaWidest --views seat,front,left34,right34 --png /tmp/mi/out/lkdonnie$t --out pipeline/mouth/built/donnie.$t.look.json > /dev/null ) &
done; wait
