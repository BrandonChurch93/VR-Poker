#!/usr/bin/env python3
# c228.py <kept trial film> <new file under /tmp> <shape's name> <_PART number> <print limit>  -- B7068 (2): THE ONE MAKE, by file.
# Copies the trial film to a NEW name under /tmp. Of that one shape's stored NORMAL rows (the head's draw) it sets to nought
# those rows alone whose point bears that _PART number (5 is the hollow); the rows on every other point are kept as they
# stand, and no other byte changes. The kept trial is opened for reading only. The new file stands on no road.
# Stops and writes nothing if: the new file is there already; it is not under /tmp or is under /tmp/l11; the shape's NORMAL
# is not stored sparse as floats; _PART is not stored plain; any other accessor reads the same bytes.
# After writing it reads both files again, counts the bytes that differ and where they lie, and writes the new file's
# sha256 (12 letters) to /tmp/l99/c228.second.sha for the page tool's guard. It deletes nothing. It calls nothing MET.
import sys, os, json, struct, hashlib
src, dst, shape, PARTN, lim = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]); L = []
SHAF = '/tmp/l99/c228.second.sha'
def done():
    L.append('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
    for s in L[:lim]: print(s[:300])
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
if '_PART' not in pp['attributes']: L.append('STOPPED: no _PART on the head\'s draw; nothing written'); done()
pa = J['accessors'][pp['attributes']['_PART']]
if 'bufferView' not in pa or 'sparse' in pa: L.append('STOPPED: _PART is not stored plain; nothing written'); done()
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; FM = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def rng(bvi, off, n): bv = J['bufferViews'][bvi]; s = B0 + bv.get('byteOffset', 0) + off; return (s, s + n)
def view(bvi, off, ct, ncomp, count):
    bv = J['bufferViews'][bvi]; el = CS[ct] * ncomp; st = bv.get('byteStride', el); s = B0 + bv.get('byteOffset', 0) + off
    return [struct.unpack_from('<%d%s' % (ncomp, FM[ct]), raw, s + i * st) for i in range(count)]
part = [int(round(v[0])) for v in view(pa['bufferView'], pa.get('byteOffset', 0), pa['componentType'], NC[pa['type']], pa['count'])]
sp = a['sparse']; cnt = sp['count']; lo, hi = rng(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), cnt * 12)
idx = [v[0] for v in view(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['indices']['componentType'], 1, cnt)]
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
if hi > len(raw) or max(idx) >= len(part): L.append('STOPPED: the bytes lie past the file\'s end, or a row names a point past _PART\'s end; nothing written'); done()
rowsP = [r for r in range(cnt) if part[idx[r]] == PARTN]; setP = set(rowsP)
byp = {}
for r in range(cnt): byp[part[idx[r]]] = byp.get(part[idx[r]], 0) + 1
nzr = lambda buf, r: buf[lo + 12 * r: lo + 12 * r + 12] != bytes(12)
L.append('BEFORE: the %d rows by the _PART of their point: %s. Rows on _PART %d: %d, of them not nought %d; rows on other points: %d, of them not nought %d' % (
    cnt, ', '.join('_PART %d: %d' % kv for kv in sorted(byp.items())), PARTN, len(rowsP), sum(1 for r in rowsP if nzr(raw, r)), cnt - len(rowsP), sum(1 for r in range(cnt) if r not in setP and nzr(raw, r))))
if not rowsP: L.append('STOPPED: no row on a point of _PART %d; nothing written' % PARTN); done()
new = bytearray(raw)
for r in rowsP: new[lo + 12 * r: lo + 12 * r + 12] = bytes(12)
os.makedirs(os.path.dirname(ad), exist_ok=True)
with open(ad, 'xb') as f: f.write(bytes(new))
r0 = open(src, 'rb').read(); r1 = open(ad, 'rb').read()
diff = [i for i in range(lo, hi) if r0[i] != r1[i]]
outside = 'the same' if (len(r0) == len(r1) and r0[:lo] == r1[:lo] and r0[hi:] == r1[hi:]) else 'NOT THE SAME'
sha1 = hashlib.sha256(r1).hexdigest()
L.append('WRITTEN %s: %d B (the kept trial %d B); sha256 %s. Bytes that differ from the kept trial: %d of the %d of those %d rows; every one within a row of _PART %d: %s; the file before byte %d and from byte %d on: %s' % (
    ad, len(r1), len(r0), sha1[:12], len(diff), 12 * len(rowsP), len(rowsP), PARTN, 'YES' if all((i - lo) // 12 in setP for i in diff) else 'NO', lo, hi, outside))
L.append('AFTER, in the new file: rows on _PART %d not nought: %d of %d; rows on other points: %d, not nought %d, each the same bytes as the trial\'s: %s' % (
    PARTN, sum(1 for r in rowsP if nzr(r1, r)), len(rowsP), cnt - len(rowsP), sum(1 for r in range(cnt) if r not in setP and nzr(r1, r)),
    'YES' if all(r1[lo + 12 * r: lo + 12 * r + 12] == r0[lo + 12 * r: lo + 12 * r + 12] for r in range(cnt) if r not in setP) else 'NO'))
open(SHAF, 'w').write(sha1[:12] + '\n')
L.append('THE KEPT TRIAL %s: sha256 before %s, after %s (%s). The new file\'s sha is written to %s for the page tool\'s guard.' % (src, sha0[:8], hashlib.sha256(r0).hexdigest()[:8], 'the same' if hashlib.sha256(r0).hexdigest() == sha0 else 'CHANGED', SHAF))
L.append('It stands on no road: under /tmp only, laid nowhere, pushed nowhere. No point of any shape moved; no other shape\'s NORMAL changed. Nothing deleted. It calls nothing MET.')
done()
