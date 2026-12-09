#!/bin/bash
# cellsfilm2.sh: a read (no draw, no build): the carried film file (VT90Rp's film, e681627e), the laugh's peak, each sub-px of the mask's box by its triangle's rows.
cd /dev/shm/mi/vh2; G=/dev/shm/mi/v79/VT90Rp/vince-head.film.glb; O=/dev/shm/mi/roof; rm -f $O/cellsfilm2.done; export PYTHONDONTWRITEBYTECODE=1
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') root $(df -m / | awk 'NR==2{print $4}') shm $(df -m /dev/shm | awk 'NR==2{print $4}'); file $(sha256sum $G | cut -c1-12)"
LMR_OUT=$O/laugh.film.npz LMR_CELLS=$O/laugh.film.cells.npy python3 $O/cells.py $G page_weights.laugh.film.placed.json "the laugh's still (C6.21, tick 60)" 585,340,680,400 > $O/laugh.film.txt 2> $O/laugh.film.err || echo "STOPPED laugh film: $(tail -1 $O/laugh.film.err | cut -c1-200)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') done"; echo d > $O/cellsfilm2.done
