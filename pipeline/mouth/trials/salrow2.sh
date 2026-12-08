#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salrow2.sh <frame> <name=glb> ...: salrow.sh's draw for stills named one by one (a mask or noskin glb made before by maskhead.py), film, front, D2.10.
F=$1; shift; O=/tmp/mouth-proof/salrow
for k in "$@"; do n=${k%%=*}; h=${k##*=}; mkdir -p $O/$n
  /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers film --views front --take D2.10 --frames $F --head $h --out $O/$n > $O/log.$n.txt 2>&1 || echo FAILED $n"; echo "$n drawn $(date +%T)"
done
echo d > /tmp/mi/salrow2.done
