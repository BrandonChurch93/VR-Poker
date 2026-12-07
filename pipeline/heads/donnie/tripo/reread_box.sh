#!/bin/bash
# tr.sh name still glb box mix : trace_box.py of a box, then doubled_rows_cover.py's page reading, then box_px_what.py
cd /home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; N=$1; S=$2; G=$3; B=$4; M=$5; W=/tmp/rr/b; mkdir -p $W
python3 trace_box.py --still $S --glb $G --box $B --out $W/tr.$N.json > $W/tr.$N.log 2>&1 || { echo "tr $N trace FAILED" >> /tmp/rr/done.txt; exit 1; }
python3 doubled_rows_cover.py --glb $G --mixes "$(cat /tmp/fleck/mixes3.json)" --eye-from-record $S.record.json --page-trace $W/tr.$N.json --page-trace-mix $M --out $W/cv.$N.json > /dev/null 2>$W/cv.$N.err
python3 box_px_what.py --still $S --trace $W/tr.$N.json --cover $W/cv.$N.json --mix $M --box $B --out $W/what.$N.json > /dev/null 2>$W/what.$N.err
echo "tr $N done exit $? $(date -u +%T)" >> /tmp/rr/done.txt
