#!/usr/bin/env python3
"""shape_normal_accessors_of_a_file_their_json_words_length.py: B6551 (4), a READER by file, no make.

    python3 -B shape_normal_accessors_of_a_file_their_json_words_length.py --glb HEAD.glb --out r.json

Reads the glb's JSON words alone (no point is read). It says how long the words are that the shapes' NORMAL accessors take in the
file's JSON: each accessor and each bufferView written again by json.dumps with separators ',' and ':' (no spaces), its length in
characters with one comma added; the NORMAL words in the targets as ,"NORMAL":<number>. The bufferViews counted are those the
NORMAL accessors use (a whole accessor's own, a sparse accessor's indices' and values'); it says how many of them another accessor
uses too (those are counted as well and named). It also writes the file's JSON chunk's length as it stands and the length of
the whole JSON written again the same way, so a reader can tell how far the file's own writing is from this one.
It changes nothing, judges nothing and calls nothing MET."""
import argparse, hashlib, json, os, struct
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
raw = open(a.glb, 'rb').read()
assert raw[:4] == b'glTF'; n, kind = struct.unpack('<II', raw[12:20]); assert kind == 0x4E4F534A
J = json.loads(raw[20:20 + n].decode('utf8'))
L = lambda o: len(json.dumps(o, separators=(',', ':'))) + 1
acc = J.get('accessors', []); bvs = J.get('bufferViews', [])
def views(x):
    v = []
    if 'bufferView' in x: v.append(x['bufferView'])
    if 'sparse' in x: v += [x['sparse']['indices']['bufferView'], x['sparse']['values']['bufferView']]
    return v
normal, words, targets_with = [], 0, 0
for m in J.get('meshes', []):
    for p in m.get('primitives', []):
        for t in p.get('targets', []):
            if 'NORMAL' in t:
                normal.append(t['NORMAL']); targets_with += 1; words += len(',"NORMAL":%d' % t['NORMAL'])
distinct = sorted(set(normal)); mine = sorted({v for i in distinct for v in views(acc[i])})
others = {v for i, x in enumerate(acc) if i not in set(distinct) for v in views(x)}
out = dict(tool='shape_normal_accessors_of_a_file_their_json_words_length.py', file=os.path.basename(a.glb), sha256=hashlib.sha256(raw).hexdigest(),
           bytes=len(raw), jsonChunkBytesAsItStands=n, wholeJsonWrittenAgainChars=L(J) - 1,
           targetsWithANormal=targets_with, normalAccessors=len(distinct), normalAccessorsChars=sum(L(acc[i]) for i in distinct),
           bufferViewsTheyUse=len(mine), ofThemUsedByAnotherAccessorToo=len(set(mine) & others), bufferViewsChars=sum(L(bvs[v]) for v in mine),
           normalWordsInTheTargetsChars=words)
out['allThreeChars'] = out['normalAccessorsChars'] + out['bufferViewsChars'] + out['normalWordsInTheTargetsChars']
out['charsATargetWithANormal'] = round(out['allThreeChars'] / targets_with, 2) if targets_with else None
json.dump(out, open(a.out, 'w'), indent=1)
print({k: v for k, v in out.items() if k not in ('tool',)})
