#!/bin/bash
# SCRATCH draw_give.sh <samples>: ONE far-dots draw of wr2's rough with the knob copy laid in (B6018 (4)); disk and memory printed before; floors 3,000 MB and 1,500 MB.
N=$1; D=/tmp/l30; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; L=$D/far_give$N.rough.log; rm -f $D/give$N.done
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/give$N.prog; }; : > $D/give$N.prog
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "STOPPED under a floor before the draw"; echo stop > $D/give$N.done; exit 1; }
[ -e /tmp/lay ] && { P "STOPPED: /tmp/lay stands already"; echo stop > $D/give$N.done; exit 1; }
mkdir -p /tmp/lay/tests; cp $D/fardots.samples.knob.ts /tmp/lay/tests/world.donnie.fardots.test.ts; P "before the draw with $N samples given"
ENVV="DONNIE_FARDOTS_ROUGH=/tmp/l18/wr2.rough.glb DONNIE_FARDOTS_GIVE=$N" bash /tmp/don/cap.sh $C $L tests/world.donnie.fardots -t "rough"
rm -rf /tmp/lay; P "after: $(cat $L.capdone 2>/dev/null)"; echo done > $D/give$N.done
