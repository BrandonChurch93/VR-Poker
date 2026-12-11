#!/usr/bin/env python3
"""near_black_px_of_a_still_by_the_heads_triangles.py (second builder): a PRINT, read-only. WHAT the near-black px of a still
are, as far as the head FILE says it. For each still (--still NAME=STILL.png; its record STILL.png.record.json beside it names
the head file, the camera and the head's place in the room) and inside a box (--box x0,y0,x1,y1; x1, y1 outside):

  through the middle of each px a line from the camera; the nearest triangle of the head file on it that the page draws
  (a draw whose material is not doubleSided is drawn from its front alone, so its triangles seen from behind are passed
  through); then, for the px that are NEAR BLACK in the still (red, green, blue all not over --black, default 8) and, beside
  them, for every other px of the box where the line meets the head:
    - no triangle of the head file on the line (what the px shows is not the head file);
    - the draw met; the place met in the file's own mm, counted by y under 70, 70 to 130, over 130;
    - the paint (the draw's base-colour picture at the place met, nearest texel, times the corners' COLOR_0 if present):
      near black itself (all three not over --black), its mean Lum (0.2126 R + 0.7152 G + 0.0722 B of 255);
    - the corners' normals at the place met (weighed by the place): turned from the camera (n.v <= 0); for each light of
      the record that has a place (the Spot and Point lights): turned from it (n.l <= 0); turned from ALL of them;
    - whether a triangle of the head file stands between the place met and the record's shadow-casting light(s)
      (a line from the place met, lifted 0.05 mm along its normal, to the light's place; any facing).
  With --pair NAME=A,B (two --still names): the box's px that are near black in B alone and in A alone with the same
  lines, and of the px that differ between the stills how many meet, in A or in B, a triangle with a corner whose place
  differs between the two head files (the two files must hold the same triangles).

WHAT IT IS NOT: it does not draw. It knows no light's cone, strength at a place, shadow map or tone curve; the shapes the
page had set at the still (the eyes') are left out: the head is read AT REST. So "turned from a light" and "the head
stands between" are lines of the file's shape, not of the px's colour. It judges nothing, says nothing of what an eye sees
and calls nothing met. Valid JSON with --out.

    python3 -B near_black_px_of_a_still_by_the_heads_triangles.py --still A=a.png --still B=b.png --box 688,150,954,313
        [--pair x=A,B] [--black 8] [--says TEXT] --out r.json
"""
import argparse, hashlib, io, json, math, os, struct, subprocess
import numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument('--still', action='append', required=True); ap.add_argument('--box', required=True); ap.add_argument('--pair', action='append', default=[])
ap.add_argument('--black', type=int, default=8); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest(); HERE = os.path.dirname(os.path.abspath(__file__))
CT = {5126: ('f4', 4), 5123: ('u2', 2), 5125: ('u4', 4), 5121: ('u1', 1)}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
X0, Y0, X1, Y1 = [int(v) for v in a.box.split(',')]
class Glb:
    def __init__(s, p):
        s.f = open(p, 'rb').read(); jl = struct.unpack('<I', s.f[12:16])[0]; s.g = json.loads(s.f[20:20 + jl]); s.b0 = 20 + jl + 8
    def acc(s, i):
        A = s.g['accessors'][i]; dt, sz = CT[A['componentType']]; n = NC[A['type']]; bv = s.g['bufferViews'][A['bufferView']]; o = s.b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0); st = bv.get('byteStride', 0); c = A['count']
        if st and st != sz * n: r = np.frombuffer(s.f, dtype='u1', count=st * c, offset=o).reshape(c, st)[:, :sz * n].copy().view(dt).reshape(c, n).astype(np.float64)
        else: r = np.frombuffer(s.f, dtype=dt, count=c * n, offset=o).reshape(c, n).astype(np.float64)
        if A.get('normalized'): r = r / {'u1': 255.0, 'u2': 65535.0}[dt]
        return r
    def picture(s, tex):
        im = s.g['images'][s.g['textures'][tex]['source']]; bv = s.g['bufferViews'][im['bufferView']]; o = s.b0 + bv.get('byteOffset', 0); return np.asarray(Image.open(io.BytesIO(s.f[o:o + bv['byteLength']])).convert('RGB')).astype(np.float64)
def head_of(path):
    """every draw of the file under the node the eyeballs hang on, in that node's own mm"""
    G = Glb(path); P = []; N = []; I = []; D = []; UV = []; COL = []; names = []; both = []; pics = []; n0 = 0
    for n in G.g['nodes']:
        if 'mesh' not in n: continue
        off = np.array(n.get('translation', [0, 0, 0])) * 1000.0; assert 'rotation' not in n and 'scale' not in n and 'matrix' not in n
        for q in G.g['meshes'][n['mesh']]['primitives']:
            at = q['attributes']; pp = G.acc(at['POSITION']) * 1000.0 + off; ii = G.acc(q['indices']).astype(np.int64).reshape(-1, 3); m = G.g['materials'][q['material']]; pb = m.get('pbrMetallicRoughness', {})
            P.append(pp); N.append(G.acc(at['NORMAL'])); I.append(ii + n0); D.append(np.full(len(ii), len(names))); n0 += len(pp)
            UV.append(G.acc(at['TEXCOORD_0']) if 'TEXCOORD_0' in at else np.zeros((len(pp), 2))); COL.append(G.acc(at['COLOR_0'])[:, :3] if 'COLOR_0' in at else np.ones((len(pp), 3)))
            names.append(G.g['meshes'][n['mesh']]['name']); both.append(bool(m.get('doubleSided'))); f = np.array(pb.get('baseColorFactor', [1, 1, 1, 1]))[:3]
            pics.append((G.picture(pb['baseColorTexture']['index']) if 'baseColorTexture' in pb else None, f))
    return dict(P=np.vstack(P), N=np.vstack(N), I=np.vstack(I), D=np.concatenate(D), UV=np.vstack(UV), COL=np.vstack(COL), names=names, both=np.array(both), pics=pics)
def hits(O, Dr, T, need_front=None, chunk=400):
    """Moller-Trumbore, lines O + t Dr (t > 1e-6) against triangles T (n,3,3): the nearest; need_front (n,) True where a triangle counts from its front alone"""
    e1 = T[:, 1] - T[:, 0]; e2 = T[:, 2] - T[:, 0]; best = np.full(len(O), np.inf); bi = np.full(len(O), -1); bu = np.zeros(len(O)); bv = np.zeros(len(O))
    for s in range(0, len(O), chunk):
        o = O[s:s + chunk]; d = Dr[s:s + chunk]; pv = np.cross(d[:, None, :], e2[None]); det = np.einsum('tx,rtx->rt', e1, pv); ok = np.abs(det) > 1e-12
        if need_front is not None: ok &= ~(need_front[None] & (det <= 0))
        inv = np.where(ok, 1.0 / np.where(ok, det, 1.0), 0.0); tv = o[:, None, :] - T[None, :, 0]; u = np.einsum('rtx,rtx->rt', tv, pv) * inv; qv = np.cross(tv, e1[None]); v = np.einsum('rx,rtx->rt', d, qv) * inv; t = np.einsum('tx,rtx->rt', e2, qv) * inv
        ok &= (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 1e-6); t = np.where(ok, t, np.inf); j = t.argmin(1); r = np.arange(len(o)); best[s:s + chunk] = t[r, j]; bi[s:s + chunk] = np.where(np.isfinite(t[r, j]), j, -1); bu[s:s + chunk] = u[r, j]; bv[s:s + chunk] = v[r, j]
    return best, bi, bu, bv
STILLS = {}
for st in a.still:
    name, png = st.split('=', 1); R = json.load(open(png + '.record.json')); hp = R['head']['file']; assert sha(hp) == R['head']['sha256'], 'the head file is not the one the record names'; assert R.get('pngSha256') in (None, sha(png)), 'the still is not the one its record names'
    H = head_of(hp); W, Hh = R['px']; im = np.asarray(Image.open(png).convert('RGB')).astype(np.int64); assert im.shape[:2] == (Hh, W)
    C = np.array(R['camera']['placeM'], float) * 1000; A_ = np.array(R['camera']['aimM'], float) * 1000; f = (Hh / 2) / math.tan(math.radians(R['camera']['fovDeg']) / 2); fw = (A_ - C) / np.linalg.norm(A_ - C); rt = np.cross(fw, [0, 1, 0]); rt /= np.linalg.norm(rt); up = np.cross(rt, fw)
    M = np.array(R['eyeballsInTheRoom']['eyeball_L']['hangsOnWorld'], float).reshape(4, 4).T; Rm = M[:3, :3]; tm = M[:3, 3] * 1000; sc = np.linalg.norm(Rm, axis=0); assert np.allclose(sc, 1, atol=1e-4), 'the node the head hangs on is scaled'
    Pw = H['P'] @ Rm.T + tm; Nw = H['N'] @ Rm.T; T = Pw[H['I']]; front_only = ~H['both'][H['D']]
    xs, ys = np.meshgrid(np.arange(X0, X1), np.arange(Y0, Y1)); xs = xs.ravel(); ys = ys.ravel(); Dr = fw[None] * f + rt[None] * (xs[:, None] + 0.5 - W / 2) - up[None] * (ys[:, None] + 0.5 - Hh / 2); Dr /= np.linalg.norm(Dr, axis=1)[:, None]
    # triangles whose px box (grown by 2 px) touches the box alone
    z = (Pw - C) @ fw; u_ = W / 2 + f * ((Pw - C) @ rt) / z; v_ = Hh / 2 - f * ((Pw - C) @ up) / z; tu = u_[H['I']]; tv_ = v_[H['I']]; near = (tu.max(1) >= X0 - 2) & (tu.min(1) <= X1 + 2) & (tv_.max(1) >= Y0 - 2) & (tv_.min(1) <= Y1 + 2) & (z[H['I']].min(1) > 0); sel = np.where(near)[0]
    O = np.repeat(C[None], len(xs), 0); t, j, bu, bv = hits(O, Dr, T[sel], front_only[sel]); met = j >= 0; tri = np.where(met, sel[np.clip(j, 0, None)], -1); w = np.c_[1 - bu - bv, bu, bv]
    corners = H['I'][np.clip(tri, 0, None)]; place = np.einsum('rc,rcx->rx', w, H['P'][corners]); placeW = np.einsum('rc,rcx->rx', w, Pw[corners]); nrm = np.einsum('rc,rcx->rx', w, Nw[corners]); ln = np.linalg.norm(nrm, axis=1); nrm = nrm / np.where(ln > 0, ln, 1)[:, None]
    uv = np.einsum('rc,rcx->rx', w, H['UV'][corners]); col = np.einsum('rc,rcx->rx', w, H['COL'][corners]); paint = np.zeros((len(xs), 3)); drw = np.where(met, H['D'][np.clip(tri, 0, None)], -1)
    for d_, (pic, fac) in enumerate(H['pics']):
        m = drw == d_
        if not m.any(): continue
        if pic is None: base = np.ones((int(m.sum()), 3)) * 255.0
        else: ph, pw = pic.shape[:2]; base = pic[np.clip(np.floor((uv[m, 1] % 1.0) * ph).astype(int), 0, ph - 1), np.clip(np.floor((uv[m, 0] % 1.0) * pw).astype(int), 0, pw - 1)]
        paint[m] = base * fac[None] * col[m]
    lum = paint @ np.array([0.2126, 0.7152, 0.0722]); toCam = C[None] - placeW; toCam /= np.linalg.norm(toCam, axis=1)[:, None]; nv = (nrm * toCam).sum(1)
    L = [l for l in R.get('lights', []) if l['kind'] in ('SpotLight', 'PointLight')]; nl = {}; allT = T; hid = {}
    for l in L:
        lp = np.array(l['placeM'], float) * 1000; d = lp[None] - placeW; dist = np.linalg.norm(d, axis=1); d = d / dist[:, None]; nl[l['name']] = (nrm * d).sum(1)
        if l.get('castsShadow'):
            o = placeW + nrm * 0.05; idx = np.where(met)[0]; tt, jj, _, _ = hits(o[idx], d[idx], allT, None, chunk=120); h_ = np.zeros(len(xs), bool); h_[idx] = tt < dist[idx]; hid[l['name']] = h_
    black = (im[ys, xs] <= a.black).all(1)
    STILLS[name] = dict(R=R, png=png, hp=hp, H=H, xs=xs, ys=ys, met=met, tri=tri, drw=drw, place=place, paint=paint, lum=lum, nv=nv, nl=nl, hid=hid, black=black, im=im[ys, xs], trianglesNearTheBox=int(len(sel)), lights=[l['name'] for l in L])
def lines(S, m):
    """the counts for the px of mask m (over the box's px)"""
    n = int(m.sum()); mm = m & S['met']; k = int(mm.sum()); out = dict(px=n, noTriangleOfTheHeadFileOnTheLine=n - k, meetTheHeadFile=k)
    if not k: return out
    y = S['place'][mm, 1]; H = S['H']
    out.update(byDraw={H['names'][i]: int((S['drw'][mm] == i).sum()) for i in range(len(H['names'])) if (S['drw'][mm] == i).any()}, placeMetYUnder70mm=int((y < 70).sum()), placeMetY70To130mm=int(((y >= 70) & (y <= 130)).sum()), placeMetYOver130mm=int((y > 130).sum()),
               paintNearBlackItself=int((S['paint'][mm] <= a.black).all(1).sum()), paintMeanLum=round(float(S['lum'][mm].mean()), 1), paintLumUnder32=int((S['lum'][mm] < 32).sum()), paintLumUnder64=int((S['lum'][mm] < 64).sum()),
               normalTurnedFromTheCamera=int((S['nv'][mm] <= 0).sum()), turnedFromEachLight={k_: int((v[mm] <= 0).sum()) for k_, v in S['nl'].items()}, turnedFromAllTheLightsWithAPlace=int(np.all([v[mm] <= 0 for v in S['nl'].values()], axis=0).sum()) if S['nl'] else None,
               theHeadStandsBetweenThePlaceAndTheLight={k_: int(v[mm].sum()) for k_, v in S['hid'].items()},
               turnedFromOrHiddenFromEveryShadowCastingLight=int(np.all([(S['nl'][k_][mm] <= 0) | v[mm] for k_, v in S['hid'].items()], axis=0).sum()) if S['hid'] else None)
    return out
res = dict(stills={}, pairs={})
for name, S in STILLS.items():
    r = dict(still=dict(file=os.path.basename(S['png']), sha256=sha(S['png'])), record=dict(file=os.path.basename(S['png']) + '.record.json', sha256=sha(S['png'] + '.record.json')), head=dict(path=S['hp'], sha256=sha(S['hp'])), draws=[dict(name=n, drawnFromBothSides=bool(b)) for n, b in zip(S['H']['names'], S['H']['both'])],
             lightsWithAPlace=S['lights'], shadowCastingLights=list(S['hid']), trianglesNearTheBox=S['trianglesNearTheBox'], pxInTheBox=int(len(S['xs'])), nearBlack=lines(S, S['black']), notNearBlack=lines(S, ~S['black']))
    res['stills'][name] = r; nb = r['nearBlack']; ob = r['notNearBlack']
    print(name, '| near black', nb['px'], ': no triangle on the line', nb['noTriangleOfTheHeadFileOnTheLine'], '; meet the head file', nb['meetTheHeadFile'], '|', json.dumps({k: v for k, v in nb.items() if k not in ('px', 'noTriangleOfTheHeadFileOnTheLine', 'meetTheHeadFile')}))
    print(name, '| not near black', ob['px'], ': no triangle on the line', ob['noTriangleOfTheHeadFileOnTheLine'], '; meet the head file', ob['meetTheHeadFile'], '|', json.dumps({k: v for k, v in ob.items() if k not in ('px', 'noTriangleOfTheHeadFileOnTheLine', 'meetTheHeadFile')}))
for pr in a.pair:
    name, ab = pr.split('=', 1); na, nb_ = ab.split(','); A = STILLS[na]; B = STILLS[nb_]; assert np.array_equal(A['H']['I'], B['H']['I']), 'the two head files do not hold the same triangles'
    movedRow = (np.abs(A['H']['P'] - B['H']['P']).max(1) > 0); movedTri = movedRow[A['H']['I']].any(1); diff = (A['im'] != B['im']).any(1); d8 = (np.abs(A['im'] - B['im']).max(1) > 8)
    ta = np.where(A['met'], movedTri[np.clip(A['tri'], 0, None)], False); tb = np.where(B['met'], movedTri[np.clip(B['tri'], 0, None)], False); either = ta | tb; onlyB = B['black'] & ~A['black']; onlyA = A['black'] & ~B['black']
    r = dict(a=na, b=nb_, rowsWhosePlaceDiffersBetweenTheFiles=int(movedRow.sum()), trianglesWithSuchACorner=int(movedTri.sum()), pxThatDiffer=int(diff.sum()), ofThemMeetingATriangleWithAMovedCornerInAOrInB=int((diff & either).sum()), ofThemNot=int((diff & ~either).sum()),
             pxThatDifferByOver8=int(d8.sum()), ofThemMeetingATriangleWithAMovedCorner=int((d8 & either).sum()), ofThemNotMeetingOne=int((d8 & ~either).sum()), pxMeetingATriangleWithAMovedCornerThatDoNotDiffer=int((either & ~diff).sum()),
             nearBlackInBAlone=dict(asBReadsThem=lines(B, onlyB), asAReadsThem=lines(A, onlyB)), nearBlackInAAlone=dict(asAReadsThem=lines(A, onlyA), asBReadsThem=lines(B, onlyA)))
    res['pairs'][name] = r
    print(name, '| rows moved', r['rowsWhosePlaceDiffersBetweenTheFiles'], '| px that differ', r['pxThatDiffer'], ': meet a moved triangle', r['ofThemMeetingATriangleWithAMovedCornerInAOrInB'], '; not', r['ofThemNot'], '| over 8:', r['pxThatDifferByOver8'], ': meet', r['ofThemMeetingATriangleWithAMovedCorner'], '; not', r['ofThemNotMeetingOne'], '| meet a moved triangle and do not differ', r['pxMeetingATriangleWithAMovedCornerThatDoNotDiffer'])
    for k in ('nearBlackInBAlone', 'nearBlackInAAlone'):
        for kk, v in r[k].items(): print('  ', name, k, kk, json.dumps(v))
if a.out:
    git = lambda *x: subprocess.run(['git', '-C', HERE, *x], capture_output=True, text=True).stdout.strip()
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/near_black_px_of_a_still_by_the_heads_triangles.py', toolSha256=sha(os.path.abspath(__file__)), says=a.says, box=[X0, Y0, X1, Y1], nearBlackIsEveryChannelNotOver=a.black,
                   whatItIsNot='it does not draw; no cone, strength, shadow map or tone curve; the shapes the page had set at the still are left out (the head at rest)',
                   checkout=dict(commit=git('rev-parse', 'HEAD'), filesThatDifferFromTheCommit=len([l for l in git('status', '--porcelain').split('\n') if l])), **res), open(a.out, 'w'), indent=1)
