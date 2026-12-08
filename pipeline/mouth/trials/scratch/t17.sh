#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
until [ -f /tmp/mi/pw.done ]; do sleep 3; done
W=/home/user/workspace/VR-Poker; cd /tmp/wt20; O=/tmp/mouth-proof/don17; rm -rf $O; mkdir -p $O
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear,left34 --faces laugh,smile --head /tmp/don/out/donnie-head.rough.glb --out $O | tail -1
python3 $W/pipeline/mouth/bake.py --man donnie --glb /tmp/don/out/donnie-head.rough.glb --face aaWidest --out /tmp/don/out/aa17.rough.glb | tail -1 | cut -c1-80
node pipeline/mouth/proof.mjs --man Donnie --tiers rough --views seat,frontNear,left34 --serve /tmp/don/out/aa17.rough.glb --as aaWidest --out $O | tail -1
echo rough > /tmp/mi/t17.rough.done
node pipeline/mouth/proof.mjs --man Donnie --tiers film --views seat,frontNear,left34 --faces laugh --head /tmp/don/out/donnie-head.film.glb --out $O | tail -1
python3 $W/pipeline/mouth/bake.py --man donnie --glb /tmp/don/out/donnie-head.film.glb --face aaWidest --out /tmp/don/out/aa17.film.glb | tail -1 | cut -c1-80
node pipeline/mouth/proof.mjs --man Donnie --tiers film --views frontNear --serve /tmp/don/out/aa17.film.glb --as aaWidest --out $O | tail -1
echo done > /tmp/mi/t17.done
