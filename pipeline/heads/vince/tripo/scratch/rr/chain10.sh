# after n's chain: the gate alone on trial p; if it reads the five standing reds and no other, p's rows
until [ -f /tmp/vh/rr/n_7 ]; do sleep 5; done
bash /tmp/vh/run_gate.sh /tmp/vh/fl/sh/p; cp /tmp/vh/gate.result /tmp/vh/gate.p.rd57.result; cp /tmp/vh/gate.test.log /tmp/vh/gate.p.rd57.test.log
rg "^ FAIL " /tmp/vh/gate.p.rd57.test.log | sort -u > /tmp/vh/p.reds.txt
if grep -q "^tsc 0" /tmp/vh/gate.p.rd57.result && cmp -s /tmp/vh/p.reds.txt /tmp/vh/five.txt; then echo five > /tmp/vh/rr/p_gate; else echo other > /tmp/vh/rr/p_gate; exit 0; fi
J='{"jawsMoveNotUnderM": 0, "lowestEdgeOfTheLipsSkinAlone": true, "jawUnderM": -0.015}'
bash /tmp/vh/rr/chain6.sh p A "$J"
bash /tmp/vh/rr/chain6.sh p B "$J"
touch /tmp/vh/rr/p_7
