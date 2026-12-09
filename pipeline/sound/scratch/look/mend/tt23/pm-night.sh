cd /tmp/look/tt23
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/pm-night.begin
VRPOKER_AGENT=sound_owner_ninth node pipeline/sound/platesound.mjs --preset night.first --seed 3 --mouths --out /tmp/look/mend/tt23/pm.night.s3.json > /tmp/look/mend/tt23/pm-night.log 2>&1
echo $? > /tmp/look/mend/tt23/pm-night.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/pm-night.end
