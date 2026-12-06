"""Trial (iv) of B1800 (3): the hair's triangles of a rough head file as a draw of their own, with a material entry of their own in the file's JSON.
The same pictures (0 new pictures, 0 new texels), the same points (0 new points); the hair's material has its own roughness.

  python3 -B hair_draw_trial.py --head head.glb --out trial.glb --roughness 0.86 [--name donnie_clay_hair] [--node hair] [--json out.json]

The form is the one Donnie's head's builder names (2:14 PM MT, Dec 6): a node and draw named "hair" beside "head", one primitive, no shapes, material
donnie_clay_hair (his film file is laid so). What is done:
- the hair's triangles: those of the draw "head" whose three points are all _PART 6. It stops if any triangle has hair and other points.
- it stops if any hair point moves in any shape of the head (the hair's draw carries no shapes; the greatest move is told).
- the index data of "head" is written again in the same bytes: the other triangles first, the hair's after; "head" keeps the first run, the new draw
  "hair" reads the second through an accessor of its own into the same view. The hair's draw reads the head's own point accessors (no point is copied).
- a material entry is added: a copy of the head's (same colour and normal pictures), named --name, with --roughness.
- the mesh "hair" carries extras castShadow false (on rough the game takes the head and the eyeballs out of the lamp's pass by their names; the name
  "hair" is not among them, so the file says it).
Read back from the written file: the triangles of "head" and "hair" together are the triangles of the head before (as point triples); every byte of
the binary chunk outside the index view is equal; draws before and after; bytes before and after. A trial copy; not a bound file.
"""
import sys, os, json, argparse, hashlib, copy
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'ears_tripo'))
import ear_glbio as G

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out', required=True); ap.add_argument('--roughness', type=float, required=True); ap.add_argument('--name', default='donnie_clay_hair'); ap.add_argument('--node', default='hair'); ap.add_argument('--json'); a = ap.parse_args()
    J, B = G.load(a.head); B0 = bytes(B)
    mi = [i for i, m in enumerate(J['meshes']) if m.get('name') == 'head'][0]; m = J['meshes'][mi]
    if len(m['primitives']) != 1: sys.exit('the draw head has %d primitives' % len(m['primitives']))
    p = m['primitives'][0]; ia = J['accessors'][p['indices']]; iv = J['bufferViews'][ia['bufferView']]
    if [i for i, x in enumerate(J['accessors']) if x.get('bufferView') == ia['bufferView']] != [p['indices']] or ia.get('byteOffset', 0) or ia['componentType'] != 5123: sys.exit('the index view is not the head\'s alone, or not 16 bit')
    if any(x.get('name') in (a.name,) for x in J['materials']) or any(x.get('name') == a.node for x in J['nodes']): sys.exit('the file already has that material or node')
    part = G.acc(J, B, p['attributes']['_PART'])[:, 0].round().astype(int); tri = G.acc(J, B, p['indices'])[:, 0].reshape(-1, 3).astype(np.int64); h = (part[tri] == 6).sum(1)
    if ((h > 0) & (h < 3)).any(): sys.exit('%d triangles have hair and other points' % int(((h > 0) & (h < 3)).sum()))
    hair = h == 3; hp = np.unique(tri[hair]); mv = 0.0
    for t in p.get('targets', []):
        d = G.acc(J, B, t['POSITION'])[hp]; mv = max(mv, float(np.abs(d).max()) if len(d) else 0.0)
    if mv > 0: sys.exit('a hair point moves in a shape by %.6f m' % mv)
    draws0 = sum(len(x['primitives']) for x in J['meshes'])
    new = np.concatenate([tri[~hair], tri[hair]]).astype('<u2').ravel(); off = iv.get('byteOffset', 0); assert new.nbytes == ia['count'] * 2
    B[off:off + new.nbytes] = new.tobytes(); ns, nh = int((~hair).sum()), int(hair.sum())
    ia['count'] = 3 * ns; J['accessors'].append({'bufferView': ia['bufferView'], 'byteOffset': 3 * ns * 2, 'componentType': 5123, 'count': 3 * nh, 'type': 'SCALAR'}); hi = len(J['accessors']) - 1
    mat = copy.deepcopy(J['materials'][p['material']]); was = mat['pbrMetallicRoughness'].get('roughnessFactor', 1.0); mat['name'] = a.name; mat['pbrMetallicRoughness']['roughnessFactor'] = a.roughness; J['materials'].append(mat)
    J['meshes'].append({'name': a.node, 'primitives': [{'attributes': dict(p['attributes']), 'indices': hi, 'material': len(J['materials']) - 1}], 'extras': {'castShadow': False}})
    hn = [i for i, x in enumerate(J['nodes']) if x.get('mesh') == mi][0]; node = {'name': a.node, 'mesh': len(J['meshes']) - 1}
    for k in ('translation', 'rotation', 'scale', 'matrix'):
        if k in J['nodes'][hn]: node[k] = J['nodes'][hn][k]
    J['nodes'].append(node); par = [x for x in J['nodes'] if hn in x.get('children', [])]
    if len(par) != 1: sys.exit('the head\'s node has %d parents' % len(par))
    par[0]['children'].append(len(J['nodes']) - 1); G.save(a.out, J, B)
    J2, B2 = G.load(a.out); B2 = bytes(B2); m2 = {x['name']: x for x in J2['meshes']}
    t2 = np.concatenate([G.acc(J2, B2, m2['head']['primitives'][0]['indices'])[:, 0].reshape(-1, 3), G.acc(J2, B2, m2[a.node]['primitives'][0]['indices'])[:, 0].reshape(-1, 3)]).astype(np.int64)
    key = lambda t: sorted(map(tuple, t.tolist())); same = key(t2) == key(tri)
    out_ = B0[:off] + B0[off + new.nbytes:]; out2 = B2[:off] + B2[off + new.nbytes:]; n = min(len(out_), len(out2))
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/hair_draw_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head),
           'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'bytesAdded': os.path.getsize(a.out) - os.path.getsize(a.head),
           'drawsBefore': draws0, 'drawsAfter': sum(len(x['primitives']) for x in J2['meshes']), 'trianglesOfHeadBefore': int(len(tri)), 'trianglesOfHeadAfter': ns, 'trianglesOfHair': nh, 'hairPoints': int(len(hp)), 'pointsAdded': 0,
           'picturesAdded': len(J2.get('images', [])) - len(J.get('images', [])) , 'greatestMoveOfAHairPointInAnyShapeM': mv, 'shapesOfHead': len(p.get('targets', [])), 'shapesOfHair': 0,
           'hairMaterial': {'name': a.name, 'roughness': a.roughness, 'headsRoughness': was, 'copyOf': J['materials'][p['material']]['name']}, 'hairMeshExtras': {'castShadow': False}, 'headMeshExtrasCastShadow': m.get('extras', {}).get('castShadow'),
           'readBack': {'trianglesOfHeadAndHairTogetherEqualTheHeadsBefore': bool(same), 'binaryOutsideTheIndexViewEqual': bool(out_[:n] == out2[:n]), 'binaryLengthBefore': len(B0), 'binaryLengthAfter': len(B2)}, 'standing': 'a trial copy, not a bound file'}
    if a.json: open(a.json, 'w').write(json.dumps(out, indent=1))
    print(json.dumps(out))

if __name__ == '__main__': main()
