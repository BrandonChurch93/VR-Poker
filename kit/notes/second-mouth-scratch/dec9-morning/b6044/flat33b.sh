#!/bin/bash
# SCRATCH flat33b.sh (B6044 (3), second run; flat33.sh with ONE thing changed: where the bytes differ is printed by where33.py in place of cmp33.py): the far-dots file's own flat pair made from the old base's film and from wt1's film, compared byte for byte; removed after.
# maskhead.py and join_variants.py are bcbbbe7c's as they lie (not mine, not changed), taken out of the commit into /tmp/l34/t. No draw.
D=/tmp/l34; T=$D/t; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; M(){ df -m /tmp | awk 'NR==2{print $4}'; }
[ $(M) -ge 3200 ] || { echo "STOPPED under 3,200 MB"; exit 1; }
echo "disk before $(M) MB $(TZ=America/Boise date '+%-I:%M:%S %p')"; rm -rf $T $D/base $D/wt1; mkdir -p $T $D/base $D/wt1
for f in maskhead.py join_variants.py; do GIT_NO_LAZY_FETCH=1 git -C /home/user/workspace/vr-poker cat-file -p $C:pipeline/mouth/$f > $T/$f || exit 1; done
echo "tools: maskhead.py $(sha256sum $T/maskhead.py | cut -c1-8), join_variants.py $(sha256sum $T/join_variants.py | cut -c1-8), of $C"
for kv in base=/tmp/s113/base.film.glb wt1=/tmp/l11/wt1.film.glb; do n=${kv%%=*}; H=${kv#*=}; f=$D/$n
  python3 -B $T/maskhead.py $H $f/m0.glb > /dev/null && python3 -B $T/join_variants.py $f/m0.glb $f/mask.glb teethflat > /dev/null && python3 -B $T/join_variants.py $H $f/np.glb nopiece > /dev/null && python3 -B $T/maskhead.py $f/np.glb $f/n0.glb > /dev/null && python3 -B $T/join_variants.py $f/n0.glb $f/nomask.glb teethflat > /dev/null || { echo "a step failed on $n"; }
  echo "$n: head $(sha256sum $H | cut -c1-8); mask.glb $(sha256sum $f/mask.glb | cut -c1-16) $(stat -c %s $f/mask.glb) bytes; nomask.glb $(sha256sum $f/nomask.glb | cut -c1-16) $(stat -c %s $f/nomask.glb) bytes"
done
echo "the folder at its most: $(du -sm $D/base $D/wt1 $T | awk '{s+=$1} END{print s}') MB; disk then $(M) MB"
for n in mask nomask; do if cmp -s $D/base/$n.glb $D/wt1/$n.glb; then echo "$n.glb: THE SAME BYTES in both"; else echo "$n.glb: the bytes DIFFER; by where33.py:"; python3 -B $D/where33.py $D/base/$n.glb $D/wt1/$n.glb 2>&1 | cut -c1-300; fi; done
rm -rf $T $D/base $D/wt1; echo "removed: the ten flat files and the two tools' copies; disk after $(M) MB $(TZ=America/Boise date '+%-I:%M:%S %p')"
