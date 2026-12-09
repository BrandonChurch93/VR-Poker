#!/bin/bash
# chain.sh: B5266 (4): the eight draws, one at a time, rough first. placed = the head pair as d3a519d4 holds it; fitted = VT90Rp's film file, VT90L's rough.
V=/dev/shm/mi/v79; rm -f /dev/shm/mi/lit/chain.done
for t in rough film; do for m in laugh wide; do for s in placed fitted; do
  if [ $s = placed ]; then G=$V/in/vince-head.$t.glb; else G=$V/VT90Rp/vince-head.$t.glb; fi
  bash /dev/shm/mi/lit/drawlit.sh $s $t $G $m
  if [ ! -s /dev/shm/mi/lit/$s/vince_${t}_cam_$([ $m = laugh ] && echo laugh || echo aaWidest).png ]; then echo "NO STILL from $s $t $m: the chain stops here (no second try)"; echo stopped > /dev/shm/mi/lit/chain.done; exit 1; fi
done; done; done
echo done > /dev/shm/mi/lit/chain.done
