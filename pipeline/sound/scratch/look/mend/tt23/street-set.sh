cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/street-set.begin
npx tsc --noEmit > /tmp/look/mend/tt23/street-set.tsc.log 2>&1; echo $? > /tmp/look/mend/tt23/street-set.tsc.exit
npx vitest run tests/livesound.played.test.ts tests/livesound.listread.test.ts tests/sound.marknumbers.test.ts tests/talk.wordtimes.test.ts tests/sheet.test.ts tests/scene.sal.played.test.ts > /tmp/look/mend/tt23/street-set.log 2>&1; echo $? > /tmp/look/mend/tt23/street-set.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/street-set.end
