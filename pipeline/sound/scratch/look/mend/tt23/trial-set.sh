cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
rm -f /tmp/look/mend/tt23/trial-set.exit
npx vitest run tests/sound. tests/livesound. tests/talk. tests/pipeline-faces tests/audio > /tmp/look/mend/tt23/trial-set.log 2>&1
echo $? > /tmp/look/mend/tt23/trial-set.exit
npx tsc --noEmit -p . > /tmp/look/mend/tt23/trial-tsc.log 2>&1
echo $? > /tmp/look/mend/tt23/trial-tsc.exit
