# B6584 (3)(b): each money.push piece's lead-in, read on the cuts (RULE A of src/sound/deal.ts: the mark is the
# cut's loudest sample). Read only; no game. Prints, per piece: length, the loudest sample's time (the mark),
# and the first time the sound stands 40, 20 and 6 dB under that peak (10 ms windows' loudest sample).
import struct, sys
import numpy as np
def read(path):
    b = open(path, 'rb').read()
    assert b[:4] == b'RIFF' and b[8:12] == b'WAVE'
    i = 12; fmt = None; data = None
    while i + 8 <= len(b):
        cid, n = b[i:i+4], struct.unpack('<I', b[i+4:i+8])[0]
        if cid == b'fmt ': fmt = struct.unpack('<HHIIHH', b[i+8:i+24])
        if cid == b'data': data = b[i+8:i+8+n]
        i += 8 + n + (n & 1)
    tag, ch, rate, _, _, bits = fmt
    if tag == 3: x = np.frombuffer(data, '<f4' if bits == 32 else '<f8').astype(np.float64)
    elif bits == 16: x = np.frombuffer(data, '<i2').astype(np.float64) / 32768
    elif bits == 24:
        a = np.frombuffer(data, np.uint8).reshape(-1, 3).astype(np.int32)
        v = a[:, 0] | (a[:, 1] << 8) | (a[:, 2] << 16); v = np.where(v >= 1 << 23, v - (1 << 24), v); x = v / float(1 << 23)
    elif bits == 32: x = np.frombuffer(data, '<i4').astype(np.float64) / 2147483648
    else: raise SystemExit(f'{path}: {bits} bits, tag {tag}')
    return x.reshape(-1, ch), rate, ch, bits, tag
for n in (1, 2, 3, 4):
    p = f'audio/sfx/cuts/money.push.piece{n}.wav'
    x, rate, ch, bits, tag = read(p)
    m = np.abs(x).max(axis=1)
    k = int(m.argmax()); peak = m[k]
    w = rate // 100
    env = np.array([m[i:i+w].max() for i in range(0, len(m), w)])
    def first(db):
        t = peak * 10 ** (-db / 20)
        j = int(np.argmax(m >= t))
        return 1000 * j / rate
    print(f'LEADIN money.push piece {n} ({p}, {rate} Hz, {ch} ch, {bits} bits): {1000*len(m)/rate:.0f} ms long; loudest sample at {1000*k/rate:.1f} ms ({20*np.log10(peak):.1f} dB), {1000*k/rate/ (1000/60):.1f} ticks; first sample within 40 dB of it at {first(40):.1f} ms, within 20 dB at {first(20):.1f} ms, within 6 dB at {first(6):.1f} ms; loudest 10 ms window begins at {10*int(env.argmax())} ms')
