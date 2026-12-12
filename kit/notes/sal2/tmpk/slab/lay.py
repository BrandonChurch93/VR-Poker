import sys
from glb import *
for tier in ['film','rough']:
    g=Glb(f'/tmp/k/vest/g_fc/sal-body.{tier}.glb'); j=g.j
    print(tier,'bin',len(g.bin),'acc',len(j['accessors']),'views',len(j['bufferViews']),'meshes',[(i,m['name'],m.get('extras')) for i,m in enumerate(j['meshes'])])
    print(' nodes with mesh',[(n.get('name'),n.get('mesh'),n.get('skin')) for n in j['nodes'] if 'mesh' in n])
    for i in range(len(j['accessors'])-22,len(j['accessors'])):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']] if 'bufferView' in a else None
        print(' ',i,a['type'],a['componentType'],a['count'],'view',a.get('bufferView'),v, 'sparse' if 'sparse' in a else '', 'norm' if a.get('normalized') else '')
    for m in j['meshes']:
        print(' ',m['name'],m['primitives'][0]['attributes'],m['primitives'][0].get('indices'),m['primitives'][0].get('targets'),m['primitives'][0].get('material'),len(m['primitives']))
    print(' last views',j['bufferViews'][-8:])
    print(' anim',len(j.get('animations',[])),'skins',len(j.get('skins',[])),'images',j.get('images'))
    used={}
    for i,a in enumerate(j['accessors']):
        if 'bufferView' in a: used.setdefault(a['bufferView'],[]).append(i)
    multi={k:v for k,v in used.items() if len(v)>1}
    print(' views with >1 accessor',len(multi))
