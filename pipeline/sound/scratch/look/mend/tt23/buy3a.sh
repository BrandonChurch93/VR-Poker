#!/bin/sh
# B2143 (3)(a): one unit at a time, each call wrapped alone; measure outside the wrapper; stop at the first thing not 0.
cd /home/user/workspace/VR-Poker || exit 9
H='custom-cred:08b44ea8-85c9-4afc-a770-5985ca606785@api.elevenlabs.io'
D=/tmp/look/mend/tt23
export VRPOKER_AGENT=sound_owner_ninth
for k in "$@"; do
  echo "== $k $(TZ=America/Boise date '+%-I:%M:%S %p MT') free $(df -m /home/user | tail -1 | awk '{print $4}') MiB" >> $D/buy3a.log
  node pipeline/sound/sound.mjs scene --rest "$k" --plan --b2143 > $D/plan-$k.log 2>&1; p=$?
  echo "plan exit $p" >> $D/buy3a.log; [ $p -eq 0 ] || { echo "STOP at plan $k" >> $D/buy3a.log; break; }
  pplx credentials run "$H" -- node pipeline/sound/sound.mjs scene --rest "$k" --b2143 > $D/buy-$k.log 2>&1; b=$?
  echo "buy exit $b" >> $D/buy3a.log; [ $b -eq 0 ] || { echo "STOP at buy $k" >> $D/buy3a.log; break; }
  node pipeline/sound/sound.mjs scene --rest "$k" --measure > $D/meas-$k.log 2>&1; m=$?
  echo "measure exit $m: $(tail -1 $D/meas-$k.log | cut -c1-200)" >> $D/buy3a.log
done
echo "DONE $(TZ=America/Boise date '+%-I:%M:%S %p MT')" >> $D/buy3a.log
