"""B16037 single-use evidence recipe. Based on B15976's static listening cards, not the clip renderer."""
import hashlib, io, gzip, json, os, shutil, subprocess as sp, sys, time, wave
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

start=time.monotonic()
cv2.setNumThreads(1)
proof=Path(__file__).resolve().parent
root=proof.parents[1]
cache=root/'out/work/B16037'
before=shutil.disk_usage(root).free
assert before>=5*2**30
R='3aac0ae8f17139aab6d6deba5c8840052cbc8451'
movie=proof/'VR-Poker-Sal-The-Extinguisher-1280x720.mp4'
master=proof.parent/'B16025/VR-Poker-R-One-Whole-Hand-167s.wav'
digest=lambda data: hashlib.sha256(data).hexdigest()
def obj(path):
    assert path.startswith(('public/assets/ui/','public/assets/men/sal-','public/audio/opus/voice/','src/shop/type/','script/','config/'))
    return sp.check_output(['git','--no-lazy-fetch','-C',str(root),'show',R+':'+path])
def save(path,info):
    with path.open('x') as f:
        json.dump(info,f,ensure_ascii=False,indent=2)
        f.write('\n')
def stage():
    return dict(freeBefore=before,freeAfter=shutil.disk_usage(root).free,elapsedSeconds=time.monotonic()-start,group=os.getpgrp())
ff=['ffmpeg','-nostdin','-v','error','-xerror']
if sys.argv[1]=='encode':
    assert not movie.exists()
    cache.mkdir(parents=True,exist_ok=False)
    mix=json.loads(gzip.decompress((proof.parent/'B16025/preview01.wholehand.mix.wav.record.json.gz').read_bytes()))
    assert digest(master.read_bytes())==mix['output']['sha256']=='9baf894ee670bf7f201a804976269855b69c7e49400f9265c318bb0e04f80fb5'
    a,b=2388800,2796800
    with wave.open(str(master)) as w:
        assert w.getparams()[:4]==(2,2,48000,8016000)
        w.setpos(a)
        data=w.readframes(b-a)
    assert len(data)==408000*4
    (cache/'pcm').write_bytes(data)
    rec=dict(source=R,masterSHA256=mix['output']['sha256'],sourcePCMFrames=[a,b],sourceSeconds=[a/48000,b/48000],
             excerptPCMSHA256=digest(data),inputs={},cues=[],fps=30,frames=255)
    def grab(path):
        data=obj(path)
        rec['inputs'][path]=digest(data)
        return data
    sal=json.loads(grab('public/assets/ui/portraits.json'))['heads']['sal']
    for part in sal['sources']:
        assert digest(grab(part['file']))==part['sha256']
    photo=Image.open(io.BytesIO(grab('public/assets/ui/'+sal['file']))).convert('RGBA')
    lek=grab('src/shop/type/Lekton-Bold.ttf')
    pen=grab('src/shop/type/PermanentMarker-Regular.ttf')
    assert digest(lek)=='9aab5a281f3428d882e67d9a945930822380f5b28ad00f5fbf79e21dadee375f'
    assert digest(pen)=='28f82c8a7943cb8e9d599f8554da1d4fc75dbcf69b9885ad6c0611d20c6946c5'
    song=next(s for s in json.loads(grab('config/showcase.json'))['music']['radio'] if s['id']=='radio.niles_blues')
    music=[x for x in mix['played'] if x['kind']=='music' and x['tick']*800<b and x['tick']*800+x['seconds']*48000>a]
    assert [x['id'] for x in music]==[song['id']]
    credit=['"'+song['title']+'" by Kevin MacLeod (incompetech.com)   /   CC BY 4.0',song['page'],
            'https://creativecommons.org/licenses/by/4.0/',
            'Excerpted, level-adjusted, radio-filtered, spatialized and mixed in game.']
    rec.update(credits=credit,music=music)
    cream='#fff1ce'
    gold='#f4c57b'
    green='#102f29'
    def card(lines):
        im=Image.new('RGB',(1280,720),green)
        d=ImageDraw.Draw(im)
        def label(x,y,txt,size,color=cream,font=lek,anchor='lm'):
            f=ImageFont.truetype(io.BytesIO(font),size)
            l,t,r,b=d.textbbox((x,y),txt,font=f,anchor=anchor)
            assert 32<l<r<1248 and 12<t<b<708,(txt,l,t,r,b)
            d.text((x,y),txt,font=f,fill=color,anchor=anchor)
        label(56,63,'The extinguisher',44,gold,pen)
        label(1224,66,'VR POKER   /   LISTENING EXCERPT   /   NOT GAMEPLAY',28,anchor='rm')
        for y in (113,515):
            d.line((54,y,1226,y),fill='#aa905d',width=2)
        mask=Image.new('L',(800,800))
        ImageDraw.Draw(mask).ellipse((0,0,799,799),fill=255)
        tile=Image.new('RGB',(200,200),'#23493c')
        p=photo.resize(tile.size,Image.Resampling.LANCZOS)
        tile.paste(p,(0,0),p)
        d.ellipse((56,208,268,420),outline=gold,width=3)
        im.paste(tile,(62,214),mask.resize(tile.size,Image.Resampling.LANCZOS))
        label(316,216,'Sal',51,gold,pen)
        for i,line in enumerate(lines):
            label(316,311+68*i,line,54)
        if not lines:
            for i in range(3):
                d.ellipse((317+i*26,314,326+i*26,323),fill='#aa905d')
        for i,text in enumerate(credit):
            label(55,552+i*38,text,30,gold if i==0 else cream)
        return np.array(im)
    script={r['id']:r for r in json.loads(grab('script/lines.json'))}
    frames=[0]*255
    cards=[card([])]
    for key in ['G4.21','G4.22']:
        line=next(x for x in mix['stats']['lines'] if x['id']==key)
        row=script[key]
        side=json.loads(grab('public/audio/opus/voice/'+key+'.json'))
        words=side['wordTimes']
        assert row['speaker']==side['speaker']=='Sal' and side['timing']['passed']
        assert ' '.join(w['w'] for w in words)==row['spoken']
        origin=line['tick']/60
        assert line['tick']*800>=a and origin+side['seconds']<=b/48000
        local=[origin-a/48000+t for t in (words[0]['start'],words[-1]['end'])]
        first,last=[round(t*30) for t in local]
        assert 0<=first<last<=255 and not any(frames[first:last])
        lines=row['spoken'].replace('. ','.\n',1).splitlines()
        assert ' '.join(lines)==row['spoken']
        frames[first:last]=[len(cards)]*(last-first)
        cards.append(card(lines))
        rec['cues'].append(dict(id=key,tick=line['tick'],speaker=row['speaker'],lines=lines,wordTimes=words,
            localSeconds=local,frames=[first,last],cardSeconds=[first/30,last/30],fileSeconds=side['seconds']))
    rec['sourceEdges']=np.frombuffer(data,'<i2').reshape(-1,2)[[0,-1]].tolist()
    print(rec,flush=True)
    np.save(cache/'cards.npy',cards)
    buffers=[cv2.cvtColor(c,cv2.COLOR_RGB2YUV_I420).tobytes() for c in cards]
    cmd=ff+['-n','-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r','30','-i','pipe:0',
            '-f','s16le','-ar','48000','-ac','2','-i',str(cache/'pcm'),'-map','0:v:0','-map','1:a:0',
            '-c:v','libx264','-threads','3','-crf','15','-preset','veryfast','-c:a','aac','-b:a','256k',
            '-movie_timescale','48000','-metadata','comment='+' | '.join(credit),'-movflags','+faststart',str(movie)]
    with sp.Popen(cmd,stdin=sp.PIPE) as enc:
        for k in frames:
            enc.stdin.write(buffers[k])
        enc.stdin.close()
        assert enc.wait()==0
    rec.update(encode=stage(),bytes=movie.stat().st_size,sha256=digest(movie.read_bytes()))
    save(cache/'encode.json',rec)
    print(rec['encode'],rec['bytes'],rec['sha256'])
elif sys.argv[1]=='verify':
    from scipy.signal import correlate
    rec=json.loads((cache/'encode.json').read_text())
    assert digest(movie.read_bytes())==rec['sha256']
    def probe(*args):
        return json.loads(sp.check_output(['ffprobe','-v','error','-of','json',*args,str(movie)]))
    v,a=probe('-show_streams')['streams']
    rec['tracks']=[{k:x.get(k) for k in ('codec_name','start_time','duration','duration_ts','time_base','nb_frames','sample_rate','channels','width','height','pix_fmt','avg_frame_rate')} for x in (v,a)]
    print(rec['tracks'],flush=True)
    assert (v['width'],v['height'],v['pix_fmt'],v['avg_frame_rate'],v['codec_name'])==(1280,720,'yuv420p','30/1','h264')
    assert (a['sample_rate'],a['channels'],a['codec_name'])==('48000',2,'aac')
    assert all(float(x['start_time'])==0 and float(x['duration'])==8.5 for x in (v,a))
    pts=probe('-select_streams','v','-show_frames','-show_entries','frame=pts_time')['frames']
    assert len(pts)==255 and all(abs(float(x['pts_time'])-i/30)<1e-6 for i,x in enumerate(pts))
    small=lambda im:cv2.resize(im,(320,180),interpolation=cv2.INTER_AREA)
    expected=[small(im) for im in np.load(cache/'cards.npy')]
    frames=[0]*255
    for i,cue in enumerate(rec['cues'],1):
        l,r=cue['frames']
        frames[l:r]=[i]*(r-l)
    worst=0
    misses=[]
    with sp.Popen(ff+['-threads','2','-i',str(movie),'-an','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],stdout=sp.PIPE) as dec:
        for n,index in enumerate(frames):
            im=np.frombuffer(dec.stdout.read(1280*720*3),np.uint8).reshape(720,1280,3)
            sub=small(im)
            errors=[cv2.norm(sub,ref,cv2.NORM_L1)/(320*180*3) for ref in expected]
            if np.argmin(errors)!=index or errors[index]>=6:
                misses.append(n)
            worst=max(worst,errors[index])
            if n in (32,140,210):
                Image.fromarray(im).save(cache/f'frame-{n}.png')
        assert not dec.stdout.read() and dec.wait()==0
    rec.update(worstRGBmae=worst,checkedFrames=len(pts),incorrectCardFrames=misses)
    decoded=np.frombuffer(sp.check_output(ff+['-i',str(movie),'-vn','-f','f32le','pipe:1']),'<f4').reshape(-1,2)
    data=(cache/'pcm').read_bytes()
    with wave.open(str(master)) as w:
        w.setpos(2388800)
        assert w.readframes(408000)==data
    orig=np.frombuffer(data,'<i2').reshape(-1,2).astype('float32')/32768
    rec.update(decodedFrames=len(decoded),decoderTailBeyondTrack=len(decoded)-len(orig))
    assert len(orig)<=len(decoded)<len(orig)+1024
    rec['lag']=[]
    rec['correlation']=[]
    for x,y in zip(orig.T,decoded[:len(orig)].T):
        rec['lag'].append(int(np.argmax(correlate(y,x,method='fft')))-len(x)+1)
        rec['correlation'].append(float(np.corrcoef(x,y)[0,1]))
    rec['sideRms']=[float(np.sqrt(np.mean((x[:,0]-x[:,1])**2))) for x in (orig,decoded[:len(orig)])]
    for key,opts in [('inputMeter',['-f','s16le','-ar','48000','-ac','2','-i',str(cache/'pcm')]),('decodedMeter',['-i',str(movie)])]:
        m=sp.run(['ffmpeg','-nostdin','-hide_banner',*opts,'-vn','-af','atrim=end_sample=408000,ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True)
        rec[key]=m.stderr.split('Summary:')[-1].strip()
    rec['verify']=stage()
    save(proof/'receipt.json',rec)
    print({k:rec[k] for k in ('verify','decodedFrames','decoderTailBeyondTrack','lag','correlation','sideRms','inputMeter','decodedMeter','worstRGBmae','incorrectCardFrames')})
    assert not misses and rec['lag']==[0,0] and min(rec['correlation'])>.97
else:
    raise ValueError('encode or verify')
