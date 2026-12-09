cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23
rm -f $D/alone4.*.exit
for t in tests/scene.sal.serve tests/page.opaquesort; do
  n=$(basename $t)
  TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/alone4.$n.begin
  VRPOKER_AGENT=sound_owner_ninth NO_COLOR=1 npx vitest run $t > $D/alone4.$n.log 2>&1
  echo $? > $D/alone4.$n.exit
  TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/alone4.$n.end
done
echo done > $D/alone4.all.exit
