#!/bin/bash
# SCRATCH wt1_rows.sh (B5976 (4c), bars (b) and (g)): my three unit files by t2_rows.sh, on bcbbbe7c with the trial's fit
# (pipeline/mouth/fit/donnie.json) and the trial's film head file laid in (label wt1); the rough file stays the base's. The base's rows
# as it lies are kept in /tmp/t2d/rows.wr1base. No browser file. wtJ is put back at 4afd7ee6e.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/l16; rm -f $D/rows.done; F="pipeline.mouth.bytes scene.donnie.mouth-inside scene.donnie.mouth-tone"
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/rows.done; exit 1; }
cd /tmp/wtJ; cp $D/tool/fit/donnie.json pipeline/mouth/fit/donnie.json; cp /tmp/l11/wt1.film.glb public/assets/men/donnie-head.film.glb
echo "laid: $(git status --short | tr '\n' ' ') rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8)" > $D/rows.laid
bash /tmp/t2d/t2_rows.sh wt1 $F
back; echo "ALL wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/rows.done
