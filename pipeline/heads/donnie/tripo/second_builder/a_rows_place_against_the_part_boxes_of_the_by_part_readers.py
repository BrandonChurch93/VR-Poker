#!/usr/bin/env python3
"""a_rows_place_against_the_part_boxes_of_the_by_part_readers.py (second builder; a count; it judges nothing, changes no file).

For one row of the draw `head` of a head file: its place at rest in the head's frame (mm; the row's POSITION times 1000 plus its
node's translation, as head_against_brandons_file_by_part.py and brandons_file_against_a_head_by_part.py take it), unrounded,
and for each part box of those two readers (the boxes copied from their heads, word for word in numbers): whether the place
lies inside, and if not, by how many mm it stands outside on each axis that shuts it out. json and struct alone.

    python3 -B a_rows_place_against_the_part_boxes_of_the_by_part_readers.py --head NAME=FILE.glb [--head ...] --row N [--out F.json]
"""
import argparse, hashlib, json, os, struct
ap = argparse.ArgumentParser(); ap.add_argument('--head', action='append', required=True); ap.add_argument('--row', type=int, required=True); ap.add_argument('--says', default=''); ap.add_argument('--out'); a = ap.parse_args()
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def place(path, row):
    f = open(path, 'rb').read(); jl = struct.unpack('<I', f[12:16])[0]; g = json.loads(f[20:20 + jl]); b0 = 20 + jl + 8; eyes = []; out = None
    for n in g['nodes']:
        if 'mesh' not in n: continue
        off = [v * 1000.0 for v in n.get('translation', [0, 0, 0])]
        if n.get('name', '').startswith('eyeball'): eyes.append(off[0])
        if g['meshes'][n['mesh']]['name'] == 'head':
            A = g['accessors'][g['meshes'][n['mesh']]['primitives'][0]['attributes']['POSITION']]; assert A['componentType'] == 5126 and 0 <= row < A['count']
            bv = g['bufferViews'][A['bufferView']]; st = bv.get('byteStride', 0) or 12; o = b0 + bv.get('byteOffset', 0) + A.get('byteOffset', 0) + row * st
            raw = struct.unpack_from('<3f', f, o); out = [raw[i] * 1000.0 + off[i] for i in range(3)]; rows = A['count']
    return out, eyes, rows
def boxes(eyes):
    lids = [dict(x=(e - 26, e + 26), y=(-16, 12)) for e in eyes]
    return dict(brows=[dict(ax=(12, 70), y=(12, 34))], lids=lids, nose=[dict(ax=(None, 26), y=(-62, -12))], lips=[dict(ax=(None, 42), y=(-102, -76), z=(5, None))], chin=[dict(ax=(None, 40), y=(-150, -106))],
                ears=[dict(ax=(95, None), y=(-75, 25), z=(-172, -78))], hairline=[dict(ax=(None, 100), y=(70, 130), z=(-60, None))])
def outside(p, box):
    """mm outside on each axis that shuts the place out; {} when inside. ax = |x|."""
    v = dict(x=p[0], ax=abs(p[0]), y=p[1], z=p[2]); o = {}
    for k, (lo, hi) in box.items():
        if lo is not None and v[k] < lo: o[('|x|' if k == 'ax' else k) + ' under the box by'] = lo - v[k]
        if hi is not None and v[k] > hi: o[('|x|' if k == 'ax' else k) + ' over the box by'] = v[k] - hi
    return o
res = []
for h in a.head:
    name, path = h.split('=', 1); p, eyes, rows = place(path, a.row); parts = {}
    for part, bs in boxes(eyes).items():
        outs = [outside(p, b) for b in bs]; ins = any(not o for o in outs); parts[part] = dict(inside=ins, outsideByMm=None if ins else min(outs, key=lambda o: sum(o.values())))
    res.append(dict(name=name, file=os.path.basename(path), sha256=sha(path), rowsOfTheDrawHead=rows, row=a.row, placeMm=p, eyeballsXMm=eyes, parts=parts, insideAPartsBox=[k for k, v in parts.items() if v['inside']]))
    print(name, 'row', a.row, 'place mm', p, '; inside', res[-1]['insideAPartsBox'], '; brows', parts['brows']['outsideByMm'], '; hairline', parts['hairline']['outsideByMm'])
if a.out:
    json.dump(dict(tool='pipeline/heads/donnie/tripo/second_builder/' + os.path.basename(__file__), toolSha256=sha(os.path.abspath(__file__)), says=a.says, heads=res), open(a.out, 'w'), indent=1); json.load(open(a.out))
