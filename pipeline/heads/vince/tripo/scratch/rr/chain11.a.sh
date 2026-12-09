# after p's chain: the speechAa trial a remade on base c (rough alone), the gate alone on it, then its rows if the gate reads the five
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
until [ -f /tmp/vh/rr/p_7 ] || [ "$(cat /tmp/vh/rr/p_gate 2>/dev/null)" = other ]; do sleep 5; done
C=$(git rev-parse HEAD); C8=$(echo $C | cut -c1-8); O=/tmp/vh/rr/out; T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; W=$(pwd)/out/work/vince_tripo/$C8
rm -rf /tmp/vh/fl/sh/a
python3 -B $T/aa_fold.py /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/a $O/aa_fold.$C8.a.record.json > /tmp/vh/rr/a.apply.log 2>&1
cp /tmp/vh/fl/sh/m3/fit_head.json /tmp/vh/fl/sh/a/
rm -rf $T/__pycache__
bash /tmp/vh/run_gate.sh /tmp/vh/fl/sh/a; cp /tmp/vh/gate.result /tmp/vh/gate.a.rd57.result; cp /tmp/vh/gate.test.log /tmp/vh/gate.a.rd57.test.log
rg "^ FAIL " /tmp/vh/gate.a.rd57.test.log | sort -u > /tmp/vh/a.reds.txt
if grep -q "^tsc 0" /tmp/vh/gate.a.rd57.result && cmp -s /tmp/vh/a.reds.txt /tmp/vh/five.txt; then echo five > /tmp/vh/rr/a_gate; else echo other > /tmp/vh/rr/a_gate; exit 0; fi
python3 -B $T/lip_band_row.py /tmp/vh/fl/sh/a $O/lip_band_row.$C8.a.record.json > /tmp/vh/rr/a.lbr.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/a_1
bash $T/behind_px.sh /tmp/vh/join /tmp/vh/fl/sh/a $O/behind_px.$C8.a.record.json > /tmp/vh/rr/a.bpx.log 2>&1
git -C /tmp/vh/join checkout -- public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb
rm -rf $T/__pycache__ $W/behind_px; touch /tmp/vh/rr/a_2
REST_DIFF_WORK=$W/rest_a bash $T/rest_diff.sh /tmp/vh/join $DR /tmp/vh/fl/sh/m3 /tmp/vh/fl/sh/a $O/rest_diff.$C8.a.jpg $O/rest_diff.$C8.a.record.json > /tmp/vh/rr/a.rest.log 2>&1
rm -rf $T/__pycache__ $W/rest_a; touch /tmp/vh/rr/a_3
LIP_CREST_WORK=$W/lit_a bash $T/lip_crest_lit.sh /tmp/vh/join $DR /tmp/vh/fl/sh/a $O/lip_crest_lit.$C8.a.record.json > /tmp/vh/rr/a.lit.log 2>&1
rm -rf $T/__pycache__; touch /tmp/vh/rr/a_4
