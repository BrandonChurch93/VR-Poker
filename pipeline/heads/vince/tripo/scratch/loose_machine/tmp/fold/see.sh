# see.sh <glb> <off.npy> <tag>: laugh pose, both outer corners, rows before / after, geometric normals, lamp from upper left
cd /home/user/workspace/VR-Poker
L="$(python3 -c "import json;print(json.dumps(json.load(open('out/work/vince_tripo/102a8b89/laugh.json'))['picks']['laughPeak']['shapes']))")"
W=1.0
python3 /tmp/vh/fold/shade2.py $1 /tmp/vh/fold/b_R.png "$L" - 0 -0.125,-0.04,-0.05,0.04 > /dev/null
python3 /tmp/vh/fold/shade2.py $1 /tmp/vh/fold/b_L.png "$L" - 0 0.03,0.115,-0.05,0.04 > /dev/null
python3 /tmp/vh/fold/shade2.py $1 /tmp/vh/fold/a_R.png "$L" $2 $W -0.125,-0.04,-0.05,0.04 > /dev/null
python3 /tmp/vh/fold/shade2.py $1 /tmp/vh/fold/a_L.png "$L" $2 $W 0.03,0.115,-0.05,0.04 > /dev/null
python3 - $3 <<'P'
import sys
from PIL import Image
ims=[[Image.open('/tmp/vh/fold/%s_%s.png'%(a,s)) for s in ('R','L')] for a in ('b','a')]
w,h=ims[0][0].size; S=Image.new('RGB',(w*2+8,h*2+8),(0,0,0))
for r in range(2):
    for c in range(2): S.paste(ims[r][c],(c*(w+8),r*(h+8)))
S.save('/tmp/vh/fold/see_%s.jpg'%sys.argv[1],quality=90); print(S.size)
P
