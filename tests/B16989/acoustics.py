"""Read-only waveform test. No synthesis or rendering; not a listening test."""
import os
from pathlib import Path
import json
import numpy as np
import wave

base = Path(os.environ['B16989_ROOT'])
for f in sorted((base / 'audio/voice/cuts').glob('*.wav')):
    with wave.open(str(f)) as wav:
        assert wav.getframerate() == 48000 and wav.getnchannels() == 1
        size = wav.getsampwidth()
        assert size in (2, 3, 4)
        samples = np.frombuffer(wav.readframes(wav.getnframes()), dtype='u1').reshape((-1, size))
        pcm = (samples.astype('i8') @ (256**np.arange(size))) / 2**(8*size-1)
        pcm[pcm >= 1] -= 2
    # Across loud 50 ms windows, count energy within 40 Hz of the strongest peak,
    # and compare that with the harmonics of a possible male fundamental.
    rows = []
    for t in range(0, len(pcm)-2399, 480):
        x = pcm[t:t+2400]
        p = abs(np.fft.rfft(x*np.hanning(len(x)),9600))**2
        p[:12] = 0
        k = int(np.argmax(p))
        if not p.sum():
            continue
        def band(n):
            return p[max(0, n-8):n+9].sum()/p.sum()
        harmonic = max(sum(band(n*j) for j in range(1, 11)) for n in range(16, 61))
        rows.append((p.sum(), k*5, band(k), harmonic, p[120:].sum()/p.sum()))
    used = np.array([r for r in rows if r[0] >= max(s[0] for s in rows)*.01])
    print("AUDIO89", json.dumps(dict(id=f.stem, sent=json.loads(f.with_suffix('.json').read_text())['text_sent'],
        loud=len(used), peakHz=np.quantile(used[:,1],[.1,.5,.9]).tolist(),
        medianPeakShare=round(float(np.median(used[:,2])),4),
        medianHarmonicShare=round(float(np.median(used[:,3])),4),
        medianOver600=round(float(np.median(used[:,4])),4),
        tonal600=int(((used[:,1]>=600)&(used[:,2]>=.7)).sum()))))
