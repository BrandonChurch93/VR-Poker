# iv_proof.sh <samples>: from a clean tree: finish, render A and F in one process and B in another, then the numbers
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
test $(git status --porcelain --untracked-files=no | wc -l) -eq 0 || { echo DIRTY; exit 1; }
S=${1:-32}; W=out/work/vince_head; BL=.tools/blender/blender
python3 pipeline/heads/vince/finish_head.py $W > /tmp/vh/finish.log 2>&1 || { tail -5 /tmp/vh/finish.log; exit 1; }
F() { python3 pipeline/heads/vince/blind_pack.py frames $W | grep "^frame:$1:"; }
rm -rf /tmp/vh/ivp_a /tmp/vh/ivp_b
($BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/ivp_a out/work/vince/vince-body.film.glb $S "$(F A)" "$(F F)" > /tmp/vh/ivp_a.log 2>&1 &
 $BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/ivp_b out/work/vince/vince-body.film.glb $S "$(F B)" > /tmp/vh/ivp_b.log 2>&1 &
 wait)
python3 - <<'P'
from PIL import Image
for d,L in (('ivp_a','A'),('ivp_a','F'),('ivp_b','B')):
    a = Image.open(f'/tmp/vh/pack/{L}.png').convert('RGB'); b = Image.open(f'/tmp/vh/{d}/{L}.png').convert('RGB'); c = a.copy(); c.paste(b, (1200, 0)); c.save(f'/tmp/vh/ivp_{L}_pair.png')
P
bash /tmp/vh/em.sh /tmp/vh/ivp_A_pair.png > /tmp/vh/ivp_front.txt; cat /tmp/vh/ivp_front.txt | grep -v "^[TR] "
python3 pipeline/heads/vince/under_iris_measure.py /tmp/vh/ivp_A_pair.png > /tmp/vh/ivp_under.json
python3 pipeline/heads/vince/profile_measure.py /tmp/vh/ivp_B_pair.png 1200 0 2400 896 > /tmp/vh/ivp_side_r.json; python3 pipeline/heads/vince/profile_measure.py /tmp/vh/ivp_B_pair.png 0 0 1200 896 > /tmp/vh/ivp_side_t.json
python3 -c "
import json
for n in ('t','r'): d=json.load(open('/tmp/vh/ivp_side_%s.json'%n)); print('SIDE',n,d['px'],d['rootColumn'],d['rootRow'])"
python3 pipeline/heads/vince/measure_light_side.py /tmp/vh/ivp_B_pair.png > /tmp/vh/ivp_light_side.json; python3 pipeline/heads/vince/measure_light.py /tmp/vh/ivp_A_pair.png > /tmp/vh/ivp_light_front.json 2>&1; head -c 600 /tmp/vh/ivp_light_front.json
git status --porcelain --untracked-files=no | wc -l; git rev-parse HEAD; date -u
