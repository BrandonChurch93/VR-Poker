cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23/b2346
rm -f $D/three.done
npx tsc --noEmit -p . > $D/tsc.log 2>&1; echo $? > $D/tsc.exit
for t in talk.mouthtimes pipeline-faces tools.media sound.listenfirst sound.marknumbers talk.wordtimes sound.rest; do
  TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/$t.begin
  df -m / | tail -1 | awk '{print $4}' > $D/$t.free
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run tests/$t.test.ts --reporter=default --reporter=json --outputFile.json=$D/$t.json > $D/$t.log 2>&1
  echo $? > $D/$t.exit
  TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/$t.end
done
touch $D/three.done
