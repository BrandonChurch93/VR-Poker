#!/bin/bash
# bt2.sh <name> <s> <d> <t>: a FORECAST BY THE TEST ITSELF, no make: a copy of the placed pair with the toothpick's rest place moved by
# -s x the stick's own direction + d x the lower lip's normal + t x (dir x N) (sweep.sh's three, mm) is written in /tmp, laid over the gate's tree
# /tmp/vh/join, the faces' owner's tests/faces.vince-pick-lip-crossing.browser.test.ts (not edited) is run alone, the tree is put back and the copy
# deleted. Nothing is committed, placed or named. Nothing may run beside it.
set -u; N=$1; G=/tmp/vh/join; C=/tmp/vh/stick/cand/$N; L=/tmp/vh/stick/cand/$N.log
if pgrep -f 'chrome|vitest|vite|tsc|gate5' >/dev/null; then echo "REFUSED: another run stands"; exit 9; fi
rm -rf /tmp/playwright* /tmp/.org.chromium* "$C" 2>/dev/null; mkdir -p "$C"
MV=$(python3 -c "
import numpy as np
D=np.array([0.6061,-0.5150,0.6061]); c,s_=np.cos(np.radians(9.5)),np.sin(np.radians(9.5)); D=np.array([c*D[0]-s_*D[1], s_*D[0]+c*D[1], D[2]]); N=np.array([0.480625,0.100130,0.871133]); T=np.cross(D,N); T/=np.linalg.norm(T)
print(','.join('%.4f'%v for v in (-$2*D+$3*N+$4*T)))")
echo "BEFORE $(TZ=America/Boise date '+%-I:%M:%S %p'): $N s $2 d $3 t $4 move $MV | mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}'); shm free $(df -BM /dev/shm | awk 'NR==2{print $4}')"
PYTHONDONTWRITEBYTECODE=1 python3 -B /tmp/vh/stick/toothpick_rest_place.py /tmp/vh/game/public/assets/men "$C" "$MV" > $L.make 2>&1 || { echo "COPY NOT WRITTEN"; tail -3 $L.make; exit 8; }
cd "$G"; B0=$(git status --porcelain | grep -v node_modules | md5sum)
cp "$C/vince-head.film.glb" "$C/vince-head.rough.glb" public/assets/men/
echo "laid: $(git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb | cut -c1-8 | tr '\n' ' ')"
s=$(date +%s); NO_COLOR=1 npx vitest run tests/faces.vince-pick-lip-crossing.browser.test.ts > $L 2>&1; echo "vitest exit $? in $(( $(date +%s) - s )) s"
git checkout -q -- public tests pipeline 2>/dev/null; B1=$(git status --porcelain | grep -v node_modules | md5sum); [ "$B0" = "$B1" ] && echo "tree back: $(git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb | cut -c1-8 | tr '\n' ' ')" || echo "TREE NOT BACK"
rm -rf "$C"; grep -E "MEASURED|Tests |Test Files" $L | cut -c1-230
echo "AFTER $(TZ=America/Boise date '+%-I:%M:%S %p'): mem avail $(free -m | awk 'NR==2{print $7}') MB; root free $(df -BM / | awk 'NR==2{print $4}')"
