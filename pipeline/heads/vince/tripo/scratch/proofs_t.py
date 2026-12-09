# proofs of the teeth: python3 proofs_t.py <before_rough_dir> <before_film_dir> <after_rough_dir> <after_film_dir> <before commit label>
import sys,json,hashlib,subprocess,os; sys.path.insert(0,'/tmp/vh')
from PIL import Image
import teethpx, teethrow
br,bf,ar,af,beforeLabel=sys.argv[1:6]
R='/home/user/workspace/VR-Poker/'; d=R+'pipeline/look/bench/vince_head_seat/'
commit=subprocess.check_output(['git','-C',R,'rev-parse','HEAD']).decode().strip(); c8=commit[:8]
assert int(subprocess.check_output('git -C '+R+' status --porcelain --untracked-files=no | wc -l',shell=True).decode())==0
nm="false is a setting of the Blender proof stills only; this picture is the game's page, which has no such setting"
face='laughPeakHeadBack'
def lit(dd,t,f=face): return Image.open(f'{dd}/{t}.{f}.seat3x.lit.png').convert('RGB')
def pair(name,top,bot,box,s,layout,extra):
    w,h=(box[2]-box[0])*s,(box[3]-box[1])*s
    im=Image.new('RGB',(w,h*2)); im.paste(top.crop(box).resize((w,h),Image.LANCZOS),(0,0)); im.paste(bot.crop(box).resize((w,h),Image.LANCZOS),(0,h)); im.save(d+name,quality=90)
    rec=dict(renderedFrom=dict(commit=commit,changes=0,how="public/assets/men/vince-head.rough.glb and vince-head.film.glb of this commit, byte for byte, laid into a sparse worktree of whole-game e6807c57 (never pushed) and drawn by the game's page; the 'before' frames are the files of "+beforeLabel+" drawn the same way when that commit was the clean tip"),
     filmBytes=os.path.getsize(R+'public/assets/men/vince-head.film.glb'),roughBytes=os.path.getsize(R+'public/assets/men/vince-head.rough.glb'),headMirrored=nm,bodyMirrored=nm,
     camera=dict(placeM=[0,1.2,0.9],aimM=[-0.83,1.285,0.0],fovDeg=16.67,pixels='960 x 960 frame'),light="the game's room as it stands at whole-game e6807c57, lamp on",face="the laugh's peak, head back",
     layout=layout,cutOfTheFrame=list(box),enlarged=s,
     fileFormat="JPEG at quality 90 (B906 (7)); the numbers are read from the frames' own PNG pixels before the cut, not from this file",
     howMeasured="the pixels of the upper teeth are those where a second pass draws the head with each point's part number (_PART 1) as a flat colour; level is 0.2126 R + 0.7152 G + 0.0722 B of the lit frame, 0 to 255; p95 is the level 1 pixel in 20 is brighter than; edge steps are the change of the row's highest (lowest) tooth pixel from one pixel column to the next; notToothBetweenTeethPx counts, line by line, pixels between the row's first and last tooth pixel that are not upper tooth",
     picture=name,sha256=hashlib.sha256(open(d+name,'rb').read()).hexdigest()); rec.update(extra)
    json.dump(rec,open(d+name.replace('.jpg','.record.json'),'w'),indent=1); print(name)
def m(dd,t): return dict(levelsOfTheUpperTeethsPixels=teethpx.stats(dd,t)['upper'],row=teethrow.row(dd,t))
box=(470,395,760,535)
pair(f'{c8}_rough_teeth_at_the_laughs_peak_from_the_seat_x3_readers_box_enlarged_3_times_top_before_bottom_after.jpg',lit(br,'rough'),lit(ar,'rough'),box,3,"top: rough before ("+beforeLabel+"); bottom: rough of this commit; the reader's box x495-730 y420-510 with a margin",dict(measuredBefore=m(br,'rough'),measuredAfter=m(ar,'rough'),filmSameCameraAfter=m(af,'film')))
pair(f'{c8}_film_teeth_at_the_laughs_peak_from_the_seat_x3_readers_box_enlarged_3_times_top_before_bottom_after.jpg',lit(bf,'film'),lit(af,'film'),box,3,"top: film before ("+beforeLabel+"); bottom: film of this commit; the same cut",dict(measuredBefore=m(bf,'film'),measuredAfter=m(af,'film')))
pair(f'{c8}_teeth_at_the_laughs_peak_from_the_seat_x3_readers_box_enlarged_3_times_top_rough_bottom_film.jpg',lit(ar,'rough'),lit(af,'film'),box,3,"top: rough of this commit; bottom: film of this commit; the same cut",dict(measuredRough=m(ar,'rough'),measuredFilm=m(af,'film')))
# the whole frames, rest and laugh, rough: so nothing else of the head is hidden by the cut
for f,nmf in ((face,'laughs_peak'),('rest','rest')):
    im=Image.new('RGB',(960,1920)); im.paste(lit(br,'rough',f),(0,0)); im.paste(lit(ar,'rough',f),(0,960)); name=f'{c8}_rough_whole_frame_from_the_seat_x3_{nmf}_top_before_bottom_after.jpg'; im.save(d+name,quality=90)
    rec=dict(renderedFrom=dict(commit=commit,changes=0,how="as the teeth's pairs of this commit"),headMirrored=nm,bodyMirrored=nm,camera=dict(placeM=[0,1.2,0.9],aimM=[-0.83,1.285,0.0],fovDeg=16.67),light="the game's room as it stands at whole-game e6807c57, lamp on",face=f,layout="top: rough before ("+beforeLabel+"); bottom: rough of this commit; whole 960 x 960 frames, not resized",fileFormat="JPEG at quality 90; no number read from this file",picture=name,sha256=hashlib.sha256(open(d+name,'rb').read()).hexdigest())
    json.dump(rec,open(d+name.replace('.jpg','.record.json'),'w'),indent=1); print(name)
