#!/usr/bin/env python3
# c181.py <film.glb> [<film.glb> ...]  -- B6876 (1), part (a): a film file's own header, for a maker's name. Reads only.
# Called by c181.sh, which holds the print limit. Prints one short block per file. Meets nothing.
import sys, json, struct, hashlib
def cut(s, n=150): s = str(s); return s if len(s) <= n else s[:n] + ' ...(+%d letters)' % (len(s) - n)
for path in sys.argv[1:]:
    try:
        raw = open(path, 'rb').read()
    except Exception as e:
        print('HEADER %s: NOT READ (%s)' % (path, type(e).__name__)); continue
    jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl])
    print('HEADER %s: %d B, sha256 %s; JSON part %d B' % (path, len(raw), hashlib.sha256(raw).hexdigest()[:8], jl))
    print('   asset: %s' % cut(json.dumps(J.get('asset', {}), sort_keys=True)))
    print('   top keys: %s; extensionsUsed: %s; top extras keys: %s' % (cut(sorted(J.keys())), cut(J.get('extensionsUsed', [])), cut(sorted((J.get('extras') or {}).keys()))))
    sc = (J.get('scenes') or [{}])[0]
    print('   scene extras keys: %s; buffers: %d (uri: %s); images: %d; accessors: %d, of them with a name: %d' % (
        cut(sorted((sc.get('extras') or {}).keys())), len(J.get('buffers', [])), cut([b.get('uri') for b in J.get('buffers', [])], 60), len(J.get('images', [])),
        len(J.get('accessors', [])), sum(1 for a in J.get('accessors', []) if 'name' in a)))
    nds = [q for q in J.get('nodes', []) if q.get('name') == 'head' and 'mesh' in q]
    if not nds: print('   no node named head with a mesh'); continue
    nd = nds[0]; mesh = J['meshes'][nd['mesh']]; pp = mesh['primitives'][0]; tg = pp.get('targets', [])
    ex = mesh.get('extras') or {}
    print('   head node extras keys: %s; mesh name %s; mesh extras keys: %s (targetNames %d); primitive extras keys: %s' % (
        cut(sorted((nd.get('extras') or {}).keys())), mesh.get('name'), cut(sorted(ex.keys())), len(ex.get('targetNames', [])), cut(sorted((pp.get('extras') or {}).keys()))))
    for k in sorted(ex.keys()):
        if k != 'targetNames': print('   mesh extras %s: %s' % (k, cut(json.dumps(ex[k]), 120)))
    wn = [k for k, t in enumerate(tg) if 'NORMAL' in t]
    print('   shapes %d; with a NORMAL step %d; with a TANGENT step %d; keys of the first shape: %s' % (len(tg), len(wn), sum(1 for t in tg if 'TANGENT' in t), cut(sorted(tg[0].keys())) if tg else 'none'))
    if wn:
        a = J['accessors'][tg[wn[0]]['NORMAL']]; b = J['accessors'][tg[wn[0]]['POSITION']] if 'POSITION' in tg[wn[0]] else {}
        print('   the first NORMAL step\'s accessor: keys %s; type %s; count %s; sparse %s. Its POSITION step\'s: keys %s; sparse %s' % (
            cut(sorted(a.keys())), a.get('componentType'), a.get('count'), 'yes' if 'sparse' in a else 'no', cut(sorted(b.keys())), 'yes' if 'sparse' in b else 'no'))
        sp = sum(1 for k in wn if 'sparse' in J['accessors'][tg[k]['NORMAL']]); nb = sum(1 for k in wn if 'bufferView' not in J['accessors'][tg[k]['NORMAL']])
        print('   NORMAL steps kept sparse: %d of %d; with no bytes of their own: %d' % (sp, len(wn), nb))
