cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head export public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb > out/work/vince_head/export.log 2>&1; grep -q "rough written" out/work/vince_head/export.log || { tail -5 out/work/vince_head/export.log; exit 1; }
python3 /tmp/vh/chk.py 2>&1 | tail -6
mkdir -p $1_rough $1_film; bash /tmp/vh/n2.sh $1_rough; bash /tmp/vh/nf.sh $1_film
