#!/bin/bash
# liningread.sh: /root/vince_head_second's two finds of 12:16 PM (the lining nearest the seat's eye: rough, widest speech, over the upper teeth at the middle;
# the laugh's top, at the two corners), read by HIS tool (skin_paint/lip_mid_read.py at 7007b60b, a copy in /dev/shm with one line changed: where it finds
# mouth_read.py, here b79ccfcb's copy in /dev/shm) and HIS page reads (skin_paint/page_weights.{laugh,rest}.{film,rough}.placed.json at 7007b60b), on
#   placed = the head pair as d3a519d4 holds it (film ce2108cb, rough b8de1b3f): the control, his own numbers
#   fitted = the trial's made film file (e681627e…, VT90L's but for 79 bytes) and VT90L's rough file (ad91a0d7…)
# Files alone: no draw, no browser. All in /dev/shm.
cd /dev/shm/mi/vh2; V=/dev/shm/mi/v79
LA="the laugh's still as the page lays it (C6.21, tick 60 of the laugh)"; WS="the widest speech laid over the rest's still"
for t in film rough; do for s in placed fitted; do
  if [ $s = placed ]; then G=$V/in/vince-head.$t.glb; else G=$V/VT90Rp/vince-head.$t.glb; fi
  python3 lip_mid_read.shm.py $G page_weights.laugh.$t.placed.json "$LA" 590,350,672,385 > laugh.$t.$s.txt 2> laugh.$t.$s.err || echo "STOPPED laugh $t $s: $(tail -1 laugh.$t.$s.err | cut -c1-200)"
  python3 lip_mid_read.shm.py $G page_weights.rest.$t.placed.json "$WS" 600,356,690,372 viseme_aa=1 jawOpen=0.749 > wide.$t.$s.txt 2> wide.$t.$s.err || echo "STOPPED wide $t $s: $(tail -1 wide.$t.$s.err | cut -c1-200)"
  for k in laugh wide; do echo "== $k $t $s ($(sha256sum $G | cut -c1-12))"; grep "px under luma 70\|ABOVE" $k.$t.$s.txt | cut -c1-600; done
done; done
echo d > liningread.done
