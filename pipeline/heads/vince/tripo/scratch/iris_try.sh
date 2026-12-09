cd /home/user/workspace/VR-Poker; export PYTHONDONTWRITEBYTECODE=1
bash /tmp/vh/fe.sh 2>&1 | grep -v row | head -4; bash /tmp/vh/tr.sh "A" 12 | tail -1; VINCE_STILL_OF=rough .tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/tr_rough out/work/vince/vince-body.film.glb 12 "$(python3 pipeline/heads/vince/blind_pack.py frames out/work/vince_head | grep '^frame:A:')" > /tmp/vh/tr_rough.log 2>&1; python3 - <<'P'
from PIL import Image
a=Image.open('/tmp/vh/pack/A.png').convert('RGB'); b=Image.open('/tmp/vh/tr_rough/A.png').convert('RGB'); c=a.copy(); c.paste(b,(1200,0)); c.save('/tmp/vh/tr_rough/A_pair.png')
a=Image.open('/tmp/vh/pack/A.png').convert('RGB').crop((0,0,1200,896)); b=Image.open('/tmp/vh/tr/A.png').convert('RGB'); r=Image.open('/tmp/vh/tr_rough/A.png').convert('RGB')
box=(485,355,565,405)
c=Image.new('RGB',(80*6*3+16,300),(255,255,255))
for i,p in enumerate((a,b,r)): c.paste(p.crop(box).resize((480,300),Image.LANCZOS),(i*488,0))
c.save('/tmp/vh/iris_try.png')
P
python3 /tmp/vh/irisprof.py /tmp/vh/tr/A_pair.png; python3 /tmp/vh/irisprof.py /tmp/vh/tr_rough/A_pair.png | grep this
for n in tr/A_pair tr_rough/A_pair; do python3 /tmp/vh/irisring.py /tmp/vh/$n.png | python3 -c "
import json,sys; d=json.load(sys.stdin); print('$n'); [print('  ',k, v['ringMean'], 'pupil disc', v['pupilDiscMean']) for k,v in d.items() if k!='ringThisLessSheet']; print('   ring this less sheet', d['ringThisLessSheet'])"; done; bash /tmp/vh/em.sh /tmp/vh/tr/A_pair.png | grep -v "^[TR] "; date -u
