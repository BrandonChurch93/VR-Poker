# glb_pics.py GLB OUTDIR: writes the pictures held in a .glb to OUTDIR (a copy, in /tmp) and prints each material's pictures. A read by file.
import json, struct, sys, os
b = open(sys.argv[1], 'rb').read(); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
assert b[:4] == b'glTF'; n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; m = struct.unpack('<I', b[o:o + 4])[0]; bin_ = b[o + 8:o + 8 + m]
for i, im in enumerate(j.get('images', [])):
    bv = j['bufferViews'][im['bufferView']]; d = bin_[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    name = '%02d_%s.%s' % (i, im.get('name', 'pic'), im.get('mimeType', 'image/png').split('/')[-1]); open(os.path.join(out, name), 'wb').write(d); print('picture', i, name, len(d), 'bytes')
for mt in j.get('materials', []):
    def t(x): return None if x is None else j['images'][j['textures'][x['index']]['source']].get('name')
    p = mt.get('pbrMetallicRoughness', {})
    print('material', mt.get('name'), '| colour', t(p.get('baseColorTexture')), '| bend', t(mt.get('normalTexture')), '| orm', t(p.get('metallicRoughnessTexture')), '| shade', t(mt.get('occlusionTexture')), '| ext', list(mt.get('extensions', {}).keys()))
for me in j.get('meshes', []):
    print('mesh', me.get('name'), [ (j['materials'][p['material']].get('name') if 'material' in p else None) for p in me['primitives']])
