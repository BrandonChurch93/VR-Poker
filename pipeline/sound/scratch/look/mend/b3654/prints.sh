#!/bin/sh
# B3683: the prints on the shipped files. One after another; each is a short render in the build's headless browser.
cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
B=/tmp/look/mend/b3654
for t in rocket.sum.d0901 rocket.launch.alone.shipped rocket.sum.d05 rocket.sum.d03 rocket.sum.d03.right rocket.sum.d03.left gag.rocket gag.rocket.g418at470; do
  for g in "" "--no-guard"; do
    echo "=== $t ${g:-page-guard}"
    node src/sound/testing/takepeak.mjs --take $B/takes/$t.take.json $g 2>&1 | cut -c1-420
    echo "exit $?"
  done
done
