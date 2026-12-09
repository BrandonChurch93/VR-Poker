cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23/b2484
rm -f $D/all.exit
cp $D/due.mjs _scratch_due.mjs
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/all.begin
for s in 1987 1 2 3; do VRPOKER_AGENT=sound_owner_ninth node _scratch_due.mjs night.first $s > $D/first.$s.json 2> $D/first.$s.err; echo $? > $D/first.$s.exit; done
VRPOKER_AGENT=sound_owner_ninth node _scratch_due.mjs night.later 1987 > $D/later.1987.json 2> $D/later.1987.err; echo $? > $D/later.1987.exit
rm -f _scratch_due.mjs
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/all.end
echo 0 > $D/all.exit
