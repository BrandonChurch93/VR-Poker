# proofs_n.py <before dir> <after dir> <film dir> <export.json>: pairs laid top and bottom, records beside them
import sys, json, hashlib, subprocess, numpy as np
from PIL import Image
sys.path.insert(0,'/tmp/vh'); import nang, streak, hairang
bd, ad, fd, ex = sys.argv[1:5]
R='/home/user/workspace/VR-Poker/'; d=R+'pipeline/look/bench/vince_head_seat/'
commit=subprocess.check_output(['git','-C',R,'rev-parse','HEAD']).decode().strip(); c8=commit[:8]
ch=int(subprocess.check_output('git -C '+R+' status --porcelain --untracked-files=no | wc -l',shell=True).decode()); assert ch==0, 'tree not clean'
E=json.load(open(ex)); import os
fb=os.path.getsize(R+'public/assets/men/vince-head.film.glb'); rb=os.path.getsize(R+'public/assets/men/vince-head.rough.glb')
before=nang.run(bd,fd); after=nang.run(ad,fd)
ov=json.loads(subprocess.check_output(['python3','/tmp/vh/ov.py',bd,ad,fd]).decode())
base=dict(renderedFrom=dict(commit=commit,changes=ch,how="public/assets/men/vince-head.rough.glb of this commit, byte for byte, laid into a sparse worktree of whole-game e6807c57 (never pushed) and drawn by the game's page; the top half is the rough file of 2a01806db5f5df5f0c2d00ca11076ab402cafc81 drawn the same way from that clean commit"),
  filmBytes=fb,roughBytes=rb,headMirrored="false is a setting of the Blender proof stills only; this picture is the game's page, which has no such setting",bodyMirrored="false is a setting of the Blender proof stills only; this picture is the game's page, which has no such setting",
  tier='rough',camera=dict(placeM=[0,1.2,0.9],aimM=[-0.83,1.285,0.0],fovDeg=16.67,pixels='960 x 960 each half'))
import skinlvl
sk=skinlvl.run(bd,ad,fd)
base['fileFormat']="JPEG at quality 90 (B906 (7)); every number in this record is read from the frames as drawn, before the JPEG was written"
BAR="said at 9c066921 before the bake, with the lead's two conditions of B906 (2): the hair's brightest 1 in 100 within 20 in 100 of film's through the same camera on both faces (69.6 to 104.4 at rest, 122.1 to 183.1 at the laugh's peak); the skin's mean level within 0.3 and no more than 1 pixel in 1,000 changing by more than 2 levels; the skin's angle to film unchanged to two places; outline 0 pixels differ"
def save(im,name,rec):
    im.save(d+name,quality=90); rec=dict(base,**rec); rec['picture']=name; rec['sha256']=hashlib.sha256(open(d+name,'rb').read()).hexdigest()
    json.dump(rec,open(d+name.replace('.jpg','.record.json'),'w'),indent=1); print(name)
def stack(a,b):
    im=Image.new('RGB',(a.width,a.height+b.height)); im.paste(a,(0,0)); im.paste(b,(0,a.height)); return im
hb=hairang.run(bd,fd); ha=hairang.run(ad,fd)
for face,nm in (('rest','rest'),('laughPeakHeadBack','laughs_peak_head_back')):
    a=Image.open(f'{bd}/rough.{face}.seat3x.lit.png').convert('RGB'); b=Image.open(f'{ad}/rough.{face}.seat3x.lit.png').convert('RGB'); f=Image.open(f'{fd}/film.{face}.seat3x.lit.png').convert('RGB')
    ma=round(float(np.asarray(a).mean()),2); mb=round(float(np.asarray(b).mean()),2)
    skm=np.asarray(Image.open(f'{ad}/rough.{face}.seat3x.solo.png').convert('L'))>127
    hA=round(float(np.asarray(a)[skm].mean()),2); hB=round(float(np.asarray(b)[skm].mean()),2)
    cap=f"top: rough file of 2a01806d, mean level of the whole half {ma}, of the head's pixels {hA}; bottom: rough file of {c8}, mean level of the whole half {mb}, of the head's pixels {hB}"
    save(stack(a,b),f'{c8}_rough_in_the_games_scene_from_the_seat_x3_{nm}_lamp_on_top_file_of_2a01806d_bottom_file_of_{c8}.jpg',
         dict(light="the game's room as it stands at whole-game e6807c57, lamp on",face=face,layout="top: before; bottom: after; same camera, face and light",caption=cap,
              meanLevels=dict(topWholeHalf=ma,bottomWholeHalf=mb,topHeadPixels=hA,bottomHeadPixels=hB),
              skinsPixels=sk[face],angleToFilmsShadedNormalDeg=dict(before=before[face],after=after[face]),outline=ov[face],hairPixels=dict(before=hb[face],after=ha[face]),barOfTheHairsRoughness=BAR))
    box=(46,0,897,330) if face=='rest' else (46,0,897,300)
    h=box[3]-box[1]; im=Image.new('RGB',(box[2]-box[0],3*h)); im.paste(a.crop(box),(0,0)); im.paste(b.crop(box),(0,h)); im.paste(f.crop(box),(0,2*h))
    save(im,f'{c8}_hair_from_the_seat_x3_{nm}_lamp_on_top_rough_of_2a01806d_middle_rough_of_{c8}_bottom_film.jpg',
         dict(light="the game's room as it stands at whole-game e6807c57, lamp on",face=face,layout="top: rough before; middle: rough after; bottom: film; the same cut of the frame (cutOfTheFrame), not resized",cutOfTheFrame=list(box),
              hairPixels=dict(before=hb[face],after=ha[face]),skinsPixels=sk[face],barOfTheHairsRoughness=BAR))
print(json.dumps(dict(before=before,after=after,outline=ov,hairBefore=hb,hairAfter=ha,skin=sk)))
