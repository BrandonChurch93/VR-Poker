#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# saltr.sh <variant dir under /tmp/sal> <tiers comma> : game's stills, D2.10 laugh ticks 18,70, seat, with that variant's piece
v=$1; tiers=$2; cd /tmp/wt20
for t in ${tiers//,/ }; do
  node pipeline/mouth/proof.mjs --man Sal --line D2.10 --tiers $t --views seat --faces laugh --ticks 18,70 --head /tmp/sal/$v/sal-head.$t.glb --out /tmp/mouth-proof/sal24/$v > /tmp/sal/$v/proof.$t.log 2>&1 || echo FAILED $v $t
done
touch /tmp/sal/$v/done.$tiers
