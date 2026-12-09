#!/usr/bin/env python3
"""test_copy_without_the_normal_picture.py: for a PRINT alone: writes a test copy of a head file whose named material has no
normalTexture, and nothing else changed (the binary chunk is copied byte for byte; the picture stays in it, unused by that
material). The copy is a test file outside the tree: no kind, never placed, never named to anyone as a head.

    python3 -B second_builder/test_copy_without_the_normal_picture.py --glb IN.glb --material donnie_clay_face --out OUT.glb

Prints one line of JSON: both files' sha256 and bytes, the material, what it carried."""
import argparse, hashlib, json, struct, sys
ap = argparse.ArgumentParser(); ap.add_argument('--glb', required=True); ap.add_argument('--material', required=True); ap.add_argument('--out', required=True); a = ap.parse_args()
b = open(a.glb, 'rb').read(); assert b[:4] == b'glTF'; n = struct.unpack('<I', b[12:16])[0]; assert b[16:20] == b'JSON'; J = json.loads(b[20:20 + n]); rest = b[20 + n:]
m = [x for x in J['materials'] if x.get('name') == a.material]; assert len(m) == 1, 'materials of that name: %d' % len(m); had = m[0].pop('normalTexture', None)
if had is None: sys.exit('the material carries no normalTexture')
s = json.dumps(J, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4); out = b'glTF' + struct.pack('<II', 2, 12 + 8 + len(s) + len(rest)) + struct.pack('<I', len(s)) + b'JSON' + s + rest; open(a.out, 'wb').write(out)
sha = lambda x: hashlib.sha256(x).hexdigest()
print(json.dumps(dict(tool='test_copy_without_the_normal_picture.py', of=dict(file=a.glb, sha256=sha(b), bytes=len(b)), copy=dict(file=a.out, sha256=sha(out), bytes=len(out)), material=a.material, normalTextureItCarried=had,
                      binaryChunkSha256=dict(of=sha(rest), copy=sha(out[20 + len(s):])))))
