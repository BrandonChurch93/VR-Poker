"""SCRATCH t2_parts.py (B5905 (3), a record, no bar): each teeth draw's own bytes in the standing pair and in the one-draw pair.
A draw's bytes: the byte length of every buffer view its first primitive reads (attributes, indices, shape targets), each view counted once.  python3 t2_parts.py <dir with two.*.glb and one.*.glb>"""
import json, struct, sys, os
def load(p):
    b = open(p, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), len(b)
def draw(g, name):
    for nd in g['nodes']:
        if nd.get('name') == name and 'mesh' in nd:
            pr = g['meshes'][nd['mesh']]['primitives'][0]; accs = list(pr['attributes'].values()) + [pr['indices']] + [a for t in pr.get('targets', []) for a in t.values()]
            views = set()
            for a in accs:
                A = g['accessors'][a]
                if 'bufferView' in A: views.add(A['bufferView'])
                if 'sparse' in A: views.add(A['sparse']['indices']['bufferView']); views.add(A['sparse']['values']['bufferView'])
            return {'points': g['accessors'][pr['attributes']['POSITION']]['count'], 'triangles': g['accessors'][pr['indices']]['count'] // 3, 'targets': len(pr.get('targets', [])), 'bytes': sum(g['bufferViews'][v]['byteLength'] for v in views), 'attrs': sorted(pr['attributes'])}
    return None
D = sys.argv[1]
for tier in ('rough', 'film'):
    g2, n2 = load(os.path.join(D, 'two.%s.glb' % tier)); g1, n1 = load(os.path.join(D, 'one.%s.glb' % tier))
    u, l, t = draw(g2, 'teeth_upper'), draw(g2, 'teeth_lower'), draw(g1, 'teeth')
    print('%s: standing file %s B, one-draw file %s B (plus %s)' % (tier, f'{n2:,}', f'{n1:,}', f'{n1 - n2:,}'))
    for nm, d in (('teeth_upper (standing)', u), ('teeth_lower (standing)', l), ('teeth (one draw)', t)):
        print('   %s: %s B in its buffer views, %d points, %d triangles, %d shapes, attributes %s' % (nm, f"{d['bytes']:,}", d['points'], d['triangles'], d['targets'], ' '.join(d['attrs'])))
    print('   the one draw less the two: %s B, %d points, %d triangles' % (f"{t['bytes'] - u['bytes'] - l['bytes']:,}", t['points'] - u['points'] - l['points'], t['triangles'] - u['triangles'] - l['triangles']))
    print('   draws (nodes with a mesh): standing %d, one-draw %d; accessors %d and %d; buffer views %d and %d' % (sum(1 for n in g2['nodes'] if 'mesh' in n), sum(1 for n in g1['nodes'] if 'mesh' in n), len(g2['accessors']), len(g1['accessors']), len(g2['bufferViews']), len(g1['bufferViews'])))
