#!/bin/bash
# SCRATCH wk1_rows.sh (B6009 (5), bar F): my three unit files by t2_rows.sh on bcbbbe7c with the make's fit and tool (pipeline/mouth/fit/donnie.json,
# pipeline/mouth/fit_mouth.py) and the make's rough head file laid in (label wk1). The base's numbers are /tmp/t2d/rows.wr2 (wr2 laid the same way). No browser file. wtJ is put back at 4afd7ee6e.
C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; D=/tmp/l21; rm -f $D/rows.done; F="pipeline.mouth.bytes scene.donnie.mouth-inside scene.donnie.mouth-tone"
back(){ cd /tmp/wtJ; rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/rows.done; exit 1; }
cp $D/tool/fit/donnie.json pipeline/mouth/fit/donnie.json; cp $D/tool/fit_mouth.py pipeline/mouth/fit_mouth.py; cp $D/wk1.rough.glb public/assets/men/donnie-head.rough.glb
echo "laid: $(git status --short | tr '\n' ' ') rough $(sha256sum public/assets/men/donnie-head.rough.glb | cut -c1-8) disk $(df -m /tmp | awk 'NR==2{print $4}')" > $D/rows.laid
bash /tmp/t2d/t2_rows.sh wk1 $F
back; echo "ALL wtJ $(git -C /tmp/wtJ rev-parse --short=9 HEAD) stray $(git -C /tmp/wtJ status --short | wc -l) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/rows.done
