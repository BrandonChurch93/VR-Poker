# trial s (q's numbers with the line's edges read too inside the box of B3316 (1)): made, the gate alone on it, its rows if the gate reads the five
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
L=${1:-s}; J=${2}
export BOX=${BOX:-'[[557, 330, 577, 690]]'}; export INBAR='{"theSkinBeforeTheLine": 6.0}'
T=pipeline/heads/vince/tripo
rm -rf /tmp/vh/fl/sh/$L
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/$L /tmp/vh/rr/$L.pre.record.json "$J" > /tmp/vh/rr/$L.pre.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json /tmp/vh/fl/sh/$L/; rm -rf $T/__pycache__
git hash-object /tmp/vh/fl/sh/$L/vince-head.film.glb /tmp/vh/fl/sh/$L/vince-head.rough.glb > /tmp/vh/rr/$L.gated.blobs
bash /tmp/vh/run_gate.sh /tmp/vh/fl/sh/$L; cp /tmp/vh/gate.result /tmp/vh/gate.$L.rd57.result; cp /tmp/vh/gate.test.log /tmp/vh/gate.$L.rd57.test.log
rg "^ FAIL " /tmp/vh/gate.$L.rd57.test.log | sort -u > /tmp/vh/$L.reds.txt
if grep -q "^tsc 0" /tmp/vh/gate.$L.rd57.result && cmp -s /tmp/vh/$L.reds.txt /tmp/vh/five.txt; then echo five > /tmp/vh/rr/${L}_gate; else echo other > /tmp/vh/rr/${L}_gate; fi
if [ "$(cat /tmp/vh/rr/${L}_gate)" = five ]; then
bash /tmp/vh/rr/chain6r.sh $L A "$J"
bash /tmp/vh/rr/chain6r.sh $L B "$J"
fi
touch /tmp/vh/rr/${L}_7
