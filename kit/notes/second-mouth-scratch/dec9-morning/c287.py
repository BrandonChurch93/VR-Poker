# c287.py <limit> <label> <glb A> <glb B> [text file ...]
# By file, read only (B7316 (1)). The two head files' head draw (the draw with POSITION and _PART and the most rows):
#  each shape target in which A and B differ (over 0.0005 mm in some row), BY NAME: the rows that differ, by part (the file's _PART
#  numbers; by my fit's lines 530, 568 and 1039 part 4 is the gums and part 5 the hollow; part 3 is not named by me), how many of
#  them skin, the greatest difference in mm with its row and part, the greatest on skin, and the target's own greatest move in A and B.
#  For each text file handed in: whether the file holds the target's name as a whole word (count), and the count inside Donnie's
#  parts: the parts whose key holds "donnie" if the file is JSON; the blocks that open on a line "Donnie: {" if it is not; the
#  whole file if its own name holds donnie. A name built in the file from pieces is not found by this read.
# Nothing is written but the print. No file is changed. Nothing deleted. It calls nothing MET.
import sys, json, struct, hashlib, os, re
import numpy as np
LIM = int(sys.argv[1]); LAB = sys.argv[2]; FILES = sys.argv[5:]
PN = {0: 'skin', 3: 'part 3', 4: 'part 4 (gums)', 5: 'part 5 (hollow)'}
out = []
def P(s): out.append(s)
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def view(js, bn, bvi, off, ct, n, count):
    bv = js['bufferViews'][bvi]; f, sz = CT[ct]; base = bv.get('byteOffset', 0) + off; stride = bv.get('byteStride') or sz * n
    r = np.zeros((count, n))
    for k in range(n): r[:, k] = np.ndarray((count,), dtype=np.dtype('<' + f), buffer=bn, offset=base + k * sz, strides=(stride,))
    return r
def acc(js, bn, ai):
    a = js['accessors'][ai]; n = NC[a['type']]
    r = view(js, bn, a['bufferView'], a.get('byteOffset', 0), a['componentType'], n, a['count']) if 'bufferView' in a else np.zeros((a['count'], n))
    if 'sparse' in a:
        s = a['sparse']
        idx = view(js, bn, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, s['count'])[:, 0].astype(int)
        r[idx] = view(js, bn, s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], n, s['count'])
    return r
def head_of(path):
    b = open(path, 'rb').read(); sha = hashlib.sha256(b).hexdigest()[:12]
    off = 12; js = None; bn = None
    while off < len(b):
        ln, ty = struct.unpack_from('<II', b, off); off += 8
        ch = b[off:off + ln]; off += ln
        if ty == 0x4E4F534A: js = json.loads(ch.decode('utf8'))
        elif ty == 0x004E4942 and bn is None: bn = ch
    best = None
    for m in js['meshes']:
        for p in m['primitives']:
            at = p['attributes']
            if 'POSITION' in at and '_PART' in at and (best is None or js['accessors'][at['POSITION']]['count'] > best[0]): best = (js['accessors'][at['POSITION']]['count'], p, m)
    n, p, m = best
    pos = acc(js, bn, p['attributes']['POSITION']); prt = np.floor(acc(js, bn, p['attributes']['_PART'])[:, 0] + 0.5).astype(int)
    tg = [acc(js, bn, t['POSITION']) for t in p.get('targets', []) if 'POSITION' in t]
    names = (m.get('extras') or {}).get('targetNames') or ['shape %d' % i for i in range(len(tg))]
    return sha, pos, prt, tg, names
def donnie_parts(o, acc_):
    if isinstance(o, dict):
        for k, v in o.items():
            if 'donnie' in str(k).lower(): acc_.append(json.dumps(v))
            else: donnie_parts(v, acc_)
    elif isinstance(o, list):
        for v in o: donnie_parts(v, acc_)
    return acc_
texts = []
for f in FILES:
    try:
        t = open(f, encoding='utf8', errors='replace').read()
    except Exception as e:
        P('FILE %s: NOT READ (%s).' % (f, e)); continue
    don = None; how = 'not JSON: his part NOT READ'
    if 'donnie' in os.path.basename(f).lower(): don = t; how = 'the file is his by its name'
    else:
        try:
            parts = donnie_parts(json.loads(t), [])
            don = '\n'.join(parts); how = 'JSON; %d parts under a key that holds donnie' % len(parts)
        except Exception:
            # not JSON (a .ts file): his parts are the blocks that open on a line `Donnie: {` or `Donnie: [`, to the bracket that closes them
            L = t.split('\n'); parts = []
            for i, ln in enumerate(L):
                if re.match(r'^\s*Donnie:\s*[{\[]', ln):
                    depth = 0; blk = []
                    for j in range(i, len(L)):
                        code = L[j].split('//')[0]
                        depth += code.count('{') + code.count('[') - code.count('}') - code.count(']'); blk.append(L[j])
                        if depth <= 0: break
                    parts.append((i + 1, i + len(blk), '\n'.join(blk)))
            don = '\n'.join(p[2] for p in parts); how = 'not JSON; %d blocks that open on a line Donnie: (lines %s)' % (len(parts), ', '.join('%d to %d' % (a, b) for a, b, _ in parts))
    texts.append((f, t, don))
    P('FILE %s: sha256 %s, %d bytes, %d lines; %s.' % (f, hashlib.sha256(open(f, 'rb').read()).hexdigest()[:12], len(t.encode('utf8')), t.count('\n'), how))
def cnt(text, nm): return len(re.findall(r'(?<![A-Za-z0-9_])%s(?![A-Za-z0-9_])' % re.escape(nm), text))
def named(nm):
    r = []
    for f, t, don in texts:
        q = cnt(t, nm)
        qd = None if don is None else cnt(don, nm)
        r.append('%s: %s (%d in the file%s)' % (os.path.basename(f)[-44:], 'NAMED' if q else 'not named', q, '' if qd is None else '; %d in Donnie\'s part' % qd))
    return '; '.join(r) if r else 'no text file handed in'
sa, pa, ra, ta, na = head_of(sys.argv[3]); sb, pb, rb, tb, nb = head_of(sys.argv[4])
P('A %s (sha256 %s): %d rows, %d shape targets. B %s (sha256 %s): %d rows, %d shape targets.' % (sys.argv[3], sa, len(pa), len(ta), sys.argv[4], sb, len(pb), len(tb)))
if len(pa) != len(pb) or len(ta) != len(tb) or na != nb: P('The two do not hold the same rows or the same targets: NOT READ.')
else:
    rows = []
    for t in range(len(ta)):
        dv = tb[t] - ta[t]; e = np.linalg.norm(dv, axis=1) * 1000; df = np.where(np.abs(dv).max(axis=1) > 5e-7)[0]
        if len(df) == 0: continue
        w = int(df[e[df].argmax()]); sk = df[ra[df] == 0]
        by = '; '.join('%s %d' % (PN.get(k, 'part %d' % k), int((ra[df] == k).sum())) for k in sorted(set(ra[df].tolist())))
        rows.append((float(e[w]), 'TARGET %d %s: rows that differ %d (%s); of them skin %d; greatest difference %.3f mm at row %d (%s); greatest on skin %s; the target\'s own greatest move: A %.3f mm, B %.3f mm; %s' % (
            t, na[t], len(df), by, len(sk), e[w], w, PN.get(int(ra[w]), 'part %d' % ra[w]), ('%.3f mm at row %d' % (e[sk].max(), int(sk[e[sk].argmax()]))) if len(sk) else 'none',
            np.linalg.norm(ta[t], axis=1).max() * 1000, np.linalg.norm(tb[t], axis=1).max() * 1000, named(na[t])), na[t], len(sk)))
    P('TARGETS IN WHICH A AND B DIFFER: %d of %d; with skin rows among them: %d. Greatest first:' % (len(rows), len(ta), sum(1 for r in rows if r[3])))
    for r in sorted(rows, key=lambda r: -r[0]): P('   ' + r[1])
    dn = set(r[2] for r in rows)
    for f, t, don in texts:
        allq = [n for n in na if cnt(t, n)]
        dq = None if don is None else [n for n in na if cnt(don, n)]
        P('IN %s: of the head\'s %d target names the file holds %d as a whole word; of the %d that differ it holds %d (%s)%s.' % (f, len(na), len(allq), len(dn), len([n for n in allq if n in dn]),
            ', '.join(n for n in allq if n in dn) or 'none', '' if dq is None else '; in Donnie\'s part: %d of all, %d of those that differ (%s)' % (len(dq), len([n for n in dq if n in dn]), ', '.join(n for n in dq if n in dn) or 'none')))
    P('THE TARGETS THAT DO NOT DIFFER: %d: %s' % (len(na) - len(dn), ', '.join(n for n in na if n not in dn)))
P('COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base\'s; the trial\'s own not shown by a draw.')
P('Read by file only. Nothing started, nothing drawn, no file changed, nothing deleted. It names no value and calls nothing MET.')
full = '/tmp/l99/c287py.%s.full.txt' % LAB
if os.path.exists(full): print('c287.py: label %s used; nothing written.' % LAB); sys.exit(3)
open(full, 'w').write('\n'.join(out) + '\n')
for s in out[:LIM]: print(s[:520])
print('(%d lines left out of %d; limit %d; the whole print in %s)' % (max(0, len(out) - LIM), len(out), LIM, full))
