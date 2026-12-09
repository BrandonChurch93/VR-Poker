#!/bin/bash
# proposal's cause print (B5072): the two eye boxes of the standing pair's laugh stills (26.3, gl, the join's fit) traced px by px
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; O=/dev/shm/g/prop; cd $D || exit 1
for t in film rough; do for e in left=700,378,764,414 right=834,378,916,414; do
  python3 -B trace_box.py --still /dev/shm/rr3/w/w7F.$t.laugh.png --glb /dev/shm/f/w7.n.$t.glb --box ${e#*=} --out $O/eye.$t.${e%%=*}.trace.json > $O/eye.$t.${e%%=*}.trace.log 2>&1; echo "$t ${e%%=*} exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $O/eye.trace.done.txt
done; done; rm -rf $D/__pycache__
