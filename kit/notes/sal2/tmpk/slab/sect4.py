import sys
sys.path.insert(0,'/tmp/k/slab')
from sect3 import run
bodydir,hd,tier,out=sys.argv[1:5]; poses=sys.argv[5].split(','); kind=sys.argv[6]
if kind=='x': planes=[(0,x,(2,1),(-0.02,0.27,0.93,1.16)) for x in (0.07,0.09,0.11,0.13,0.15)]
if kind=='y': planes=[(1,y,(0,2),(0.0,0.24,-0.04,0.27)) for y in (0.99,1.02,1.045,1.07,1.09)]
run(bodydir,hd,tier,out,poses,planes)
