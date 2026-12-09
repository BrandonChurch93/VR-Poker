#!/usr/bin/env bash
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
T=pipeline/heads/vince/tripo; DR=/home/user/.perplexity/attachments/94bb9bd8bd9c4d5d85e7e975ce37fedf/proofb29.mjs; C8=$(git rev-parse HEAD | cut -c1-8)
date -u +%H:%M:%S > /tmp/vh/rr/dl_draw.t0
LIP_CREST_BY_FACE=1 LIP_CREST_WORK=/dev/shm/vh/work2/$C8/lit_dl bash $T/lip_crest_lit.sh /dev/shm/vh/g2 $DR /dev/shm/vh/pairs/dl /tmp/vh/rr/out/lip_crest_lit.$C8.dl.onf4a01da7.record.json > /tmp/vh/rr/dl.lit.log 2>&1; echo "dl lit exit $?" > /tmp/vh/rr/dl_lit
rm -rf $T/__pycache__ $T/scratch/__pycache__; date -u +%H:%M:%S > /tmp/vh/rr/dl_draw.done
