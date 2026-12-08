#!/bin/bash
# SCRATCH q48.sh: the row file of commit A (rows from his face's front, the seat beside on rough, the new row) laid over 769825d7 in /tmp/wtJ: tsc, then the page's rows: rough at the tree's 0.6 with g1's rough (the trial) and the tree's own; rough at 0.8; film at 0.6 (tree's own film)
C=769825d709f83b6e47d0c60064ce136063d85c6f; rm -f /tmp/s74/q48.done /tmp/s74/q48.prog; exec > /tmp/s74/q48.out 2>&1


rm -rf /tmp/lay; cp -r /tmp/layA /tmp/lay
ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_A_treeR06.log tests/world.donnie.mouthpage -t rough; echo "treeR06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s74/q48.prog
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/g1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_A_g1R06.log tests/world.donnie.mouthpage -t rough; echo "g1R06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s74/q48.prog
rm -rf /tmp/lay; cp -r /tmp/layA08 /tmp/lay
ENVV="DONNIE_MOUTHPAGE_ROUGH=/tmp/hd/g1.rough.glb" bash /tmp/don/oneb.sh $C /tmp/slit/pg_A_g1R08.log tests/world.donnie.mouthpage -t rough; echo "g1R08 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s74/q48.prog
rm -rf /tmp/lay; cp -r /tmp/layA /tmp/lay
ENVV="" bash /tmp/don/oneb.sh $C /tmp/slit/pg_A_treeF06.log tests/world.donnie.mouthpage -t film; echo "treeF06 $(TZ=America/Boise date '+%-I:%M:%S %p')" >> /tmp/s74/q48.prog
rm -rf /tmp/lay; echo ALL $(TZ=America/Boise date '+%-I:%M:%S %p') > /tmp/s74/q48.done
