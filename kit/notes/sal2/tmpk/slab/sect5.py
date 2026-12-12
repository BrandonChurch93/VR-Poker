import sys
sys.path.insert(0,'/tmp/k/slab')
import sect3, matplotlib
bodydir,tier,out,poses,kind=sys.argv[1:6]
vals=[float(v) for v in sys.argv[6].split(',')]
if kind=='x': planes=[(0,x,(2,1),(-0.04,0.27,0.93,1.17)) for x in vals]
if kind=='y': planes=[(1,y,(0,2),(0.0,0.26,-0.06,0.27)) for y in vals]
if kind=='z': planes=[(2,z,(0,1),(0.0,0.28,0.93,1.17)) for z in vals]
sect3.run(bodydir,'hd',tier,out,poses.split(','),planes)
