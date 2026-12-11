#!/bin/bash
# job 1192 (second builder; B6022 (2), the lead's word of 8:54 PM, Dec 10, for ONE build of RHF6): THE WRITE, to scratch alone. The writer puts
# the places of rhf6/ear_rhf6_float32.json into the POSITION rows of the head draw of a copy of the standing film ecafd11e and nothing else; then
# the written file's own bytes are read against the standing. It stops if the out file is there already. No file of the repo is written here.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b39; mkdir -p $G; n=ear_rhf6_the_write; O=/dev/shm/t/rhf6.film.glb
[ -e $O ] && { echo "not run: $O is there already" > $G/$n.refused.log; exit 4; }
[ "$(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8)" = ecafd11e ] || { echo "not run: the standing film is not ecafd11e" > $G/$n.log; exit 5; }
cd $S
echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') film $(sha256sum /dev/shm/t/w7.film.glb | cut -c1-8) record $(sha256sum rhf6/ear_rhf6_float32.json | cut -c1-8)" > $G/$n.log
python3 -B hairline_places_of_a_record_into_a_scratch_copy_of_the_rough.py --in /dev/shm/t/w7.film.glb --places rhf6/ear_rhf6_float32.json --out $O --record $G/$n.json --says "B6022 (2): the ONE build of RHF6 on the film ears, written to scratch; not placed, not named" >> $G/$n.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/$n.log
[ -s $O ] || exit 6
echo "written $(sha256sum $O | cut -c1-64) bytes $(stat -c %s $O) ; bytes that differ by cmp $(cmp -l /dev/shm/t/w7.film.glb $O | wc -l)" >> $G/$n.log
python3 -B a_written_head_files_places_against_the_standing_as_a_record.py --in /dev/shm/t/w7.film.glb --trial $O --against rhf6/ear_rhf6_float32.json --says "B6022: the built film of RHF6, its own bytes against the standing film" --out $G/ear_rhf6_built_places.json > $G/ear_rhf6_built_places.log 2>&1
echo "exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $G/ear_rhf6_built_places.log
rm -rf __pycache__
