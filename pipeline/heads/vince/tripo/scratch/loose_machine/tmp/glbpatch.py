import sys, json, struct
src, dst = sys.argv[1], sys.argv[2]
b = open(src,'rb').read()
jl = struct.unpack('<I', b[12:16])[0]
j = json.loads(b[20:20+jl]); rest = b[20+jl:]
for op in sys.argv[3:]:
    if op == 'onesided':
        for m in j['materials']: m['doubleSided'] = False
    if op.startswith('eyerough='):
        v = float(op.split('=')[1])
        for m in j['materials']:
            if m['name'].startswith(('clay_eye','clay_iris','clay_pupil')):
                m['pbrMetallicRoughness']['roughnessFactor'] = v
    if op == 'blackeye':
        for m in j['materials']:
            if m['name'].startswith(('clay_eye','clay_iris','clay_pupil')):
                m['pbrMetallicRoughness']['baseColorFactor'] = [0,0,0,1]; m['pbrMetallicRoughness']['roughnessFactor'] = 1.0; m.pop('extensions', None)
    if op.startswith('eyecoat='):
        v = float(op.split('=')[1])
        for m in j['materials']:
            if m['name'].startswith(('clay_eye','clay_iris','clay_pupil')):
                if v <= 0: m.pop('extensions', None)
                else: m['extensions']['KHR_materials_clearcoat']['clearcoatRoughnessFactor'] = v
    if op == 'show':
        for m in j['materials']: print(json.dumps(m)[:400])
js = json.dumps(j, separators=(',',':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
out = b[:8] + struct.pack('<I', 12 + 8 + len(js) + len(rest)) + struct.pack('<I', len(js)) + b'JSON' + js + rest
open(dst,'wb').write(out)
