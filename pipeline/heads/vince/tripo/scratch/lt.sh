# lt.sh x y z watts size sky : one 12-sample frame A with that lamp, then the light's ratios
cd /home/user/workspace/VR-Poker
python3 - "$@" <<'P'
import json,sys,re
q='pipeline/heads/vince/vince.json'; t=open(q).read()
x,y,z,w,s,k=sys.argv[1:7]
t=re.sub(r'"lamp": \{[^}]*\}', '"lamp": {"atM": [%s, %s, %s], "watts": %s, "sizeM": %s, "skyStrength": %s}'%(x,y,z,w,s,k), t); open(q,'w').write(t); json.loads(t)
P
F=$(python3 pipeline/heads/vince/blind_pack.py frames out/work/vince_head | head -1)
rm -rf /tmp/vh/lt; .tools/blender/blender --background --factory-startup --python pipeline/heads/vince/export_head.py -- out/work/vince_head render /tmp/vh/lt out/work/vince/vince-body.film.glb ${7:-12} "$F" > /tmp/vh/lt.log 2>&1
ls /tmp/vh/lt
python3 - <<'P'
from PIL import Image
import glob,subprocess,json
r=[f for f in glob.glob('/tmp/vh/lt/*.png')][0]
a=Image.open('/tmp/vh/pack/A.png'); b=Image.open(r).convert('RGB'); c=a.copy(); c.paste(b,(1200,0)); c.save('/tmp/vh/lt_pair.png')
d=json.loads(subprocess.check_output(['python3','pipeline/heads/vince/measure_light.py','/tmp/vh/lt_pair.png']))
print(d['renderOverTile'], d['foreheadRightOverLeft'])
P
