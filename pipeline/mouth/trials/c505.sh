#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# c505.sh <name> <vince rough head.glb>: the row of B2008 (4) on a trial head: the head laid into the scratch tree /tmp/wt31v (merge 31) as Vince's rough head,
# frames 54..57 of C5.05 from the sound's owner's eye (tools/_count_c505.mjs), plain and then as the part mask (maskhead.py); merge 31's own head is put back after.
n=$1; g=$2; T=/tmp/wt31v; H=$T/public/assets/men/vince-head.rough.glb; O=/tmp/mouth-proof/vin31/$n; mkdir -p $O
[ -f /tmp/mi/vince-head.rough.m31.glb ] || cp $H /tmp/mi/vince-head.rough.m31.glb
/tmp/mi/guard.sh || exit 1
cp $g $H; (cd $T && node tools/_count_c505.mjs $O/plain 54,55,56,57 > $O/log.plain.txt 2>&1) || echo "FAILED plain"
/tmp/mi/guard.sh || exit 1
python3 /tmp/mi/maskhead.py $g $H > $O/mask.note 2>&1; (cd $T && node tools/_count_c505.mjs $O/count 54,55,56,57 > $O/log.count.txt 2>&1) || echo "FAILED mask"
cp /tmp/mi/vince-head.rough.m31.glb $H; echo "put back: $(sha256sum $H | cut -c1-16)"
python3 /tmp/mi/c505row.py $O/plain
echo d > /tmp/mi/c505.$n.done
