# entry 14 (e): the stack's shape in a COPY of public/models/table/table_props.film.glb: the corners of its points, by the GLB's JSON part. Nothing written.
import json,struct,sys,shutil
shutil.copy('/home/user/wt/public/models/table/table_props.film.glb','/tmp/b7838/props.film.copy.glb')
b=open('/tmp/b7838/props.film.copy.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n])
names=[x.get('name') for x in j['nodes']]
for i,nd in enumerate(j['nodes']):
    if 'tack' in (nd.get('name') or '') or 'bill' in (nd.get('name') or '').lower():
        m=j['meshes'][nd['mesh']] if 'mesh' in nd else None
        print('node',nd.get('name'),'scale',nd.get('scale'),'rot',nd.get('rotation'),'tr',[round(v,4) for v in nd.get('translation',[0,0,0])],'children',len(nd.get('children',[])))
        if m:
            for p in m['primitives']:
                a=j['accessors'][p['attributes']['POSITION']]; mn,mx=a['min'],a['max']
                print('   mesh',m.get('name'),'points',a['count'],'size mm',[round((mx[k]-mn[k])*1000,1) for k in range(3)],'min',[round(v*1000,1) for v in mn],'max',[round(v*1000,1) for v in mx])
print(len(names),'nodes')
