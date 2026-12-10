# glbimgs.py <file.glb>: each picture inside a GLB: its name, kind, bytes, width x height and the first 12 of its sha256. Reads the file only.
import json, struct, sys, hashlib
f = open(sys.argv[1], 'rb').read()
n = struct.unpack('<I', f[12:16])[0]
j = json.loads(f[20:20+n])
bin0 = 20 + n + 8
for i, im in enumerate(j.get('images', [])):
    bv = j['bufferViews'][im['bufferView']]
    b = f[bin0 + bv.get('byteOffset', 0): bin0 + bv.get('byteOffset', 0) + bv['byteLength']]
    wh = '?'
    if b[:8] == b'\x89PNG\r\n\x1a\n': wh = '%dx%d' % struct.unpack('>II', b[16:24])
    elif b[:4] == b'RIFF' and b[12:16] == b'VP8X': wh = '%dx%d' % (1 + int.from_bytes(b[24:27], 'little'), 1 + int.from_bytes(b[27:30], 'little'))
    elif b[:4] == b'RIFF' and b[12:16] == b'VP8L':
        v = int.from_bytes(b[21:25], 'little'); wh = '%dx%d' % ((v & 0x3FFF) + 1, ((v >> 14) & 0x3FFF) + 1)
    elif b[:4] == b'RIFF' and b[12:16] == b'VP8 ': wh = '%dx%d' % (struct.unpack('<H', b[26:28])[0] & 0x3FFF, struct.unpack('<H', b[28:30])[0] & 0x3FFF)
    elif b[:2] == b'\xff\xd8':
        k = 2
        while k < len(b):
            m = b[k+1]; L = struct.unpack('>H', b[k+2:k+4])[0]
            if m in (0xC0, 0xC1, 0xC2): wh = '%dx%d' % (struct.unpack('>H', b[k+7:k+9])[0], struct.unpack('>H', b[k+5:k+7])[0]); break
            k += 2 + L
    elif b[:12] == b'\xabKTX 20\xbb\r\n\x1a\n': wh = '%dx%d' % struct.unpack('<II', b[20:28])
    print('  img%-3d %-46s %-11s %8d bytes %-10s %s' % (i, im.get('name'), im.get('mimeType'), len(b), wh, hashlib.sha256(b).hexdigest()[:12]))
