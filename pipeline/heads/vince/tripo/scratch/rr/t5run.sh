# t5run.sh <name> <pair folder>: my row of the stick's four cells alone, on the faces' pose c (sparse tree /dev/shm/vh/t5 at 64ea0b873), with this branch's test file and the pair by VINCE_HEAD_DIR
R=/home/user/workspace/VR-Poker; cd /dev/shm/vh/t5
cp $R/tests/faces.head.vince.test.ts tests/; mkdir -p pipeline/heads/vince/tripo/built; cp $R/pipeline/heads/vince/presets.json pipeline/heads/vince/; cp $R/pipeline/heads/vince/tripo/*.json pipeline/heads/vince/tripo/; cp $2/fit_head.json pipeline/heads/vince/tripo/built/
VINCE_HEAD_DIR=$2 NO_COLOR=1 timeout 280 npx vitest run tests/faces.head.vince.test.ts -t "four cells" > /tmp/vh/rr/t5.$1.log 2>&1; echo "$1 exit $?"
rg -n "four cells are read|: the mouth .* wide|Test Files|Tests  |AssertionError|Error" /tmp/vh/rr/t5.$1.log | cut -c1-420 | head -24
