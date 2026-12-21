"""Run python3 tests/B16897/review.py at repo root. Private audition; no approval."""
import hashlib, json, subprocess as sp, textwrap, wave
from pathlib import Path
import numpy as np
from PIL import Image

out = Path('out/work/B16897')
out.mkdir(parents=True, exist_ok=True)
cuts = Path('audio/voice/cuts')
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def peak(data):
    return round(float(20*np.log10(np.max(np.abs(data)))), 5)

changed = sp.check_output(['git','diff','--name-only','19c3d8a..ed4f587','--',str(cuts)],text=True)
batch = [Path(x).stem for x in changed.splitlines() if x.endswith('.wav')]
previous = json.loads(sp.check_output(['git','show','e64975e:tests/B16884/receipt.json']))
prior = ['F1.43','F1.36','F1.37'] + [x['row'] for x in previous['movies'][0]['cards']]
ids = [x for x in batch if x not in prior]
assert len(batch)==12 and ids==['F1.38','F1.42','F1.46']
script = {r['id']:r for r in json.loads(Path('script/lines.json').read_text())}
cards,inputs,log,refs = [],[],[],[]
audio = np.zeros(48000*12,dtype='<i2')
for i,key in enumerate(ids):
    path = cuts/(key+'.wav')
    meta = json.loads(path.with_suffix('.json').read_text())
    assert meta['id']==key and meta['speaker']==script[key]['speaker']=='Donnie'
    start = i*4+1
    with wave.open(str(path)) as w:
        assert (w.getnchannels(),w.getsampwidth(),w.getframerate())==(1,2,48000)
        pcm = np.frombuffer(w.readframes(w.getnframes()),'<i2')
    a,b = start*48000,start*48000+len(pcm)
    assert len(pcm)==round(meta['seconds']*48000) and b<(start+3)*48000
    audio[a:b] = pcm
    refs.append((a,b,pcm.astype(float)/32768))
    img = str(out/f'{key}.png')
    cue = script[key]['text']
    cards.append(dict(out=img,header='VR Poker  |  Test Talk  |  Donnie',counter=f'{i+1} of 3',
        title='Donnie  |  '+key,blocks=[dict(style='speaker',text='Take 1  /  Script direction'),
        dict(style='caption',text=textwrap.fill(cue,28))],footer=f'Private listening copy   |   Audio at 0:{start:02d}'))
    inputs += ['-loop','1','-framerate','24','-t','4','-i',img]
    log.append(dict(id=key,cue=cue,card=[start-1,start+3],audio=[start,b/48000],source=str(path),
                    sha256=sha(path),scene=meta['scene'],sent=meta['text_sent']))
template = out/'cards.py'
template.write_bytes(sp.check_output(['git','show','e64975e:tools/lib/cards.py']))
spec = out/'spec.json'
spec.write_text(json.dumps(dict(width=1280,height=720,cards=cards)))
drawn = json.loads(sp.check_output(['python3',str(template),str(spec)]))
assert not any(c['shortened'] for c in drawn['cards'])
movie = out/'Donnie-38-42-46-Private.mp4'
ff = ['ffmpeg','-v','error','-y']
sp.run(ff+inputs+['-f','s16le','-ar','48000','-ac','1','-i','pipe:0','-filter_complex',
    '[0:v][1:v][2:v]concat=n=3:v=1:a=0[v]','-map','[v]','-map','3:a','-c:v','libx264','-threads','3',
    '-crf','14','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart',str(movie)],
    input=audio.tobytes(),check=True)
def decode(args,dtype):
    return np.frombuffer(sp.check_output(ff+['-i',str(movie)]+args+['pipe:1']),dtype)

y = decode(['-vn','-f','f32le'],'<f4').astype(float)
oversampled = peak(decode(['-vn','-ar','192000','-f','f32le'],'<f4'))
assert len(audio)<=len(y)<len(audio)+1024 and max(peak(y),oversampled)<-1
frames = decode(['-an','-vf','scale=320:180:flags=area','-pix_fmt','gray','-f','rawvideo'],np.uint8).reshape(3,96,180,320)
images = [np.asarray(Image.open(c['out']).convert('L').resize((320,180),Image.Resampling.BOX),float) for c in cards]
for i,(a,b,x) in enumerate(refs):
    seg = y[a:b]
    corr = float(np.corrcoef(x,seg)[0,1])
    delta = float(10*np.log10(np.mean(seg**2)/np.mean(x**2)))
    assert corr>.99 and abs(delta)<.1
    distances = np.array([np.mean(abs(frames[i]-img),axis=(1,2)) for img in images])
    assert np.all(np.argmin(distances,axis=0)==i) and distances[i].max()<4
    log[i].update(correlation=round(corr,7),rmsDeltaDb=round(delta,5),peakInDbfs=peak(x),peakOutDbfs=peak(seg))
Image.fromarray(np.hstack(frames[:,24])).save(out/'check.png')
receipt = dict(file=movie.name,sha256=sha(movie),gainDb=0,decodedPeakDbfs=peak(y),decoded4xPeakDbfs=oversampled,
               framesMatched=288,priorBatchRows=prior,cards=log)
Path('tests/B16897/verification.json').write_text(json.dumps(receipt,indent=2)+'\n')
