# after p's chain: trial q (p with leaveM 0.0001) made, the gate alone on it, its rows if the gate reads the five; then chain11 (a)
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
until [ -f /tmp/vh/rr/p_7 ] || [ "$(cat /tmp/vh/rr/p_gate 2>/dev/null)" = other ]; do sleep 5; done
J='{"jawsMoveNotUnderM": 0, "lowestEdgeOfTheLipsSkinAlone": true, "jawUnderM": -0.015, "leaveM": 0.0001}'
T=pipeline/heads/vince/tripo
rm -rf /tmp/vh/fl/sh/q
python3 -B $T/upper_front.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/q /tmp/vh/rr/q.pre.record.json "$J" > /tmp/vh/rr/q.pre.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json /tmp/vh/fl/sh/q/; rm -rf $T/__pycache__
git hash-object /tmp/vh/fl/sh/q/vince-head.film.glb /tmp/vh/fl/sh/q/vince-head.rough.glb > /tmp/vh/rr/q.gated.blobs
bash /tmp/vh/run_gate.sh /tmp/vh/fl/sh/q; cp /tmp/vh/gate.result /tmp/vh/gate.q.rd57.result; cp /tmp/vh/gate.test.log /tmp/vh/gate.q.rd57.test.log
rg "^ FAIL " /tmp/vh/gate.q.rd57.test.log | sort -u > /tmp/vh/q.reds.txt
if grep -q "^tsc 0" /tmp/vh/gate.q.rd57.result && cmp -s /tmp/vh/q.reds.txt /tmp/vh/five.txt; then echo five > /tmp/vh/rr/q_gate; else echo other > /tmp/vh/rr/q_gate; fi
if [ "$(cat /tmp/vh/rr/q_gate)" = five ]; then
bash /tmp/vh/rr/chain6.sh q A "$J"
bash /tmp/vh/rr/chain6.sh q B "$J"
fi
touch /tmp/vh/rr/q_7
touch /tmp/vh/rr/p_7
bash /tmp/vh/rr/chain11.sh
