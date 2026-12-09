#!/bin/bash
# cells.sh: a read (no draw, no build): ad91a0d7's rough file, each sub-px of the mask's box by its triangle's rows, weights and texel, at the two poses.
cd /dev/shm/mi/vh2; G=/dev/shm/mi/v79/VT90Rp/vince-head.rough.glb; O=/dev/shm/mi/roof; rm -f $O/cells.done; export PYTHONDONTWRITEBYTECODE=1
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') root $(df -m / | awk 'NR==2{print $4}') shm $(df -m /dev/shm | awk 'NR==2{print $4}'); file $(sha256sum $G | cut -c1-12)"
LMR_OUT=$O/laugh.npz LMR_CELLS=$O/laugh.cells.npy python3 $O/cells.py $G page_weights.laugh.rough.placed.json "the laugh's still (C6.21, tick 60)" 585,340,680,400 > $O/laugh.txt 2> $O/laugh.err || echo "STOPPED laugh: $(tail -1 $O/laugh.err | cut -c1-200)"
LMR_OUT=$O/wide.npz LMR_CELLS=$O/wide.cells.npy python3 $O/cells.py $G page_weights.rest.rough.placed.json "the widest speech over the rest's still" 595,345,695,410 viseme_aa=1 jawOpen=0.749 > $O/wide.txt 2> $O/wide.err || echo "STOPPED wide: $(tail -1 $O/wide.err | cut -c1-200)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') done"; echo d > $O/cells.done
