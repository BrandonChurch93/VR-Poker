cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
D=/tmp/look/mend/b3616
rm -f $D/set.exit $D/tools.exit $D/tsc.exit $D/all.done; git status --short > $D/set.dirty
git rev-parse HEAD > $D/set.tip
npx vitest run tests/sound. tests/livesound. tests/talk. tests/pipeline-faces tests/audio > $D/set.log 2>&1
echo $? > $D/set.exit
npx vitest run tests/tools. > $D/tools.log 2>&1
echo $? > $D/tools.exit
npx tsc --noEmit -p . > $D/tsc.log 2>&1
echo $? > $D/tsc.exit
date > $D/all.done
