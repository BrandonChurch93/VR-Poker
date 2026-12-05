import json,struct,sys
for p in sys.argv[1:]:
    b=open(p,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
    print('==',p.split('/')[-1], 'nodes',[ (x.get('name'),x.get('mesh')) for x in j['nodes'] if 'mesh' in x])
    for i,m in enumerate(j.get('materials',[])): print('  mat',i,m.get('name'),'doubleSided',m.get('doubleSided'),'alphaMode',m.get('alphaMode'), list(m.keys()))
    for i,m in enumerate(j['meshes']): print('  mesh',i,m.get('name'),[ (pr.get('material'), sorted(pr['attributes'].keys())[:12], j['accessors'][pr['indices']]['count']//3) for pr in m['primitives']], 'targets', len(m['primitives'][0].get('targets',[])))
