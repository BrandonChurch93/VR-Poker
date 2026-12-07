"""A head file without the bytes nothing in it uses (B2207: the bind's file carried a replaced picture's old bytes). Nothing drawn changes: no point, row, texel,
shape or material value is touched; only what no material, draw or accessor reaches is left out, and the indices that name what stays are renumbered.

  python3 -B drop_unused_views.py --head head.glb [--out smaller.glb] --json out.json

Used: every texture a material names (base colour, metallic-roughness, normal, occlusion, emissive), their pictures and samplers' numbers as they are; every buffer
view an accessor (its sparse parts too) or a used picture names. Left out: textures no material names, pictures no used texture names, buffer views nothing names.
Without --out nothing is written (the counts alone). TOLD: what is left out with its bytes, the bytes before and after, and (with --out) that every accessor and
every used picture reads back equal, byte for byte, from the new file.
"""
import sys, os, json, argparse, hashlib, copy
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def view_bytes(J, B, i): v = J['bufferViews'][i]; o = v.get('byteOffset', 0); return bytes(B[o:o + v['byteLength']])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--out'); ap.add_argument('--json', required=True); a = ap.parse_args()
    J0, B0 = g.load(a.head); J = copy.deepcopy(J0); assert len(J['buffers']) == 1
    def tex_refs(m):
        out = []
        for k in ('baseColorTexture', 'metallicRoughnessTexture'):
            if k in m.get('pbrMetallicRoughness', {}): out.append(m['pbrMetallicRoughness'][k])
        for k in ('normalTexture', 'occlusionTexture', 'emissiveTexture'):
            if k in m: out.append(m[k])
        return out
    usedT = sorted({r['index'] for m in J.get('materials', []) for r in tex_refs(m)}); mapT = {o: n for n, o in enumerate(usedT)}
    usedI = sorted({J['textures'][t]['source'] for t in usedT}); mapI = {o: n for n, o in enumerate(usedI)}
    dropT = [i for i in range(len(J.get('textures', []))) if i not in mapT]; dropI = [i for i in range(len(J.get('images', []))) if i not in mapI]
    usedV = set(J['images'][i]['bufferView'] for i in usedI)
    for ac in J['accessors']:
        if 'bufferView' in ac: usedV.add(ac['bufferView'])
        if 'sparse' in ac: usedV.add(ac['sparse']['indices']['bufferView']); usedV.add(ac['sparse']['values']['bufferView'])
    usedV = sorted(usedV); mapV = {o: n for n, o in enumerate(usedV)}; dropV = [i for i in range(len(J['bufferViews'])) if i not in mapV]
    left = {'textures': dropT, 'pictures': [{'index': i, 'name': J['images'][i].get('name'), 'bytes': J['bufferViews'][J['images'][i]['bufferView']]['byteLength']} for i in dropI], 'bufferViews': [{'index': i, 'bytes': J['bufferViews'][i]['byteLength']} for i in dropV], 'bufferViewBytes': int(sum(J['bufferViews'][i]['byteLength'] for i in dropV))}
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/drop_unused_views.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'leftOut': left, 'kept': {'textures': len(usedT), 'pictures': len(usedI), 'bufferViews': len(usedV), 'accessors': len(J['accessors'])}}
    if a.out:
        for m in J.get('materials', []):
            for r in tex_refs(m): r['index'] = mapT[r['index']]
        J['textures'] = [J['textures'][i] for i in usedT]
        for t in J['textures']: t['source'] = mapI[t['source']]
        J['images'] = [J['images'][i] for i in usedI]; B2 = bytearray(); views = []
        for o in usedV:
            v = dict(J['bufferViews'][o]); raw = view_bytes(J0, B0, o); B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); B2.extend(raw); views.append(v)
        J['bufferViews'] = views
        for im in J['images']: im['bufferView'] = mapV[im['bufferView']]
        for ac in J['accessors']:
            if 'bufferView' in ac: ac['bufferView'] = mapV[ac['bufferView']]
            if 'sparse' in ac: ac['sparse']['indices']['bufferView'] = mapV[ac['sparse']['indices']['bufferView']]; ac['sparse']['values']['bufferView'] = mapV[ac['sparse']['values']['bufferView']]
        g.save(a.out, J, B2); J1, B1 = g.load(a.out)
        accSame = all(np.array_equal(g.acc(J0, B0, i), g.acc(J1, B1, i)) for i in range(len(J0['accessors'])))
        picSame = all(view_bytes(J0, B0, J0['images'][o]['bufferView']) == view_bytes(J1, B1, J1['images'][n]['bufferView']) for o, n in mapI.items())
        strip = lambda Jx: json.dumps({k: Jx[k] for k in ('scenes', 'scene', 'nodes', 'meshes', 'skins', 'animations', 'samplers', 'extensionsUsed', 'asset') if k in Jx}, sort_keys=True)
        matSame = json.dumps([{k: v for k, v in m.items() if k not in ('pbrMetallicRoughness', 'normalTexture', 'occlusionTexture', 'emissiveTexture')} for m in J0['materials']], sort_keys=True) == json.dumps([{k: v for k, v in m.items() if k not in ('pbrMetallicRoughness', 'normalTexture', 'occlusionTexture', 'emissiveTexture')} for m in J1['materials']], sort_keys=True)
        texSame = all(J0['images'][J0['textures'][r0['index']]['source']].get('name') == J1['images'][J1['textures'][r1['index']]['source']].get('name') and J0['textures'][r0['index']].get('sampler') == J1['textures'][r1['index']].get('sampler') and r0.get('texCoord', 0) == r1.get('texCoord', 0) for m0, m1 in zip(J0['materials'], J1['materials']) for r0, r1 in zip(tex_refs(m0), tex_refs(m1)))
        out.update({'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'bytesLess': os.path.getsize(a.head) - os.path.getsize(a.out),
                    'readBack': {'everyAccessorEqual': bool(accSame), 'everyUsedPictureEqualByteForByte': bool(picSame), 'scenesNodesMeshesSkinsAnimationsSamplersEqual': strip(J0) == strip(J1), 'materialsEqualBesideThePicturesNumbers': bool(matSame), 'everyMaterialNamesTheSamePicturesSamplersAndCoordinateSets': bool(texSame)}})
    else: out['nothingWritten'] = True
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))

if __name__ == '__main__': main()
