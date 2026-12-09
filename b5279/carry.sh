#!/bin/bash
# LOCAL TRY of the carry-on as the card will make it, from the tree without git, references, audio or pipeline;
# software, small; the disk question answered by the stand-in (try only).
cd /dev/shm/s16/tree; W=/dev/shm/s16/try
export VRPOKER_BROWSER=/dev/shm/s16w/chrome.sh REAL_BROWSER=$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome STRIP="" CARD_FLAGS="" CARD_LOG=$W/card.log
export S16_PW=/dev/shm/s16/tree/node_modules/playwright-core S16_READER=/home/user/workspace/brand/b4921/tenth.page.js S16_KEEP_FROM=0 S16_KEEP_TO=5
export NODE_OPTIONS="--require /dev/shm/s16/fakedisk.cjs --require /home/user/workspace/brand/b5279/beside.cjs"
ARGS="--preset hand.before-draw --seed 1987 --view room.v1 --tier film --format 480x270 --seconds 0.2 --chunk 2 --attached --name sixteen"
for r in A B; do mkdir -p $W/$r/clips; cp -r $W/start/sixteen $W/$r/clips/; done
t0=$(date +%s)
echo "== B1"; S16_TAG=B1 S16_LOG=$W/B.jsonl S16_KEEP=$W/keepB node tools/clip.mjs $ARGS --dir $W/B/clips --max-chunks 1; echo "exit $? at $(( $(date +%s)-t0 )) s"
echo "== B2"; S16_TAG=B2 S16_LOG=$W/B.jsonl S16_KEEP=$W/keepB node tools/clip.mjs $ARGS --dir $W/B/clips --max-chunks 1; echo "exit $? at $(( $(date +%s)-t0 )) s"
echo "== A"; S16_TAG=A S16_LOG=$W/A.jsonl S16_KEEP=$W/keepA node tools/clip.mjs $ARGS --dir $W/A/clips; echo "exit $? at $(( $(date +%s)-t0 )) s"
echo DONE
