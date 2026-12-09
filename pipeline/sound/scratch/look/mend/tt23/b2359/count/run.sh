cd /home/user/workspace/VR-Poker
D=/tmp/look/mend/tt23/b2359/count
rm -f $D/$1.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/$1.begin
VRPOKER_AGENT=sound_owner_ninth node _scratch_wanted.mjs $1 1987 > $D/$1.json 2> $D/$1.err
echo $? > $D/$1.exit
TZ=America/Boise date '+%-I:%M:%S %p MT' > $D/$1.end
