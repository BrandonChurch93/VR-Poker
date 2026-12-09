#!/bin/bash
# cells.sh <trial dir> <as-built dir> <faces json with "trial" and "built"> <out dir>: four whole-head cells from the seat over /tmp/vh/join
# 1 film trial, 2 rough as built, 3 rough trial, 4 film as built (the faces' owner's form of B1507 (1))
T=$1; B=$2; F=$3; O=$4; GAME=/tmp/vh/join; HERE=/home/user/workspace/VR-Poker/pipeline/heads/vince/tripo
SEAT="--litonly 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 23.45 --name seat3x"
mkdir -p $O; cp $HERE/holes.mjs $GAME/src/world/bench/holes.mjs; cd $GAME
python3 - "$F" $O <<'P'
import json,sys
f=json.load(open(sys.argv[1])); json.dump({'trial':f['trial']},open(sys.argv[2]+'/f_trial.json','w')); json.dump({'built':f['built']},open(sys.argv[2]+'/f_built.json','w'))
P
for b in trial built; do
  D=$T; [ $b = built ] && D=$B
  cp $D/vince-head.rough.glb public/assets/men/vince-head.rough.glb; cp $D/vince-head.film.glb public/assets/men/vince-head.film.glb
  for t in film rough; do node src/world/bench/holes.mjs --tier $t $SEAT --out $O/$b --faces "$(cat $O/f_$b.json)" > $O/$b.$t.log 2>&1; done
done
python3 - $O <<'P'
import sys
from PIL import Image, ImageDraw, ImageFont
o=sys.argv[1]; C=640; G=8; S=Image.new('RGB',(2*C+G,2*C+G),(255,255,255)); d=ImageDraw.Draw(S)
try: f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40)
except Exception: f=ImageFont.load_default()
for k,(b,t) in enumerate((('trial','film'),('built','rough'),('trial','rough'),('built','film'))):
    im=Image.open('%s/%s/%s.%s.seat3x.lit.png'%(o,b,t,b)).convert('RGB').resize((C,C),Image.LANCZOS); x=(k%2)*(C+G); y=(k//2)*(C+G); S.paste(im,(x,y))
    d.rectangle((x+8,y+8,x+52,y+56),fill=(255,255,255)); d.text((x+18,y+10),str(k+1),fill=(0,0,0),font=f)
S.save(o+'/cells.jpg',quality=90); print(S.size)
P
