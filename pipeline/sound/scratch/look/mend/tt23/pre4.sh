cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
rm -f $D/pre4.*.exit
for t in tests/talk.mouthtimes tests/pipeline-faces; do
  n=$(basename $t)
  TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/pre4.$n.begin
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run $t > $D/pre4.$n.log 2>&1
  echo $? > $D/pre4.$n.exit
  TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/pre4.$n.end
done
echo done > $D/pre4.all.exit
