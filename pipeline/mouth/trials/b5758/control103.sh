#!/bin/bash
# control103.sh: read103.py's control BEFORE the build: every step with CONTROL=1 (the 'trial' is the carried rough itself and its own stills). Asked of each
# step: it runs to its end; the stills differ on 0 px; the counts are the base's own. The control's right answers: 'lay' reads 151 and 25 px and so ends NOT
# MET (exit 8); 'r1' reads the base's flat grey and so ends NOT MET (exit 8), as forecast; 'bar4', 'u3', 'p3s' (if the base has 7 or fewer) and 'black'
# end MET. 'bar4' reads bar4s.py's own print of the base, made here. No build, no draw; one process at a time.
D=/home/user/workspace/VR-Poker/pipeline/mouth/trials/b5758; O=/dev/shm/mi/vt103; CR=/dev/shm/mi/vt95/ctl/vince-head.rough.glb; export CONTROL=1 PYTHONDONTWRITEBYTECODE=1; mkdir -p $O
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') control103.sh: root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB, load $(cut -d' ' -f1 /proc/loadavg), memory $(free -m | awk 'NR==2{print $7}') MB"
cd /dev/shm/mi/bar4
python3 bar4s.py "THE WIDEST SPEECH; rough, the carried rough" $CR /dev/shm/mi/vh2/page_weights.rest.rough.placed.json /dev/shm/mi/lit/shares_cull/wide.rough.fitted.npz > $O/bar4.ctl.out 2>&1
python3 bar4s.py "THE LAUGH'S PEAK; rough, the carried rough" $CR /dev/shm/mi/vh2/page_weights.laugh.rough.placed.json /dev/shm/mi/lit/shares_cull/laugh.rough.fitted.npz asthestill >> $O/bar4.ctl.out 2>&1
cd /dev/shm/mi
run() { python3 $D/read103.py $1 2>&1 | cut -c1-900; echo "---- exit ${PIPESTATUS[0]} of: $1"; }
for s in "lay" "bar4 $O/bar4.ctl.out" "u3 wide 13.3" "u3 laugh 13.3" "u3 wide 70" "u3 laugh 70" "r1" "p3s" "black wide 13.3" "black laugh 13.3" "black wide 70" "black laugh 70"; do run "$s"; done
echo "$(TZ=America/Boise date '+%-I:%M:%S %p') control103.sh: the end; root $(df -m / | awk 'NR==2{print $4}') MB, /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
