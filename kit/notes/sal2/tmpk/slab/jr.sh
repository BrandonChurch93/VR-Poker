# jr.sh <name> [json]: the mend on a copy of fc467e20's bodies (lab.sh), the rough file served by the page, the collar page's stills, the rough jaw-rim px as the collar's row counts them
cd /home/user/workspace/vr
/tmp/k/slab/lab.sh $1 "${2:-{\}}" > /tmp/k/slab/$1.lab.txt 2>&1
cp /tmp/k/slab/$1/sal-body.rough.glb /tmp/k/slab/$1/sal-body.film.glb public/assets/men/
node /tmp/k/b2280/draw.mjs /tmp/k/slab/p_$1 ${3:-rough} > /tmp/k/slab/p_$1.log 2>&1
python3 - $1 <<'P'
import sys, numpy as np
from PIL import Image
for t in ('t0','t58','t124'):
    im=Image.open(f'/tmp/k/slab/p_{sys.argv[1]}/rough.{t}.png').convert('RGB'); W,H=im.size; a=np.asarray(im).astype(int)
    m=(a[:,:,0]>210)&(a[:,:,1]>195)&(a[:,:,2]>175); y0,y1=int(H*0.25),int(H*0.44)
    print(sys.argv[1],t,'left',int(m[y0:y1,int(W*0.20):int(W*0.30)].sum()),'right',int(m[y0:y1,int(W*0.60):int(W*0.68)].sum()))
P
echo JR_EXIT=0
