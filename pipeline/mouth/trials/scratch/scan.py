import json, subprocess, sys
base=json.load(open('pipeline/mouth/fit/sal.json'))
for oy,ls,fl,sc in [(-0.0835,0,0.5,1.35),(-0.088,0,0.5,1.35),(-0.091,0,0.5,1.35),(-0.091,0,0.75,1.35),(-0.090,0,0.75,1.5)]:
    d=json.loads(json.dumps(base)); d['origin'][1]=oy; d['lowerShiftMm']=[0,ls,0]; d['lowerFollowsLip']=fl; d['scale']=sc
    json.dump(d,open('/tmp/mi/fit_try.json','w'))
    r=subprocess.run(['python3','pipeline/mouth/fit_mouth.py','--man','sal','--tier','film','--in','/tmp/mi/sal-head.film.in.glb','--out','/tmp/mi/out/scan.glb','--fit','/tmp/mi/fit_try.json'],capture_output=True,text=True)
    rep=json.loads(r.stdout); thr={k:v['points'] for k,v in rep['throughTheFlesh'].items() if v['points']}
    r2=subprocess.run(['python3','pipeline/mouth/look.py','--man','sal','--tier','film','--glb','/tmp/mi/out/scan.glb','--faces','rest,smile,laugh','--views','front'],capture_output=True,text=True)
    L=json.loads(r2.stdout)
    print(oy,ls,fl,sc,'through',thr,'|',{k:(v['middle']['upperTeethOverOpening'],v['shows']['upperTeeth'],v['shows']['lowerTeeth'],v['seeThrough']) for k,v in L.items()},flush=True)
