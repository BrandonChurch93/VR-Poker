#!/bin/bash
# prjf.sh FRAME: proj.mjs on rough at FRAME on the standing tree; nulls: posed and after against before.
F=$1; T=/tmp/wp/thr2; cd /home/user/workspace/VR-Poker; export VRPOKER_AGENT=hands_unit_twentyfive; rm -rf $T/op_rough_$F
echo "before: $(git rev-parse HEAD | cut -c1-8) changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" > $T/op_rough_$F.log
node $T/proj.mjs rough $F $T/op_rough_$F >> $T/op_rough_$F.log 2>&1; echo "exit $? changed $(git status --short | wc -l) free $(df -m /home/user | tail -1 | awk '{print $4}')" >> $T/op_rough_$F.log
cd $T; { for s in posed after; do echo "$s against before: $(PYTHONDONTWRITEBYTECODE=1 python3 /tmp/wp/rib/px.py op_rough_$F/before.png op_rough_$F/$s.png 2>&1 | tail -n 1 | cut -c1-90)"; done; } > t_prj_rough_$F.txt
rm -rf $T/__pycache__; touch prjf_$F.done
