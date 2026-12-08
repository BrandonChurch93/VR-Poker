#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wtg30; O=/tmp/mouth-proof/sal31/trace; mkdir -p $O
node /tmp/mi/trace30.mjs --man Sal --tier rough --view seatD,seatB,seatC,seat --serve /tmp/sal31/V/probe/plain.rough.rest.glb --points 6525 --out $O --as rest > $O/log.rest.txt 2>&1
node /tmp/mi/trace30.mjs --man Sal --tier rough --view seatB,seat,seatD --serve /tmp/sal31/V/probe/plain.rough.speechWidest.glb --points 6525 --out $O --as speechWidest > $O/log.sw.txt 2>&1
echo d > /tmp/mi/str.done
