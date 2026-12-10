import numpy as np, json, sys
s, d, t = (float(x) for x in sys.argv[1:4]); extra = json.loads(sys.argv[4]) if len(sys.argv) > 4 else {}
D=np.array([0.6061,-0.5150,0.6061]); c,s_=np.cos(np.radians(9.5)),np.sin(np.radians(9.5)); D=np.array([c*D[0]-s_*D[1], s_*D[0]+c*D[1], D[2]]); N=np.array([0.480625,0.100130,0.871133]); T=np.cross(D,N); T/=np.linalg.norm(T)
extra['move']=[round(float(v),4) for v in (-s*D+d*N+t*T)]; print(json.dumps(extra))
