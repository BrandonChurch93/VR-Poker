# glbmats.py <file.glb>: the meshes of a GLB with their triangles and materials, and each material's texture and factors. Reads the file's JSON part only.
import json, struct, sys
f = open(sys.argv[1], 'rb').read()
n = struct.unpack('<I', f[12:16])[0]
j = json.loads(f[20:20+n])
acc = j.get('accessors', [])
mats = j.get('materials', [])
tex = j.get('textures', [])
img = j.get('images', [])
def texname(t):
    if t is None: return '-'
    s = tex[t['index']]
    src = s.get('source', (s.get('extensions') or {}).get('EXT_texture_webp', {}).get('source', (s.get('extensions') or {}).get('KHR_texture_basisu', {}).get('source')))
    return 'tex%d(img%s %s)' % (t['index'], src, (img[src].get('name') or img[src].get('uri') or img[src].get('mimeType')) if src is not None else '?')
print('materials:')
for i, m in enumerate(mats):
    p = m.get('pbrMetallicRoughness', {})
    print('  m%d %-28s base %s rough %s metal %s map %s mr %s normal %s alpha %s double %s ext %s' % (i, m.get('name'), [round(x, 3) for x in p.get('baseColorFactor', [1,1,1,1])], p.get('roughnessFactor', 1), p.get('metallicFactor', 1), texname(p.get('baseColorTexture')), texname(p.get('metallicRoughnessTexture')), texname(m.get('normalTexture')), m.get('alphaMode', 'OPAQUE'), m.get('doubleSided', False), sorted((m.get('extensions') or {}).keys())))
print('meshes:')
nodes = j.get('nodes', [])
for i, me in enumerate(j.get('meshes', [])):
    who = [nd.get('name') for nd in nodes if nd.get('mesh') == i]
    for pr in me['primitives']:
        tri = (acc[pr['indices']]['count'] if 'indices' in pr else acc[pr['attributes']['POSITION']]['count']) // 3
        print('  mesh %-26s nodes %-34s tri %6d material m%s attrs %s' % (me.get('name'), ','.join(map(str, who))[:34], tri, pr.get('material'), sorted(pr['attributes'].keys())))
