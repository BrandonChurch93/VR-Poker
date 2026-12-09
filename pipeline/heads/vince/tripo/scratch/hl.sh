# hl.sh <tag> [samples]: working look (not a proof): finish, export, render A, hairline + roughness + outline
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
bash /tmp/vh/fe.sh > /tmp/vh/hl_fe_$1.txt 2>&1; tail -12 /tmp/vh/hl_fe_$1.txt | cut -c1-400
W=out/work/vince_head; rm -rf /tmp/vh/hl_$1
.tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render /tmp/vh/hl_$1 out/work/vince/vince-body.film.glb ${2:-32} "$(python3 pipeline/heads/vince/blind_pack.py frames $W | grep '^frame:A:')" > /tmp/vh/hl_$1.log 2>&1
python3 pipeline/heads/vince/hairline_measure.py /tmp/vh/hl_$1/A.png /tmp/vh/hl_$1_trace.png | tee /tmp/vh/hl_$1.json
python3 pipeline/heads/vince/generated/outline_picture.py front /tmp/vh/hl_$1/A.png | cut -c1-110
python3 - <<P
from PIL import Image
Image.open('/tmp/vh/hl_$1_trace.png').crop((340,40,860,330)).resize((1560,870)).save('/tmp/vh/hl_$1_view.png')
P
date -u
