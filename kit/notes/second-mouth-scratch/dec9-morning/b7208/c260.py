#!/usr/bin/env python3
# c260.py <print limit>  -- B7208 (2): the ONE make of a fourth throwaway copy under /tmp.
#  It reads the third copy /tmp/t7102/base.rimNormal.film.glb (e7d3b2f24be6, read only) and writes /tmp/t7208/base.sixNormals.film.glb:
#  the third copy with the six odd hollow points 12493 to 12498 bearing the very bytes of the common normal [0.000, 0.447, 0.894]
#  as point 12202 bears them, and nothing else changed. It then reads BOTH files back from disk and compares them byte for byte.
#  It writes the new file's sha to /tmp/l99/c260.fourth.sha for the page tool's guard. It overwrites nothing: if the new file stands, it makes none.
#  The copy stands on no road: under /tmp only, laid nowhere, pushed nowhere. It calls nothing MET.
import sys, os, json, struct, hashlib
lim = int(sys.argv[1]); D = '/tmp/l99'
SRC = '/tmp/t7102/base.rimNormal.film.glb'; DST = '/tmp/t7208/base.sixNormals.film.glb'; BASE = '/tmp/s113/base.film.glb'
SIX = [12493, 12494, 12495, 12496, 12497, 12498]; REF = 12202
SZ = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
out = []; P = out.append
def sh(b): return hashlib.sha256(b).hexdigest()[:12]
def end(rc):
    open(D + '/c260py.full.txt', 'w').write('\n'.join(out) + '\n')
    cut = [l[:520] for l in out]
    for l in cut[:lim]: print(l)
    print('(%d lines left out of %d; limit %d)' % (max(0, len(cut) - lim), len(cut), lim)); sys.exit(rc)
raw = open(SRC, 'rb').read(); base = open(BASE, 'rb').read()
P('c260.py, the one make of B7208 (2). THE THIRD COPY %s: %d B, sha256 %s. THE STANDING FILM: %d B, sha256 %s.' % (SRC, len(raw), sh(raw), len(base), sh(base)))
if sh(raw) != 'e7d3b2f24be6' or sh(base) != '1b847a62d9b9': P('NOT MADE: a kept file is not as my paper has it.'); end(2)
if os.path.exists(DST): P('NOT MADE: %s stands already (%d B, sha256 %s). Nothing overwritten.' % (DST, os.path.getsize(DST), sh(open(DST, 'rb').read()))); end(3)
jl = struct.unpack('<I', raw[12:16])[0]; G = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
q = None
for nd in G['nodes']:
    if 'mesh' in nd and nd.get('name') == 'head':
        for pp in G['meshes'][nd['mesh']]['primitives']:
            if '_PART' in pp['attributes']: q = G['accessors'][pp['attributes']['NORMAL']]; qi = pp['attributes']['NORMAL']
if q is None: P('NOT MADE: no draw named head with _PART.'); end(4)
bv = G['bufferViews'][q['bufferView']]
if q['componentType'] != 5126 or q['type'] != 'VEC3' or 'sparse' in q or (bv.get('byteStride') or 12) != 12 or q['count'] != 12499:
    P('NOT MADE: the head\'s NORMAL is not 12499 plain float triples (type %s %s, count %d, stride %s, sparse %s).' % (q['componentType'], q['type'], q['count'], bv.get('byteStride'), 'sparse' in q)); end(5)
off = B0 + bv.get('byteOffset', 0) + q.get('byteOffset', 0); lo = off + 12 * SIX[0]; hi = off + 12 * (SIX[-1] + 1)
def nrm(b, i): return struct.unpack('<3f', b[off + 12 * i: off + 12 * i + 12])
ref = raw[off + 12 * REF: off + 12 * REF + 12]
same = sum(1 for i in range(q['count']) if raw[off + 12 * i: off + 12 * i + 12] == ref)
others = 0
for ai, a in enumerate(G['accessors']):
    if ai == qi or 'bufferView' not in a: continue
    b2 = G['bufferViews'][a['bufferView']]; s2 = B0 + b2.get('byteOffset', 0) + a.get('byteOffset', 0)
    e2 = s2 + (a['count'] - 1) * (b2.get('byteStride') or SZ[a['componentType']] * NC[a['type']]) + SZ[a['componentType']] * NC[a['type']]
    if s2 < hi and e2 > lo: others += 1
P('THE HEAD\'S NORMAL: accessor %d, %d points, at bytes %d to %d. The six points\' normals lie at bytes %d to %d (%d bytes), the last six of it. Other accessors that read those bytes: %d.' % (qi, q['count'], off, off + 12 * q['count'], lo, hi, hi - lo, others))
P('THE COMMON NORMAL as point %d bears it: [%.3f, %.3f, %.3f]; points of the head that bear those very bytes: %d.' % ((REF,) + nrm(raw, REF) + (same,)))
P('THE SIX BEFORE: %s' % '; '.join('%d [%.3f, %.3f, %.3f]' % ((i,) + nrm(raw, i)) for i in SIX))
if others or abs(nrm(raw, REF)[1] - 0.447) > 2e-3 or abs(nrm(raw, REF)[2] - 0.894) > 2e-3 or abs(nrm(raw, REF)[0]) > 2e-3: P('NOT MADE: the common normal or the bytes are not as awaited.'); end(6)
new = bytearray(raw)
for i in SIX: new[off + 12 * i: off + 12 * i + 12] = ref
os.makedirs(os.path.dirname(DST), exist_ok=True); open(DST, 'wb').write(bytes(new))
a = open(SRC, 'rb').read(); b = open(DST, 'rb').read()
dif = [k for k in range(min(len(a), len(b))) if a[k] != b[k]]
ok = len(a) == len(b) and bool(dif) and all(lo <= k < hi for k in dif) and a[:lo] == b[:lo] and a[hi:] == b[hi:]
P('WRITTEN %s: %d B (the third copy %d B); sha256 %s.' % (DST, len(b), len(a), sh(b)))
P('THE CHECK, both files read back from disk and set side by side byte for byte: bytes that differ %d, the first at %s, the last at %s; every one within the 72 bytes of the six normals: %s; the file before byte %d the same: %s; from byte %d on the same: %s. So every value but those six normals is the same: %s' % (
    len(dif), dif[0] if dif else None, dif[-1] if dif else None, all(lo <= k < hi for k in dif), lo, a[:lo] == b[:lo], hi, a[hi:] == b[hi:], ok))
P('THE SIX AFTER, in the new file: %s; each the very bytes of point %d: %s' % ('; '.join('%d [%.3f, %.3f, %.3f]' % ((i,) + nrm(b, i)) for i in SIX), REF, all(b[off + 12 * i: off + 12 * i + 12] == ref for i in SIX)))
db = [k for k in range(len(base)) if base[k] != b[k]] if len(base) == len(b) else []
P('AGAINST THE STANDING FILM: bytes that differ %d, all within the head\'s NORMAL: %s.' % (len(db), bool(db) and all(off <= k < off + 12 * q['count'] for k in db)))
P('THE KEPT FILES AFTER: the third copy %s, the standing film %s (as before: %s).' % (sh(open(SRC, 'rb').read()), sh(open(BASE, 'rb').read()), sh(open(SRC, 'rb').read()) == 'e7d3b2f24be6' and sh(open(BASE, 'rb').read()) == '1b847a62d9b9'))
if ok: open(D + '/c260.fourth.sha', 'w').write(sh(b) + '\n'); P('The new file\'s sha is written to /tmp/l99/c260.fourth.sha for the page tool\'s guard.')
else: P('THE CHECK DID NOT HOLD: no sha file written; the page tool will refuse the file.')
P('It stands on no road: under /tmp only, laid nowhere, pushed nowhere. No point moved; no shape changed. Nothing deleted. It calls nothing MET.')
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
end(0 if ok else 7)
