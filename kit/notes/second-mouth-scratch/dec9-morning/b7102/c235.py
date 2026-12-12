#!/usr/bin/env python3
# c235.py <the standing film, kept> <new file under /tmp> <print limit>  -- B7102 (1): THE ONE MAKE, by file.
# Copies the standing film to a NEW name under /tmp. In the head's draw it finds the rim copies: the points that bear a
# _PART other than 0 (the piece) and stand, byte for byte, at the rest POSITION of a skin point (_PART 0). It prints FIRST
# how many of them stand unturned, that is bear the very bytes of their skin point's base NORMAL. Then each rim copy that
# bears _PART 5 (the hollow) takes the base NORMAL of the nearest hollow point (by rest POSITION) that is no rim copy; a rim
# copy on another _PART is left as it stands and counted. No other byte changes. No number of mine is in it.
# The kept film is opened for reading only. The new file stands on no road.
# Stops and writes nothing if: the new file is there already; it is not under /tmp or is under /tmp/l11 or /tmp/s113;
# POSITION, NORMAL or _PART is not stored plain; NORMAL is woven with another attribute, is named twice, or another
# accessor reads its bytes; there is no rim copy on the hollow or no hollow point that is no rim copy.
# After writing it reads both files again, counts the bytes that differ and where they lie, and writes the new file's
# sha256 (12 letters) to /tmp/l99/c235.third.sha for the page tool's guard. It deletes nothing. It calls nothing MET.
import sys, os, json, struct, hashlib, math
src, dst, lim = sys.argv[1], sys.argv[2], int(sys.argv[3]); L = []
SHAF = '/tmp/l99/c235.third.sha'
def done():
    L.append('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
    open('/tmp/l99/c235.full.txt', 'w').write('\n'.join(L) + '\n')
    for s in L[:lim]: print(s[:340])
    print('(%d lines left out of %d; limit %d)' % (max(0, len(L) - lim), len(L), lim)); sys.exit(0)
ad = os.path.abspath(dst)
if os.path.exists(ad): L.append('STOPPED: %s is there already; nothing written' % ad); done()
if not ad.startswith('/tmp/') or ad.startswith('/tmp/l11/') or ad.startswith('/tmp/s113/') or os.path.abspath(src) == ad:
    L.append('STOPPED: the new file must stand under /tmp and not under /tmp/l11 or /tmp/s113; nothing written'); done()
raw = open(src, 'rb').read(); sha0 = hashlib.sha256(raw).hexdigest()
jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); B0 = 20 + jl + 8
nd = [q for q in J['nodes'] if q.get('name') == 'head' and 'mesh' in q][0]; mesh = J['meshes'][nd['mesh']]; pp = mesh['primitives'][0]
at = pp['attributes']
if not all(k in at for k in ('POSITION', 'NORMAL', '_PART')): L.append('STOPPED: the head\'s draw lacks POSITION, NORMAL or _PART; nothing written'); done()
pi, ni, qi = at['POSITION'], at['NORMAL'], at['_PART']; pa, na, qa = J['accessors'][pi], J['accessors'][ni], J['accessors'][qi]
if any('bufferView' not in a or 'sparse' in a for a in (pa, na, qa)): L.append('STOPPED: POSITION, NORMAL or _PART is not stored plain; nothing written'); done()
if any(a.get('componentType') != 5126 or a.get('type') != 'VEC3' for a in (pa, na)): L.append('STOPPED: POSITION or NORMAL is not three floats; nothing written'); done()
CS = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; FM = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def base(a):
    bv = J['bufferViews'][a['bufferView']]; el = CS[a['componentType']] * NC[a['type']]
    return B0 + bv.get('byteOffset', 0) + a.get('byteOffset', 0), bv.get('byteStride', el), el
def view(a):
    s, st, el = base(a); nc = NC[a['type']]
    return [struct.unpack_from('<%d%s' % (nc, FM[a['componentType']]), raw, s + i * st) for i in range(a['count'])]
n = na['count']; ps, pst, _ = base(pa); lo, nst, _ = base(na); hi = lo + 12 * n
if nst != 12: L.append('STOPPED: NORMAL is woven with another attribute (stride %s); nothing written' % nst); done()
if pa['count'] != n or qa['count'] != n: L.append('STOPPED: POSITION, NORMAL and _PART do not count the same points; nothing written'); done()
refs = 0
for m in J['meshes']:
    for pr in m['primitives']:
        refs += sum(1 for v in pr.get('attributes', {}).values() if v == ni) + (1 if pr.get('indices') == ni else 0)
        refs += sum(1 for t in pr.get('targets', []) for v in t.values() if v == ni)
over = 0
for j, q in enumerate(J['accessors']):
    if j == ni: continue
    rs = []
    if 'bufferView' in q:
        s, st, el = base(q); rs.append((s, s + ((q['count'] - 1) * st + el if q['count'] else 0)))
    if 'sparse' in q:
        s2 = q['sparse']
        for part_, width in ((s2['indices'], CS[s2['indices']['componentType']]), (s2['values'], CS[q['componentType']] * NC[q['type']])):
            bv = J['bufferViews'][part_['bufferView']]; s = B0 + bv.get('byteOffset', 0) + part_.get('byteOffset', 0); rs.append((s, s + s2['count'] * width))
    over += sum(1 for (s, e) in rs if s < hi and e > lo)
names = mesh.get('extras', {}).get('targetNames', [])
L.append('c235.py, the one make of B7102 (1). THE KEPT FILM %s: %d B, sha256 %s. The head\'s draw: %d points; %d shapes, of them with a stored NORMAL %d. Its base NORMAL is accessor %d at bytes %d to %d (%d bytes); named %d time(s); other accessors that read those bytes: %d' % (
    src, len(raw), sha0[:12], n, len(names), sum(1 for t in pp.get('targets', []) if 'NORMAL' in t), ni, lo, hi, hi - lo, refs, over))
if refs != 1 or over or hi > len(raw): L.append('STOPPED: the base NORMAL is named more than once, or another accessor reads its bytes, or they lie past the file\'s end; nothing written'); done()
P = view(pa); N = view(na); part = [int(round(v[0])) for v in view(qa)]
pb = lambda i: raw[ps + pst * i: ps + pst * i + 12]; nb = lambda buf, i: buf[lo + 12 * i: lo + 12 * i + 12]
byp = {}
for v in part: byp[v] = byp.get(v, 0) + 1
skin = {}
for i in range(n):
    if part[i] == 0: skin.setdefault(pb(i), []).append(i)
rim = [i for i in range(n) if part[i] != 0 and pb(i) in skin]; rimset = set(rim)
rimby = {}
for i in rim: rimby[part[i]] = rimby.get(part[i], 0) + 1
def ang(a, b):
    la = math.sqrt(sum(x * x for x in a)); lb = math.sqrt(sum(x * x for x in b))
    if la == 0 or lb == 0: return float('nan')
    return math.degrees(math.acos(max(-1.0, min(1.0, sum(x * y for x, y in zip(a, b)) / (la * lb)))))
unt = [i for i in rim if any(nb(raw, i) == nb(raw, s) for s in skin[pb(i)])]; untset = set(unt)
turned = [i for i in rim if i not in untset]
ta = [min(ang(N[i], N[s]) for s in skin[pb(i)]) for i in turned]
L.append('POINTS BY _PART: %s. RIM COPIES (a piece point at the very rest POSITION of a skin point): %d; by _PART: %s' % (
    ', '.join('_PART %d: %d' % kv for kv in sorted(byp.items())), len(rim), ', '.join('_PART %d: %d' % kv for kv in sorted(rimby.items())) or 'none'))
L.append('FIRST, THE RIM COPIES THAT STAND UNTURNED (they bear the very bytes of their skin point\'s base NORMAL): %d of %d; by _PART: %s. The others: %d%s' % (
    len(unt), len(rim), ', '.join('_PART %d: %d' % (k, sum(1 for i in unt if part[i] == k)) for k in sorted(rimby)) or 'none', len(turned),
    ('; their angle from their skin point\'s normal: %.2f to %.2f degrees' % (min(ta), max(ta))) if ta else ''))
rim5 = [i for i in rim if part[i] == 5]; hol = [i for i in range(n) if part[i] == 5 and i not in rimset]
freq = {}
for h in hol: freq[nb(raw, h)] = freq.get(nb(raw, h), 0) + 1
if hol:
    top = max(freq.items(), key=lambda kv: kv[1]); tv = struct.unpack('<3f', top[0])
    L.append('THE HOLLOW\'S POINTS THAT ARE NO RIM COPY: %d; different normals among them: %d; the one borne most often: [%.3f, %.3f, %.3f], by %d of them; rim copies on the hollow that bear it now: %d of %d' % (
        len(hol), len(freq), tv[0], tv[1], tv[2], top[1], sum(1 for i in rim5 if nb(raw, i) == top[0]), len(rim5)))
if not rim5 or not hol: L.append('STOPPED: no rim copy on the hollow, or no hollow point that is no rim copy; nothing written'); done()
d2 = lambda a, b: sum((x - y) * (x - y) for x, y in zip(a, b))
near = {i: min(hol, key=lambda h: (d2(P[i], P[h]), h)) for i in rim5}
dist = [math.sqrt(d2(P[i], P[near[i]])) for i in rim5]; turn = [ang(N[i], N[near[i]]) for i in rim5]
new = bytearray(raw)
for i in rim5: new[lo + 12 * i: lo + 12 * i + 12] = nb(raw, near[i])
chg = [i for i in rim5 if nb(raw, i) != nb(new, i)]
L.append('THE CHANGE: each of the %d rim copies on the hollow takes the base NORMAL of its nearest hollow point that is no rim copy (%d different points serve); the way to it %.5f to %.5f in the file\'s own length; the normal turns by %.2f to %.2f degrees (mean %.2f); rim copies whose bytes change: %d; rim copies on another _PART, left as they stand: %d' % (
    len(rim5), len(set(near.values())), min(dist), max(dist), min(turn), max(turn), sum(turn) / len(turn), len(chg), len(rim) - len(rim5)))
os.makedirs(os.path.dirname(ad), exist_ok=True)
with open(ad, 'xb') as f: f.write(bytes(new))
r0 = open(src, 'rb').read(); r1 = open(ad, 'rb').read(); r5 = set(rim5)
diff = [i for i in range(lo, hi) if r0[i] != r1[i]]
outside = 'the same' if (len(r0) == len(r1) and r0[:lo] == r1[:lo] and r0[hi:] == r1[hi:]) else 'NOT THE SAME'
sha1 = hashlib.sha256(r1).hexdigest()
L.append('WRITTEN %s: %d B (the kept film %d B); sha256 %s. Bytes that differ from the kept film: %d, of the %d of those %d points\' normals; every one within the normal of a rim copy on the hollow: %s; the file before byte %d and from byte %d on: %s' % (
    ad, len(r1), len(r0), sha1[:12], len(diff), 12 * len(rim5), len(rim5), 'YES' if all((i - lo) // 12 in r5 for i in diff) else 'NO', lo, hi, outside))
L.append('AFTER, in the new file: rim copies on the hollow that bear the bytes of their nearest hollow point\'s normal: %d of %d; that still bear their skin point\'s: %d; every other point\'s normal the same bytes as the kept film\'s: %s' % (
    sum(1 for i in rim5 if nb(r1, i) == nb(r0, near[i])), len(rim5), sum(1 for i in rim5 if any(nb(r1, i) == nb(r0, s) for s in skin[pb(i)])),
    'YES' if all(nb(r1, i) == nb(r0, i) for i in range(n) if i not in r5) else 'NO'))
open(SHAF, 'w').write(sha1[:12] + '\n')
s2 = hashlib.sha256(r0).hexdigest()
L.append('THE KEPT FILM %s: sha256 before %s, after %s (%s). The new file\'s sha is written to %s for the page tool\'s guard.' % (src, sha0[:8], s2[:8], 'the same' if s2 == sha0 else 'NOT THE SAME', SHAF))
L.append('It stands on no road: under /tmp only, laid nowhere, pushed nowhere. No point of any shape moved; no shape changed; no number of mine is in it. Nothing deleted. It calls nothing MET.')
done()
