#!/usr/bin/env bash
# chain4.sh <name> <fold_pair.py's mend: jaw|swap|side|both>: a fold trial over the placed pair x (lead's B4353 (2)): the tool writes the trial's pair on the machine (film copied as it is),
# the pair is drawn alone on the draw tree with every row (rows.sh), then on my flag /tmp/vh/rr/<name>gate.go the gate alone (gate4.sh). Nothing may run beside the draw or the gate.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; R=/tmp/vh/rr; N=$1; M=$2
rm -f $R/$N.drawn $R/$N.done $R/${N}gate.go; C8=$(git rev-parse HEAD | cut -c1-8); git status --porcelain > $R/$N.status; rm -rf /dev/shm/vh/pairs/$N
python3 -B $T/scratch/fold_pair.py /dev/shm/vh/pairs/x $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/$N $M $O/fold_pair.$C8.$N.record.json > $R/$N.tool.log 2>&1 || { echo "tool failed" > $R/$N.done; exit 1; }
cp /dev/shm/vh/pairs/x/fit_head.json /dev/shm/vh/pairs/$N/
bash $R/rows.sh $N $C8; git status --porcelain > $R/$N.status.end; date -u +%H:%M:%S > $R/$N.drawn
until [ -e $R/${N}gate.go ]; do sleep 5; done
bash $R/gate4.sh $N /dev/shm/vh/pairs/$N > $R/gate4.$N.out 2>&1; date -u +%H:%M:%S > $R/gate4.$N.t1; touch $R/$N.done
