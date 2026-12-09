cd /home/user/workspace/VR-Poker
export VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1
npx tsc --noEmit -p . > /tmp/look/mend/b2919/roadb-tsc.log 2>&1
echo $? > /tmp/look/mend/b2919/roadb-tsc.exit
npx vitest run tests/capture.clip-record.test.ts tests/livesound.duck.test.ts tests/livesound.levels.test.ts tests/livesound.roomfeed.test.ts tests/sound.band.test.ts tests/sound.mix-shipped.test.ts tests/tools.bed.test.ts tests/tools.clip-captions.test.ts tests/tools.clip-mouths.test.ts tests/tools.duck.test.ts tests/tools.media.test.ts tests/tools.mix.test.ts tests/tools.places.test.ts tests/tools.radiosampler.test.ts tests/tools.room.test.ts  > /tmp/look/mend/b2919/roadb-tools.log 2>&1
echo $? > /tmp/look/mend/b2919/roadb-tools.exit
