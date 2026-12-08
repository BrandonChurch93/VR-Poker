#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# vx.sh <tier> <done flag> <names...> : Vince D variants at tick 80, seat 3x
t=$1; f=$2; shift 2; cd /tmp/wt20
for n in "$@"; do O=/tmp/mouth-proof/vin26/x_$n.$t; mkdir -p $O; node pipeline/mouth/proof.mjs --man Vince --line C6.21 --tiers $t --views seat --faces laugh --ticks 80 --head /tmp/vin26/D/x_$n.$t.glb --out $O > $O/log.txt 2>&1; done
echo d > $f
