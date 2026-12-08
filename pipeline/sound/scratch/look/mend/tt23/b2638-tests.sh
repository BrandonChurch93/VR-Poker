cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
rm -f /tmp/look/mend/tt23/b2638-tests.exit
npx vitest run tests/sound. tests/livesound. tests/talk. tests/pipeline-faces tests/audio > /tmp/look/mend/tt23/b2638-tests.log 2>&1
echo $? > /tmp/look/mend/tt23/b2638-tests.exit
npx tsc --noEmit -p . > /tmp/look/mend/tt23/b2638-tsc.log 2>&1
echo $? > /tmp/look/mend/tt23/b2638-tsc.exit
