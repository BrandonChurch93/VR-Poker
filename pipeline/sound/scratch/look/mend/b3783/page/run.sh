cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/b3783/page
T=$1
rm -f $D/$T.done
git rev-parse HEAD > $D/$T.tip
s=$(date +%s); npm run build > $D/$T.build.log 2>&1; echo "build exit $? in $(( $(date +%s) - s )) s" > $D/$T.txt
s=$(date +%s); npx vitest run tests/page.b2821.test.ts > $D/$T.test.log 2>&1; echo "vitest exit $? in $(( $(date +%s) - s )) s" >> $D/$T.txt
date > $D/$T.done
