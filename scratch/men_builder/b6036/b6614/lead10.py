# B6614 (3)(a): by file on the four cuts, no run. For each piece the first tick (of the 60 a second, counted from the
# piece's start, tick 0) that holds a sample within 20 dB of the piece's peak, and the first within 10 dB; and on how
# many of the 655 touched pushes of run P's print that tick falls before the touch, were that piece the one played
# from the happening's tick (which piece played is not in the print).  usage: python3 lead10.py p.pushes.txt
import re, struct, sys
import numpy as np
def read(path):
    b = open(path, 'rb').read(); i = 12; fmt = None; data = None
    while i + 8 <= len(b):
        cid, n = b[i:i+4], struct.unpack('<I', b[i+4:i+8])[0]
        if cid == b'fmt ': fmt = struct.unpack('<HHIIHH', b[i+8:i+24])
        if cid == b'data': data = b[i+8:i+8+n]
        i += 8 + n + (n & 1)
    tag, ch, rate, _, _, bits = fmt
    assert tag == 1 and bits == 16
    return (np.frombuffer(data, '<i2').astype(np.float64) / 32768).reshape(-1, ch), rate
rx = re.compile(r"B6584P seed (\d+) PUSH (\d+) (\w+) (\w+) (\d+) stack\(s\): happening (-?\d+), .*touch (-?\d+), sound under S1 (-?\d+) \((-?\d+) later; ([^;]+);")
P = []
for line in open(sys.argv[1], errors="replace"):
    m = rx.search(line)
    if m and m.group(10) == "touch" and m.group(3) in ("Vince", "Donnie"): P.append((m.group(3), int(m.group(7)) - int(m.group(6))))
print("touched pushes:", len(P), "Vince", sum(1 for s, _ in P if s == "Vince"), "Donnie", sum(1 for s, _ in P if s == "Donnie"))
for n in (1, 2, 3, 4):
    x, rate = read(f'audio/sfx/cuts/money.push.piece{n}.wav')
    m = np.abs(x).max(axis=1); peak = m.max()
    out = [f"LEAD10 piece {n}: peak {20*np.log10(peak):.1f} dB at {1000*int(m.argmax())/rate:.1f} ms"]
    for db in (20, 10):
        j = int(np.argmax(m >= peak * 10 ** (-db / 20))); ms = 1000 * j / rate; tick = int(ms // (1000 / 60))
        v = sum(1 for s, lead in P if s == "Vince" and lead > tick); d = sum(1 for s, lead in P if s == "Donnie" and lead > tick)
        out.append(f"first within {db} dB at {ms:.1f} ms, tick {tick}; before the touch on {v + d} of {len(P)} (Vince {v} of {sum(1 for s, _ in P if s == 'Vince')}, Donnie {d} of {sum(1 for s, _ in P if s == 'Donnie')}); on the touch's own tick on {sum(1 for _, lead in P if lead == tick)}")
    print("; ".join(out))
