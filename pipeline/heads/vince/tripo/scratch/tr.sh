# tr.sh <letters e.g. "A B"> [samples] : test-render pack frames from the working tree to /tmp/vh/tr, pair each with the tile half
cd /home/user/workspace/VR-Poker
S=${2:-12}
ARGS=()
for L in $1; do ARGS+=("$(python3 pipeline/heads/vince/blind_pack.py frames out/work/vince_head | grep "^frame:$L:")"); done
.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/tr out/work/vince/vince-body.film.glb $S "${ARGS[@]}" > /tmp/vh/tr.log 2>&1
python3 - $1 <<'P'
import sys
from PIL import Image
for L in sys.argv[1:]:
    a = Image.open(f'/tmp/vh/pack/{L}.png').convert('RGB'); b = Image.open(f'/tmp/vh/tr/{L}.png').convert('RGB'); c = a.copy(); c.paste(b, (1200, 0)); c.save(f'/tmp/vh/tr/{L}_pair.png')
P
ls -la /tmp/vh/tr/ | tail -5
