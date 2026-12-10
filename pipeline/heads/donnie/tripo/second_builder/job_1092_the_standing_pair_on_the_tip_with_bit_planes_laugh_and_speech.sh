#!/bin/bash
# job 1092 (second builder; B5893 (2), Dec 10): a read, no build. The standing pair (rough 0ede6f9a, film ecafd11e, by --head) on the
# tip's page /tmp/w/j3 from the seat at 26.3 degrees, the laugh and the widest speech frame, with bit planes: so that the px of the
# teeth's own draws at the tip's turn can be read on the same files as on my own tree (job 1091 drew the tip with the tip's own pair).
# Disk printed before each browser run; none under 2,000 MB; one browser at a time. Names: tipstf.TIER.FACE.whole.
M=/home/user/workspace/VR-Poker; S=$M/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b8; W=/dev/shm/rr3/t6; L=$G/job1092.log; T=$S/ring_still_root_named_flat_by_bit_planes.mjs
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
echo "job 1092 start $(mt) free $(free) MB" > $L
SP3=$(python3 -c "import json;print(json.dumps(json.load(open('$G/speech.j3.json'))['shapes'],separators=(',',':')))"); SH3=$(cat /dev/shm/g/b6/laughpeak.j3.shapes.json)
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --px 1600,900 --fov 26.3 --look 0,1.25,0.898"
one() { n=$1; shift; f=$(free); [ "$f" -ge 2000 ] || { say "$n not drawn: $f MB, under 2,000 MB"; return; }; xvfb-run -a node $T "$@" --drawer gl --port 4641 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null; say "$n exit $? (free before $f MB)"; }
for tier in rough film; do
  n=tipstf.$tier.laugh.whole; one $n --root /tmp/w/j3 --tier $tier --head /dev/shm/t/w7.$tier.glb $SEAT --action laugh --acted 176 --lasts 476 --face laughpeak --shapes "$SH3" --flat
  python3 -B $S/flat_parts_px_in_a_box_by_bit_planes.py --still $W/$n.png --box 0,0,1599,899 --out $G/parts.$n.json > $G/parts.$n.txt 2>&1 || say "$n parts reader failed"
  n=tipstf.$tier.speech.whole; one $n --root /tmp/w/j3 --tier $tier --head /dev/shm/t/w7.$tier.glb $SEAT --face speechwidest --shapes "$SP3" --flat
  python3 -B $S/flat_parts_px_in_a_box_by_bit_planes.py --still $W/$n.png --box 0,0,1599,899 --out $G/parts.$n.json > $G/parts.$n.txt 2>&1 || say "$n parts reader failed"
done
rm -rf $S/__pycache__
say "trees: j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; free $(free) MB; done"
