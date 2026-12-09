#!/bin/bash
# trial_r1_read_bar5_with_the_fitted_file.sh (trial r1, bar 5): trial_r1_reads.sh handed lips_on_the_page.py the RAW head file
# and the reader stopped ("the still was drawn with another head file"; exit 1, no number written). This reads bar 5 again with
# the FITTED file each still was drawn with, on r1's laugh still and, beside it, on the standing rough's laugh still of the same
# kind (w7F.rough.laugh.png). The bar's "today" (14, 9, 13) is the folder's own print lips_on_the_page.json, read on another
# still of the standing rough; both are said. It changes nothing in the tree; prints to /dev/shm/g/r1r.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; W=/dev/shm/rr3/w; F=/dev/shm/f; G=/dev/shm/g/r1r; cd $D || exit 1
for k in r1 w7; do
  python3 -B lips_on_the_page.py --still $W/${k}F.rough.laugh.png --glb $F/$k.n.rough.glb --json $D/donnie-head.rough.json --mustache-mm 111.25 --out $G/bar5_lips_on_the_page_${k}F_rough_laugh.json > $G/bar5_again_$k.txt 2>&1; echo "bar 5 again $k exit $?" >> $G/log.txt
done; rm -rf __pycache__
