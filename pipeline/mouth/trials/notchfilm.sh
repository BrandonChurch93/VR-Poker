#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# notchfilm.sh <label> <dir of sal-head.film.glb>: B3011 (3): D2.10's frame 9 on the game's own take, film, the front view alone (13.3 degrees upright), for one
# trial of the V notch at Sal's lower lip; into /tmp/mouth-proof/b2952/<label>/ with the names of b2952.sh. One draw, through slot.sh.
l=$1; D=$2; O=/tmp/mouth-proof/b2952; mkdir -p $O/$l
/tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers film --views front --take D2.10 --frames 9 --head $D/sal-head.film.glb --out $O/$l > $O/log.$l.film.D2.10.txt 2>&1 || echo FAILED $l"
for f in $O/$l/sal_film_front_*.png; do [ -f "$f" ] && mv "$f" "${f/_front_/_front13.3_}"; done
echo "$l film front drawn $(date +%T)"; echo d > /tmp/mi/notchfilm.done
