#!/bin/bash
# control102.sh: read102.py's control BEFORE the build: every step with CONTROL=1 (the 'trial' is VT101f itself and its own stills). Asked of each step: it runs
# to its end; the stills differ on 0 px; the counts are the base's own. 'lay' must read 38 px and so end NOT MET (exit 8): that is the control's right answer.
# 'bar4' reads run101.out's own bar 4 print of VT101f. No build, no draw; one process at a time.
D=/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5718; export CONTROL=1 PYTHONDONTWRITEBYTECODE=1; cd /dev/shm/mi
# The second control run (after read102.py's one mend) runs the four q3 steps alone: STEPS=q3.
run() { python3 $D/read102.py $1 2>&1 | cut -c1-700; echo "---- exit ${PIPESTATUS[0]} of: $1"; }
if [ "${STEPS:-}" != q3 ]; then run "lay"; run "bar4 /dev/shm/mi/vt101/run101.out"; fi
for s in "q3 wide 13.3" "q3 laugh 13.3" "q3 wide 70" "q3 laugh 70"; do run "$s"; done
if [ "${STEPS:-}" != q3 ]; then for s in "g1" "close" "laugh" "seat wide" "seat laugh"; do run "$s"; done; fi
