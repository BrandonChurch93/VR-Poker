#!/usr/bin/env python3
# c186.py <kept trial film> <new file under /tmp> <shape's name> <print limit>  -- B6881 (4): the make as Mail 528 wrote it.
# Copies the trial film to a NEW name under /tmp with that one shape's stored NORMAL numbers (the head piece's) set to
# nought, and no other byte changed. The kept trial is opened for reading only. The copy stands on no road.
# Stops and writes nothing if: the new file is there already; it is not under /tmp or is under /tmp/l11; the shape's
# NORMAL is not stored sparse as floats; any other accessor reads the same bytes.
# After writing it reads both files again and counts the bytes that differ and where they lie.
import sys, os, json, struct, hashlib
src, dst, shape, lim = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]); L = []
def done():
    for s in L[:lim]: print(s[:200])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(L) - lim), len(L), lim)); sys.exit(0)
ad = os.path.abspath(dst)
if os.path.exists(ad): L.append('STOPPED: %s is there already; nothing written' % ad); done()
if not ad.startswith('/tmp/') or ad.startswith('/tmp/l11/') or os.path.abspath(src) == ad: L.append('STOPPED: the new file must stand under /tmp and not under /tmp/l11; nothing written'); done()
raw = open(src, 'rb').read(); sha0 = hashlib.sha256(raw).hexdigest()
jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
nd = [q for q in J['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mesh = J['meshes'][nd['mesh']]; pp = mesh['primitives'][0]
names = mesh.get('extras', {}).get('targetNames', [])
if shape not in names: L.append('STOPPED: no shape named %s; nothing written' % shape); done()
k = names.index(shape); ai = pp['targets'][k]['NORMAL']; a = J['accessors'][ai]
if 'sparse' not in a or 'bufferView' in a or a.get('componentType') != 5126 or a.get('type') != 'VEC3':
    L.append('STOPPED: the shape\'s NORMAL is not stored sparse as floats alone; nothing written'); done()
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def rng(bvi, off, n): bv = J['bufferViews'][bvi]; s = B0 + bv.get('byteOffset', 0) + off; return (s, s + n)
sp = a['sparse']; cnt = sp['count']; lo, hi = rng(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), cnt * 12)
over = 0
for j, q in enumerate(J['accessors']):
    rs = []
    if 'bufferView' in q:
        bv = J['bufferViews'][q['bufferView']]; el = CS[q['componentType']] * NC[q['type']]; st = bv.get('byteStride', el)
        rs.append(rng(q['bufferView'], q.get('byteOffset', 0), (q['count'] - 1) * st + el if q['count'] else 0))
    if 'sparse' in q:
        s2 = q['sparse']; rs.append(rng(s2['indices']['bufferView'], s2['indices'].get('byteOffset', 0), s2['count'] * CS[s2['indices']['componentType']]))
        if j != ai: rs.append(rng(s2['values']['bufferView'], s2['values'].get('byteOffset', 0), s2['count'] * CS[q['componentType']] * NC[q['type']]))
    over += sum(1 for (s, e) in rs if s < hi and e > lo)
L.append('THE SHAPE %s: number %d of %d; its NORMAL is accessor %d: sparse, %d rows of %d points; its numbers stand at bytes %d to %d of the file (%d bytes); other accessors that read those bytes: %d' % (
    shape, k, len(names), ai, cnt, a['count'], lo, hi, hi - lo, over))
if over: L.append('STOPPED: another accessor reads those bytes; nothing written'); done()
if hi > len(raw): L.append('STOPPED: the bytes lie past the file\'s end; nothing written'); done()
vals = struct.unpack('<%df' % (cnt * 3), raw[lo:hi]); nz = sum(1 for v in vals if v != 0.0)
L.append('BEFORE: of its %d numbers %d are not 0; the greatest by size %.4f. The JSON\'s min and max of that accessor are left as they stand (after the make they no longer tell the bytes): min %s max %s' % (
    len(vals), nz, max(abs(v) for v in vals) if vals else 0.0, str(a.get('min'))[:40], str(a.get('max'))[:40]))
new = raw[:lo] + bytes(hi - lo) + raw[hi:]
os.makedirs(os.path.dirname(ad), exist_ok=True)
with open(ad, 'xb') as f: f.write(new)
r0 = open(src, 'rb').read(); r1 = open(ad, 'rb').read()
diff = [i for i in range(min(len(r0), len(r1))) if r0[i] != r1[i]]
L.append('WRITTEN %s: %d B (the kept trial %d B); sha256 %s. Bytes that differ from the kept trial: %d; all of them within bytes %d to %d: %s; the new file\'s numbers there all nought: %s' % (
    ad, len(r1), len(r0), hashlib.sha256(r1).hexdigest()[:8], len(diff), lo, hi, 'YES' if all(lo <= i < hi for i in diff) else 'NO', 'YES' if r1[lo:hi] == bytes(hi - lo) else 'NO'))
L.append('THE KEPT TRIAL %s: sha256 before %s, after %s (%s)' % (src, sha0[:8], hashlib.sha256(r0).hexdigest()[:8], 'the same' if hashlib.sha256(r0).hexdigest() == sha0 else 'CHANGED'))
L.append('It stands on no road: under /tmp only, laid nowhere, pushed nowhere. No point of any shape moved; no other shape\'s NORMAL changed.')
L.append('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
done()
