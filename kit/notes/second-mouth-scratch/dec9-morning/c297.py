# c297.py <limit> <label> <answer A json> <answer B json> <out dir>
# B7368 (6): close stills of each corner at the hold, A beside B, from my page tool's kept answers (hold.c218.patches: for each corner the
# px around the corner point, 91 by 61, each with its Lum times 10 and its part). No start: it reads the two answers alone.
# WHAT THE STILLS ARE: the page's own Lum of each px as a grey (0 to 255), each px drawn 8 by 8, nothing smoothed, nothing marked,
# nothing drawn over: A on the left, a band of mid grey 16 px wide, B on the right. They are NOT the page's colours: my page tool keeps
# Lum and part for each px, not colour. One file for each corner: <out dir>/corner.right.png and corner.left.png.
# It prints each file's path, sha256, bytes and size, and for each patch its corner point, its box and the count of px under Lum 40.
# No file but the two stills and the print is written. Nothing deleted. It calls nothing MET and says nothing of a look.
import sys, json, os, zlib, struct, hashlib
LIM = int(sys.argv[1]); LAB = sys.argv[2]; FA = sys.argv[3]; FB = sys.argv[4]; OUT = sys.argv[5]
full = '/tmp/l99/c297py.%s.full.txt' % LAB
if os.path.exists(full) or os.path.exists(OUT): print('c297.py: label %s used or %s there; nothing run.' % (LAB, OUT)); sys.exit(3)
out = []
def P(s): out.append(s)
def png(path, w, h, rows):
    raw = b''.join(b'\x00' + bytes(r) for r in rows)
    def ch(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    b = b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 0, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw, 9)) + ch(b'IEND', b'')
    open(path, 'wb').write(b); return hashlib.sha256(b).hexdigest()[:12], len(b)
A = json.load(open(FA)); B = json.load(open(FB)); Z = 8; GAP = 16
P('A %s: head %s; loop points %d. B %s: head %s; loop points %d.' % (FA, A.get('file'), A['hold']['loopPoints'], FB, B.get('file'), B['hold']['loopPoints']))
os.makedirs(OUT)
for n, side in ((0, 'right'), (1, 'left')):
    pa = [p for p in A['hold']['c218']['patches'] if p['n'] == n][0]; pb = [p for p in B['hold']['c218']['patches'] if p['n'] == n][0]
    def grid(p):
        w = p['X1'] - p['X0'] + 1; h = p['Y1'] - p['Y0'] + 1
        assert len(p['L']) == w * h, 'the patch is not w by h'
        return w, h, [[min(255, max(0, int(round(v / 10.0)))) for v in p['L'][y * w:(y + 1) * w]] for y in range(h)]
    wa, ha, ga = grid(pa); wb, hb, gb = grid(pb); h = max(ha, hb)
    rows = []
    for y in range(h):
        ra = ga[y] if y < ha else [128] * wa; rb = gb[y] if y < hb else [128] * wb
        line = [v for v in ra for _ in range(Z)] + [128] * GAP + [v for v in rb for _ in range(Z)]
        rows.extend([line] * Z)
    path = os.path.join(OUT, 'corner.%s.png' % side); sha, nb = png(path, len(rows[0]), len(rows), rows)
    P('THE CORNER AT THE PICTURE\'S %s: %s, sha256 %s, %d bytes, %d by %d px (each px of the page 8 by 8).' % (side.upper(), path, sha, nb, len(rows[0]), len(rows)))
    for nm, p, j in (('A, on the left', pa, A), ('B, on the right', pb, B)):
        pit = [q for q in j['hold']['pits'] if side in q['side']]
        P('   %s: corner point at px %.1f, %.1f; the patch x %d to %d, y %d to %d; px under Lum 40 in the patch: %d of %d; the check\'s own: point %s, box %s, dark px of the piece %s.' % (
            nm, p['at'][0], p['at'][1], p['X0'], p['X1'], p['Y0'], p['Y1'], sum(1 for v in p['L'] if v < 400), len(p['L']),
            pit[0]['point'] if pit else '?', pit[0]['box'] if pit else '?', pit[0]['darkPiece'] if pit else '?'))
P('The stills are greys of the page\'s Lum, not its colours. Nothing is said of a look. COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s.')
P('No start. No head file changed. Nothing deleted. It names no value and calls nothing MET.')
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:400])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
