import sys, json, struct
src,dst,what=sys.argv[1:4]; raw=open(src,'rb').read(); jl=struct.unpack_from('<I',raw,12)[0]; g=json.loads(raw[20:20+jl]); rest=raw[20+jl:]
m=g['materials'][0]
if what=='nonormal': m.pop('normalTexture')
if what=='nometal': m['pbrMetallicRoughness']['metallicFactor']=0.0
if what=='nomr': m['pbrMetallicRoughness'].pop('metallicRoughnessTexture'); m['pbrMetallicRoughness']['metallicFactor']=0.0
j=json.dumps(g,separators=(',',':')).encode(); j+=b' '*((4-len(j)%4)%4)
out=b'glTF'+struct.pack('<II',2,12+8+len(j)+len(rest))+struct.pack('<I',len(j))+b'JSON'+j+rest; open(dst,'wb').write(out); print(what,len(raw),len(out),[x['name'] for x in g['materials']])
