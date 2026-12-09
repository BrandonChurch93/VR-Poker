cd /tmp/look/tt23
for s in 3 2 1987; do
  VRPOKER_AGENT=sound_owner_ninth node pipeline/sound/platesound.mjs --preset night.first --seed $s --out /tmp/look/mend/tt23/ps2.night.s$s.json > /tmp/look/mend/tt23/ps2.night.s$s.log 2>&1
  echo "seed $s exit $?" >> /tmp/look/mend/tt23/ps3.exits
done
TZ=America/Boise date '+%-I:%M:%S %p MT' > /tmp/look/mend/tt23/ps3.end
