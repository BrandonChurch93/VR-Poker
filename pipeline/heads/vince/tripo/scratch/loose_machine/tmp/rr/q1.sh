#!/usr/bin/env bash
# q1.sh: after the placing's base run: tsc alone on the placed commit; the gate of trial dl, alone; c's laugh stills again
# (the outline row's other side, cleared by mistake); dl's rows on the join's base; the dark line's print on dl.
until [ -f /tmp/vh/pl/base.done ]; do sleep 5; done
cd /tmp/vh/join; git rev-parse HEAD > /tmp/vh/pl/tsc2.commit; s=$(date +%s); npx tsc --noEmit > /tmp/vh/pl/tsc2.log 2>&1; echo "tsc exit $? in $(( $(date +%s) - s )) s, alone" > /tmp/vh/pl/tsc2.txt
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
bash /tmp/vh/rr/ph.sh dl gate > /tmp/vh/rr/dl.gate.log 2>&1
touch /tmp/vh/rr/drawing
T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; C8=$(git rev-parse HEAD | cut -c1-8)
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=/dev/shm/vh/work2/lit_c bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /tmp/vh/fl/sh/m3 /tmp/vh/rr/out/lip_crest_lit.$C8.c.on2ac85fdf.record.json > /tmp/vh/rr/c.lit.log 2>&1; echo "c lit exit $?" > /tmp/vh/rr/c_lit
bash /tmp/vh/rr/rows4.sh dl > /tmp/vh/rr/dl.rows4.log 2>&1
python3 -B $T/scratch/dark_line_tris.py /dev/shm/vh/pairs/dl film /dev/shm/vh/work2/$C8/lit_dl $T/lip_fold_row.on2ac85fdf.json 446,515,456,474 > /tmp/vh/rr/darkline.dl.film.txt 2>&1
rm -rf $T/__pycache__ $T/scratch/__pycache__; rm -f /tmp/vh/rr/drawing; touch /tmp/vh/rr/q1.done
