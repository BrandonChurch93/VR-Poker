cd /home/user/workspace/VR-Poker
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/vt-b2143.begin
npx tsc --noEmit -p . > /tmp/look/mend/tt23/tsc-b2143.log 2>&1; echo $? > /tmp/look/mend/tt23/tsc-b2143.exit
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run tests/sound.*.test.ts tests/talk.wordtimes.test.ts tests/livesound.listread.test.ts tests/livesound.loader.test.ts tests/tools.clip-captions.test.ts tests/tools.clip-mouths.test.ts tests/capture.clip-record.test.ts --reporter=default --reporter=json --outputFile.json=/tmp/look/mend/tt23/vt-b2143.json > /tmp/look/mend/tt23/vt-b2143.log 2>&1
echo $? > /tmp/look/mend/tt23/vt-b2143.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/vt-b2143.end
