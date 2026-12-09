# B3628 (2): the cut of rocket.launch's third take, made again from the take and compared with the cut measured at
# 6:08 AM MT. No call. The take's samples 0 to 1.675 s, then its samples from 2.255 s to its end; a straight fade
# down to nothing over the 0.05 s before the join and a straight fade up from nothing over the 0.05 s after it
# (0.05 s is leastFadeArgs() of tools/lib/mixer.mjs: { leastFadeSeconds: 0.05 }).
import subprocess, sys, numpy as np
R = 48000
def rd(f):
    b = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "s16le", "-"], capture_output=True).stdout
    return np.frombuffer(b, dtype=np.int16).reshape(-1, 2).astype(np.float64)
take = rd("/home/user/workspace/VR-Poker/audio/sfx/source/rocket.launch.take1.third.wav")
a, b, n = int(1.675 * R), int(2.255 * R), int(0.05 * R)
one, two = take[:a].copy(), take[b:].copy()
one[a - n:] *= (1 - np.arange(n) / n)[:, None]
two[:n] *= (np.arange(n) / n)[:, None]
cut = np.concatenate([one, two])
was = rd(sys.argv[1])
d = np.abs(cut - was)
print(f"made again: {len(cut)} samples a channel, {len(cut) / R:.3f} s; the cut on file: {len(was)} samples; largest difference of any sample: {d.max():.2f} of 32768 steps; samples that differ by more than 1 step: {int((d > 1).sum())}")
