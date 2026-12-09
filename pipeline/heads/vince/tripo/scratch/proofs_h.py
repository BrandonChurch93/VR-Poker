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
base=dict(renderedFrom=dict(commit=commit,changes=ch,how="public/assets/men/vince-head.rough.glb of this commit, byte for byte, laid into a sparse worktree of whole-game e6807c57 (never pushed) and drawn by the game's page; the top half is the rough file of c9f636dad680b3767288bb2cf0e23bfda5c0a630 drawn the same way from that clean commit"),
  filmBytes=fb,roughBytes=rb,headMirrored="false is a setting of the Blender proof stills only; this picture is the game's page, which has no such setting",bodyMirrored="false is a setting of the Blender proof stills only; this picture is the game's page, which has no such setting",
  tier='rough',camera=dict(placeM=[0,1.2,0.9],aimM=[-0.83,1.285,0.0],fovDeg=16.67,pixels='960 x 960 each half'))
def save(im,name,rec):
    im.save(d+name); rec=dict(base,**rec); rec['picture']=name; rec['sha256']=hashlib.sha256(open(d+name,'rb').read()).hexdigest()
    json.dump(rec,open(d+name.replace('.png','.record.json'),'w'),indent=1); print(name)
def stack(a,b):
    im=Image.new('RGB',(a.width,a.height+b.height)); im.paste(a,(0,0)); im.paste(b,(0,a.height)); return im
for face,nm in (('rest','rest'),('laughPeakHeadBack','laughs_peak_head_back')):
    a=Image.open(f'{bd}/rough.{face}.seat3x.lit.png').convert('RGB'); b=Image.open(f'{ad}/rough.{face}.seat3x.lit.png').convert('RGB')
    ma=round(float(np.asarray(a).mean()),2); mb=round(float(np.asarray(b).mean()),2)
    sk=np.asarray(Image.open(f'{ad}/rough.{face}.seat3x.solo.png').convert('L'))>127
    ha=round(float(np.asarray(a)[sk].mean()),2); hb=round(float(np.asarray(b)[sk].mean()),2)
    cap=f"top: rough file of c9f636da, mean level of the whole half {ma}, of the head's pixels {ha}; bottom: rough file of {c8}, mean level of the whole half {mb}, of the head's pixels {hb}"
    save(stack(a,b),f'{c8}_rough_in_the_games_scene_from_the_seat_x3_{nm}_lamp_on_top_file_of_c9f636da_bottom_file_of_{c8}.png',
         dict(light="the game's room as it stands at whole-game e6807c57, lamp on",face=face,layout="top: before; bottom: after; same camera, face and light",caption=cap,
              meanLevels=dict(topWholeHalf=ma,bottomWholeHalf=mb,topHeadPixels=ha,bottomHeadPixels=hb),
              angleToFilmsShadedNormalDeg=dict(before=before[face],after=after[face]),outline=ov[face],roughNormalPicture=E.get('roughNormalPicture')))
    box=(150,440,650,720) if face=='rest' else (180,480,680,780)
    save(stack(a.crop(box),b.crop(box)),f'{c8}_rough_from_the_seat_x3_{nm}_lamp_on_the_neck_under_the_jaw_top_file_of_c9f636da_bottom_file_of_{c8}.png',
         dict(light="the game's room as it stands at whole-game e6807c57, lamp on",face=face,layout="top: before; bottom: after; the same cut of the frame (cutOfTheFrame: x0, y0, x1, y1), not resized",cutOfTheFrame=list(box),raggednessInTheBoxX230To560Y640To760=dict(what="lit level against its own 15 px mean (rms, p95, p99) and the level's step over 2 px along the rows (p99)",before=streak.run(bd,'rough',face),after=streak.run(ad,'rough',face),film=streak.run(fd,'film',face),barSaidBeforeTheBake="laugh's peak: rms no more than 4.47 and step no more than 16.8 (the file of 555317b8's)")))
    n=Image.open(f'{ad}/rough.{face}.seat3x.normals.png').convert('RGB'); f=Image.open(f'{fd}/film.{face}.seat3x.normals.png').convert('RGB'); n0=Image.open(f'{bd}/rough.{face}.seat3x.normals.png').convert('RGB')
    im=Image.new('RGB',(960,2880)); im.paste(n0,(0,0)); im.paste(n,(0,960)); im.paste(f,(0,1920))
    save(im,f'{c8}_shaded_normals_from_the_seat_x3_{nm}_top_rough_of_c9f636da_middle_rough_of_{c8}_bottom_film.png',
         dict(light="none: the picture is normals as colour (rgb = view-space normal / 2 + 0.5), each head's own normal picture applied",face=face,layout="top: rough before; middle: rough after; bottom: film (unchanged, the file of c9f636da and of this commit are the same bytes)",
              angleToFilmsShadedNormalDeg=dict(before=before[face],after=after[face]),barOfTheNormalPictureSaidAtF21fedf0=" rest median <= 1.0, 9 in 10 under 3.6; laugh's peak median <= 1.2, 9 in 10 under 4.5; 99 in 100 no larger than before"))
hb=hairang.run(bd,fd); ha=hairang.run(ad,fd)
for face,nm in (('rest','rest'),('laughPeakHeadBack','laughs_peak_head_back')):
    a=Image.open(f'{bd}/rough.{face}.seat3x.lit.png').convert('RGB'); b=Image.open(f'{ad}/rough.{face}.seat3x.lit.png').convert('RGB'); f=Image.open(f'{fd}/film.{face}.seat3x.lit.png').convert('RGB')
    box=(46,0,897,330) if face=='rest' else (46,0,897,300)
    h=box[3]-box[1]; im=Image.new('RGB',(box[2]-box[0],3*h)); im.paste(a.crop(box),(0,0)); im.paste(b.crop(box),(0,h)); im.paste(f.crop(box),(0,2*h))
    save(im,f'{c8}_hair_from_the_seat_x3_{nm}_lamp_on_top_rough_of_c9f636da_middle_rough_of_{c8}_bottom_film.png',
         dict(light="the game's room as it stands at whole-game e6807c57, lamp on",face=face,layout="top: rough before; middle: rough after; bottom: film; the same cut of the frame (cutOfTheFrame), not resized",cutOfTheFrame=list(box),
              hairPixels=dict(before=hb[face],after=ha[face]),barSaidBeforeTheBakeAt85fa55d0="rough's normal against its own 15 px mean no less than 9.6 degrees rms; the lit level's no less than 7.8 at rest and 10.5 at the laugh's peak; outline 0 pixels differ; the skin's angle to film no more than 0.05 degrees over c9f636da's medians"))
print(json.dumps(dict(before=before,after=after,outline=ov,hairBefore=hb,hairAfter=ha)))
