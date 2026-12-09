# em.sh <pack A.png> : measure both halves, print the table, write /tmp/vh/em_both.png
python3 pipeline/heads/vince/eye_measure.py $1 0 0 1200 896 --mask /tmp/vh/em_t.png > /tmp/vh/em_t.json; python3 pipeline/heads/vince/eye_measure.py $1 1200 0 2400 896 --mask /tmp/vh/em_r.png > /tmp/vh/em_r.json; python3 - <<'P'
import json
t=json.load(open('/tmp/vh/em_t.json')); r=json.load(open('/tmp/vh/em_r.json'))
print('ipd',t['pupilsApartPx'],r['pupilsApartPx']); print('forehead',t['foreheadMeanSrgb'],r['foreheadMeanSrgb'])
for k,v in t["mean"].items(): print(k, v, r["mean"][k], (round(100*(r["mean"][k]/v-1),1) if isinstance(v,float) and r["mean"][k] else ""))
for i in (0,1): print('T',{k:v for k,v in t['eyes'][i].items() if k!='px'}, t['eyes'][i]['px']['opening']); print('R',{k:v for k,v in r['eyes'][i].items() if k!='px'}, r['eyes'][i]['px']['opening'])
from PIL import Image
a=Image.open('/tmp/vh/em_t.png').crop((400,300,800,480)).resize((1200,540)); b=Image.open('/tmp/vh/em_r.png').crop((400,300,800,480)).resize((1200,540))
c=Image.new('RGB',(1200,1090)); c.paste(a,(0,0)); c.paste(b,(0,550)); c.save('/tmp/vh/em_both.png')
P
