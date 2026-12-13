#!/usr/bin/env python3
"""read13_b7408.py (B7408 (1); WORDS_b7408.md pushed first; pushed before it runs; run ONCE; by file; no page, no still; bound 12 s). (a) The head draw's metal and
roughness picture at six part 4 rows on both head files, times the factors, and the TEXCOORD it sits on. (b) Six paths' blob hashes on the pair. It names no cause."""
import hashlib, io, json, math, os, re, struct, subprocess, time, numpy as np
from PIL import Image
t0 = time.time(); HERE = os.path.dirname(os.path.abspath(__file__))
row = lambda name, ok, fore, came: print(f"({name}) {'HELD' if ok else 'FELL'} | forecast: {fore} | came: {came}")
CT = {5120: 'b', 5121: 'B', 5122: 'h', 5123: 'H', 5125: 'I', 5126: 'f'}; NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def glb(raw): jl = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + jl]); bo = 20 + jl + 8; return J, raw[bo:bo + struct.unpack('<I', raw[20 + jl:24 + jl])[0]]
def view(J, BIN, bvi, off, ct, n, count):
    bv = J['bufferViews'][bvi]; dt = np.dtype('<' + CT[ct]); st = bv.get('byteStride') or dt.itemsize * n; o = bv.get('byteOffset', 0) + off
    return np.frombuffer(BIN, dt, n * count, o).reshape(count, n) if st == dt.itemsize * n else np.stack([np.frombuffer(BIN, dt, n, o + st * r) for r in range(count)])
def acc(J, BIN, i):
    a = J['accessors'][i]; n = NC[a['type']]; out = view(J, BIN, a['bufferView'], a.get('byteOffset', 0), a['componentType'], n, a['count']).astype(float) if 'bufferView' in a else np.zeros((a['count'], n))
    if 'sparse' in a: s = a['sparse']; out = out.copy(); ix = view(J, BIN, s['indices']['bufferView'], s['indices'].get('byteOffset', 0), s['indices']['componentType'], 1, s['count'])[:, 0].astype(int); out[ix] = view(J, BIN, s['values']['bufferView'], s['values'].get('byteOffset', 0), a['componentType'], n, s['count'])
    return out
PAIR = '0743e0b4e5e8990add0835022de9bcdd1b7c9ec5'; TOP = '07307998'; REPOS = ['/dev/shm/c79', '/home/user/workspace/VR-Poker']; ENV = dict(os.environ, GIT_NO_LAZY_FETCH='1')
def git(repo, *a):
    try: r = subprocess.run(['git', '-C', repo, *a], capture_output=True, env=ENV, timeout=8); return r.returncode, r.stdout, r.stderr.decode('utf8', 'replace').strip()[:200]
    except Exception as e: return 99, b'', f"{type(e).__name__}: {str(e)[:160]}"
NORM = {5120: 127.0, 5121: 255.0, 5122: 32767.0, 5123: 65535.0}
def uvs(J, BIN, i):
    a = J['accessors'][i]; v = acc(J, BIN, i); return v / NORM[a['componentType']] if a.get('normalized') and a['componentType'] in NORM else v
def picture(J, BIN, raw_dir, ti):
    tx = J['textures'][ti]; si = tx.get('source'); via = 'source'
    if si is None:
        for k, e in (tx.get('extensions') or {}).items():
            if isinstance(e, dict) and 'source' in e: si = e['source']; via = k
    if si is None: return dict(note='the texture names no picture'), None
    im = J['images'][si]; info = dict(texture=ti, picture=si, via=via, name=im.get('name'), kind=im.get('mimeType'), uri=(im.get('uri') or '')[:80] or None, sampler=(J.get('samplers') or [{}])[tx['sampler']] if 'sampler' in tx else None)
    if 'bufferView' in im: bv = J['bufferViews'][im['bufferView']]; b = BIN[bv.get('byteOffset', 0):bv.get('byteOffset', 0) + bv['byteLength']]
    elif im.get('uri') and raw_dir and not im['uri'].startswith('data:'):
        b = raw_dir(im['uri'])
    else: b = None
    if b is None: info['bytes'] = None; return info, None
    info['bytes'] = len(b); info['sha256'] = hashlib.sha256(b).hexdigest()[:16]
    try: pic = Image.open(io.BytesIO(b)); info['size'] = list(pic.size); info['mode'] = pic.mode; return info, pic
    except Exception as e: info['opened'] = f"NOT READ: {type(e).__name__}: {str(e)[:120]}"; return info, None
def tier(name, raw, rows, raw_dir):
    J, BIN = glb(raw); me = next(m for m in J['meshes'] if m.get('name') == 'head'); p = me['primitives'][0]; out = dict(name=name, rows=[])
    print(f"==== {name}: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; the head's draw: material {p.get('material')}")
    m = J['materials'][p['material']]; pbr = m.get('pbrMetallicRoughness') or {}; mf = float(pbr.get('metallicFactor', 1.0)); rf = float(pbr.get('roughnessFactor', 1.0)); ti = pbr.get('metallicRoughnessTexture'); out['mf'] = mf; out['rf'] = rf
    print(f"   the material {m.get('name')!r}: metal factor {mf} ({'named' if 'metallicFactor' in pbr else 'not named, so 1'}); roughness factor {rf} ({'named' if 'roughnessFactor' in pbr else 'not named, so 1'}); the metal and roughness picture's slot {json.dumps(ti, sort_keys=True)}")
    if ti is None: print("   no metal and roughness picture is named: the factors alone stand"); out['rows'] = [(r, rf, mf) for r in rows]; out['tc'] = None; return out
    info, pic = picture(J, BIN, raw_dir, ti['index']); tc = ti.get('texCoord', 0); out['tc'] = tc; print(f"   the picture: TEXCOORD_{tc}; {json.dumps(info, sort_keys=True)}")
    if pic is None: print("   the picture at the rows: NOT READ (not opened)"); return out
    A = np.asarray(pic.convert('RGB')); H, Wd = A.shape[:2]; UV = uvs(J, BIN, p['attributes'][f'TEXCOORD_{tc}']); part = np.rint(acc(J, BIN, p['attributes']['_PART'])[:, 0]).astype(int); tt = (ti.get('extensions') or {}).get('KHR_texture_transform'); sm = info.get('sampler') or {}
    for r in rows:
        uv = UV[r].copy()
        if tt: sc = np.array(tt.get('scale', [1, 1]), float); ro = tt.get('rotation', 0.0); of = np.array(tt.get('offset', [0, 0]), float); q = sc * uv; uv = of + np.array([math.cos(ro) * q[0] + math.sin(ro) * q[1], -math.sin(ro) * q[0] + math.cos(ro) * q[1]])
        w = np.array([min(max(uv[i], 0.0), 1.0) if sm.get(k, 10497) == 33071 else uv[i] - math.floor(uv[i]) for i, k in ((0, 'wrapS'), (1, 'wrapT'))]); x = min(int(w[0] * Wd), Wd - 1); y = min(int(w[1] * H), H - 1); box = A[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1, 3).astype(float); bm = box.mean(0); nr = A[y, x].astype(float)
        out['rows'].append((r, bm[1] / 255 * rf, bm[2] / 255 * mf))
        print(f"       row {r}: part {int(part[r])}; TEXCOORD_{tc} u {UV[r][0]:.5f}, v {UV[r][1]:.5f}{' (moved by the slot to ' + str(uv.round(5).tolist()) + ')' if tt else ''}; px ({x}, {y}) of {Wd} by {H}; the nearest px {A[y, x].astype(int).tolist()}: roughness {nr[1] / 255 * rf:.4f}, metal {nr[2] / 255 * mf:.4f}; the mean of the {len(box)} px about it {bm.round(1).tolist()}: roughness {bm[1] / 255 * rf:.4f}, metal {bm[2] / 255 * mf:.4f}")
    return out
out = {}
try: out['rough'] = tier('ROUGH', open('/dev/shm/mi/b6374/draw/vince_tip.rough.glb', 'rb').read(), [3969, 3964, 3990], lambda u: (open(os.path.join('/dev/shm/mi/b6374/draw', u), 'rb').read() if os.path.isfile(os.path.join('/dev/shm/mi/b6374/draw', u)) else None))
except Exception as e: print(f"ROUGH: NOT READ: {type(e).__name__}: {str(e)[:300]}")
def pairfile(u):
    c, o, e = git('/dev/shm/c79', 'cat-file', 'blob', f'{PAIR}:public/assets/men/{u}'); return o if c == 0 else None
try:
    c, o, e = git('/dev/shm/c79', 'cat-file', 'blob', f'{PAIR}:public/assets/men/vince-head.film.glb')
    if c != 0: raise RuntimeError(f"git exit {c}: {e}")
    out['film'] = tier('FILM', o, [16132, 16054, 16061], pairfile)
except Exception as e: print(f"FILM: NOT READ: {type(e).__name__}: {str(e)[:300]}")
print("==== THE SIX PATHS AND THEIR BLOBS ON THE PAIR (git rev-parse in /dev/shm/c79, no fetch)"); nb = 0
rc, o, e = git('/dev/shm/c79', 'rev-parse', '--verify', '--quiet', PAIR + '^{commit}'); print("   the pair: " + (o.decode().strip() if rc == 0 else f"NOT FOUND: git exit {rc}: {e}"))
for path in ['src/scenes/vince/built/headdrawn.ts', 'src/scenes/vince/built/index.ts', 'src/faces/head.ts', 'src/faces/headcast.ts', 'src/faces/glb.ts', 'src/world/lights.ts']:
    rc, o, e = git('/dev/shm/c79', 'rev-parse', '--verify', '--quiet', f'{PAIR}:{path}'); nb += rc == 0; print(f"   {path}: " + (o.decode().strip() if rc == 0 else f"NOT READ: git exit {rc}: {e}"))
print("==== THE ROWS OF THE FORECAST (judged on the mean of the px about each row)"); R, F = out.get('rough'), out.get('film'); fm = lambda o: '; '.join(f"{r}: roughness {a:.4f}, metal {b:.4f}" for r, a, b in o['rows'])
if R and len(R['rows']) == 3: row('N1', all(b <= 0.0005 for r, a, b in R['rows']), 'rough: metal 0 at each of the three rows', fm(R) + f"; on TEXCOORD_{R['tc']}")
else: print("(N1) NOT READ")
if F and len(F['rows']) == 3: row('N2', all(0 <= b <= 0.15 for r, a, b in F['rows']), 'film: metal 0 to 0.15 at each of the three rows (guess 0)', fm(F) + f"; on TEXCOORD_{F['tc']}")
else: print("(N2) NOT READ")
if R and F and len(R['rows']) == 3 and len(F['rows']) == 3: row('N3', all(0.5 <= a <= 1.0 for o in (R, F) for r, a, b in o['rows']), 'roughness 0.5 to 1.0 at each of the six rows', 'rough ' + '; '.join(f"{r}: {a:.4f}" for r, a, b in R['rows']) + '; film ' + '; '.join(f"{r}: {a:.4f}" for r, a, b in F['rows']))
else: print("(N3) NOT READ")
row('N4', nb == 6, 'all six blob hashes are read', f"{nb} of 6")
print(f"seconds {time.time() - t0:.1f}")
