#!/usr/bin/env python3
# c112k.py: a read at rest for B6406 (1)(b) and (4), no draw, nothing made, no file written.
# The kept logs of the film page: every /tmp/*/page_*.film.log (two levels, no deeper). For each: the head file its
# rows name ("on the trial head <path>"), row 7 as the log prints it, and, if that head file is still kept, its
# sha256's first 8 and the turn its teeth_upper draw's stored normals stand at from their flat ones (the best single
# turn of the stored onto the flat over all its triangles, weighed by area, with the axis' ear-to-ear part).
# So the paper can say whether any kept draw differs from the base in that turn. Prints one line a log.
import glob, hashlib, json, math, os, re, struct, sys
import numpy as np
CT = {5120: ('b', 1), 5121: ('B', 1), 5122: ('h', 2), 5123: ('H', 2), 5125: ('I', 4), 5126: ('f', 4)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def turn_of(path):
    raw = open(path, 'rb').read(); sha = hashlib.sha256(raw).hexdigest()[:8]
    n = struct.unpack_from('<I', raw, 12)[0]; J = json.loads(raw[20:20 + n]); BIN = raw[20 + n + 8:]
    def acc(i):
        a = J['accessors'][i]; nc = NC[a['type']]; c, sz = CT[a['componentType']]; v = J['bufferViews'][a['bufferView']]; st = v.get('byteStride') or sz * nc; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        if st == sz * nc: out = np.frombuffer(BIN, dtype='<' + c, count=a['count'] * nc, offset=o).reshape(a['count'], nc).astype(float)
        else: out = np.array([struct.unpack_from('<' + c * nc, BIN, o + k * st) for k in range(a['count'])], float)
        if a.get('normalized'): out = out / {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}[a['componentType']]
        return out
    nd = [x for x in J['nodes'] if x.get('name') == 'teeth_upper' and 'mesh' in x]
    if not nd: return sha, None
    p = J['meshes'][nd[0]['mesh']]['primitives'][0]; P = acc(p['attributes']['POSITION']); N = acc(p['attributes']['NORMAL']); F = acc(p['indices'])[:, 0].astype(int).reshape(-1, 3)
    fl = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); ar = np.linalg.norm(fl, axis=1) / 2; ok = ar > 1e-12; fl = fl[ok] / (2 * ar[ok])[:, None]
    s = N[F[ok]].sum(1); s = s / np.linalg.norm(s, axis=1)[:, None]; w = ar[ok]
    H = (s * w[:, None]).T @ fl; U, _, Vt = np.linalg.svd(H); d = np.sign(np.linalg.det(Vt.T @ U.T)); Rb = Vt.T @ np.diag([1, 1, d]) @ U.T
    an = math.degrees(math.acos(max(-1, min(1, (np.trace(Rb) - 1) / 2)))); ax = np.array([Rb[2, 1] - Rb[1, 2], Rb[0, 2] - Rb[2, 0], Rb[1, 0] - Rb[0, 1]]); ax = ax / (np.linalg.norm(ax) or 1.0)
    return sha, (an, float(ax[0]), len(F))
logs = sorted(glob.glob('/tmp/*/page_*.film.log') + glob.glob('/tmp/*/*/page_*.film.log'), key=os.path.getmtime)
print('kept logs of the film page under /tmp (two levels): %d' % len(logs))
seen = {}; turns = {}; rows = []
for lp in logs:
    t = open(lp, errors='replace').read()
    m = re.search(r'film teeth over lip on the trial head (\S+?):', t); head = m.group(1) if m else None
    m7 = re.search(r'the upper teeth over it ([\d.]+) against the copy\'s ([\d.]+)', t); r7 = m7.group(1) if m7 else 'no such line'
    if head and head not in seen: seen[head] = turn_of(head) if os.path.exists(head) else None
    v = seen.get(head) if head else None
    if v and v[1]: turns.setdefault(round(v[1][0], 1), []).append(os.path.basename(lp))
    rows.append('%s: head %s, %s; row 7 reads %s' % (lp.replace('/tmp/', ''), head or 'not named', 'no longer kept' if head and v is None else ('sha %s, no teeth_upper draw' % v[0] if v and not v[1] else ('sha %s, the turn %.1f degrees (axis\' ear-to-ear part %.2f, %d triangles)' % (v[0], v[1][0], v[1][1], v[1][2]) if v else 'unread')), r7))
for r in rows[-40:]: print(r)
if len(rows) > 40: print('(the %d older logs are left out of this print; they are in the counts below)' % (len(rows) - 40))
print('by the turn, logs whose head is still kept: ' + ('; '.join('%.1f degrees: %d logs' % (k, len(v)) for k, v in sorted(turns.items())) or 'none'))
print('logs whose head is no longer kept or not named: %d of %d' % (sum(1 for r in rows if 'no longer kept' in r or 'not named' in r), len(rows)))
print("COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. Not counted anew.")
