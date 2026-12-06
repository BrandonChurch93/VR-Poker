"""Brandon's file from its arrays (tripo_load.py: P, N, UV, I and his three pictures byte for byte), written as one glb that stands in a built
head's own frame in metres, for the game's page to draw under the head file's root node (tools/game_three_views.mjs --his).

  python3 -B his_arrays_glb.py --arrays /tmp/tripo/donnie --frames hair.on_head.frames.json --key donnie.rough --out /tmp/.../his.inframe.glb [--leastY 0.2]

Each point p goes to s R p + t of frames.json[key] (the head file's frame WITHOUT its root step, which the root node gives); normals are turned by R.
Triangles wholly under --leastY (his units; under the collar) are left out, as ear_seat.py leaves them out. The material is his own as info.json
has it (his colour, roughness-metal and normal pictures, byte for byte). The glb never goes into git."""
import sys, json, struct, argparse, hashlib, os
import numpy as np
ap = argparse.ArgumentParser(); ap.add_argument('--arrays', required=True); ap.add_argument('--frames', required=True); ap.add_argument('--key', required=True); ap.add_argument('--out', required=True); ap.add_argument('--leastY', type=float, default=0.2)
a = ap.parse_args(); W = a.arrays; F = json.load(open(a.frames))[a.key]; s = F['s']; R = np.array(F['R']); t = np.array(F['t'])
P = np.load(W + '/P.npy'); N = np.load(W + '/N.npy'); UV = np.load(W + '/UV.npy'); I = np.load(W + '/I.npy').astype(np.int64).reshape(-1, 3); all_tri = len(I)
I = I[(P[I][:, :, 1] > a.leastY).any(1)]; u, inv = np.unique(I.ravel(), return_inverse=True); I = inv.reshape(-1, 3).astype(np.uint32)
P = (s * (P[u].astype(np.float64) @ R.T) + t).astype(np.float32); N = (N[u].astype(np.float64) @ R.T); N = (N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12)).astype(np.float32); UV = UV[u].astype(np.float32)
info = json.load(open(W + '/info.json')); B = bytearray(); views = []
def view(raw, target=None):
    B.extend(b'\x00' * ((-len(B)) % 4)); v = {'buffer': 0, 'byteOffset': len(B), 'byteLength': len(raw)}
    if target: v['target'] = target
    B.extend(raw); views.append(v); return len(views) - 1
acc = [{'bufferView': view(P.tobytes(), 34962), 'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': P.min(0).tolist(), 'max': P.max(0).tolist()},
       {'bufferView': view(N.tobytes(), 34962), 'componentType': 5126, 'count': len(N), 'type': 'VEC3'},
       {'bufferView': view(UV.tobytes(), 34962), 'componentType': 5126, 'count': len(UV), 'type': 'VEC2'},
       {'bufferView': view(I.tobytes(), 34963), 'componentType': 5125, 'count': int(I.size), 'type': 'SCALAR'}]
pics = sorted(f for f in os.listdir(W) if f.startswith('image') and f[5].isdigit()); images = []
for k, im in enumerate(info['images']):
    f = [p for p in pics if p.startswith('image%d.' % k)][0]; images.append({'name': im.get('name'), 'mimeType': im['mimeType'], 'bufferView': view(open(W + '/' + f, 'rb').read())})
J = {'asset': {'version': '2.0', 'generator': 'his_arrays_glb.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'name': 'his_file_from_arrays', 'mesh': 0}],
     'meshes': [{'name': 'his', 'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}, 'indices': 3, 'material': 0}]}],
     'materials': info['materials'], 'textures': info.get('textures'), 'samplers': info.get('samplers'), 'images': images, 'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': 0}]}
J = {k: v for k, v in J.items() if v is not None}
B.extend(b'\x00' * ((-len(B)) % 4)); J['buffers'][0]['byteLength'] = len(B); js = json.dumps(J, separators=(',', ':')).encode(); js += b' ' * ((-len(js)) % 4)
open(a.out, 'wb').write(struct.pack('<III', 0x46546C67, 2, 20 + len(js) + 8 + len(B)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(B), 0x004E4942) + bytes(B))
print(json.dumps({'out': a.out, 'triangles': len(I), 'of': all_tri, 'points': len(P), 'bytes': os.path.getsize(a.out), 'key': a.key, 'pictures': pics, 'box_m': [P.min(0).round(4).tolist(), P.max(0).round(4).tolist()]}))
