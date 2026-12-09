#!/bin/bash
# shares_cull.sh: shares.sh again, ONE-SIDED (written after the print; band.py found READ A's band to be the lining seen from its back): the same copy of the
# tool with one more added line in its drawing loop, "if den >= 0: continue", that leaves out a triangle seen from its back, as the page draws clay_head
# (doubleSided false in the file). The widest speech's box is 10 rows taller (to y 410). What follows is shares.sh's own head:
# for the lit read of B5266 (4), READ A's masks. The head builder's files-alone read (skin_paint/lip_mid_read.py at 7007b60b, a copy in /dev/shm
# with two changes: where it finds mouth_read.py, and one added last line that saves its per-px shares by kind and its unlit luma to the file LMR_OUT names)
# with HIS page weights (page_weights.{laugh,rest}.{film,rough}.placed.json at 7007b60b), at his camera, in boxes taller than Report 249's so that the
# fitted opening is not cut at the bottom: the laugh 585,340,680,400; the widest speech 595,345,695,410. One at a time; no draw, no browser; all in /dev/shm.
cd /dev/shm/mi/vh2; V=/dev/shm/mi/v79; O=/dev/shm/mi/lit/shares_cull; mkdir -p $O
for t in rough film; do for s in placed fitted; do
  if [ $s = placed ]; then G=$V/in/vince-head.$t.glb; else G=$V/VT90Rp/vince-head.$t.glb; fi
  LMR_OUT=$O/laugh.$t.$s.npz python3 lip_mid_read.cull.py $G page_weights.laugh.$t.placed.json "the laugh's still (C6.21, tick 60)" 585,340,680,400 > $O/laugh.$t.$s.txt 2> $O/laugh.$t.$s.err || echo "STOPPED laugh $t $s: $(tail -1 $O/laugh.$t.$s.err | cut -c1-200)"
  LMR_OUT=$O/wide.$t.$s.npz python3 lip_mid_read.cull.py $G page_weights.rest.$t.placed.json "the widest speech over the rest's still" 595,345,695,410 viseme_aa=1 jawOpen=0.749 > $O/wide.$t.$s.txt 2> $O/wide.$t.$s.err || echo "STOPPED wide $t $s: $(tail -1 $O/wide.$t.$s.err | cut -c1-200)"
  echo "$t $s ($(sha256sum $G | cut -c1-12)): $(ls $O | grep -c "$t.$s.npz") files"
done; done
echo d > $O/shares.done
