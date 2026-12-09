cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/facesread.begin
python3 script/make_moments.py --check > /tmp/look/mend/tt23/facesread.moments.log 2>&1; echo $? > /tmp/look/mend/tt23/facesread.moments.exit
npx tsc --noEmit > /tmp/look/mend/tt23/facesread.tsc.log 2>&1; echo $? > /tmp/look/mend/tt23/facesread.tsc.exit
npx vitest run tests/talk.mouth-drawn.test.ts tests/scene.sal.concurrency.test.ts tests/faces.eased-step.test.ts tests/faces.laugh.test.ts tests/talk.mouthtimes.test.ts tests/scene.sal.joined.test.ts tests/tools.clip-mouths.test.ts tests/faces.laugh-squeeze.test.ts tests/scene.sal.transitions.test.ts tests/faces.test.ts tests/faces.store.test.ts tests/pipeline-faces.test.ts tests/faces.shapes-left-out.test.ts tests/sound.looks.test.ts > /tmp/look/mend/tt23/facesread.log 2>&1; echo $? > /tmp/look/mend/tt23/facesread.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/facesread.end
