cd /tmp/look/tt23; export VRPOKER_AGENT=sound_owner_ninth
echo "ps-night begins $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> /tmp/look/mend/tt23/chain.times
node pipeline/sound/platesound.mjs --preset night.first --seed 3 --out /tmp/look/mend/tt23/ps.night.s3.json > /tmp/look/mend/tt23/ps-night.log 2>&1
echo $? > /tmp/look/mend/tt23/ps-night.exit
echo "ps-night ends $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> /tmp/look/mend/tt23/chain.times
