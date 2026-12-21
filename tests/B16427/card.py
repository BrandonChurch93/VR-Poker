"""Offline still-card mux/check recipe. Run from repository root, on a fresh output path."""
import hashlib, json, pathlib, subprocess as sp, shutil, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import signal
from scipy.io import wavfile

P = pathlib.Path
src = P('tests/B16385')
dst = P('tests/B16427')
out = P('out/b16427')
movie = dst/'VR-Poker-Sal.mp4'
wav = src/'exchange.wav'
vtt = src/'exchange.vtt'
pic = src/'pic-3806.png'
def sha(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def guard(label):
    free = shutil.disk_usage('.').free
    print(label,time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()),free,flush=True)
    assert free > 6*2**30
guard('source and art')
assert not movie.exists()
print({str(p):sha(p) for p in [wav,vtt,pic]})
assert sha(wav)=='3b1233cf1f2eabeacf090666e326c29cc821e6b0385b7bb9d9668b2b6d302d3d'
assert sha(vtt)=='e72d11c25706cd81028c514cc0faf01ed72540ea99a12b8b8bdd276ff18b7426'
rate,orig = wavfile.read(wav)
assert rate==48000 and orig.shape==(864000,2) and orig.dtype==np.float32
caption = vtt.read_text().splitlines()[3]
art = Image.new('RGB',(1280,720),'#102e28')
d = ImageDraw.Draw(art)
gold,cream = '#edb065','#ffeed0'
d.rectangle((0,548,1280,720),'#101918')
d.rectangle((0,546,1280,548),gold)
still = Image.open(pic).crop((188,80,452,344)).resize((464,464),Image.Resampling.LANCZOS)
art.paste(still,(60,41))
d.rectangle((54,35,529,510),outline=gold,width=3)
def label(x,y,s,size,color,marker=False):
    path = 'PermanentMarker-Regular.ttf' if marker else 'Lekton-Bold.ttf'
    font=ImageFont.truetype('src/shop/type/'+path,size)
    box=d.textbbox((x,y),s,font=font,anchor='mm')
    print(s,box)
    assert box[0]>32 and box[2]<1248 and box[3]<700 and box[1]>20
    d.text((x,y),s,font=font,fill=color,anchor='mm')
label(896,127,'VR Poker',101,cream,True)
for x in (644,945):
    d.line((x,233,x+203,233),fill=gold,width=3)
d.polygon(((896,211),(912,233),(896,255),(880,233)),fill=gold)
label(896,310,'Live table audio',52,cream)
label(896,406,'Sal',88,gold,True)
states=[art.copy()]
label(640,629,caption,55,cream)
states.append(art)
frames=[s.tobytes() for s in states]
pts=[6435 if n==161 else 40*n for n in range(450)]
cue=[int(4000<=t<6435) for t in pts]
for n,s in enumerate(states):
    s.save(out/f'proof{n}.png')
credits='Radio repertoire (not a track identification): Last Kiss Goodnight; In Your Arms; Apero Hour; Nile’s Blues; Two Finger Johnny. Kevin MacLeod (incompetech.com), CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ — in-game audio excerpt.'
def mux():
    guard('mux')
    cmd=['ffmpeg','-nostdin','-n','-v','error','-f','rawvideo','-pix_fmt','rgb24',
         '-s','1280x720','-framerate','25','-i','pipe:0','-i',str(wav),
         '-map','0:v','-map','1:a','-vf',"settb=1/1000,setpts='if(eq(N,161),6435,N*40)'",
         '-enc_time_base:v','1:1000','-fps_mode:v','passthrough','-video_track_timescale','1000',
         '-c:v','libx264','-threads:v','4','-crf','14','-tune','stillimage','-bf','0','-pix_fmt','yuv420p',
         '-c:a','aac','-b:a','320k','-movflags','+faststart','-metadata','title=VR Poker | Live table audio | Sal',
         '-metadata','comment='+credits,str(movie)]
    print(cmd,flush=True)
    with sp.Popen(cmd,stdin=sp.PIPE) as enc:
        for c in cue:
            enc.stdin.write(frames[c])
    assert enc.returncode==0
    print('encoded',movie.stat().st_size,sha(movie))
def verify():
    guard('verify')
    def probe(*args):
        return json.loads(sp.check_output(['ffprobe','-v','error','-of','json',*args,str(movie)]))
    info=probe('-show_streams','-show_format')
    print(json.dumps(info,indent=1))
    v,a=info['streams']
    data=movie.read_bytes()
    assert 0<data.index(b'moov')<data.index(b'mdat') and len(data)<50_000_000
    t=[round(1000*float(f['pts_time'])) for f in probe('-select_streams','v','-show_frames','-show_entries','frame=pts_time')['frames']]
    print('picture timing',len(t),t[:1],t[99:102],t[160:163],t[-1:])
    ref=np.array([np.asarray(i.resize((320,180)),dtype=float) for i in states])[:,139:174]
    err=[]
    cmd=['ffmpeg','-v','error','-i',str(movie)]
    with sp.Popen(cmd+['-an','-fps_mode','passthrough','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE) as dec:
        for n,c in enumerate(cue):
            im=Image.frombytes('RGB',(1280,720),dec.stdout.read(len(frames[0])))
            if n in (99,100,160,161,449):
                im.save(out/f'frame{n}.png')
            err.append(abs(ref-np.asarray(im.resize((320,180)))[139:174]).mean(axis=(1,2,3)))
        assert not dec.stdout.read()
    print('frame errors',np.max(np.min(err,axis=1)),np.min(np.max(err,axis=1)))
    raw=sp.check_output(cmd+['-vn','-f','f32le','-'])
    decoded=np.frombuffer(raw,dtype='<f4').reshape(-1,2)
    print('AAC raw frames / padding',len(decoded),len(decoded)-len(orig))
    aud=decoded[:len(orig)]
    for name,x in [('source',orig),('AAC',aud)]:
        peak=np.max(abs(signal.resample_poly(x,4,1,axis=0)))
        print(name,'peak',np.max(abs(x)),'4x interpolated peak',peak,'LR RMS',np.mean(x**2,axis=0,dtype=float)**.5,'L-R RMS',np.mean((x[:,0]-x[:,1])**2)**.5)
        assert peak<1
    for i in range(2):
        x,y=orig[:,i],aud[:,i]
        lag=signal.correlate(y,x,method='fft').argmax()-len(x)+1
        r=np.corrcoef(x,y)[0,1]
        print('channel, lag, r',i,lag,r)
        assert lag==0 and r>.98
    assert t==pts and dec.returncode==0 and np.array_equal(np.argmin(err,axis=1),cue)
    assert (v['codec_name'],v['width'],v['height'])==('h264',1280,720)
    assert (a['codec_name'],a['channels'],a['sample_rate'])==('aac',2,'48000')
    assert all(float(s['start_time'])==0 and float(s['duration'])==18 for s in [v,a])
    guard('pass')
if __name__=='__main__':
    mux()
    verify()
