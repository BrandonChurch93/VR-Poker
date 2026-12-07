#!/bin/bash
# pf.sh TAG GLB : paint_front.py's five runs (rest, the laugh's peak, the two older laugh mixes, rest against Brandon's file) on one head file
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; TAG=$1; G=$2; O=/tmp/rr/pf; mkdir -p $O/$TAG
M=/tmp/land/r/pf_mixes.json; mix() { python3 -c "import json,sys; print(json.dumps(json.load(open('$M'))[sys.argv[1]]))" $1; }
python3 paint_front.py --head $G --face rest --box=-60,-170,60,-40 --out $O/$TAG --name rest --report $O/$TAG.rest.json > $O/$TAG.rest.log 2>&1; echo "pf $TAG rest exit $?" >> /tmp/rr/done.txt
python3 paint_front.py --head $G --face laugh --shapes "$(mix laugh)" --box=-60,-170,60,-40 --out $O/$TAG --name laugh --report $O/$TAG.laugh.json > $O/$TAG.laugh.log 2>&1; echo "pf $TAG laugh exit $?" >> /tmp/rr/done.txt
python3 paint_front.py --head $G --face before --shapes "$(mix before)" --box=-60,-170,60,-40 --out $O/$TAG --name before --report $O/$TAG.before.json > $O/$TAG.before.log 2>&1; echo "pf $TAG before exit $?" >> /tmp/rr/done.txt
python3 paint_front.py --head $G --face fcd7 --shapes "$(mix fcd7)" --box=-60,-170,60,-40 --out $O/$TAG --name fcd7 --report $O/$TAG.fcd7.json > $O/$TAG.fcd7.log 2>&1; echo "pf $TAG fcd7 exit $?" >> /tmp/rr/done.txt
python3 paint_front.py --head $G --face rest --his /tmp/tripo/donnie_head_tripo_5b6fceb5.glb --place cut.json --kinds donnie.kinds.tri.npz --out $O/$TAG --name his --report $O/$TAG.his.json > $O/$TAG.his.log 2>&1; echo "pf $TAG his exit $?" >> /tmp/rr/done.txt
rm -rf __pycache__; echo "pf $TAG done $(date -u +%T)" >> /tmp/rr/done.txt
