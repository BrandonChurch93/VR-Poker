"""Private evidence, not a game or a take. One start only; from repository root."""
import io, json, os, shutil, subprocess as sp, time, wave
from hashlib import sha256
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.signal import correlate

t0 = time.monotonic()
J = '0df5bb02224f0ceb82410a564d7eed6f2e5b9648'
out = Path('out/work/B15976/third')
out.mkdir(parents=True, exist_ok=False)
def digest(data):
    return sha256(data).hexdigest()
def obj(path):
    return sp.check_output(['git', 'show', J+':'+path])
def resources():
    return dict(free=shutil.disk_usage('.').free, load=os.getloadavg(),
                availableKiB=int(Path('/proc/meminfo').read_text().split('MemAvailable:')[1].split()[0]),
                elapsed=time.monotonic()-t0)

stats = dict(before=resources(), J=J)
print(stats, flush=True)
assert stats['before']['free'] >= 5*2**30
src = Path('tests/B15967/B15970-event-preview.wav')
stats['master'] = digest(src.read_bytes())
assert stats['master']=='184e7891960c6166fbb630d1ee9a14ef83331127aff2b76df5c930f222dfa2f4'
with wave.open(str(src)) as w:
    assert w.getparams()[:3]==(2,2,48000)
    w.setpos(3763200)
    data=w.readframes(1305600)
stats['pcm']=digest(data)
assert stats['pcm']=='1f04624c2c7de4de7e46c8d0ebd2648b1913b8a8e37062064e96075c129bfa9b'
raw=out/'input.s16le'
raw.write_bytes(data)
ui='public/assets/ui/'
pics={}
stats['portraits']={}
for name,head in json.loads(obj(ui+'portraits.json'))['heads'].items():
    for source in head['sources']:
        assert digest(obj(source['file']))==source['sha256']
    blob=obj(ui+head['file'])
    stats['portraits'][name]=digest(blob)
    pics[name]=Image.open(io.BytesIO(blob)).convert('RGBA').resize((224,224), Image.Resampling.LANCZOS)

lek=obj('src/shop/type/Lekton-Bold.ttf')
pen=obj('src/shop/type/PermanentMarker-Regular.ttf')
assert digest(lek)=='9aab5a281f3428d882e67d9a945930822380f5b28ad00f5fbf79e21dadee375f'
assert digest(pen)=='28f82c8a7943cb8e9d599f8554da1d4fc75dbcf69b9885ad6c0611d20c6946c5'
cream='#fff1ce'
gold='#f4c57b'
green='#102f29'
credit=['"Apero Hour" by Kevin MacLeod (incompetech.com)   /   CC BY 4.0',
        'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1700070',
        'https://creativecommons.org/licenses/by/4.0/',
        'Excerpted, level-adjusted, radio-filtered, spatialized and mixed in game.']
stats['credit']=credit
def card(speaker='',lines=()):
    im=Image.new('RGB',(1280,720),green)
    d=ImageDraw.Draw(im)
    def label(x,y,txt,size,color=cream,font=lek,anchor='lm'):
        f=ImageFont.truetype(io.BytesIO(font),size)
        a,b,c,e=d.textbbox((x,y),txt,font=f,anchor=anchor)
        assert 30<a<c<1250 and 15<b<e<705,(txt,a,b,c,e)
        d.text((x,y),txt,font=f,fill=color,anchor=anchor)
    label(54,62,'Five-card draw',46,gold,pen)
    label(1224,64,'LISTENING EXCERPT  /  NOT GAMEPLAY',29,anchor='rm')
    for y in [111,516]:
        d.line((54,y,1226,y),fill='#aa905d',width=2)
    if speaker:
        d.ellipse((52,195,286,429),fill='#23493c',outline=gold,width=3)
        pic=pics[speaker.lower()]
        im.paste(pic,(57,200),pic)
        label(321,225,speaker,50,gold,pen)
        for i,line in enumerate(lines):
            label(321,317+i*62,line,48)
    else:
        for i,name in enumerate(['donnie','sal','vince']):
            pic=pics[name]
            x=214+i*314
            im.paste(pic,(x,194),pic)
    for i,line in enumerate(credit):
        label(54,553+38*i,line,30,gold if i==0 else cream)
    return np.array(im)

frames=[0]*816
cards=[card()]
cues=[]
rows=[r for r in json.loads(src.with_name('receipt.json').read_text())['lineCues']
      if 78.4<=r['eventSeconds']<105.6]
assert rows[-1]['id']=='F1.29' and rows[-1]['scriptCaption'] is None and len(rows)==9
for r,(start,end) in zip(rows[:-1],[(63,75),(194,249),(268,302),(316,341),(380,388),(437,471),(511,654),(664,736)],strict=True):
    key=r['id']
    words=json.loads(obj('public/audio/opus/voice/'+key+'.json'))['wordTimes']
    absolute=[r['eventSeconds']+words[0]['start'],r['eventSeconds']+words[-1]['end']]
    assert [round((s-78.4)*30) for s in absolute]==[start,end]
    lines=r['scriptCaption'].split('. ',1)
    if len(lines)==2:
        lines[0]+='.'
    assert ' '.join(lines)==r['scriptCaption'] and max(map(len,lines))<=37
    assert not any(frames[start:end])
    frames[start:end]=[len(cards)]*(end-start)
    cards.append(card(r['speaker'],lines))
    cues.append(dict(id=key,speaker=r['speaker'],lines=lines,absolute=absolute,frames=[start,end]))
stats['cues']=cues
print(cues,flush=True)
cv2.setNumThreads(1)
movie=out/'B15976-listening.mp4'
ff=['ffmpeg','-nostdin','-loglevel','error','-xerror']
buffers=[cv2.cvtColor(im,cv2.COLOR_RGB2YUV_I420).tobytes() for im in cards]
with sp.Popen(ff+['-f','rawvideo','-pix_fmt','yuv420p','-s','1280x720','-r','30','-i','pipe:0',
        '-f','s16le','-ar','48000','-ac','2','-i',str(raw),'-c:v','libx264','-threads','3',
        '-preset','veryfast','-crf','15','-c:a','aac','-b:a','256k','-movflags','+faststart',str(movie)],stdin=sp.PIPE) as enc:
    for index in frames:
        enc.stdin.write(buffers[index])
    enc.stdin.close()
    assert enc.wait()==0
stats['encoded']=resources()
print(stats['encoded'],flush=True)
def probe(*args):
    return json.loads(sp.check_output(['ffprobe','-v','error','-of','json',*args,str(movie)]))
v,a=probe('-show_streams')['streams']
assert (v['width'],v['height'],v['pix_fmt'],v['avg_frame_rate'],v['codec_name'])==(1280,720,'yuv420p','30/1','h264')
assert (a['sample_rate'],a['channels'],a['codec_name'])==('48000',2,'aac')
for track in (v,a):
    assert float(track['start_time'])==0 and float(track['duration'])==27.2
pts=probe('-select_streams','v','-show_frames','-show_entries','frame=pts_time')['frames']
assert len(pts)==816 and all(abs(float(p['pts_time'])-i/30)<1e-6 for i,p in enumerate(pts))
small=lambda im: cv2.resize(im,(320,180),interpolation=cv2.INTER_AREA)
expected=[small(im) for im in cards]
sheet=Image.new('RGB',(1920,1080))
seen=set()
worst=0
with sp.Popen(ff+['-threads','2','-i',str(movie),'-an','-pix_fmt','rgb24','-f','rawvideo','pipe:1'],stdout=sp.PIPE) as dec:
    for index in frames:
        im=np.frombuffer(dec.stdout.read(1280*720*3),np.uint8).reshape(720,1280,3)
        errors=[cv2.norm(small(im),ref,cv2.NORM_L1)/(320*180*3) for ref in expected]
        assert np.argmin(errors)==index and errors[index]<6,errors
        worst=max(worst,errors[index])
        if index not in seen:
            seen.add(index)
            sheet.paste(Image.fromarray(im).resize((640,360),Image.Resampling.LANCZOS),(index%3*640,index//3*360))
    assert not dec.stdout.read() and dec.wait()==0
stats.update(worstRGBmae=worst,checkedFrames=len(pts))
sheet.save(out/'contact.png')
decoded=np.frombuffer(sp.check_output(ff+['-i',str(movie),'-vn','-f','f32le','pipe:1']),'<f4').reshape(-1,2)
original=np.frombuffer(data,'<i2').reshape(-1,2).astype('float32')/32768
assert decoded.shape==original.shape
stats['decodedSamplesPerChannel']=len(decoded)
stats['lag']=[]
stats['correlation']=[]
for x,y in zip(original.T,decoded.T):
    lag=int(np.argmax(correlate(y,x,method='fft')))-len(x)+1
    stats['lag'].append(lag)
    stats['correlation'].append(float(np.corrcoef(x,y)[0,1]))
    assert lag==0 and stats['correlation'][-1]>.97
meter=sp.run(['ffmpeg','-nostdin','-hide_banner','-i',str(movie),'-vn','-af','ebur128=peak=true',
              '-f','null','-'],capture_output=True,check=True,text=True)
stats['decodedMeter']=meter.stderr.split('Summary:')[-1].strip()
stats.update(bytes=movie.stat().st_size,sha256=digest(movie.read_bytes()),contact=digest((out/'contact.png').read_bytes()),after=resources())
print(stats)
(out/'stats.json').write_text(json.dumps(stats,indent=2,ensure_ascii=False)+'\n')
