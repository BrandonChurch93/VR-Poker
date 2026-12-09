# ls.py <dir with A.png shots.json> <commit> <HHMMutc> <samples> <film bytes> <rough bytes> [how]: quick still of the eyes beside F2 at 3x, with lid_measure.py's numbers
import sys, json, os, subprocess
from PIL import Image
L=Image.LANCZOS
src, commit, hhmm, samples, fb, rb = sys.argv[1:7]
how = sys.argv[7] if len(sys.argv) > 7 else "a working render made just before the commit from a tree whose tracked files are byte for byte the commit's (0 changes against it)"
D='pipeline/look/bench/vince_head_lids'; os.makedirs(D, exist_ok=True)
tile=Image.open('/tmp/vh/pack/A.png').convert('RGB').crop((0,0,1200,896)); mine=Image.open(f'{src}/A.png').convert('RGB')
pair=Image.new('RGB',(2400,896)); pair.paste(tile,(0,0)); pair.paste(mine,(1200,0)); pair.save(f'{src}/A_pair.png')
lm=json.loads(subprocess.check_output(['python3','pipeline/heads/vince/lid_measure.py',f'{src}/A_pair.png']))
json.dump(lm,open(f'{src}/lm.json','w'))
box=(410,290,800,480); k=3; w,h=(box[2]-box[0])*k,(box[3]-box[1])*k
im=Image.new('RGB',(w,h*2+8),(255,255,255)); im.paste(tile.crop(box).resize((w,h),L),(0,0)); im.paste(mine.crop(box).resize((w,h),L),(0,h+8))
s=commit[:8]; n=f'{hhmm}_{s}_eyes_from_the_front_F2_top_head_bottom_x3'
im.save(f'{D}/{n}.png'); im.save('/tmp/vh/ls_last.png')
shots=json.load(open(f'{src}/shots.json'))['views']
json.dump({"renderedFrom":{"commit":commit,"changes":0,"how":f"finish_head.py then export_head.py render, Cycles on CPU, {samples} samples; {how}"},
 "filmBytes":int(fb),"roughBytes":int(rb),
 "headMirrored":"false (vince.json proofs.headMirrored): in the stills the head is left out of every mirror image; a setting of the proof's light, nothing in the eye",
 "bodyMirrored":"false (vince.json proofs.bodyMirrored, lead's B580 (2)): in the stills the body is left out of every mirror image; a setting of the proof's light, nothing in the eye and not a mend of it",
 "tier":"film","kind":"a quick still with a heartbeat, not a proof","light":"the front setting of the proof lamp (rule 41bbe44c, lamp 5a4af028)","boxInTheFrontFrame":list(box),"scale":"3 picture pixels for each pixel of the front frame",
 "foldsByLidMeasure":{"how":"pipeline/heads/vince/lid_measure.py on the pair (F2's rest tile left, this still right): on rays from a middle point in each eye's mound, the darkest place (the crease over the upper lid on the upper rays, the crease under the bag on the lower), where it lies in mm, its brightness over the skin outside and inside it, its colour; thisLessSheetMm is how much farther out the head's fold lies","byEye":lm},
 "frame":shots['A'],"picture":n+'.png'},open(f'{D}/{n}.record.json','w'),indent=1)
print(n)
for e in ('R','L'):
    print(e,' '.join('%d:%+.1f/%.2f|%.2f'%(r['deg'],r['thisLessSheetMm'],r['this']['overSkinOutside'],r['sheet']['overSkinOutside']) for r in lm[e]))
