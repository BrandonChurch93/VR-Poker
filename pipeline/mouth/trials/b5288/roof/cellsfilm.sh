#!/bin/bash
# cellsfilm.sh: a read (no draw, no build): the carried film file (VT90Rp's film), the widest speech, each sub-px of the mask's box by its triangle's rows.
cd /dev/shm/mi/vh2; G=/dev/shm/mi/v79/VT90Rp/vince-head.film.glb; O=/dev/shm/mi/roof; rm -f $O/cellsfilm.done; export PYTHONDONTWRITEBYTECODE=1
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') root $(df -m / | awk 'NR==2{print $4}') shm $(df -m /dev/shm | awk 'NR==2{print $4}'); file $(sha256sum $G | cut -c1-12)"
LMR_OUT=$O/wide.film.npz LMR_CELLS=$O/wide.film.cells.npy python3 $O/cells.py $G page_weights.rest.film.placed.json "the widest speech over the rest's still" 595,345,695,410 viseme_aa=1 jawOpen=0.749 > $O/wide.film.txt 2> $O/wide.film.err || echo "STOPPED wide film: $(tail -1 $O/wide.film.err | cut -c1-200)"
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') done"; echo d > $O/cellsfilm.done
