cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/b446.begin
git rev-parse HEAD > /tmp/look/mend/tt23/b446.tip
npx tsc --noEmit > /tmp/look/mend/tt23/b446.tsc.log 2>&1; echo $? > /tmp/look/mend/tt23/b446.tsc.exit
npx vitest run tests/table.dealjoin.test.ts tests/shop.economy-stress.test.ts tests/hands.playthrough.test.ts tests/talk.mouthtimes.test.ts tests/pipeline-faces.test.ts --reporter=default --reporter=json --outputFile.json=/tmp/look/mend/tt23/b446.json > /tmp/look/mend/tt23/b446.log 2>&1; echo $? > /tmp/look/mend/tt23/b446.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/b446.end
