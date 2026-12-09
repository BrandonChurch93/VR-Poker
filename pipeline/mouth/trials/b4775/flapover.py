#!/usr/bin/env python3
"""flapover.py <control.glb> <flap.glb> <trial.glb> <out.glb>: B4775 (3): the head's upper-lip flap replayed over a trial fit of Sal's rough.
<flap.glb> is the head's builder's file (the flap laid over <control.glb>); <trial.glb> is a fit that differs from <control.glb> in some accessors'
bytes only. The tool holds that the two sets of accessors that differ from the control do not meet, that the three files have the same accessors
(count, type, kind, length) and then writes <flap.glb> with the trial's bytes laid into the accessors the trial changed (and their min and max).
Nothing of the flap's own accessors is touched; no file is read but the three and none written but <out.glb>. Prints what it did."""
import sys, json, struct, hashlib
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return b, json.loads(b[20:20 + n]), b[20:20 + n], b[20 + n + 8:]
SZ = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def spans(g, i):
    """the byte ranges of the buffer an accessor reads: its own view if it has one, and a sparse accessor's indices and values"""
    a = g['accessors'][i]; r = []; w = NC[a['type']] * SZ[a['componentType']]
    def rng(view, off, nbytes):
        v = g['bufferViews'][view]; assert not v.get('byteStride'), f'accessor {i} is laid with a stride'
        o = v.get('byteOffset', 0) + off; return (o, o + nbytes)
    if 'bufferView' in a: r.append(rng(a['bufferView'], a.get('byteOffset', 0), a['count'] * w))
    if 'sparse' in a:
        sp = a['sparse']; r.append(rng(sp['indices']['bufferView'], sp['indices'].get('byteOffset', 0), sp['count'] * SZ[sp['indices']['componentType']]))
        r.append(rng(sp['values']['bufferView'], sp['values'].get('byteOffset', 0), sp['count'] * w))
    return r
def key(a): return (a['count'], a['type'], a['componentType'], 'bufferView' in a, a.get('sparse', {}).get('count'), a.get('sparse', {}).get('indices', {}).get('componentType'))
cb, cg, cj, cbin = load(sys.argv[1]); fb, fg, fj, fbin = load(sys.argv[2]); tb, tg, tj, tbin = load(sys.argv[3])
n = len(cg['accessors']); assert n == len(fg['accessors']) == len(tg['accessors'])
for i in range(n): assert key(cg['accessors'][i])[:3] == key(fg['accessors'][i])[:3] == key(tg['accessors'][i])[:3], i
by = lambda g, bn, i: (key(g['accessors'][i]), [bn[s:e] for s, e in spans(g, i)])
dflap = [i for i in range(n) if by(cg, cbin, i) != by(fg, fbin, i)]; dtrial = [i for i in range(n) if by(cg, cbin, i) != by(tg, tbin, i)]
assert not set(dflap) & set(dtrial), 'the flap and the trial change the same accessor'
strip = lambda g: json.dumps({**g, 'accessors': [{k: v for k, v in a.items() if k not in ('min', 'max')} for a in g['accessors']]}, sort_keys=True)
assert strip(cg) == strip(tg), "the trial's json differs from the control's in more than accessors' min and max"
out = bytearray(fbin)
for i in dtrial:
    assert key(fg['accessors'][i]) == key(tg['accessors'][i]), f'accessor {i} is laid otherwise in the flap\'s file than in the trial\'s'
    for (s, e), d in zip(spans(fg, i), by(tg, tbin, i)[1]): assert e - s == len(d); out[s:e] = d
    for k in ('min', 'max'):
        if k in tg['accessors'][i]: fg['accessors'][i][k] = tg['accessors'][i][k]
for sep in ((',', ':'), (', ', ': ')):                       # the json is written as the flap's file writes it, if that can be found
    if json.dumps(json.loads(fj), separators=sep).encode() == fj.rstrip(b' '): break
else: sep = (',', ':')
j = json.dumps(fg, separators=sep).encode(); j += b' ' * (-len(j) % 4); pad = b'\0' * (-len(out) % 4)
glb = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(j) + 8 + len(out) + len(pad)) + struct.pack('<I', len(j)) + b'JSON' + j + struct.pack('<I', len(out) + len(pad)) + b'BIN\0' + bytes(out) + pad
open(sys.argv[4], 'wb').write(glb)
print(f'the flap changed accessors {dflap} of the control; the trial changed {dtrial}; laid the trial\'s {dtrial} into the flap\'s file')
print(f'json written as the flap\'s: {len(j)} B against {len(fj)} B; out {len(glb)} B, sha256 {hashlib.sha256(glb).hexdigest()}; the flap\'s file {len(fb)} B')
