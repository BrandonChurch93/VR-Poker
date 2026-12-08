cd /tmp/look/tt23
for s in 2 1987; do
  TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/pmB.s$s.begin
  VRPOKER_AGENT=sound_owner_ninth node pipeline/sound/platesound.mjs --preset night.first --seed $s --mouths --out /tmp/look/mend/tt23/pmB.night.s$s.json > /tmp/look/mend/tt23/pmB.s$s.log 2>&1
  echo $? > /tmp/look/mend/tt23/pmB.s$s.exit
  TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/pmB.s$s.end
done
