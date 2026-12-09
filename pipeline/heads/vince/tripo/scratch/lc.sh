# lc.sh <outdir> [samples] [nofe]: finish + export + checks, then A and Z (eyes 4x) in one process, B and X (three-quarter eye) in another; lid_measure on the A pair
cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
S=${2:-16}; W=out/work/vince_head; BL=.tools/blender/blender; O=$1; mkdir -p $O
if [ "$3" != nofe ]; then bash /tmp/vh/fe.sh > /tmp/vh/fe.log 2>&1 || { tail -5 /tmp/vh/fe.log; exit 1; }; fi
F() { python3 pipeline/heads/vince/blind_pack.py frames $W | grep "^frame:$1:"; }
($BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render $O out/work/vince/vince-body.film.glb $S "$(F A)" "frame:Z:front:1200x896:0.000200,-0.045000,0.012000:0.137096:eyeLookDownLeft=0.12,eyeLookDownRight=0.12,mouthPressLeft=0.3,mouthPressRight=0.3,mouthFrownLeft=0.25,mouthFrownRight=0.3,browOuterUpLeft=0.25,vince_toothpickBite=0.5" > /tmp/vh/lc_a.log 2>&1 &
 $BL --background --factory-startup --python pipeline/heads/vince/export_head.py -- $W render ${O}/s out/work/vince/vince-body.film.glb $S "$(F B)" "frame:X:threequarter:1200x896:0.000000,-0.030000,0.012000:0.182795:eyeLookDownLeft=0.12,eyeLookDownRight=0.12,mouthPressLeft=0.3,mouthPressRight=0.3,mouthFrownLeft=0.25,mouthFrownRight=0.3,browOuterUpLeft=0.25,vince_toothpickBite=0.5" > /tmp/vh/lc_s.log 2>&1 &
 wait)
cp $O/s/B.png $O/s/X.png $O/ 2>/dev/null
python3 - $O <<'P'
import sys
from PIL import Image
O=sys.argv[1]
for L in ('A','B'):
    a = Image.open(f'/tmp/vh/pack/{L}.png').convert('RGB'); b = Image.open(f'{O}/{L}.png').convert('RGB'); c = a.copy(); c.paste(b, (1200, 0)); c.save(f'{O}/{L}_pair.png')
t=Image.open('/tmp/vh/pack/A.png').convert('RGB').crop((0,0,1200,896)); m=Image.open(f'{O}/A.png').convert('RGB')
box=(410,290,800,480); c=Image.new('RGB',(1170,1146),(255,255,255)); c.paste(t.crop(box).resize((1170,570),Image.LANCZOS),(0,0)); c.paste(m.crop(box).resize((1170,570),Image.LANCZOS),(0,576)); c.save(f'{O}/eyes3.png')
f=Image.open('/tmp/vh/F2_eyes4.png'); z=Image.open(f'{O}/Z.png').convert('RGB')
for nm,bx in (('R',(0,100,600,800)),('L',(600,100,1200,800))):
    c=Image.new('RGB',(1206,700),(255,255,255)); c.paste(f.crop(bx),(0,0)); c.paste(z.crop(bx),(606,0)); c.save(f'{O}/Z_{nm}.png')
P
bash /tmp/vh/lm.sh $O/A_pair.png $O/lm > $O/lm.txt; bash /tmp/vh/em.sh $O/A_pair.png > $O/em.txt 2>&1
tail -8 /tmp/vh/fe.log; grep -ci "error\|Traceback" /tmp/vh/lc_a.log /tmp/vh/lc_s.log; date -u
