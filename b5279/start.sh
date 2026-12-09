#!/bin/bash
# The clip's START on my machine, in the full checkout of the tip with the mend (wt-e9c at bcc9dd55): the recorder
# builds its site, opens it in software as it stands, makes and keeps the take and the plan, and stops at its own
# disk question before the first frame. $1 = format, $2 = seconds, $3 = the clips folder.
cd /home/user/workspace/wt-e9c
export VRPOKER_BROWSER=/dev/shm/s16w/chrome.sh REAL_BROWSER=$HOME/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome STRIP="" CARD_FLAGS="" CARD_LOG=$3/../card.start.log
t0=$(date +%s.%N)
node tools/clip.mjs --preset hand.before-draw --seed 1987 --view room.v1 --tier film --format $1 --seconds $2 --attached --dir $3 --name sixteen $EXTRA
echo "exit $? after $(echo "$(date +%s.%N) - $t0" | bc) s"
