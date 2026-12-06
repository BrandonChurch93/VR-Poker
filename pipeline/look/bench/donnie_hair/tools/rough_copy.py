"""A measuring copy of a head file with one material's roughness factor changed in the file's JSON and nothing else (B1800 (2)). Not a candidate.

  python3 -B rough_copy.py --head head.glb [--material donnie_clay_face] [--roughness 0.86 --out copy.glb] [--json out.json]

Without --roughness it only tells: the file's draws (meshes and their primitives), which material each uses, each material's roughness factor and pictures,
and, for the draw "head", how many triangles are hair by _PART (all three points _PART 6), mixed, or other: that is, whether the hair's triangles are a
primitive of their own or share the skin's.
With --roughness: the copy's JSON chunk differs in that one number (and the chunk's padding and lengths); the binary chunk is carried byte for byte
(its sha256 is told for both files).
"""
import sys, os, json, struct, argparse, hashlib
import numpy as np

def load(p):
    b = open(p, 'rb').read(); n, _ = struct.unpack('<II', b[12:20]); J = json.loads(b[20:20 + n]); m, _ = struct.unpack('<II', b[20 + n:28 + n]); return J, b[28 + n:28 + n + m]

def save(p, J, B):
    s = json.dumps(J, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
    open(p, 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(s) + len(B)) + struct.pack('<II', len(s), 0x4E4F534A) + s + struct.pack('<II', len(B), 0x004E4942) + B)

def acc(J, B, i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[a['type']]
    o = v.get('byteOffset', 0) + a.get('byteOffset', 0); st = v.get('byteStride') or np.dtype(t).itemsize * k
    raw = np.frombuffer(B, np.uint8, st * (a['count'] - 1) + np.dtype(t).itemsize * k, o)
    return np.lib.stride_tricks.as_strided(raw, (a['count'], np.dtype(t).itemsize * k), (st, 1)).copy().view(t).reshape(a['count'], k)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--roughness', type=float); ap.add_argument('--out'); ap.add_argument('--json'); a = ap.parse_args()
    J, B = load(a.head); out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rough_copy.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'binSha256': hashlib.sha256(B).hexdigest()}
    out['materials'] = [{'name': m.get('name'), 'roughnessFactor': m.get('pbrMetallicRoughness', {}).get('roughnessFactor', 1.0), 'metallicFactor': m.get('pbrMetallicRoughness', {}).get('metallicFactor', 1.0), 'colourPicture': 'baseColorTexture' in m.get('pbrMetallicRoughness', {}), 'roughnessPicture': 'metallicRoughnessTexture' in m.get('pbrMetallicRoughness', {}), 'normalPicture': 'normalTexture' in m} for m in J['materials']]
    out['draws'] = [{'mesh': m.get('name'), 'primitive': k, 'material': J['materials'][p['material']].get('name'), 'triangles': J['accessors'][p['indices']]['count'] // 3} for m in J['meshes'] for k, p in enumerate(m['primitives'])]; out['drawsInTheFile'] = len(out['draws'])
    out['pictures'] = [{'name': i.get('name'), 'bytes': J['bufferViews'][i['bufferView']]['byteLength']} for i in J.get('images', [])]
    for m in J['meshes']:
        if m.get('name') != 'head': continue
        for k, p in enumerate(m['primitives']):
            if '_PART' not in p['attributes']: continue
            part = acc(J, B, p['attributes']['_PART'])[:, 0].round().astype(int); tri = acc(J, B, p['indices'])[:, 0].reshape(-1, 3).astype(int); h = (part[tri] == 6).sum(1)
            out['hairInTheDrawHead'] = {'primitive': k, 'material': J['materials'][p['material']].get('name'), 'triangles': int(len(tri)), 'allPointsHair': int((h == 3).sum()), 'hairAndOtherPoints': int(((h > 0) & (h < 3)).sum()), 'noHairPoint': int((h == 0).sum()), 'primitivesOfTheDrawHead': len(m['primitives'])}
    if a.roughness is not None:
        if not a.out: sys.exit('--out is needed with --roughness')
        ms = [m for m in J['materials'] if m.get('name') == a.material]
        if len(ms) != 1: sys.exit('materials named %s: %d' % (a.material, len(ms)))
        was = ms[0].setdefault('pbrMetallicRoughness', {}).get('roughnessFactor', 1.0); ms[0]['pbrMetallicRoughness']['roughnessFactor'] = a.roughness; save(a.out, J, B)
        J2, B2 = load(a.out); J0, _ = load(a.head); [m['pbrMetallicRoughness'].__setitem__('roughnessFactor', was) for m in J2['materials'] if m.get('name') == a.material]
        out['copy'] = {'file': os.path.basename(a.out), 'sha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'bytes': os.path.getsize(a.out), 'material': a.material, 'roughnessWas': was, 'roughnessNow': a.roughness, 'binSha256': hashlib.sha256(B2).hexdigest(), 'binEqual': B2 == B, 'jsonEqualButForThatNumber': J2 == J0, 'standing': 'a measuring copy, not a candidate (B1800 (2))'}
    s = json.dumps(out, indent=1)
    if a.json: open(a.json, 'w').write(s)
    print(json.dumps({k: out[k] for k in out if k not in ('pictures',)})[:2500])

if __name__ == '__main__': main()
