#!/usr/bin/env python3
"""read12_b7406.py (B7406 (2), (3); WORDS_b7406.md pushed first; pushed before it runs; run ONCE; by file; no page, no still; bound 38 s). The head draw's material in
each head file, its pictures, the base colour picture at six part 4 rows; the pair's lines (by git show) of five files and of lights.ts 1340 to 1365 holding the named
words; the same files' blobs on 07307998. It names no cause. (M4) is read by hand from the lines, by the rule of the words."""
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
    J, BIN = glb(raw); me = next(m for m in J['meshes'] if m.get('name') == 'head'); p = me['primitives'][0]; out = dict(name=name)
    print(f"==== {name}: {len(raw)} B, sha256 {hashlib.sha256(raw).hexdigest()[:16]}; extensionsUsed {J.get('extensionsUsed')}; materials in the file {len(J.get('materials') or [])}, pictures {len(J.get('images') or [])}, textures {len(J.get('textures') or [])}; the head's draw: attributes {sorted(p['attributes'])}, material {p.get('material')}")
    if p.get('material') is None: print("   the head's draw names no material"); return out
    m = J['materials'][p['material']]; print("   THE MATERIAL AS THE FILE HOLDS IT: " + json.dumps(m, sort_keys=True)[:2400]); pbr = m.get('pbrMetallicRoughness') or {}
    out['factor'] = list(pbr.get('baseColorFactor', [1, 1, 1, 1])); out['factorNamed'] = 'baseColorFactor' in pbr
    slots = [('base colour', pbr.get('baseColorTexture')), ('metal and roughness', pbr.get('metallicRoughnessTexture')), ('normal', m.get('normalTexture')), ('occlusion', m.get('occlusionTexture')), ('own glow', m.get('emissiveTexture'))]
    for k, e in (m.get('extensions') or {}).items():
        for kk, vv in (e.items() if isinstance(e, dict) else []):
            if isinstance(vv, dict) and 'index' in vv: slots.append((f"{k}.{kk}", vv))
    out['slots'] = {}; basepic = None
    for sn, ti in slots:
        if ti is None: print(f"   picture for {sn}: none named"); continue
        info, pic = picture(J, BIN, raw_dir, ti['index']); tc = ti.get('texCoord', 0); out['slots'][sn] = tc; print(f"   picture for {sn}: TEXCOORD_{tc}; {json.dumps(info, sort_keys=True)}; the slot's own words {json.dumps({k: v for k, v in ti.items() if k != 'index'}, sort_keys=True)}")
        if sn == 'base colour': basepic = (pic, ti, tc, info)
    if basepic is None or basepic[0] is None: print("   the base colour picture at the rows: NOT READ (none named, or not opened)"); return out
    pic, ti, tc, info = basepic; A = np.asarray(pic.convert('RGBA')); H, Wd = A.shape[:2]; UV = uvs(J, BIN, p['attributes'][f'TEXCOORD_{tc}']); part = np.rint(acc(J, BIN, p['attributes']['_PART'])[:, 0]).astype(int); tt = (ti.get('extensions') or {}).get('KHR_texture_transform')
    vals = []
    for r in rows:
        uv = UV[r].copy()
        if tt: sc = np.array(tt.get('scale', [1, 1]), float); ro = tt.get('rotation', 0.0); of = np.array(tt.get('offset', [0, 0]), float); q = sc * uv; uv = of + np.array([math.cos(ro) * q[0] + math.sin(ro) * q[1], -math.sin(ro) * q[0] + math.cos(ro) * q[1]])
        w = uv - np.floor(uv); x = min(int(w[0] * Wd), Wd - 1); y = min(int(w[1] * H), H - 1); box = A[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1, 4).astype(float); vals.append(box.mean(0)[:3])
        print(f"       row {r}: part {int(part[r])}; place on the picture u {UV[r][0]:.5f}, v {UV[r][1]:.5f}{' (moved by the slot to ' + str(uv.round(5).tolist()) + ')' if tt else ''}; px ({x}, {y}) of {Wd} by {H}; the nearest px {A[y, x].astype(int).tolist()}; the mean of the 5 by 5 about it {box.mean(0).round(1).tolist()}")
    out['base'] = np.array(vals).mean(0); print(f"   the mean of the three rows (5 by 5): {out['base'].round(1).tolist()}")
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
FILES = [('src/scenes/vince/built/headdrawn.ts', None), ('src/scenes/vince/built/index.ts', None), ('src/faces/head.ts', None), ('src/faces/headcast.ts', None), ('src/faces/glb.ts', None), ('src/world/lights.ts', (1340, 1365))]
WORDS = re.compile('tier|rough|film|vertexcolors|mouthinside|material', re.I); CODE = re.compile('tier|rough|film', re.I)
def lines(repo, commit, path, span, tag):
    c, o, e = git(repo, 'cat-file', 'blob', f'{commit}:{path}')
    if c != 0: print(f"   {path} at {tag}: NOT READ: git exit {c}: {e}"); return None
    L = o.decode('utf8', 'replace').split('\n'); lo, hi = span or (1, len(L)); hit = [(i, t) for i, t in enumerate(L, 1) if lo <= i <= hi and WORDS.search(t)]; nc = sum(1 for i, t in hit if CODE.search(t) and not t.lstrip().startswith(('//', '*', '/*')))
    print(f"   {path} at {tag}: {len(L)} lines in the file{'' if not span else f', lines {lo} to {hi} alone'}; {len(hit)} hold the words; of them {nc} hold tier, rough or film and do not begin as a comment")
    for i, t in hit: print(f"       {i}: {t.strip()[:260]}")
    return nc
print("==== THE COMMITS"); found = {}
for nm, c in (('the pair', PAIR), ('the joined top', TOP)):
    for repo in REPOS:
        rc, o, e = git(repo, 'rev-parse', '--verify', '--quiet', c + '^{commit}')
        if rc == 0: found[nm] = (repo, o.decode().strip()); break
    print(f"   {nm} {c[:8]}: " + (f"found in {found[nm][0]} as {found[nm][1]}" if nm in found else f"NOT FOUND in {REPOS} (no fetch made)"))
print("==== THE PAIR'S LINES (by git, never the work tree)"); ncode = 0; readall = 'the pair' in found
if readall:
    for path, span in FILES:
        n = lines(found['the pair'][0], found['the pair'][1], path, span, 'the pair ' + found['the pair'][1][:9])
        if n is None: readall = False
        elif span is None: ncode += n
else: print("   NOT READ: the pair is in neither clone")
print("==== THE SAME SIX FILES ON THE JOINED TOP"); same = None
if 'the pair' in found and 'the joined top' in found:
    same = 0
    for path, span in FILES:
        a = git(found['the pair'][0], 'rev-parse', '--verify', '--quiet', f"{found['the pair'][1]}:{path}"); b = git(found['the joined top'][0], 'rev-parse', '--verify', '--quiet', f"{found['the joined top'][1]}:{path}"); ha = a[1].decode().strip() if a[0] == 0 else None; hb = b[1].decode().strip() if b[0] == 0 else None
        if ha is None or hb is None: print(f"   {path}: NOT READ: the pair's blob {ha}, the top's blob {hb} ({a[2]} {b[2]})"); continue
        print(f"   {path}: the pair's blob {ha[:12]}, the top's blob {hb[:12]}: {'the same' if ha == hb else 'DIFFERS'}"); same += ha == hb
        if ha != hb: lines(found['the joined top'][0], found['the joined top'][1], path, span, 'the joined top ' + found['the joined top'][1][:9] + (' (the same line numbers; the lines may have moved)' if span else ''))
else: print("   NOT READ: " + ', '.join(k for k in ('the pair', 'the joined top') if k not in found) + " is in neither clone, and no fetch is made")
print("==== THE ROWS OF THE FORECAST"); R, F = out.get('rough'), out.get('film')
if R and F and 'slots' in R and 'slots' in F:
    odd = lambda o: ('normal' in o['slots']) or any(v == 1 for v in o['slots'].values()); row('M1', odd(R) and not odd(F), "rough's head material names a picture on TEXCOORD_1 or a normal picture; film's names neither", f"rough's slots and their TEXCOORD {R['slots']}; film's {F['slots']}")
    row('M2', all(abs(v - 1) < 1e-6 for o in (R, F) for v in o['factor'][:3]), 'the colour factor is 1, 1, 1 on both', f"rough {R['factor']} ({'named' if R['factorNamed'] else 'not named, so 1'}); film {F['factor']} ({'named' if F['factorNamed'] else 'not named, so 1'})")
    if 'base' in R and 'base' in F: ra = R['base'] / np.maximum(F['base'], 1e-9); row('M3', all(0.9 <= v <= 1.1 for v in ra), 'the base colour picture at the six rows, rough over film, 0.9 to 1.1 in each of R, G, B', f"rough {R['base'].round(1).tolist()}; film {F['base'].round(1).tolist()}; rough over film {ra.round(3).tolist()}")
    else: print(f"(M3) FELL as worded: it took a base colour picture on both | came: read on rough {'base' in R}; on film {'base' in F}")
else: print("(M1) (M2) (M3) NOT READ: a head file's material was not read")
print(f"(M4) TO BE READ BY HAND from the lines above, by the rule of the words | forecast: 1 to 12 lines of the five files treat the head by tier | a count that is not the judgement: {ncode} lines of the five files hold tier, rough or film and do not begin as a comment{'' if readall else ' (not all files read)'}")
if same is None: print("(M5) FELL or NOT READ | forecast: 07307998 is found and all six files are the same blobs | came: see the part above")
else: row('M5', same == 6, '07307998 is found in one of my two clones and all six files are the same blobs there as on the pair', f"the same on {same} of 6")
print(f"seconds {time.time() - t0:.1f}")
