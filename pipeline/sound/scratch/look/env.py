import sys, wave, numpy as np, json
f=sys.argv[1]; a=float(sys.argv[2]); b=float(sys.argv[3])
w=wave.open(f); sr=w.getframerate(); n=w.getnframes(); x=np.frombuffer(w.readframes(n),dtype=np.int16).astype(np.float64)/32768
if w.getnchannels()>1: x=x.reshape(-1,w.getnchannels()).mean(1)
peak=np.abs(x).max(); sl=int(sr*0.01)
k=len(x)//sl
pk=np.array([np.abs(x[i*sl:(i+1)*sl]).max() for i in range(k)])
rms=np.array([np.sqrt((x[i*sl:(i+1)*sl]**2).mean()) for i in range(k)])
db=20*np.log10(np.maximum(pk,1e-9)/peak)
print("rate",sr,"len",len(x)/sr,"peak dBFS",round(20*np.log10(peak),1))
snd=db>-40
# runs
runs=[];i=0
while i<k:
    if snd[i]:
        j=i
        while j<k and snd[j]: j+=1
        runs.append((round(i*0.01,2),round(j*0.01,2))); i=j
    else: i+=1
print("sounding runs (within 40 dB of peak, 10 ms slices):",runs)
i0=int(a*100); i1=int(b*100)
print(" ".join(f"{i*0.01:.2f}:{db[i]:.0f}" for i in range(i0,min(i1,k))))
