"""read one of Brandon's Tripo head files: the mesh as arrays, the three pictures as files"""
import json, struct, sys, os
import numpy as np
def load(path, out):
    f = open(path, 'rb'); magic, ver, length = struct.unpack('<III', f.read(12))
    clen, ctype = struct.unpack('<II', f.read(8)); js = json.loads(f.read(clen))
    blen, btype = struct.unpack('<II', f.read(8)); bin0 = f.tell()
    def view(i):
        bv = js['bufferViews'][i]; return bin0 + bv.get('byteOffset', 0), bv['byteLength'], bv.get('byteStride')
    def acc(i):
        a = js['accessors'][i]; o, n, st = view(a['bufferView']); o += a.get('byteOffset', 0)
        dt = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}[a['componentType']]
        k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
        assert not st or st == np.dtype(dt).itemsize * k, st
        f.seek(o); return np.frombuffer(f.read(a['count'] * k * np.dtype(dt).itemsize), dt).reshape(a['count'], k)
    os.makedirs(out, exist_ok=True)
    info = dict(meshes=len(js['meshes']), nodes=js.get('nodes'), materials=js.get('materials'), images=[{k: v for k, v in im.items()} for im in js.get('images', [])],
                textures=js.get('textures'), samplers=js.get('samplers'), scenes=js.get('scenes'), asset=js.get('asset'), extensionsUsed=js.get('extensionsUsed'))
    prims = js['meshes'][0]['primitives']; assert len(js['meshes']) == 1 and len(prims) == 1
    p = prims[0]; info['primitive'] = p
    P = acc(p['attributes']['POSITION']); N = acc(p['attributes']['NORMAL']); UV = acc(p['attributes']['TEXCOORD_0']); I = acc(p['indices']).reshape(-1, 3).astype(np.uint32)
    np.save(out + '/P.npy', P); np.save(out + '/N.npy', N); np.save(out + '/UV.npy', UV); np.save(out + '/I.npy', I)
    for i, im in enumerate(js.get('images', [])):
        o, n, _ = view(im['bufferView']); f.seek(o); ext = {'image/jpeg': 'jpg', 'image/png': 'png'}[im['mimeType']]
        open(out + '/image%d.%s' % (i, ext), 'wb').write(f.read(n))
    info['box'] = [P.min(0).tolist(), P.max(0).tolist()]; info['points'] = len(P); info['triangles'] = len(I); info['uvBox'] = [UV.min(0).tolist(), UV.max(0).tolist()]
    json.dump(info, open(out + '/info.json', 'w'), indent=1); return info
if __name__ == '__main__':
    print(json.dumps(load(sys.argv[1], sys.argv[2]), indent=1)[:3500])
