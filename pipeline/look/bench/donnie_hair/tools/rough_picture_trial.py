"""A trial on a COPY of a head (B1812 (3), Donnie): a roughness picture put on the head's own material, so that the hair and the skin of ONE draw take different
roughness. No draw, point, row or unwrapping changes; the colour and normal pictures are not touched. The output glb is a trial copy, not a bound file.

  python3 -B rough_picture_trial.py --head head.glb --picture rough.png --out trial.glb [--json out.json] [--material donnie_clay_face]

--picture: a PNG whose GREEN channel is the roughness as glTF reads it (0..255 for 0..1), e.g. one of rough_picture_cost.py's two-value pictures (hair texels one
value, all other texels the skin's). It goes into the file as one more image and one more texture (the colour picture's own sampler), named by the material's
`pbrMetallicRoughness.metallicRoughnessTexture`; the material's roughnessFactor is set to 1.0 (glTF multiplies the picture's green by the factor), its
metallicFactor is left as it is and must be 0 (the picture's blue would be the metalness otherwise).
Told: the picture's side, its green values and how many texels hold each, the bytes the file gains, the draws before and after, the bytes on the card
(side x side x 4, and with all smaller levels)."""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--picture', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); ap.add_argument('--material', default='donnie_clay_face'); ap.add_argument('--replace', action='store_true'); a = ap.parse_args()   # --replace (B1987 (4)): a material that has a roughness picture already takes the new one in its place; the old picture's bytes stay in the file unused (a trial copy's bytes only, said in the json)
    J, B = g.load(a.head); raw = open(a.picture, 'rb').read(); im = Image.open(io.BytesIO(raw)); px = np.asarray(im.convert('RGB')); assert raw[:8] == b'\x89PNG\r\n\x1a\n', 'the picture must be a PNG'
    mi = [i for i, m in enumerate(J['materials']) if m.get('name') == a.material]; assert len(mi) == 1, 'one material of that name is wanted, found %d' % len(mi); m = J['materials'][mi[0]]; pbr = m.setdefault('pbrMetallicRoughness', {})
    replaced = pbr.pop('metallicRoughnessTexture', None) if a.replace else None
    assert 'metallicRoughnessTexture' not in pbr, 'the material has a roughness picture already'; assert pbr.get('metallicFactor', 1.0) == 0, 'metallicFactor must be 0'
    draws = lambda: sum(len(x['primitives']) for x in J['meshes']); d0 = draws(); was = pbr.get('roughnessFactor', 1.0); vals, cnt = np.unique(px[..., 1], return_counts=True)
    B2 = bytearray(B) + b'\x00' * ((-len(B)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(raw)}); B2.extend(raw)
    J['images'].append({'bufferView': len(J['bufferViews']) - 1, 'mimeType': 'image/png', 'name': a.material + '-roughness.trial'})
    J['textures'].append({'source': len(J['images']) - 1, 'sampler': J['textures'][pbr['baseColorTexture']['index']].get('sampler')}); pbr['metallicRoughnessTexture'] = {'index': len(J['textures']) - 1}; pbr['roughnessFactor'] = 1.0
    g.save(a.out, J, B2); s = im.size[0] * im.size[1] * 4
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rough_picture_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head), 'material': a.material,
           'roughnessFactorWas': was, 'roughnessFactorNow': 1.0, 'metallicFactor': pbr.get('metallicFactor'), 'picture': {'file': os.path.basename(a.picture), 'sha256': hashlib.sha256(raw).hexdigest(), 'bytes': len(raw), 'side': list(im.size), 'mode': im.mode,
           'greenValues_roughness_texels': [[int(v), round(v / 255.0, 4), int(c)] for v, c in zip(vals, cnt)], 'red_least_most': [int(px[..., 0].min()), int(px[..., 0].max())], 'blue_least_most': [int(px[..., 2].min()), int(px[..., 2].max())]},
           'picturesInTheFile_before_after': [len(J['images']) - 1, len(J['images'])], 'draws_before_after': [d0, draws()], 'bytesOnTheCard_level0_rgba8': s, 'bytesOnTheCard_withAllLevels': int(sum((max(im.size[0] >> k, 1)) * (max(im.size[1] >> k, 1)) * 4 for k in range(int(np.log2(max(im.size))) + 1))),
           'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'bytesMore': os.path.getsize(a.out) - os.path.getsize(a.head)}
    print(json.dumps(out)[:900])
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)

if __name__ == '__main__': main()
