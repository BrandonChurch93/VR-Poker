import sys,json
sys.path.insert(0,'/tmp/k/slab')
from glb import Glb
for t in ['film','rough']:
    g=Glb(f'/tmp/k/vest/g_fc/sal-body.{t}.glb'); j=g.j
    print(t,'bin',len(g.bin),'acc',len(j['accessors']),'views',len(j['bufferViews']),'keys',list(j.keys()))
    for nd in j['nodes']:
        if 'mesh' in nd:
            m=j['meshes'][nd['mesh']]
            for p in m['primitives']:
                at={k:(v,j['accessors'][v]['componentType'],j['accessors'][v]['type'],j['accessors'][v]['count'],j['accessors'][v].get('normalized')) for k,v in p['attributes'].items()}
                ia=j['accessors'][p['indices']]
                print(' ',nd['name'],'mesh',nd['mesh'],'skin',nd.get('skin'),'mat',p.get('material'),'idx',p['indices'],ia['componentType'],ia['count']//3,'targets',len(p.get('targets',[])),m.get('extras'))
                print('    ',at)
                if nd['name'] in('sal_shirt','sal_body'):
                    for k,v in list(p['attributes'].items())+[('idx',p['indices'])]:
                        a=j['accessors'][v]; bv=j['bufferViews'][a['bufferView']]
                        print('     ',k,a,bv)
    print(' materials',[(m['name'],m.get('doubleSided')) for m in j['materials']])
    print(' asset',j['asset'], 'buffers',j['buffers'])
    # accessor sharing
    from collections import Counter
    c=Counter(a.get('bufferView') for a in j['accessors']); print(' shared views',[k for k,v in c.items() if v>1][:10])
