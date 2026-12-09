# qs.py <dir with A.png B.png shots.json bm_front.json bm_side.json> <commit> <HHMMutc> <samples> <film bytes> <rough bytes> [how]: quick stills of the brows beside the sheet
import sys, json, os
from PIL import Image
L=Image.LANCZOS
src, commit, hhmm, samples, fb, rb = sys.argv[1:7]
how = sys.argv[7] if len(sys.argv) > 7 else "a working render made just before the commit from a tree whose tracked files are byte for byte the commit's (0 changes against it)"
D='pipeline/look/bench/vince_head_brows'
def strip(parts, box, k=1, gap=8):
    w,h=int((box[2]-box[0])*k),int((box[3]-box[1])*k); im=Image.new('RGB',(w*len(parts)+gap*(len(parts)-1),h),(255,255,255))
    for i,p in enumerate(parts): im.paste(p.convert('RGB').crop(box).resize((w,h),L),(i*(w+gap),0))
    return im
tile=lambda n: Image.open(f'/tmp/vh/pack/{n}.png').crop((0,0,1200,896))
shots=json.load(open(f'{src}/shots.json'))['views']
base={"renderedFrom":{"commit":commit,"changes":0,"how":f"finish_head.py then export_head.py render, Cycles on CPU, {samples} samples; {how}"},
      "filmBytes":int(fb),"roughBytes":int(rb),
      "headMirrored":"false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image; a setting of the proof's light, nothing in the eye","tier":"film","kind":"a quick still with a heartbeat, not a proof"}
if len(sys.argv) > 8 and sys.argv[8] == "bodyMirroredFalse": base["bodyMirrored"]="false (vince.json proofs.bodyMirrored, lead's B580 (2)): in the stills the body is left out of every mirror image; a setting of the proof's light, nothing in the eye and not a mend of it"
s=commit[:8]
n=f'{hhmm}_{s}_brows_from_the_front_F2_left_head_right_x3'
strip([tile('A'),Image.open(f'{src}/A.png')],(400,250,800,400),3).save(f'{D}/{n}.png')
json.dump({**base,"light":"the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)","boxInTheFrontFrame":[400,250,800,400],"browsByBrowMeasure":json.load(open(f'{src}/bm_front.json')),"frame":shots['A'],"picture":n+'.png'},open(f'{D}/{n}.record.json','w'),indent=1)
n=f'{hhmm}_{s}_brow_from_the_side_P2_left_head_right_x3'
strip([tile('B'),Image.open(f'{src}/B.png')],(330,270,640,440),3).save(f'{D}/{n}.png')
json.dump({**base,"light":"the built panels: the side setting of the proof lamp (vince.json proofs.lampSide, the lamp at 0.55 of its watts; B415), for pairs against P2 only","boxInTheSideFrame":[330,270,640,440],"browsByBrowMeasure":json.load(open(f'{src}/bm_side.json')),"frame":shots['B'],"picture":n+'.png'},open(f'{D}/{n}.record.json','w'),indent=1)
print(n)
