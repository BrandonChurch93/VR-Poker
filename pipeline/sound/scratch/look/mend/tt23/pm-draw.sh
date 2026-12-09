cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth
echo "pm-first20 begins $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> /tmp/look/mend/tt23/chain.times
node tools/clip.mjs --take out/work/takes/night.first.auto.s3.t6000.take.json --from 0 --seconds 60 --view eyes --tier rough --format 320x180 --captions --name pm-first20 --attached --fresh > /tmp/look/mend/tt23/pm-first20.log 2>&1
echo "pm-first20 ends $(TZ=America/Boise date '+%-I:%M:%S %p MT') exit $?" >> /tmp/look/mend/tt23/chain.times
echo $? > /tmp/look/mend/tt23/pm-first20.exit
