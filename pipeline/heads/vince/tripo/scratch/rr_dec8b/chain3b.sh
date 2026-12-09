#!/usr/bin/env bash
# chain3b.sh (chain3.sh with one more flag before trial fw's gate): after pair x's second gate and my go: (1) the placed pair x drawn alone with every row (the stills the trials are read against from now: the 67 mm stick is in them);
# (2) its laugh still with the lamps' shadows off, the chin's and the lower lip's rows read on it (a print); (3) trial fw = scratch/fold_pair.py swap over pair x (rough's diagonal
# turned, no point's move changed), drawn alone, rows, then the gate alone; (4) on my second go, trial ms = scratch/mid_line_step.py over pair x (point 1740), drawn alone, rows, gate.
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1; T=pipeline/heads/vince/tripo; O=/tmp/vh/rr/out; R=/tmp/vh/rr
until [ -e $R/gj2.done ] && [ -e $R/c3.go ]; do sleep 5; done
C8=$(git rev-parse HEAD | cut -c1-8); git status --porcelain > $R/c3.status; date -u +%H:%M:%S > $R/c3.t0
bash $R/rows.sh x $C8; date -u +%H:%M:%S > $R/x.drawn
W=/dev/shm/vh/work2/$C8/ns_x; mkdir -p $W
bash $T/laugh_noshadow.sh /dev/shm/vh/g2 /home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs /dev/shm/vh/pairs/x $W $O/laugh_noshadow.$C8.x.onf4a01da7.record.json > $R/nsx.draw.log 2>&1; echo "noshadow exit $?" > $R/nsx.lit
ln -sfn /dev/shm/vh/work2/$C8/lit_x/paint $W/paint
python3 -B $T/chin_line_row.py $W /tmp/vh/F2_laugh.png $O/chin_line_row.$C8.x_noshadow.onf4a01da7.record.json > $R/nsx.chin.log 2>&1; echo "chin_line_row exit $?" >> $R/nsx.lit
python3 -B $T/lower_lip_row.py $W /tmp/vh/F2_laugh.png $O/lower_lip_row.$C8.x_noshadow.onf4a01da7.record.json > $R/nsx.llr.log 2>&1; echo "lower_lip_row exit $?" >> $R/nsx.lit
rm -rf $T/__pycache__ $T/scratch/__pycache__; date -u +%H:%M:%S > $R/nsx.done
N=fw; rm -rf /dev/shm/vh/pairs/$N
python3 -B $T/scratch/fold_pair.py /dev/shm/vh/pairs/x $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/$N swap $O/fold_pair.$C8.$N.record.json > $R/$N.tool.log 2>&1 || { echo "tool failed" > $R/$N.done; exit 1; }
cp /dev/shm/vh/pairs/x/fit_head.json /dev/shm/vh/pairs/$N/
bash $R/rows.sh $N $C8; git -C /dev/shm/vh/g2 status --porcelain > $R/c3.g2.status; git status --porcelain > $R/c3.status.end; date -u +%H:%M:%S > $R/$N.drawn
until [ -e $R/fwgate.go ]; do sleep 5; done   # chain3b: my go before the gate, so the records' commit stands beside neither a draw nor a browser test
bash $R/gate4.sh $N /dev/shm/vh/pairs/$N > $R/gate4.$N.out 2>&1; date -u +%H:%M:%S > $R/gate4.$N.t1; touch $R/$N.done
until [ -e $R/ms.go ]; do sleep 5; done
N=ms; C8=$(git rev-parse HEAD | cut -c1-8); git status --porcelain > $R/$N.status; rm -rf /dev/shm/vh/pairs/$N
python3 -B $T/scratch/mid_line_step.py /dev/shm/vh/pairs/x $T/scratch/dark_line.onf4a01da7.json /dev/shm/vh/pairs/$N '{"1740":0.65,"1694":0.8}' $O/mid_line_step.$C8.$N.record.json > $R/$N.tool.log 2>&1 || { echo "tool failed" > $R/$N.done; exit 1; }
cp /dev/shm/vh/pairs/x/fit_head.json /dev/shm/vh/pairs/$N/
bash $R/rows.sh $N $C8; git status --porcelain > $R/$N.status.end; date -u +%H:%M:%S > $R/$N.drawn
bash $R/gate4.sh $N /dev/shm/vh/pairs/$N > $R/gate4.$N.out 2>&1; date -u +%H:%M:%S > $R/gate4.$N.t1; touch $R/$N.done
