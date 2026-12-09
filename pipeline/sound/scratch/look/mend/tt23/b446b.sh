cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
rm -f $D/b446b.*.exit $D/b446b.all
git rev-parse HEAD > $D/b446b.tip
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/b446b.begin
df -m /home/user | tail -1 | awk '{print $4}' > $D/b446b.free-begin
npx tsc --noEmit -p . > $D/b446b.tsc.log 2>&1; echo $? > $D/b446b.tsc.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/b446b.night.begin
npx vitest run tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts --reporter=default --reporter=json --outputFile.json=$D/b446b.night.json > $D/b446b.night.log 2>&1; echo $? > $D/b446b.night.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/b446b.six.begin
npx vitest run tests/talk.wordtimes.test.ts tests/talk.mouthtimes.test.ts tests/livesound.listread.test.ts tests/sound.marknumbers.test.ts tests/sound.retime.test.ts tests/pipeline-faces.test.ts --reporter=default --reporter=json --outputFile.json=$D/b446b.six.json > $D/b446b.six.log 2>&1; echo $? > $D/b446b.six.exit
node src/sound/testing/played.mjs --check > $D/b446b.played.log 2>&1; echo $? > $D/b446b.played.exit
df -m /home/user | tail -1 | awk '{print $4}' > $D/b446b.free-end
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/b446b.end
echo done > $D/b446b.all
