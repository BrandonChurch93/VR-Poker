"""A COUNTING COPY of a head: the colour texels under named rows painted flat, to see in a still which px those rows draw (B2102 (4), Vince). Never a look; bound nowhere.

  python3 -B rows_paint_copy.py --head head.glb --paint 'rows48.json:0,255,0' 'outside.txt:255,0,255' --out copy.glb [--json out.json]

Each --paint is a file of rows (a json with `rows`, or r,r,...) and a colour; later ones paint over earlier ones. Only texels of the colour picture whose middle lies
under a named row are written; no point, row, unwrapping or other picture changes (checked and told).
"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image, JpegImagePlugin
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
import ear_glbio as g
from hairline_island import raster

def rows_of(f):
    try: return [int(r) for r in json.load(open(f))['rows']]
    except Exception: return [int(x) for x in open(f).read().replace('\n', ',').split(',') if x.strip()]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--head', required=True); ap.add_argument('--paint', nargs='+', required=True); ap.add_argument('--out', required=True); ap.add_argument('--json'); a = ap.parse_args()
    J, B = g.load(a.head); mi, pr = g.mesh(J, B, 'head'); M = g.read_mesh(J, B, 'head'); T = M['T']; UV = M['UV']; V = J['bufferViews']
    raws = [bytes(B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]) for v in V]
    mat = J['materials'][pr['material']]; ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; im0 = Image.open(io.BytesIO(raws[J['images'][ci]['bufferView']]))
    jpg = im0.format == 'JPEG'; col = np.asarray(im0.convert('RGB')).copy(); S = col.shape[0]; told = []
    for p in a.paint:
        f, c = p.rsplit(':', 1); rows = rows_of(f); c = [int(x) for x in c.split(',')]; n = 0
        for r in rows:
            xs, ys, w = raster(UV[T[r]] * S); ok = (xs >= 0) & (xs < S) & (ys >= 0) & (ys < S); col[ys[ok], xs[ok]] = c; n += int(ok.sum())
        told.append({'rowsFile': os.path.basename(f), 'rows': len(rows), 'colour': c, 'texelsPainted': n})
    bio = io.BytesIO()
    if jpg: Image.fromarray(col).save(bio, 'JPEG', quality=95, subsampling=0)
    else: Image.fromarray(col).save(bio, 'PNG', optimize=True)
    raws[J['images'][ci]['bufferView']] = bio.getvalue(); B2 = bytearray()
    for v, raw in zip(V, raws):
        B2.extend(b'\x00' * ((-len(B2)) % 4)); v['byteOffset'] = len(B2); v['byteLength'] = len(raw); B2.extend(raw)
    g.save(a.out, J, B2); J2, B2_ = g.load(a.out); M2 = g.read_mesh(J2, B2_, 'head')
    out = {'tool': 'pipeline/look/bench/donnie_hair/tools/rows_paint_copy.py', 'head': os.path.basename(a.head), 'headSha256': hashlib.sha256(open(a.head, 'rb').read()).hexdigest(), 'paint': told, 'out': os.path.basename(a.out),
           'outSha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest(), 'outBytes': os.path.getsize(a.out), 'everyPointRowAndUnwrappingAsBefore': bool(np.array_equal(M2['P'], M['P']) and np.array_equal(M2['T'], M['T']) and np.array_equal(M2['UV'], M['UV'])),
           'colourPicture': 'JPEG, quality 95, no subsampling (a counting copy, not the picture\'s own tables)' if jpg else 'PNG'}
    if a.json: json.dump(out, open(a.json, 'w'), indent=1)
    print(json.dumps(out))

if __name__ == '__main__': main()
