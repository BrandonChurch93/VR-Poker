"""TRIAL (kind tr1): the strand lines through the ROUGHNESS picture alone, with no change to the page.
Takes a head that already carries the point row `_FLOW` (the across-strand distance c in metres, made by strand_flow_trial.py) and its tile, and writes a
trial copy in which (1) every point of `head` has second coordinates TEXCOORD_1: a hair point (c / tile width, 0.25), every other point (0.5, 0.75);
(2) the metallic-roughness picture is replaced by one of --side a side, read by coordinates 1 and repeating across: upper half = the strands' roughness
across one tile (1.0 in the valleys, falling to --crest on each strand's back, by the height the tile's slopes add up to), lower half = the skin's value
read from the present picture under the skin's points; (3) the material names texCoord 1 for it. Nothing is bound; the 1024 pictures are not touched.

  python3 -B strand_rough_trial.py --head tl1.glb --tile tl1.tile.json --out tr1.glb --json tr1.json [--crest 0.55] [--side 256]"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--tile', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json', required=True)
    ap.add_argument('--crest', type=float, default=0.55); ap.add_argument('--side', type=int, default=256); ap.add_argument('--hair', type=int, default=6)
    a = ap.parse_args(); J, B = g.load(a.head); M = g.read_mesh(J, B, 'head'); part = np.asarray(M['part']).ravel(); hair = part == a.hair; n = len(part)
    hi = [m['name'] for m in J['meshes']].index('head'); pr = J['meshes'][hi]['primitives'][0]; flow = np.asarray(g.acc(J, B, pr['attributes']['_FLOW'])).ravel().astype(np.float64)
    tile = json.load(open(a.tile)); slopes = np.asarray(tile['slopes'], float); tw = float(tile['tileM'])
    # the present roughness picture: its value under the hair's and the skin's points
    mat = J['materials'][pr['material']]; mr = mat['pbrMetallicRoughness']['metallicRoughnessTexture']; tex = J['textures'][mr['index']]; im = J['images'][tex['source']]
    bv = J['bufferViews'][im['bufferView']]; o = bv.get('byteOffset', 0); old = np.asarray(Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']]))).convert('RGB')); oh, ow = old.shape[:2]
    uv = np.asarray(M['UV'], float); px = np.clip((uv[:, 0] * ow).astype(int), 0, ow - 1); py = np.clip((uv[:, 1] * oh).astype(int), 0, oh - 1); gv = old[py, px, 1]
    def vals(m): u, c = np.unique(gv[m], return_counts=True); return {int(k): int(v) for k, v in zip(u, c)}
    skinV = int(np.bincount(gv[~hair]).argmax()); hairV = int(np.bincount(gv[hair]).argmax())
    # height across the tile from its slopes: each strand a round back between two valleys
    h = np.cumsum(slopes); h -= h.min(); sign = np.sign(slopes); val = np.where((np.roll(sign, 1) < 0) & (sign >= 0))[0]      # a valley: the slope turns from falling to rising
    hn = np.zeros_like(h); cuts = sorted(set(val.tolist())) or [0]
    for i, s in enumerate(cuts):
        e = cuts[(i + 1) % len(cuts)]; idx = np.arange(s, e if e > s else e + len(h)) % len(h); seg = h[idx]; base = min(seg[0], seg[-1]); top = seg.max()
        hn[idx] = np.clip((seg - base) / max(top - base, 1e-9), 0, 1)
    rough = (hairV / 255.0) - ((hairV / 255.0) - a.crest) * hn; S = a.side; row = np.interp((np.arange(S) + 0.5) / S * len(h), np.arange(len(h)) + 0.5, rough, period=len(h))
    pic = np.zeros((S, S, 3), np.uint8); pic[:S // 2, :, 1] = np.round(row * 255).astype(np.uint8)[None, :]; pic[S // 2:, :, 1] = skinV; pic[..., 0] = old[..., 0].flat[0]; pic[..., 2] = old[..., 2].flat[0]
    buf = io.BytesIO(); Image.fromarray(pic).save(buf, format='PNG', optimize=True); png = buf.getvalue()
    uv1 = np.zeros((n, 2), np.float32); uv1[:, 0] = 0.5; uv1[:, 1] = 0.75; uv1[hair, 0] = (flow[hair] / tw).astype(np.float32); uv1[hair, 1] = 0.25
    T = np.asarray(M['T']); mixed = int(((hair[T].any(1)) & (~hair[T].all(1))).sum())
    B2 = bytearray(B); B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': uv1.nbytes, 'target': 34962}); B2.extend(uv1.tobytes())
    J['accessors'].append({'bufferView': len(J['bufferViews']) - 1, 'componentType': 5126, 'count': n, 'type': 'VEC2', 'min': uv1.min(0).tolist(), 'max': uv1.max(0).tolist()}); pr['attributes']['TEXCOORD_1'] = len(J['accessors']) - 1
    B2 += b'\x00' * ((-len(B2)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(png)}); B2.extend(png)
    J['images'].append({'name': 'donnie_clay_face-roughness.strandtile.trial', 'mimeType': 'image/png', 'bufferView': len(J['bufferViews']) - 1})
    J['samplers'].append({'magFilter': 9729, 'minFilter': 9987, 'wrapS': 10497, 'wrapT': 33071}); J['textures'].append({'source': len(J['images']) - 1, 'sampler': len(J['samplers']) - 1})
    mat['pbrMetallicRoughness']['metallicRoughnessTexture'] = {'index': len(J['textures']) - 1, 'texCoord': 1}; g.save(a.out, J, B2)
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/strand_rough_trial.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'headBytes': os.path.getsize(a.head),
           'points': n, 'hairPoints': int(hair.sum()), 'rowsWithHairAndOtherPoints': mixed, 'presentPicture': {'side': [ow, oh], 'greenUnderHairPoints': vals(hair), 'greenUnderOtherPoints': vals(~hair), 'hairValueTaken': hairV, 'skinValueTaken': skinV},
           'tile': {'widthMm': tw * 1000, 'valleys': len(cuts), 'crestRoughness': a.crest, 'roughnessAcross_least_mean_most': [round(float(row.min()), 3), round(float(row.mean()), 3), round(float(row.max()), 3)]},
           'newPicture': {'side': S, 'pngBytes': len(png), 'oldPngBytesLeftInTheFile': bv['byteLength'], 'sampler': 'repeat across, clamped up and down', 'readBy': 'TEXCOORD_1'},
           'secondCoordinates': {'bytes_float32OnAllPoints': int(uv1.nbytes), 'bytes_reckoned_sparseOnTheHairAlone_uint16IndexAndFloat32x2': int(hair.sum()) * 10, 'uLeastMostOnHair': [round(float(uv1[hair, 0].min()), 3), round(float(uv1[hair, 0].max()), 3)]},
           'out': os.path.basename(a.out), 'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'bytesMore': os.path.getsize(a.out) - os.path.getsize(a.head)}
    json.dump(out, open(a.json, 'w'), indent=1); print(json.dumps(out))
if __name__ == '__main__': main()
