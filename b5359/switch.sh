#!/bin/bash
# B5359 (5a)(5b): the cause by one switch. The scratch copy of the tip is my own worktree wt-e9c at 4e2fcf66 with the lines
# changed UNCOMMITTED, built by the tree's own build to a scratch folder on /dev/shm, and set back by git checkout at the end.
# Nothing is committed, named or published. $1 = a or b.
cd /home/user/workspace/wt-e9c; export NO_COLOR=1
W=$1; D=/dev/shm/sw-$W; L=/dev/shm/switch.$W.log; : > $L
now(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
F=src/world/lights.ts
echo "HEAD $(git rev-parse HEAD) status before $(git status --porcelain | grep -vc '^?? dist') $(now) rootMB $(df -BM --output=avail / | tail -1 | tr -d ' M') shmMB $(df -BM --output=avail /dev/shm | tail -1 | tr -d ' M') memAvailMB $(free -m | awk '/Mem:/{print $7}')" >> $L
git checkout -- $F
python3 - "$W" <<'PY' >> $L
import sys
p='src/world/lights.ts'; s=open(p).read(); w=sys.argv[1]
def one(old,new):
    global s
    assert s.count(old)==1, (old, s.count(old)); s=s.replace(old,new)
one("    grade: [0.38, 0.84, 1.11],\n    roughMin: 0.95,", "    grade: [0.54, 0.76, 0.86],\n    roughMin: 0.95,")
if w=='b':
    one("    feltStrength: 0.419,\n    feltStrengthFilm: 0.533,", "    feltStrength: 0.161,\n    feltStrengthFilm: 0.205,")
    one("    crownSoftCap: 0,\n    feltFloor: 0.55,\n", "    crownSoftCap: 0,\n")
open(p,'w').write(s); print('edited',w)
PY
echo "diff: $(git diff --stat -- $F | tail -1)" >> $L; git diff -- $F | grep '^[+-] ' | cut -c1-80 >> $L
rm -rf $D; mkdir -p $D; rm -f dist; ln -s $D dist
t0=$(date +%s); node tools/build.mjs > /dev/shm/switch.$W.build.log 2>&1; e=$?
echo "BUILD exit $e $(( $(date +%s)-t0 )) s ended $(now) | files $(find $D -type f | wc -l) bytes $(find $D -type f -printf '%s\n' | awk '{s+=$1} END{print s}') | index $(sha256sum $D/index.html | cut -c1-12) | stamp $(tr -d '\n ' < dist.stamp.json | cut -c1-140)" >> $L
git checkout -- $F; rm -f dist; ln -s /dev/shm/dry-z100 dist; cp /dev/shm/s16/dry-z100.stamp.json dist.stamp.json
echo "set back: status $(git status --porcelain | grep -vc '^?? dist') dist -> $(readlink dist) $(now)" >> $L
pkill -f ms-playwright/chromium 2>/dev/null
cd /dev/shm/s16; t0=$(date +%s)
ROOT=$D W=480 H=270 FROM=33 COUNT=1 KEEP=33 timeout 200 node pretool/fifteenth.mjs /dev/shm/s16/sw$W > sw$W.log 2>&1; echo "DRAW exit $? $(( $(date +%s)-t0 )) s $(now)" >> $L
pkill -f ms-playwright/chromium 2>/dev/null
python3 - "$W" <<'PY' >> $L
import sys,json; sys.path.insert(0,'/home/user/workspace/brand/b5085'); import apart
w=sys.argv[1]; j=json.load(open(f'/dev/shm/s16/sw{w}/fifteenth.json')); print([(x['i'],x['sha256'][:12],x.get('gate'),x.get('drawS')) for x in j['frames']], str(j.get('error'))[:100])
z,_=apart.read(f'/dev/shm/s16/sw{w}/f33.png'); print('box', [round(float(v),1) for v in z[45:85,30:60].reshape(-1,3).mean(0)])
PY
echo DONE >> $L
