#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# q8.sh: after q9.sh's rough part: Vince's trial WN, what bar 1 (B2139 (4), B2178 (1), (3)) still wants on the face views: (a) film smile and rest with the far sheet and the blue
# body; (b) the shell probe (bake.py --probe) at the seat and the three face views, rough then film, the four faces: its px stand beside the bar's rows
while [ ! -f /tmp/mi/q9.rough.done ]; do sleep 5; done
export VFLAGS="--faceTurn -35.8 --faceAim -0.7352,1.2257,0.0768"; W=/home/user/workspace/VR-Poker
/tmp/mi/vface.sh film /tmp/vin33/WNf /tmp/mouth-proof/vin33/WNf 24524 faceFront,faceLeft34,faceRight34 smile rest
echo a > /tmp/mi/q8.a.done
for t in rough film; do D=$([ $t = film ] && echo /tmp/vin33/WNf || echo /tmp/vin33/WN); O=$([ $t = film ] && echo /tmp/mouth-proof/vin33/WNf/probe || echo /tmp/mouth-proof/vin33/WN/probe); mkdir -p $O
  for f in aaWidest laugh smile rest; do /tmp/mi/guard.sh || exit 1
    python3 $W/pipeline/mouth/bake.py --man vince --glb $D/vince-head.$t.glb --face $f --out $D/b/probe.$t.$f.glb --probe > $D/b/probe.$t.$f.note 2>&1
    (cd /tmp/wt26 && node pipeline/mouth/proof.mjs --man Vince --tiers $t --views seat,faceFront,faceLeft34,faceRight34 --serve $D/b/probe.$t.$f.glb --as ${f}probe --out $O $VFLAGS > $O/logg.$t.$f.txt 2>&1) || echo "FAILED probe $t $f"
    rm -f $D/b/probe.$t.$f.glb
    for v in seat faceFront faceLeft34 faceRight34; do echo "PROBE $t $v $f: $(python3 /tmp/mi/probepx.py $O/vince_${t}_${v}_${f}probe.png 2>&1 | tr '\n' ' ' | cut -c1-600)"; done
  done; echo $t > /tmp/mi/q8.$t.done
done
echo d > /tmp/mi/q8.done
