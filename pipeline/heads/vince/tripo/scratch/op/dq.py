import json,sys,numpy as np
sys.path.insert(0,'/dev/shm/vh/op'); import rd
peak=json.load(open('/dev/shm/vh/op/peak.json'))
for t in ('film','rough'):
    Pc,Tc,part,eyes,F=rd.load(f'/tmp/vh/fl/sh/m3/vince-head.{t}.glb'); Qc=Pc+sum(w*Tc[k] for k,w in peak.items())
    for d in sys.argv[1:]:
        P,T,part,eyes,F=rd.load(f'{d}/vince-head.{t}.glb'); Q=P+sum(w*T[k] for k,w in peak.items())
        dd=(Q-Qc)*1000; n=np.linalg.norm(dd,axis=1); m=n>0.3
        print(d.split('/')[-1],t,'points moved > 0.3 mm at the peak:',int(m.sum()),'greatest %.2f mm'%n.max(),'| parts',sorted(set(part[m].tolist())))
        mc=m&(np.abs(P[:,0])<0.004)
        o=np.where(mc)[0]; o=o[np.argsort(-P[o,1])]
        print('   middle |x|<4 mm (rest y/z -> c peak y/z -> this peak y/z; jawOpen dy c / this):')
        for i in o[:40]: print('     %5d  %.1f/%.1f -> %.1f/%.1f -> %.1f/%.1f ; %.1f / %.1f'%(i,P[i,1]*1000,P[i,2]*1000,Qc[i,1]*1000,Qc[i,2]*1000,Q[i,1]*1000,Q[i,2]*1000,Tc['jawOpen'][i,1]*1000,T['jawOpen'][i,1]*1000))
