#!/bin/bash
cd /tmp/wp/thr2; rm -f known_A.done known_B.done known_C.done known_all.done
./known_run.sh A of_film/as_it_stands.png lines400.txt left 225 film
./known_run.sh B op_rough_833/before.png lines833.txt right 214 rough833
./known_run.sh C op_rough_1500/before.png lines1500.txt left 165 rough1500
touch known_all.done
