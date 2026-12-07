#!/usr/bin/env python3
"""spec0.py <in glb> <out glb>: B2438 (3), the control for the STATED line of B2421 (4) (the lamp's mirror-like share of the standard material does not pass
through the base colour): a copy of the head with every material's specular share at 0 (glTF's KHR_materials_specular, specularFactor 0, which three's loader
reads into a physical material's specularIntensity). Nothing else in the file changes: the binary chunk is the same bytes. A control's file, never shipped."""
import sys, json, struct
b = open(sys.argv[1], 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); rest = b[20 + n:]
for m in j['materials']: m.setdefault('extensions', {})['KHR_materials_specular'] = {'specularFactor': 0.0}
u = j.setdefault('extensionsUsed', []); 'KHR_materials_specular' in u or u.append('KHR_materials_specular')
s = json.dumps(j, separators=(',', ':')).encode(); s += b' ' * (-len(s) % 4)
out = b[:8] + struct.pack('<I', 12 + 8 + len(s) + len(rest)) + struct.pack('<I', len(s)) + b'JSON' + s + rest
open(sys.argv[2], 'wb').write(out)
print(json.dumps({'materials': [(m.get('name'), m.get('pbrMetallicRoughness', {}).get('roughnessFactor'), m.get('pbrMetallicRoughness', {}).get('metallicFactor')) for m in j['materials']], 'bytes': len(out), 'binSame': True}))
