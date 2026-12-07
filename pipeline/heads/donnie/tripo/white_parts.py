#!/usr/bin/env python3
"""white_parts.py: what makes the white of the eye stand darker than the skin under it, part by part (numpy, PIL; no render).

    python3 white_parts.py file --glb HEAD.glb [--report r.json]
    python3 white_parts.py make --glb HEAD.glb --out /tmp/TRIAL.glb --white 1,1,1 | --white-of r.json     (a counting copy, never a head file)
    python3 white_parts.py read --marked WB.png --named NAMED.png [--trial NAME=STILL.png ..] [--file r.json] [--report r.json]
                                [--skin-from 6 --skin-to 14]

WHY: B1919 (2) (b): both blind readers read the white grey-beige and darker than the skin under the eye (lum 111 to 124 against 169 to
189). The lead: say part by part what makes it dark, MEASURED, before any change.
  file   THE BASE COLOUR. The ball's white = its points that are neither pupil nor iris by pupil_mark.py's rule; their COLOR_0 (linear;
         the ball's material carries no picture and no factor), by ring (degrees from the ball's axis), and the mean over the rings from
         the iris's edge to 60 degrees, weighted by the triangles' area. The skin under the eye = the head's points 12 to 20 mm below
         the ball's middle, within 10 mm of it sideways, in front of the ball's middle: the face's picture at their UV (sRGB to linear)
         times their COLOR_0. Said: linear colour, linear lum (0.2126 R + 0.7152 G + 0.0722 B) and the same as an 8 bit sRGB value.
  make   a copy whose whites carry one linear colour (--white), or the skin-under-the-eye's own linear colour of a `file` report
         (--white-of): same ball, same place, same light, another base colour.
  read   on stills of one camera (ring_still.mjs, the seat's flags): MARKED is the whole-ball marked copy's still (pupil_mark.py mark
         --whole-ball: the white pure red); a white px is a red px of it (red over 150, green and blue under 60) joined through marked px to a pupil's or an iris's mark; the eyes are parted at
         the widest empty gap of columns. The skin under an eye: in each of its columns, the px --skin-from to --skin-to (6 to 14; at the seat's
         own lens, 70, the same band in mm is 2 to 5) below the lowest marked px.
         Said per eye from the picture's left, for NAMED and every trial still: the middle value of lum (8 bit) over the white's px and
         over the skin's px, and their middle colours.
The parts, read off those numbers (all in the still's 8 bit lum): the white as it stands; the white with the skin's own base colour
(what the base colour gives or takes); that against the skin (what the place on the ball, its facing, its gloss and any shade take:
same base colour, other surface); the white with base colour 1,1,1 (the most any base colour can reach under this light and grade).
What this does NOT say: how the eye looks.
"""
import argparse, hashlib, io, json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
LUM = np.array([0.2126, 0.7152, 0.0722]); sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
to_lin = lambda s: np.where(s <= 0.04045, s / 12.92, ((s + 0.055) / 1.055) ** 2.4); to_srgb = lambda l: np.where(l <= 0.0031308, l * 12.92, 1.055 * np.power(np.maximum(l, 0), 1 / 2.4) - 0.055)
r3 = lambda v: [round(float(x), 4) for x in v]

def whites(J, B, glbio, name, rim_deg=18.0, iris_deg=30.0, pupil_luma=0.006):
    nd = next(n for n in J['nodes'] if n.get('name') == name); pr = J['meshes'][nd['mesh']]['primitives'][0]
    P = np.asarray(glbio.acc(J, B, pr['attributes']['POSITION']), float); C16 = glbio.acc(J, B, pr['attributes']['COLOR_0']); C = C16.astype(float) / 65535.0
    T = np.asarray(glbio.acc(J, B, pr['indices']), int).reshape(-1, 3); r = np.linalg.norm(P, axis=1); ax = P[int(np.argmax(r))] / r.max()
    ang = np.degrees(np.arccos(np.clip(P @ ax / np.maximum(r, 1e-12), -1, 1))); lum = C[:, :3] @ LUM; keys = np.round(ang, 1); ring_mean = lambda k: C[keys == k, :3].mean(0)
    inner = [k for k in sorted(set(keys.tolist())) if k < rim_deg]; front = [k for k in sorted(set(keys.tolist())) if k < iris_deg]
    li = max(float(ring_mean(k) @ LUM) for k in inner); lw = max(float(ring_mean(k) @ LUM) for k in front)
    pupil = lum < pupil_luma; iris = (~pupil) & (ang < iris_deg) & (lum <= (li + lw) / 2)
    return nd, pr, P, C16, C, T, ang, keys, ~(pupil | iris), iris

def file_(a):
    import glbio
    from PIL import Image
    J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/white_parts.py file', head=dict(file=os.path.basename(a.glb), sha256=sha(a.glb)), eyes={})
    hd = next(n for n in J['nodes'] if n.get('name') == 'head'); hp = J['meshes'][hd['mesh']]['primitives'][0]; mat = J['materials'][hp['material']]
    HP = np.asarray(glbio.acc(J, B, hp['attributes']['POSITION']), float); UV = np.asarray(glbio.acc(J, B, hp['attributes']['TEXCOORD_0']), float); HC = glbio.acc(J, B, hp['attributes']['COLOR_0']).astype(float)
    HC = HC / (65535.0 if HC.max() > 255 else (255.0 if HC.max() > 1.0 else 1.0)); tex = J['textures'][mat['pbrMetallicRoughness']['baseColorTexture']['index']]; img = J['images'][tex['source']]; bv = J['bufferViews'][img['bufferView']]
    pic = np.asarray(Image.open(io.BytesIO(bytes(B[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]))).convert('RGB'), float) / 255.0; h, w = pic.shape[:2]
    fac = np.array(mat['pbrMetallicRoughness'].get('baseColorFactor', [1, 1, 1, 1])[:3], float); ball_mat = None
    for name in ('eyeball_L', 'eyeball_R'):
        nd, pr, P, C16, C, T, ang, keys, wh, iris = whites(J, B, glbio, name); ball_mat = J['materials'][pr['material']]
        area = np.linalg.norm(np.cross(P[T[:, 1]] - P[T[:, 0]], P[T[:, 2]] - P[T[:, 0]]), axis=1) / 2; edge = float(ang[iris].max()) if iris.any() else 0.0
        seen = wh[T].all(1) & (ang[T].max(1) <= 60.0); wcol = (area[seen, None] * C[T[seen], :3].mean(1)).sum(0) / max(area[seen].sum(), 1e-12)
        c = np.array(nd.get('translation', [0, 0, 0]), float); d = HP - c; under = (np.abs(d[:, 0]) < 0.010) & (d[:, 1] < -0.012) & (d[:, 1] > -0.020) & (d[:, 2] > 0)
        x = np.clip(np.round(UV[under, 0] * w - 0.5).astype(int), 0, w - 1); y = np.clip(np.round(UV[under, 1] * h - 0.5).astype(int), 0, h - 1)
        scol = (to_lin(pic[y, x]) * HC[under, :3] * fac).mean(0); only_pic = to_lin(pic[y, x]).mean(0)
        rep['eyes'][name] = dict(irisEdgeDeg=round(edge, 1), whiteByRingLinear={str(k): r3(C[(keys == k) & wh, :3].mean(0)) for k in sorted(set(keys[wh].tolist()))},
                                 whiteFromTheIrisEdgeTo60DegLinear=r3(wcol), whiteLumLinear=round(float(wcol @ LUM), 4), whiteLumAsSrgb255=round(float(to_srgb(wcol @ LUM)) * 255, 1), whiteAsSrgb255=[round(float(v) * 255) for v in to_srgb(wcol)],
                                 skinUnderTheEyePoints=int(under.sum()), skinUnderTheEyeLinear=r3(scol), skinLumLinear=round(float(scol @ LUM), 4), skinLumAsSrgb255=round(float(to_srgb(scol @ LUM)) * 255, 1), skinAsSrgb255=[round(float(v) * 255) for v in to_srgb(scol)],
                                 skinsPictureAloneLinear=r3(only_pic), skinsColour0Mean=r3(HC[under, :3].mean(0)), whiteOverSkinLinearLum=round(float(wcol @ LUM) / float(scol @ LUM), 3))
    rep['materials'] = dict(ball={k: ball_mat.get(k) for k in ('name', 'pbrMetallicRoughness', 'doubleSided', 'extensions')}, face=dict(name=mat.get('name'), roughnessFactor=mat['pbrMetallicRoughness'].get('roughnessFactor'), baseColorFactor=fac.tolist(), normalPicture='normalTexture' in mat))
    print(json.dumps(rep))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def make(a):
    import glbio
    J, B = glbio.load(a.glb); rep = dict(tool='pipeline/heads/donnie/tripo/white_parts.py make', read=os.path.basename(a.glb), readSha256=sha(a.glb), eyes={}); F = json.load(open(a.white_of)) if a.white_of else None
    for name in ('eyeball_L', 'eyeball_R'):
        nd, pr, P, C16, C, T, ang, keys, wh, iris = whites(J, B, glbio, name); col = np.array(F['eyes'][name]['skinUnderTheEyeLinear'] if F else [float(v) for v in a.white.split(',')], float)
        out = C16.copy(); out[wh, :3] = np.round(np.clip(col, 0, 1) * 65535).astype(C16.dtype); glbio.put(J, B, pr['attributes']['COLOR_0'], out); rep['eyes'][name] = dict(whitePoints=int(wh.sum()), linearColourSet=r3(col))
    glbio.save(a.out, J, B); rep.update(wrote=a.out, sha256=sha(a.out), is_='a counting copy, never a head file'); print(json.dumps(rep))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def read(a):
    from PIL import Image
    rec = lambda p: json.load(open(p + '.record.json')); mk = np.asarray(Image.open(a.marked).convert('RGB'), float); rm = rec(a.marked)
    red = (mk[..., 0] > 150) & (mk[..., 1] < 60) & (mk[..., 2] < 60); ball = (mk.max(2) > 60) & (np.sort(mk, 2)[..., 0] < 0.08 * mk.max(2))
    lab = __import__('scipy.ndimage', fromlist=['label']).label(ball)[0]; keep = np.zeros_like(ball)
    mark = ((mk[..., 1] > 150) & (mk[..., 0] < 60) & (mk[..., 2] < 60)) | ((mk[..., 2] > 150) & (mk[..., 0] < 60) & (mk[..., 1] < 60))   # the pupil's green, the iris's blue
    for i in np.unique(lab[mark]):
        if i: keep |= lab == i                                                                       # only what is joined to a pupil or an iris is a ball (the room holds red things too)
    red &= keep; ball &= keep; cols = np.where(ball.any(0))[0]; cut = int(cols[int(np.argmax(np.diff(cols)))]) + 1; H = mk.shape[0]
    masks = []
    for (s, e) in ((int(cols[0]), cut), (cut, int(cols[-1]) + 1)):
        w = np.zeros_like(red); w[:, s:e] = red[:, s:e]; sk = np.zeros_like(red)
        for x in range(s, e):
            ys = np.where(ball[:, x])[0]
            if len(ys): sk[min(ys.max() + a.skin_from, H - 1):min(ys.max() + a.skin_to + 1, H), x] = True
        masks.append((w, sk))
    rep = dict(tool='pipeline/heads/donnie/tripo/white_parts.py read', marked=dict(still=os.path.basename(a.marked), sha256=sha(a.marked), headSha256=rm['head']['sha256']), camera=rm['camera'], state=rm['state'], lookJsonSha256=rm['lookJsonSha256'], tier=rm['tier'], skinUnderTheEyePxBelowTheLowestMarkedPx=[a.skin_from, a.skin_to], stills={})
    for nm, p in [('named', a.named)] + [t.split('=', 1) for t in (a.trial or [])]:
        r = rec(p); assert r['camera'] == rm['camera'] and r['checkout']['filesThatDifferFromTheCommit'] == 0 and r['tier'] == rm['tier']; im = np.asarray(Image.open(p).convert('RGB'), float); lum = im @ LUM; eyes = []
        for (w, sk) in masks: eyes.append(dict(whitePx=int(w.sum()), whiteLum=round(float(np.median(lum[w])), 1), whiteLumLowToHigh=[round(float(v), 1) for v in np.percentile(lum[w], [10, 90])], whiteColour=[int(v) for v in np.median(im[w], 0)],
                                               skinPx=int(sk.sum()), skinLum=round(float(np.median(lum[sk])), 1), skinLumLowToHigh=[round(float(v), 1) for v in np.percentile(lum[sk], [10, 90])], skinColour=[int(v) for v in np.median(im[sk], 0)]))
        rep['stills'][nm] = dict(still=os.path.basename(p), sha256=sha(p), headSha256=r['head']['sha256'], checkout=r['checkout']['commit'], eyesFromThePicturesLeft=eyes)
    if a.file: rep['file'] = json.load(open(a.file))
    print(json.dumps({k: [(e['whiteLum'], e['skinLum'], e['whitePx']) for e in v['eyesFromThePicturesLeft']] for k, v in rep['stills'].items()}))
    if a.report: json.dump(rep, open(a.report, 'w'), indent=1)

def main():
    ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
    f = sub.add_parser('file'); f.add_argument('--glb', required=True); f.add_argument('--report')
    m = sub.add_parser('make'); m.add_argument('--glb', required=True); m.add_argument('--out', required=True); m.add_argument('--white'); m.add_argument('--white-of'); m.add_argument('--report')
    r = sub.add_parser('read'); r.add_argument('--marked', required=True); r.add_argument('--named', required=True); r.add_argument('--trial', action='append'); r.add_argument('--file'); r.add_argument('--report'); r.add_argument('--skin-from', type=int, default=6); r.add_argument('--skin-to', type=int, default=14)
    a = ap.parse_args(); dict(file=file_, make=make, read=read)[a.cmd](a)

if __name__ == '__main__':
    main()
