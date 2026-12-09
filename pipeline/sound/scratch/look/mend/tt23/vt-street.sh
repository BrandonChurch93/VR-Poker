cd /home/user/workspace/VR-Poker
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/vt-street.begin
git rev-parse HEAD > /tmp/look/mend/tt23/vt-street.tip
VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run tests/sound.*.test.ts tests/livesound.*.test.ts tests/talk.wordtimes.test.ts tests/tools.clip-captions.test.ts tests/tools.clip-mouths.test.ts tests/capture.clip-record.test.ts --reporter=default --reporter=json --outputFile.json=/tmp/look/mend/tt23/vt-street.json > /tmp/look/mend/tt23/vt-street.log 2>&1
echo $? > /tmp/look/mend/tt23/vt-street.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/vt-street.end
