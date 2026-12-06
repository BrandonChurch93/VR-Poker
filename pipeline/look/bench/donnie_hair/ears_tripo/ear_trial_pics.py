"""A TRIAL COPY of a head file that already holds an ear piece, with the piece's uv, normals and the changed texels of its tile written in.

    python3 -B ear_trial_pics.py <trial head.glb (ear_trial_copy.py's)> <piece's first point in the head mesh> <ears .npz with the new uv / no>
        <tile stem as bound, e.g. /x/sal_ears.film> <tile stem new> <out.glb> [--tileAt 0,1536 (px in the head's colour picture)] [--quality 95]

uv of the head's picture = (u, v) of the tile scaled and moved to the tile's place (found from the file itself: the fit of the piece's uv there to the
.npz's). The colour picture takes the changed texels as they are, the normal picture their 2 x 2 mean, the third picture their 4 x 4 mean (the ratios
the bound file's pictures stand in: read off their sizes). A texel the new tile leaves blank (alpha 0) is not written: the head keeps its own fill there.
The two JPEGs are written again whole, so EVERY px of them goes through one more JPEG pass
and the old pictures' bytes stay in the file as dead weight: this file is for looking and measuring, its bytes are not the bound file's.
"""
import sys, os, io, json, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ear_glbio as g
src, n0, earsp, was, now, dst = sys.argv[1:7]; a = sys.argv[7:]; arg = dict(zip(a[0::2], a[1::2])); n0 = int(n0); q = int(arg.get('--quality', 95))
J, B = g.load(src); mi, pr = g.mesh(J, B, 'head'); at = pr['attributes']; E = np.load(earsp, allow_pickle=True); ne = len(E['co']); UV = g.acc(J, B, at['TEXCOORD_0']).copy(); N = g.acc(J, B, at['NORMAL']).copy()
mat = J['materials'][pr['material']]; ti = dict(colour=mat['pbrMetallicRoughness']['baseColorTexture']['index'], normal=mat['normalTexture']['index'], rough=mat['pbrMetallicRoughness']['metallicRoughnessTexture']['index'])
def img(i):
    bv = J['bufferViews'][J['images'][i]['bufferView']]; o = bv.get('byteOffset', 0); return Image.open(io.BytesIO(bytes(B[o:o + bv['byteLength']])))
old = {k: np.asarray(Image.open(was + '.%s.png' % k)) for k in ti}; new = {k: np.asarray(Image.open(now + '.%s.png' % k)) for k in ti}; TH, TW = old['colour'].shape[:2]
ims = {k: img(J['textures'][ti[k]]['source']) for k in ti}; W0, H0 = ims['colour'].size; x0, y0 = [int(v) for v in arg.get('--tileAt', '0,%d' % (H0 - TH)).split(',')]
Bq = np.load(arg['--bound'], allow_pickle=True)['uv'].astype(np.float64) if arg.get('--bound') else None
sc = np.array([TW / W0, TH / H0]); t0 = np.array([x0 / W0, y0 / H0]); fit = UV[n0:n0 + ne].astype(np.float64); said = dict(tool='ear_trial_pics.py', tileAtPx=[x0, y0], headPicturePx=[W0, H0], quality=q)
if Bq is not None: said['uvOfTheBoundPieceOffTheFit_most'] = float(np.abs(Bq * sc + t0 - fit).max()); assert said['uvOfTheBoundPieceOffTheFit_most'] < 1e-6, 'the tile is not where --tileAt says'
uvn = E['uv'].astype(np.float64) * sc + t0; chg = np.nonzero(np.abs(uvn - fit).max(1) > 1e-7)[0] if Bq is None else np.nonzero((E['uv'] != np.load(arg['--bound'], allow_pickle=True)['uv']).any(1))[0]; UV[n0 + chg] = uvn[chg]; said['uvChangedPoints'] = chg.tolist()
nb = np.load(arg['--bound'], allow_pickle=True)['no'] if arg.get('--bound') else None; nch = np.nonzero((E['no'] != nb).any(1))[0] if nb is not None else np.zeros(0, int); N[n0 + nch] = E['no'][nch]; said['normalChangedPoints'] = nch.tolist()
g.put(J, B, at['TEXCOORD_0'], UV); g.put(J, B, at['NORMAL'], N); said['pictures'] = {}
def box(x, k): h, w = x.shape[:2]; return x.reshape(h // k, k, w // k, k, -1).mean((1, 3))
for k in ti:
    im = ims[k]; mode = im.mode; A = np.asarray(im.convert('RGB')).copy(); r = W0 // im.size[0]; ch = (old[k][:, :, :3] != new[k][:, :, :3]).any(2) & (new[k][:, :, 3] > 0); chb = box(ch[:, :, None].astype(float), r)[:, :, 0] > 0; nb_ = np.clip(np.round(box(new[k][:, :, :3].astype(float), r)), 0, 255).astype(np.uint8)
    yy, xx = np.nonzero(chb); A[yy + y0 // r, xx + x0 // r] = nb_[yy, xx]; i = J['textures'][ti[k]]['source']; mime = J['images'][i]['mimeType']; buf = io.BytesIO()
    if mime == 'image/jpeg': Image.fromarray(A).save(buf, 'JPEG', quality=q, subsampling=0)
    else: Image.fromarray(A).save(buf, 'PNG', optimize=True)
    by = buf.getvalue(); B += b'\x00' * ((-len(B)) % 4); J['bufferViews'].append(dict(buffer=0, byteOffset=len(B), byteLength=len(by))); B += by; wasb = J['bufferViews'][J['images'][i]['bufferView']]['byteLength']; J['images'][i]['bufferView'] = len(J['bufferViews']) - 1
    said['pictures'][k] = dict(image=J['images'][i].get('name'), px=list(im.size), tileTexelsChanged=int(ch.sum()), picturePxWritten=int(chb.sum()), bytesWas=wasb, bytesNow=len(by))
g.save(dst, J, B); said['out'] = os.path.basename(dst); said['bytes'] = os.path.getsize(dst); print(json.dumps(said))
