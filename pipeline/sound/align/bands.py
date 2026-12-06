# Where the energy of a stretch of a file lies: its centre of energy in Hz, the share of its energy at 4 kHz and
# over, and the share under 1 kHz. A hiss (an "s", a breath in) has nearly all of it high; a vowel has it low.
# MEASURED on the file, no call, no model. Usage, from the repo's root (any python3 with numpy):
#   python3 pipeline/sound/align/bands.py <wav, 16-bit> <from s>-<to s> [<from s>-<to s> ...]
import sys, wave
import numpy as np

w = wave.open(sys.argv[1]); sr = w.getframerate()
x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(float) / 32768
if w.getnchannels() > 1: x = x.reshape(-1, w.getnchannels()).mean(1)
print("stretch (s): centre of energy (Hz), share at 4 kHz and over, share under 1 kHz")
for span in sys.argv[2:]:
    a, b = (float(v) for v in span.split("-"))
    s = x[int(a * sr):int(b * sr)]; s = s * np.hanning(len(s))
    S = np.abs(np.fft.rfft(s)) ** 2; f = np.fft.rfftfreq(len(s), 1 / sr); tot = S.sum()
    print(f"{a:.2f}-{b:.2f}: {round(float((S * f).sum() / tot))}, {S[f >= 4000].sum() / tot:.3f}, {S[f < 1000].sum() / tot:.3f}")
