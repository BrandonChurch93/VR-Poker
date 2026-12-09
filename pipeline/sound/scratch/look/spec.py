import sys, wave, numpy as np
def load(p):
    w=wave.open(p); n=w.getnframes(); r=w.getframerate(); c=w.getnchannels(); sw=w.getsampwidth()
    raw=w.readframes(n)
    if sw==2: x=np.frombuffer(raw,dtype='<i2').astype(np.float64)/32768
    elif sw==3:
        b=np.frombuffer(raw,dtype=np.uint8).reshape(-1,3); x=(b[:,0].astype(np.int32)|(b[:,1].astype(np.int32)<<8)|(b[:,2].astype(np.int8).astype(np.int32)<<16))/8388608.0
    else: x=np.frombuffer(raw,dtype='<f4').astype(np.float64)
    x=x.reshape(-1,c).mean(axis=1); return x,r
for p in sys.argv[1:]:
    x,r=load(p); hop=int(r*0.01)
    n=len(x)//hop; lv=np.array([10*np.log10(np.mean(x[i*hop:(i+1)*hop]**2)+1e-12) for i in range(n)])
    top=lv.max(); on=lv>=top-25
    # runs, dips under 0.15 s joined
    runs=[]; i=0
    while i<n:
        if on[i]:
            j=i
            while j<n and on[j]: j+=1
            if runs and i-runs[-1][1]<15: runs[-1][1]=j
            else: runs.append([i,j])
            i=j
        else: i+=1
    print(p, round(len(x)/r,2),'s')
    for a,b in runs:
        seg=x[a*hop:b*hop]; 
        if len(seg)<256: print(f'  {a/100:.2f}-{b/100:.2f}'); continue
        S=np.abs(np.fft.rfft(seg*np.hanning(len(seg))))**2; f=np.fft.rfftfreq(len(seg),1/r)
        cen=(S*f).sum()/S.sum(); flat=np.exp(np.mean(np.log(S[(f>100)&(f<8000)]+1e-20)))/np.mean(S[(f>100)&(f<8000)])
        zc=np.mean(np.abs(np.diff(np.sign(seg)))>0)*r/2
        # pitch strength by autocorrelation 70-400 Hz on middle 60 ms
        m=seg[len(seg)//2-int(r*0.03):len(seg)//2+int(r*0.03)]; m=m-m.mean(); ac=np.correlate(m,m,'full')[len(m)-1:]; lo,hi=int(r/400),int(r/70)
        ps=ac[lo:hi].max()/ac[0] if ac[0]>0 and hi<len(ac) else 0; f0=r/(lo+ac[lo:hi].argmax()) if hi<len(ac) else 0
        lo4=S[f<1000].sum()/S.sum()
        print(f'  {a/100:.2f}-{b/100:.2f} len {((b-a)/100):.2f} peak {lv[a:b].max()-top:6.1f} dB  centroid {cen:6.0f} Hz  flatness {flat:.3f}  zero-cross {zc:5.0f}/s  under 1 kHz {lo4:.2f}  pitch {f0:4.0f} Hz strength {ps:.2f}')
