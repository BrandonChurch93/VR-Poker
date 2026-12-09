#!/bin/bash
# chain2.sh: the second sheet's draws, one at a time: P = h19x as it stands (trial reach 88cee1a8), Q = reach.orig (b9b655fe), then the trial's file back.
E=0.14,1.17,-0.02; A=-0.31,0.775,-0.005; F=30
S=/tmp/gen/wr/shove/sheet; X=/tmp/gen/h19x; O=$X/out/work/men_pace
cp $X/src/scenes/men/reach.ts $S/reach.trial.keep.ts
for t in rough film; do bash $S/draw2.sh shP $t $E $A $F; cp $O/vince_row-ante_${t}_strip3_shP.png $O/vince_row-ante_${t}_strip3_shP.json $S/P2/; done
cp /tmp/gen/wr/shove/reach.orig.ts $X/src/scenes/men/reach.ts.tmp && mv -f $X/src/scenes/men/reach.ts.tmp $X/src/scenes/men/reach.ts
for t in rough film; do bash $S/draw2.sh shQ $t $E $A $F; cp $O/vince_row-ante_${t}_strip3_shQ.png $O/vince_row-ante_${t}_strip3_shQ.json $S/Q2/; done
cp $S/reach.trial.keep.ts $X/src/scenes/men/reach.ts.tmp && mv -f $X/src/scenes/men/reach.ts.tmp $X/src/scenes/men/reach.ts
echo "chain2 END $(TZ=America/Boise date +%H:%M:%S); reach back to $(git -C /home/user/workspace/VR-Poker hash-object $X/src/scenes/men/reach.ts)" | tee -a $S/times; touch $S/chain2.done
