cd /home/user/workspace/VR-Poker
python3 pipeline/heads/vince/finish_head.py out/work/vince_head > /tmp/vh/finish.log 2>&1; grep -n "the nose\|lids clear in mixes\|Traceback" -A6 /tmp/vh/finish.log | cut -c1-700 | grep "nose\|mixes\|Trace\|Error"; tail -2 /tmp/vh/finish.log | cut -c1-200; python3 /tmp/vh/folds.py | head -${1:-8}; bash /tmp/vh/tr2.sh 12 > /tmp/vh/tr2.out 2>&1; python3 /tmp/vh/noseprof.py | grep -v "out at"; python3 /tmp/vh/nosefront.py | python3 -c "
import json,sys; d=json.load(sys.stdin)
for k in d: print(k, d[k]['tipUnderEdgeRow'], d[k]['tipBottomUnderEyeRowPD'], d[k]['tipWidePD_10pxAbove'], d[k]['wingsOuterPx'], d[k]['acrossWingsPD'])"; python3 /tmp/vh/nz.py; python3 - <<'P'
from PIL import Image
a=Image.open('/tmp/vh/nf4.png'); b=Image.open('/tmp/vh/np3.png')
a=a.crop((a.size[0]//2,0,a.size[0],a.size[1])); b=b.crop((b.size[0]//2,0,b.size[0],b.size[1]))
o=Image.new('RGB',(a.size[0]+b.size[0]+10,max(a.size[1],b.size[1])),'white'); o.paste(a,(0,0)); o.paste(b,(a.size[0]+10,0)); o.save('/tmp/vh/nboth.png')
P
date -u
