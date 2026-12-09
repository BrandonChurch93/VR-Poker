# fe.sh: finish, export, the outline rule through the proof's camera
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
python3 pipeline/heads/vince/finish_head.py out/work/vince_head > /tmp/vh/finish.log 2>&1 || { tail -5 /tmp/vh/finish.log; exit 1; }
.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head export public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > out/work/vince_head/export.log 2>&1; grep -q "rough written" out/work/vince_head/export.log || { tail -5 out/work/vince_head/export.log; exit 1; }
python3 /tmp/vh/chk.py 2>&1 | tail -6
python3 -c "
import json,glob
for f in glob.glob('out/work/vince_head/*.json'):
    try:
        d=json.load(open(f))
        if isinstance(d,dict) and 'hair' in d and isinstance(d['hair'],dict) and 'topM' in d['hair']: print(f, d['hair'])
    except Exception as e: pass"
python3 /tmp/vh/persp.py public/assets/men/vince-head.film.glb ${1:-}
date -u
