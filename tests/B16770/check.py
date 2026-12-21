"""Independent mux check; invoke inside external output directory."""
import subprocess as sp, json, hashlib, itertools
from pathlib import Path
from PIL import Image
import numpy as np
from scipy.signal import correlate
f='Vince-dart-AB.mp4'
def decode(*args):
    return sp.check_output(['ffmpeg','-v','error','-i',f,*args,'pipe:1'])
def paired(x,y):
    z=correlate(y,x,method='fft')
    def onset(s): return int(np.flatnonzero(np.abs(s)>=10**(-45/20))[0])
    def peak(s): return float(20*np.log10(np.max(np.abs(s))))
    return dict(original45=onset(x),mux45=onset(y),originalDB=peak(x),muxDB=peak(y),
        correlation=float(np.corrcoef(x,y)[0,1]),lag=int(z.argmax())+1-len(x))
raw=Path(f).read_bytes()
print('mp4',len(raw),hashlib.sha256(raw).hexdigest(),'faststart',raw.index(b'moov')<raw.index(b'mdat'))
meta=sp.check_output(['ffprobe','-v','error','-show_streams','-show_format','-count_frames','-of','json',f])
Path('probe.json').write_bytes(meta)
for s in json.loads(meta)['streams']:
    print({k:s.get(k) for k in ('codec_name','width','height','avg_frame_rate','channels','sample_rate','duration','nb_read_frames','bit_rate')})
def stereo(data):return np.frombuffer(data,'<f4').reshape(-1,2).astype(float)
audio=stereo(decode('-vn','-c:a','pcm_f32le','-f','f32le'))
print('decoded stereo frames',len(audio),'nonfinite',int((~np.isfinite(audio)).sum()))
for label,start in [('prior',48000),('free',188800)]:
    original=stereo(Path(label+'.wav').read_bytes()[56:])
    print(label,start,len(original))
    for i in range(2):
        print(label,'LR'[i],paired(original[:,i],audio[start:start+len(original),i]))
for a,b in [(0,48000),(138400,188800),(279200,332800)]:
    print('quiet',a,b,'max',float(np.abs(audio[a:b]).max()))
pics=['prior3224','prior3236','free3224','free3236']
refs=np.stack([np.asarray(Image.open(p+'.png').convert('RGB').resize((240,180)),dtype=float) for p in pics])
v=np.frombuffer(decode('-an','-vf','scale=320:180','-pix_fmt','rgb24','-f','rawvideo'),np.uint8).reshape(-1,180,320,3)
errors=np.array([np.mean(abs(refs-frame[:,:240]),axis=(1,2,3)) for frame in v])
print('frames',len(v),'nearest source runs',[(pics[k],len(list(g))) for k,g in itertools.groupby(errors.argmin(1))])
print('RGB MAE vs 4 originals',errors[[0,44,104,132]])
for n in [0,44,104,132]:
    Image.fromarray(np.frombuffer(decode('-vf',f'select=eq(n\\,{n})','-frames:v','1','-pix_fmt','rgb24','-f','rawvideo'),np.uint8).reshape(720,1280,3)).save(f'check-{n}.png')
