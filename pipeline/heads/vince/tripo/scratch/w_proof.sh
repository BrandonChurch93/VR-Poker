# w_proof.sh <samples>: from a clean tree: finish, render A and B in one process and C in another
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
test $(git status --porcelain --untracked-files=no | wc -l) -eq 0 || { echo DIRTY; exit 1; }
S=${1:-32}; W=out/work/vince_head; BL=.tools/blender/blender
python3 pipeline/heads/vince/finish_head.py $W > /tmp/vh/finish.log 2>&1 || { tail -5 /tmp/vh/finish.log; exit 1; }
F() { python3 pipeline/heads/vince/blind_pack.py frames $W | grep "^frame:$1:"; }
rm -rf /tmp/vh/wp_a /tmp/vh/wp_c
($BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/wp_a out/work/vince/vince-body.film.glb $S "$(F A)" "$(F B)" > /tmp/vh/wp_a.log 2>&1 &
 $BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/wp_c out/work/vince/vince-body.film.glb $S "$(F C)" > /tmp/vh/wp_c.log 2>&1 &
 wait)
python3 - <<'P'
from PIL import Image
for d,L in (('wp_a','A'),('wp_a','B'),('wp_c','C')):
    a = Image.open(f'/tmp/vh/pack/{L}.png').convert('RGB'); b = Image.open(f'/tmp/vh/{d}/{L}.png').convert('RGB'); c = a.copy(); c.paste(b, (1200, 0)); c.save(f'/tmp/vh/wp_{L}_pair.png')
P
bash /tmp/vh/em.sh /tmp/vh/wp_A_pair.png > /tmp/vh/wp_front.txt; grep -v "^[TR] " /tmp/vh/wp_front.txt
python3 pipeline/heads/vince/generated/outline_picture.py front /tmp/vh/wp_a/A.png /tmp/vh/wp_ol_front.png > /tmp/vh/wp_ol_front.json
python3 pipeline/heads/vince/generated/outline_picture.py side /tmp/vh/wp_a/B.png /tmp/vh/wp_ol_side.png > /tmp/vh/wp_ol_side.json
python3 -c "
import json
for v in ('front','side'):
    d=json.load(open('/tmp/vh/wp_ol_%s.json'%v)); print(v,{k:x for k,x in d.items() if k not in('sectors','rowsTileRightLeftRenderRightLeftMm')}); print('  ',' '.join('%d:%+.1f/%.1f/%.2f'%(s['fromDeg'],s['meanSignedMm'],s['p95Mm'],s['share']) for s in d['sectors']))
    for r,x in d.get('rowsTileRightLeftRenderRightLeftMm',{}).items(): print('  ',r,x)
"
python3 pipeline/heads/vince/measure_light.py /tmp/vh/wp_A_pair.png > /tmp/vh/wp_light_front.json 2>&1
git status --porcelain --untracked-files=no | wc -l; git rev-parse HEAD; date -u
