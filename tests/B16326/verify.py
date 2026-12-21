"""Compare each decoded frame with its own captured PNG, plus sample-domain alignment."""
import sys, json, hashlib, subprocess, wave, os
from pathlib import Path
import numpy as np
import cv2
from scipy.signal import correlate

cv2.setNumThreads(2)
work,out,wav=map(Path,sys.argv[1:])
clip=out/'R-eyes.mp4'
def run(*args):
    return subprocess.check_output([str(x) for x in args])
def sha(b):
    return hashlib.sha256(b).hexdigest()
def gate():
    s=os.statvfs('.')
    assert s.f_bavail*s.f_frsize>5368709120
gate()
probe=json.loads(run('ffprobe','-v','error','-show_entries',
    'stream=codec_name,width,height,pix_fmt,time_base,duration_ts,nb_frames,start_pts,channels,sample_rate,r_frame_rate:format=duration,size',
    '-of','json',clip))
pts=json.loads(run('ffprobe','-v','error','-select_streams','v','-show_frames','-show_entries','frame=pts','-of','json',clip))
timestamps=[x['pts'] for x in pts['frames']]
record=json.loads((out/'capture.json').read_text())
with wave.open(str(wav),'rb') as w:
    assert (w.getnchannels(),w.getframerate(),w.getnframes(),w.getsampwidth())==(2,48000,8016000,2)
    w.setpos(240000)
    raw=w.readframes(350400)
ref=np.frombuffer(raw,dtype='<i2').reshape(-1,2).astype(float)/32768
gate()
aac=np.frombuffer(run('ffmpeg','-v','error','-i',clip,'-map','0:a:0','-f','f32le','-'),dtype='<f4').reshape(-1,2)
def sync(s,e,c):
    x,y=ref[s:e,c],aac[s:e,c].astype(float)
    r=correlate(y,x,mode='full',method='fft')
    return dict(lagSamples=int(r.argmax())-len(x)+1,zeroLag=float(np.corrcoef(x,y)[0,1]))
audio={name:[sync(s,e,c) for c in range(2)] for name,s,e in [
    ('clip',0,350400),('Vince',15200,105440),('Donnie',115200,225600),('Sal',235200,333120)]}
gate()
vid=cv2.VideoCapture(str(clip))
rows=[]
prev=None
def mae(a,b):
    return round(float(cv2.mean(cv2.absdiff(a,b))[0]),4)
def area(a,box):
    x,y,X,Y=map(round,box)
    return a[max(0,y):min(720,Y),max(0,x):min(1280,X)]
def region(a,b,box):
    u,v=area(a,box),area(b,box)
    return None if not u.size else {'error':mae(u,v),'sd':round(float(u.std()),3)}
for i,row in enumerate(record['frames']):
    ok,frame=vid.read()
    assert ok
    a=cv2.cvtColor(frame,cv2.COLOR_BGR2GRAY)
    p=work/(str(i+150)+'.png')
    assert sha(p.read_bytes())==row['sha256']
    b=cv2.imread(str(p),cv2.IMREAD_GRAYSCALE)
    assert row['f']==i+150 and row['tick']==2378+2*i
    plates=[region(a,b,k['box']) for k in row['plateBoxes'] if k['box']]
    lips={}
    for name,(x,y,z) in row['lips'].items():
        if z and 30<=x<1250 and 18<=y<702:
            box=[x-30,y-18,x+30,y+18]
            lips[name]=region(a,b,box)
            if prev is not None:
                lips[name]['delta']=mae(area(a,box),area(prev,box))
    rows.append(dict(frame=i,pts=timestamps[i],lumaSha256=sha(a.tobytes()),error=mae(a,b),
        delta=mae(a,prev) if prev is not None else None,plates=plates,lips=lips))
    prev=a
assert not vid.read()[0]
vid.release()
lines={}
for name,s,e in [('Vince',160,216),('Donnie',222,291),('Sal',297,357)]:
    cap=[r['f'] for r in record['frames'] if r['plates'] and any(l['speaker']==name for l in r['lines'])]
    line=[r for r in record['frames'] if s<=r['f']<=e]
    jaws=[m['jawOpen'] for r in line for m in r['mouths'] if m['man']==name]
    lip=[rows[r['f']-150]['lips'][name] for r in line if name in rows[r['f']-150]['lips']]
    lines[name]=dict(plateRange=[min(cap),max(cap)] if cap else None,count=len(cap),speechFrames=[s,e],
        jawReadings=len(jaws),open=sum(x>0 for x in jaws),maxJaw=max(jaws,default=None),
        mouthRegions=len(lip),movingRegions=sum(k.get('delta',0)>0 for k in lip),
        maxMouthError=max((k['error'] for k in lip),default=None))
stats=dict(mp4=sha(clip.read_bytes()),pcmHash=sha(raw),probe=probe,decodedAACFrames=len(aac),audio=audio,
    ptsExact=timestamps==[512*i for i in range(219)],unique=len({r['lumaSha256'] for r in rows}),
    minStep=min(r['delta'] for r in rows[1:]),maxError=max(r['error'] for r in rows),
    maxPlateError=max((k['error'] for r in rows for k in r['plates'] if k),default=None),
    minPlateSeen=min((k['seen'] for r in record['frames'] for k in r['plateBoxes']),default=None),
    lines=lines)
print(json.dumps(stats,indent=2))
(out/'decoded.json').write_text(json.dumps(dict(stats=stats,frames=rows),indent=2)+'\n')
assert stats['ptsExact'] and all(v['lagSamples']==0 for pair in audio.values() for v in pair)
assert clip.stat().st_size<30000000
