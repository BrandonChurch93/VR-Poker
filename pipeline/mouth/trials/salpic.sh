#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salpic.sh <out name> <tick> <label=dir of sal-head.<tier>.glb> ...: B2753: Sal's laugh on the game's own page over merge 31 (/tmp/wt26; proof.mjs --line F1.03
# --ticks <tick>; the page's laugh is driven by proof.mjs's own sound, which at tick 136 gives the jaw 1.000, hold 1.000 and shake -0.974 that F1.03's own sound
# gives there: peakcmp.ts), views front (13.3 degrees upright) and seat (the seat's eye, 26.3 degrees upright), both tiers, each head named served in place of the
# tree's. Lit stills in /tmp/mouth-proof/sal231/pic/<out name>/<label>/. One draw at a time through slot.sh.
n=$1; T=$2; shift 2; O=/tmp/mouth-proof/sal231/pic/$n
for p in "$@"; do l=${p%%=*}; D=${p##*=}; mkdir -p $O/$l
  for t in rough film; do
    echo "$l $t: head $D/sal-head.$t.glb blob $(git -C /home/user/workspace/VR-Poker hash-object $D/sal-head.$t.glb | cut -c1-8)"
    /tmp/mi/slot.sh bash -c "cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Sal --tiers $t --views front,seat --faces laugh --line F1.03 --ticks $T --head $D/sal-head.$t.glb --out $O/$l > $O/log.$l.$t.txt 2>&1 || echo FAILED $l $t"
  done
done
cat $O/*/ticks.jsonl 2>/dev/null | cut -c1-160
echo d > /tmp/mi/salpic.$n.done
