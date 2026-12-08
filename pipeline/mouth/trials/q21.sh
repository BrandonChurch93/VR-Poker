#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q21.sh: after q20.sh: a measure, not a row: C5.05's frames 54..57 on Vince's WS4 with the lamp's shadow map off (the scratch tree /tmp/wt31v reads ?noshadow
# for the measure; without the query it draws as before), to tell whether the dark of the tongue's flank and of the hollow in the corner box is the lamp's shadow
while [ ! -f /tmp/mi/q20.done ]; do sleep 5; done
T=/tmp/wt31v; H=$T/public/assets/men/vince-head.rough.glb; g=/tmp/vin33/WS4/vince-head.rough.glb; O=/tmp/mouth-proof/vin31/WS4ns; mkdir -p $O
/tmp/mi/guard.sh || exit 1
cp $g $H; (cd $T && C505_NOSHADOW=1 node tools/_count_c505.mjs $O/plain 54,55,56,57 > $O/log.plain.txt 2>&1) || echo "FAILED plain"
/tmp/mi/guard.sh || exit 1
python3 /tmp/mi/maskhead.py $g $H > $O/mask.note 2>&1; (cd $T && C505_NOSHADOW=1 node tools/_count_c505.mjs $O/count 54,55,56,57 > $O/log.count.txt 2>&1) || echo "FAILED mask"
cp /tmp/mi/vince-head.rough.m31.glb $H; echo "put back: $(sha256sum $H | cut -c1-16)"
python3 /tmp/mi/c505row.py $O/plain; python3 /tmp/mi/c505parts.py $O
echo d > /tmp/mi/q21.done
