cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth
echo "pm-small begins $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> /tmp/look/mend/tt23/chain.times
node tools/clip.mjs --take out/work/takes/night.first.auto.s3.t6000.take.json --from 0 --seconds 4 --view eyes --tier rough --format 64x36 --captions --name pm-small --attached --fresh > /tmp/look/mend/tt23/pm-small.log 2>&1
echo $? > /tmp/look/mend/tt23/pm-small.exit
echo "pm-small ends $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> /tmp/look/mend/tt23/chain.times
