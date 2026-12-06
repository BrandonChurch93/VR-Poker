"""The px that flicker in the hair over a clip of stills of a turning head (game_three_views.mjs, one still a frame).

A px FLICKERS at frame t when its luma (0.2126 r + 0.7152 g + 0.0722 b of the still's own 0..255 values, not made linear) at t is higher than at t-1 AND at t+1 by --by or more,
or lower than both by --by or more: it goes up and comes back, or down and back, inside three frames. It is counted only where the px is hair at t-1, t and t+1.
What is hair comes from a second clip of the SAME frames drawn from a MASK copy of the head (--mask: the head's colour picture black, the texels of its all-hair rows magenta,
drawn with --paint colour, no light), taken --inside px in from its outline, so the outline's own steps against the wall are left out. The same mask is used for every kind,
Brandon's file too (his hair is not the same surface: where his outline stands inside the built head's by more than --inside px, wall or skin is counted as his hair; UNKNOWN how many).
A turning head moves what is drawn on it across the px: a line passing over a px in one frame also counts. The count tells kinds apart at the same turn; it is not a count of faults.

  python3 -B clip_flicker.py --mask head.glb --out mask.glb [--json out.json]
  python3 -B clip_flicker.py --dir CLIP --kinds his,bound,trial --frames f00,f01,.. --maskKind mask [--by 8,16,32] [--inside 2] [--name '{kind}.rough.x1.rest.{frame}.png'] [--heat heat.jpg] [--json out.json]"""
import sys, os, io, json, argparse, hashlib
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'ears_tripo'))
ap = argparse.ArgumentParser(); ap.add_argument('--mask'); ap.add_argument('--out'); ap.add_argument('--json'); ap.add_argument('--dir'); ap.add_argument('--kinds'); ap.add_argument('--frames'); ap.add_argument('--maskKind', default='mask')
ap.add_argument('--wildOver', type=float, default=20000.0); ap.add_argument('--by', default='8,16,32'); ap.add_argument('--inside', type=int, default=2); ap.add_argument('--name', default='{kind}.rough.x1.rest.{frame}.png'); ap.add_argument('--heat'); ap.add_argument('--heatBy', type=float, default=16.0)
a = ap.parse_args(); TOOL = 'pipeline/look/bench/donnie_hair/tools/clip_flicker.py'
if a.mask:
    import ear_glbio as g
    from hair_normal_bake import cover
    J, B = g.load(a.mask); M = g.read_mesh(J, B, 'head'); T = M['T']; UV = M['UV']; part = M['part'].ravel(); mat = J['materials'][g.mesh(J, B, 'head')[1]['material']]
    ci = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]['source']; v = J['bufferViews'][J['images'][ci]['bufferView']]; S = Image.open(io.BytesIO(bytes(B[v['byteOffset']:v['byteOffset'] + v['byteLength']]))).size[0]
    hair = (part[T] == 6).all(1); uu = UV[T] * S; rowTexels = np.abs((uu[:, 1, 0] - uu[:, 0, 0]) * (uu[:, 2, 1] - uu[:, 0, 1]) - (uu[:, 2, 0] - uu[:, 0, 0]) * (uu[:, 1, 1] - uu[:, 0, 1])) / 2; wild = ~hair & (rowTexels > a.wildOver)      # rows that are not hair and whose unwrapping covers over --wildOver texels (a broken unwrapping, SEEN in Vince's film head: 38 rows across the whole picture) do not hide the hair's texels
    who, _ = cover(UV, T, np.where(hair)[0], S, slack=0.5); whoO, _ = cover(UV, T, np.where(~hair & ~wild)[0], S); pic = np.zeros((S, S, 3), np.uint8); sel = (who >= 0) & (whoO < 0); pic[sel] = (255, 0, 255)
    bio = io.BytesIO(); Image.fromarray(pic).save(bio, 'PNG', optimize=True); png = bio.getvalue(); B2 = bytearray(B) + b'\x00' * ((-len(B)) % 4); J['bufferViews'].append({'buffer': 0, 'byteOffset': len(B2), 'byteLength': len(png)}); B2.extend(png)
    J['images'][ci]['bufferView'] = len(J['bufferViews']) - 1; J['images'][ci]['mimeType'] = 'image/png'; g.save(a.out, J, B2)
    out = {'tool': TOOL, 'head': os.path.basename(a.mask), 'headSha256': hashlib.sha256(open(a.mask, 'rb').read()).hexdigest(), 'allHairRows': int(hair.sum()), 'rows': int(len(T)), 'picture': S, 'texelsMagenta': int(sel.sum()), 'rowsNotHairWhoseUnwrappingCoversOver': a.wildOver, 'thoseRowsLeftOut': [int(x) for x in np.where(wild)[0]], 'theirTexels_least_most': [round(float(rowTexels[wild].min()), 0), round(float(rowTexels[wild].max()), 0)] if wild.any() else None,
           'note': 'a texel is magenta when an all-hair row covers it (half a texel of slack) and no other row does; every other texel black. The copy is for drawing a mask only.', 'maskCopy': os.path.basename(a.out), 'maskCopySha256': hashlib.sha256(open(a.out, 'rb').read()).hexdigest()}
else:
    import scipy.ndimage as nd
    frames = a.frames.split(','); kinds = a.kinds.split(','); bys = [float(x) for x in a.by.split(',')]; f = lambda k, fr: os.path.join(a.dir, a.name.format(kind=k, frame=fr))
    luma = lambda p: np.asarray(Image.open(p).convert('RGB')).astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])
    def hairOf(p): m = np.asarray(Image.open(p).convert('RGB')).astype(int); h = (m[..., 0] - m[..., 1] > 60) & (m[..., 2] - m[..., 1] > 60); return nd.binary_erosion(h, iterations=a.inside) if a.inside else h
    H = np.stack([hairOf(f(a.maskKind, fr)) for fr in frames]); H3 = H[:-2] & H[1:-1] & H[2:]
    out = {'tool': TOOL, 'clip': a.dir, 'frames': len(frames), 'first': frames[0], 'last': frames[-1], 'stillPx': [int(H.shape[2]), int(H.shape[1])], 'pxInFromTheOutline': a.inside, 'hairPx_least_most_in_a_frame': [int(H.sum((1, 2)).min()), int(H.sum((1, 2)).max())],
           'hairPxTimesFramesCounted': int(H3.sum()), 'rule': 'luma at t above both t-1 and t+1 by N or more, or below both by N or more; hair at all three frames', 'kinds': {}}
    heats = []
    for k in kinds:
        L = np.stack([luma(f(k, fr)) for fr in frames]); up = np.minimum(L[1:-1] - L[:-2], L[1:-1] - L[2:]); dn = np.minimum(L[:-2] - L[1:-1], L[2:] - L[1:-1]); sw = np.maximum(up, dn); r = {}
        for by in bys: fl = (sw >= by) & H3; r['by%g' % by] = {'pxTimesFrames': int(fl.sum()), 'inAThousandHairPxTimesFrames': round(1000.0 * fl.sum() / max(H3.sum(), 1), 2), 'pxThatFlickerAtLeastOnce': int(fl.any(0).sum()), 'mostInOneFrame': int(fl.sum((1, 2)).max())}
        st = np.abs(L[1:] - L[:-1])[H[1:] & H[:-1]]; r['lumaStepFrameToFrameInTheHair_mean_p95'] = [round(float(st.mean()), 2), round(float(np.percentile(st, 95)), 2)]; r['firstStillSha256'] = hashlib.sha256(open(f(k, frames[0]), 'rb').read()).hexdigest()
        out['kinds'][k] = r; heats.append(((sw >= a.heatBy) & H3).sum(0))
    if a.heat:
        mx = max(int(h.max()) for h in heats) or 1; W = Image.new('RGB', (H.shape[2] * len(kinds), H.shape[1] * 2)); any_ = H.any(0)
        for i, k in enumerate(kinds):
            mid = np.asarray(Image.open(f(k, frames[len(frames) // 2])).convert('RGB')); W.paste(Image.fromarray(mid), (i * H.shape[2], 0))
            h = heats[i].astype(np.float64) / mx; p = np.zeros(h.shape + (3,), np.uint8); p[any_] = (40, 40, 40); p[..., 0] = np.maximum(p[..., 0], np.round(255 * np.clip(h * 2, 0, 1))); p[..., 1] = np.maximum(p[..., 1], np.round(255 * np.clip(h * 2 - 1, 0, 1))); W.paste(Image.fromarray(p), (i * H.shape[2], H.shape[1]))
        W.save(a.heat, quality=92); out['heat'] = {'file': os.path.basename(a.heat), 'by': a.heatBy, 'columns': kinds, 'top': 'the middle frame of each kind', 'bottom': 'grey: hair in any frame; red to yellow: the frames in which the px flickers, yellow = %d' % mx}
print(json.dumps(out, indent=1))
if a.json: json.dump(out, open(a.json, 'w'), indent=1)
