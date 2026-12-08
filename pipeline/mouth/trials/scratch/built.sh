#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
cd /tmp/wt20; O=/tmp/mouth-proof/sal28/dots; mkdir -p $O/painted $O/plain
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers rough --views seat,seatB,seatC,seatD,seatE --faces laugh --ticks 18,70 --head /tmp/sal28/probe/painted.rough.glb --out $O/painted > $O/log.painted.txt 2>&1
node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers rough --views seat,seatB,seatC,seatD,seatE --faces laugh --ticks 18,70 --head /tmp/sal28/sal-head.rough.glb --out $O/plain > $O/log.plain.txt 2>&1
echo d > /tmp/mi/built.done
