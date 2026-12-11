#!/usr/bin/env python3
"""SCRATCH where33.py <file> <file> (B6044 (3), second run): where two .glb files' bytes differ. The JSON part: the same or not, and which top keys differ. The
binary part: the byte ranges that differ, the buffer views that cover them, and whether any accessor or picture of the file names those views. A print; no draw."""
import sys, json, struct, numpy as np
def parts(p):
    b = open(p, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack_from('<I', b, o)[0]; return j, np.frombuffer(b[o + 8:o + 8 + m], np.uint8)
A, ba = parts(sys.argv[1]); B, bb = parts(sys.argv[2])
print(f'JSON part the same: {A == B}' + ('' if A == B else '; top keys that differ: ' + ' '.join(k for k in sorted(set(A) | set(B)) if A.get(k) != B.get(k))) + f'; binary part {len(ba)} and {len(bb)} bytes')
if len(ba) == len(bb):
    d = np.nonzero(ba != bb)[0]; print(f'bytes that differ in the binary part: {len(d)}' + (f', from {d.min()} to {d.max()}' if len(d) else ''))
    used = {a['bufferView'] for a in A.get('accessors', []) if 'bufferView' in a} | {i['bufferView'] for i in A.get('images', []) if 'bufferView' in i}
    for i, v in enumerate(A.get('bufferViews', [])):
        o, n = v.get('byteOffset', 0), v['byteLength']; c = int(((d >= o) & (d < o + n)).sum())
        if c: print(f'   buffer view {i} (bytes {o} to {o + n - 1}): {c} differing bytes; named by an accessor or a picture of the file: {i in used}')
    cov = np.zeros(len(ba), bool)
    for v in A.get('bufferViews', []): cov[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] = True
    print(f'   differing bytes under no buffer view at all: {int((~cov[d]).sum())}')
