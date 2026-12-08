#!/usr/bin/env python3
"""shear.py <head.glb> <name>: the lower row's step down in mouthLowerDownLeft + mouthLowerDownRight (both at 1) as a line of the head's
x, 1 mm bins (mean of the draw teeth_lower's points in the bin): the step at the middle, the largest difference of step across 6 mm
of x (one tooth) within 8 mm of the row's middle, and anywhere. Prints mm; judges nothing."""
import json,struct,sys,numpy as np
b=open(sys.argv[1],'rb').read(); jl=struct.unpack('<I',b[12:16])[0]; g=json.loads(b[20:20+jl]); bin_=b[20+jl+8:]
def acc(i):
    a=g['accessors'][i]; v=g['bufferViews'][a['bufferView']]; off=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride',0) or 12
    return np.array([np.frombuffer(bin_,np.float32,3,off+k*st) for k in range(a['count'])])
nd=[n for n in g['nodes'] if n.get('name')=='teeth_lower'][0]; m=g['meshes'][nd['mesh']]; names=m['extras']['targetNames']; p=m['primitives'][0]
P0=acc(p['attributes']['POSITION'])*1000; d=sum(acc(p['targets'][names.index(n)]['POSITION']) for n in ('mouthLowerDownLeft','mouthLowerDownRight'))*1000
x=P0[:,0]; xm=0.5*(x.min()+x.max()); bins=np.floor(x-xm).astype(int); line={k:float(d[bins==k,1].mean()) for k in sorted(set(bins))}
ks=sorted(line); mid=line[min(ks,key=abs)]
def most(sel):
    best=(0,0)
    for k in ks:
        if k+6 in line and sel(k) and sel(k+6):
            v=abs(line[k+6]-line[k]); best=max(best,(v,k+3))
    return best
a=most(lambda k: abs(k)<=8); w=most(lambda k: True)
print(f"{sys.argv[2]}: step at the middle {mid:.1f} mm; least {max(line.values()):.1f}, most {min(line.values()):.1f}; largest difference across 6 mm within 8 mm of the middle {a[0]:.2f} mm (at {a[1]:+d} mm); anywhere {w[0]:.2f} mm (at {w[1]:+d} mm; -x his right)")
