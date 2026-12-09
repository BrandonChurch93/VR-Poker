# tr2.sh [samples] : A and B frames in two processes from the working tree to /tmp/vh/tr, paired with the tile halves
cd /home/user/workspace/VR-Poker
S=${1:-16}
for L in A B; do
  F="$(python3 pipeline/heads/vince/blind_pack.py frames out/work/vince_head | grep "^frame:$L:")"
  .tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/tr_$L out/work/vince/vince-body.film.glb $S "$F" > /tmp/vh/tr_$L.log 2>&1 &
done
wait
python3 - <<'P'
from PIL import Image
for L in "AB":
    a = Image.open(f'/tmp/vh/pack/{L}.png').convert('RGB'); b = Image.open(f'/tmp/vh/tr_{L}/{L}.png').convert('RGB'); c = a.copy(); c.paste(b, (1200, 0)); c.save(f'/tmp/vh/tr/{L}_pair.png')
P
