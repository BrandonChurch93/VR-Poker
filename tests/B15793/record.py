"""Private dedicated worker only. PCM is confined to pipes and process memory."""
import hashlib,json,os,select,shutil,subprocess,sys,threading,time
from pathlib import Path
import numpy as np
from scipy.signal import correlate

RATE=48000
WIN=4800
JITTER=144
NAME='flowgame'
PACKED={
  "audio/opus/voice/E1.01.ogg": "3556fd8cf1d18d651090641211583fbf4c4a4c3c5c7c4d73977559ba3df73d9c",
  "audio/opus/voice/E1.03.ogg": "a0e471e69fde870b28fef2296d28e7343c5bd2069cd922f6a49eb7143f02c6af",
  "audio/opus/voice/E9.03.ogg": "7e4879d8debc34f3140637e30f2a05677dca33097aa88d821d4d483c206597de",
  "audio/opus/voice/E9.04.ogg": "141a793395b3f59ed7ffef682db074eada3c6a4e39a5f8463d794d77ca51fce9",
  "audio/opus/voice/E9.05.ogg": "63c1304c176bc367d67f97acadcc4f3f5487168b871ab19e659906c03a5aebc3",
  "audio/opus/voice/E9.01.ogg": "90d16a34588c3708f0f2f5d34b222a8df317943d076c01904287c1243dbea767",
  "audio/mp3/voice/E1.01.mp3": "3aa26e94aaa669e1785dbeb5fc16089bfba1e05339c34057bbf3574c79aa9a77",
  "audio/mp3/voice/E1.03.mp3": "e4bcec57b7ad3b88a4e760fcd235342c65ff33f0d46ed19977701af31841433b",
  "audio/mp3/voice/E9.03.mp3": "ffe1080722e66f37f2e86fa8b1b214e41d868072ae947e299a2d3f75aa8d4733",
  "audio/mp3/voice/E9.04.mp3": "4ab18a9c915e0573ab5d64b548b1198845f101ef6c7c0bd3aff948e81f8b4c06",
  "audio/mp3/voice/E9.05.mp3": "16115a6c7593e83372156352ade3bbcf730a106e598218cd35d25e071d9e2ace",
  "audio/mp3/voice/E9.01.mp3": "7a44ceaf198928ae4513e0c83f4bc20fed7d2dacedb5250a79cbec541deb39dc"
}
def digest(b):return hashlib.sha256(b).hexdigest()
def now():return time.monotonic_ns()//1000000
def stats(a):
    return dict(rms=float(np.sqrt(np.mean(a*a))),peak=float(np.max(np.abs(a))))
def decode(site,codec,key):
    suffix={'opus':'ogg','mp3':'mp3'}[codec]
    path=f'audio/{codec}/voice/{key}.{suffix}'
    index=json.loads((site/json.loads((site/'packs/manifest.json').read_bytes())['audioIndex']).read_bytes())
    p,offset,n=index['entries'][path]
    with (site/index['packs'][p]).open('rb') as f:
        f.seek(offset);b=f.read(n)
    assert digest(b)==PACKED[path]
    decoder=['-c:a','libopus'] if codec=='opus' else ['-c:a','mp3float']
    pcm=subprocess.run(['ffmpeg','-v','error','-nostdin','-protocol_whitelist','pipe',*decoder,'-i','pipe:0',
                        '-f','f32le','-ar',str(RATE),'-ac','1','pipe:1'],input=b,
                       stdout=subprocess.PIPE,stderr=subprocess.DEVNULL,check=True,timeout=5).stdout
    a=np.frombuffer(pcm,'<f4').astype(np.float64)
    assert np.isfinite(a).all() and len(a)>=WIN
    return a

def voiced(a,start,end):
    # Preselect solely from the sealed reference, never from the observed output.
    i=max(range(start,end-WIN+1,WIN//2),key=lambda j:np.dot(a[j:j+WIN],a[j:j+WIN]))
    assert stats(a[i:i+WIN])['rms']>.001
    return i

def search(y,x):
    """Mean-subtracted normalized correlation for each valid lag."""
    v=x-x.mean();n=len(x)
    cc=correlate(y,v,mode='valid',method='fft')
    s=np.r_[0.,y.cumsum()];q=np.r_[0.,(y*y).cumsum()]
    den=(q[n:]-q[:-n]-(s[n:]-s[:-n])**2/n)*np.dot(v,v)
    result=cc/np.sqrt(np.maximum(den,1e-14))
    result[den<=1e-12]=0
    assert np.isfinite(result).all()
    return np.clip(result,-1,1)

# Three nonoverlapping reference-only regions per line.
BANDS={
 'E1.01':((.1,1.15),(1.35,2.45),(2.65,3.8)),
 'E9.01':((.1,.65),(.8,1.4),(1.55,2.15)),
 'E9.03':((.06,.95),(1.04,1.82),(2.47,3.74)),
 'E9.04':((.08,.65),(2.09,2.93),(3.19,3.87)),
 'E9.05':((.12,.36),(.47,.71),(.86,1.25))}
WRONG={'E1.01':'E1.03','E9.01':'E9.04','E9.03':'E9.04','E9.04':'E9.03','E9.05':'E9.04'}

def match(y,x,bad,offsets,anchor,opening):
    low=anchor-(9600 if opening else RATE)
    high=anchor+(8*RATE if opening else RATE)
    assert low>RATE and high+len(x)+RATE<len(y)
    cc=search(y[low:high+len(x)],x)
    lag=int(np.argmax(abs(cc)))+low
    def peak(at,ref):
        c=search(y[at-JITTER:at+WIN+JITTER],ref)
        j=int(np.argmax(abs(c)))
        return float(c[j]),j-JITTER
    rows=[]
    for i in offsets:
        ref=x[i:i+WIN]
        at=lag+i
        score,j=peak(at,ref)
        controls=[peak(at+d,ref)[0] for d in (-19200,19200,38400)]
        wrong=peak(at,bad)[0]
        margin=abs(score)-max(map(abs,controls+[wrong]))
        rows.append(dict(referenceFrame=i,recordingFrame=at+j,delta=j,r=score,
                         wrongPerson=wrong,offTime=controls,margin=margin,
                         reference=stats(ref),observed=stats(y[at+j:at+j+WIN]),
                         passed=abs(score)>=.45 and margin>=.20))
    return dict(lag=lag,end=lag+len(x),offset=lag-anchor,fullR=float(cc[lag-low]),
                windows=rows,passed=all(w['passed'] for w in rows))

def analyze(raw,click,site,r,v):
    assert v['clickMs']==r['clickMs']
    a=np.frombuffer(raw,'<i2').reshape(-1,2).astype(np.float64)/32768
    pos=lambda ms:click+48*(ms-v['clickMs'])
    draw,swap,paid,leave,lobby,end=[pos(v[k]) for k in ('draw','replacement','paidAt','leave','lobby','endSilence')]
    assert RATE<click<draw<swap<paid<leave<lobby<end and end-lobby>=5*RATE and lobby+4*RATE<len(a)
    levels=lambda y:[stats(c) for c in y.T]
    r['baseline']=levels(a[click-RATE:click-4800])
    r['middle']=[levels(a[i:i+2*RATE]) for i in (draw-RATE,swap-RATE,paid-2*RATE)]
    r['quietStart']=lobby+RATE;r['quietEnd']=lobby+4*RATE
    r['lobby']=levels(a[lobby+RATE:lobby+4*RATE])
    r['quiet']=all(c['peak']<.0001 for c in r['lobby']+r['baseline'])
    r['stereo']=all(c['rms']>.0001 for pair in r['middle'] for c in pair)
    anchors={'E1.01':click}
    for cue in v['farewell']:
        at=pos(cue['ms']);assert leave<=at<lobby
        anchors['E9.'+cue['id']]=at
    codec=r['codec'];results=r['matches']={}
    for key,at in anchors.items():
        x=decode(site,codec,key);bad=decode(site,codec,WRONG[key])
        bi=voiced(bad,0,len(bad))
        offsets=[voiced(x,round(lo*RATE),round(hi*RATE)) for lo,hi in BANDS[key]]
        results[key]=dict(anchor=at,referenceLength=len(x),wrong=WRONG[key],wrongFrame=bi,
            channels=[match(y,x,bad[bi:bi+WIN],offsets,at,key=='E1.01') for y in a.T])
    required=['E9.03','E9.04','E9.05']
    order=list(results)[1:]
    r['order']=order in (required,['E9.01']+required)
    def sequence(i):
        lines=[results[key]['channels'][i] for key in order]
        return (r['order'] and all(t['passed'] for t in lines)
          and lines[0]['lag']>=leave-7200 and lines[-1]['end']<=lobby+7200
          and all(t['end']-7200<=u['lag'] for t,u in zip(lines,lines[1:])))
    r['sequence']=[sequence(i) for i in (0,1)]
    r['opening']=any(t['passed'] for t in results['E1.01']['channels'])
    r['matched']=any(results['E1.01']['channels'][i]['passed'] and r['sequence'][i] for i in (0,1))

def pulse(kind):
    return json.loads(subprocess.check_output(['pactl','-f','json','list',kind],timeout=2,stderr=subprocess.DEVNULL))

def checkdevices():
    sink,=pulse('sinks');source,=pulse('sources')
    assert sink['name']==NAME and source['name']==NAME+'.monitor'
    assert sink['mute'] is False and source['mute'] is False
    assert all('48000Hz' in d['sample_specification'] and '2ch' in d['sample_specification'] for d in (sink,source))
    return int(sink['index']),int(source['index'])

def owner(input_,exe):
    pid=int(input_['properties']['application.process.id'])
    return pid>1 and Path('/proc',str(pid),'exe').resolve(strict=True)==exe.resolve(strict=True)

def run(site,out,exe,r):
    assert shutil.disk_usage(out).free>5*2**30 and not Path('/dev/snd').exists()
    sink,source=checkdevices()
    r['dedicated']=True
    frames=bytearray()
    proc=subprocess.Popen(['parec','--raw','--device='+NAME+'.monitor','--format=s16le','--rate=48000',
                           '--channels=2','--latency-msec=20'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)
    def collect():
        while len(frames)<RATE*4*380:
            b=os.read(proc.stdout.fileno(),16384)
            if not b:return
            frames.extend(b)
    th=threading.Thread(target=collect,daemon=True);th.start()
    try:
        initial=now()
        while len(frames)<RATE*4*2:
            assert now()-initial<7500 and proc.poll() is None
            time.sleep(.025)
        recorder,=pulse('source-outputs')
        assert int(recorder['source'])==source and owner(recorder,Path(shutil.which('parec')))
        r['monitorOnly']=True
        r['phase']='wait for click'
        print('armed',flush=True)
        assert select.select([sys.stdin],[],[],4)[0]
        clickMs=int(sys.stdin.readline())
        r['clickMs']=clickMs;r['markerReadDelayMs']=now()-clickMs
        assert 0<=r['markerReadDelayMs']<150
        click=len(frames)//4
        r['clickSample']=click
        r['phase']='acquire'
        checks=[]
        r['inputChecks']=checks
        while now()-clickMs<365000:
            if select.select([sys.stdin],[],[],0)[0]:
                summary=sys.stdin.readline()
                if not summary:r['phase']='incomplete';return
                v=json.loads(summary)
                break
            t=now()-clickMs
            inputs=pulse('sink-inputs')
            assert all(int(i['sink'])==sink and owner(i,exe) and not i['mute'] for i in inputs)
            active=sum(i['corked'] is False for i in inputs)
            checks.append(dict(ms=t,chrome=len(inputs),active=active,frames=len(frames)//4))
            assert proc.poll() is None and th.is_alive()
            time.sleep(.5)
        else:raise TimeoutError()
        assert checkdevices()==(sink,source)
        final=now()
    finally:
        proc.terminate();proc.wait(timeout=3);th.join(timeout=2)
    assert not th.is_alive() and len(frames)%4==0
    r['hash']=digest(frames);r['frames']=len(frames)//4
    r['postClickSeconds']=(r['frames']-click)/RATE
    r['postClickWall']=(final-clickMs)/1000
    r['clockOk']=abs(r['postClickSeconds']-r['postClickWall'])<.15 and all(abs((v['frames']-click)/48-v['ms'])<=150 for v in checks)
    r['chromeActive']=sum(v['active']>0 and v['ms']<6000 for v in checks)>=3
    r['phase']='match'
    analyze(frames,click,site,r,v)
    r['phase']='complete'
    r['passed']=r['chromeActive'] and r['clockOk'] and r['quiet'] and r['stereo'] and r['matched']

if __name__=='__main__':
    if not __debug__:raise ValueError('assertions required')
    site,out,exe=map(Path,sys.argv[1:4])
    r={'phase':'devices','rate':RATE,'channels':2,'format':'s16le','passed':False,
       'target':'BJ farewell','control':WRONG,'codec':sys.argv[4]}
    try:run(site,out,exe,r)
    except Exception as e:r.update(failure=type(e).__name__,line=e.__traceback__.tb_next.tb_lineno if e.__traceback__.tb_next else None)
    with (out/'metrics.json').open('x') as f:json.dump(r,f,allow_nan=False)
    sys.exit(0 if r['passed'] else 1)
