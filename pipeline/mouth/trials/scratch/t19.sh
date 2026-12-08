#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; T=$1; O=/tmp/mouth-proof/don$T; rm -rf $O; mkdir -p $O; cp $W/pipeline/mouth/proof.mjs pipeline/mouth/proof.mjs
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear,left34,right34Near --faces laugh,rest,smile --head /tmp/don/out/donnie-head.rough.glb --out $O | tail -1
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear,left34,right34Near --serve /tmp/don/f$T/aaWidest.rough.glb --as aaWidest --out $O | tail -1
echo rough > /tmp/mi/t$T.rough.done
node pipeline/mouth/proof.mjs --man Donnie --tiers film --views seat,frontNear,left34 --faces laugh --head /tmp/don/out/donnie-head.film.glb --out $O | tail -1
node pipeline/mouth/proof.mjs --man Donnie --tiers film --views frontNear,left34 --serve /tmp/don/f$T/aaWidest.film.glb --as aaWidest --out $O | tail -1
echo done > /tmp/mi/t$T.done
