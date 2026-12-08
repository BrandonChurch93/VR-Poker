# python3 tp.py <face> <test folder> x0 x1 z0 z1 [zoom] : [last committed still | test still | F2] with grid -> /tmp/vh/tp_<face>.png
import sys, glob, os, subprocess
from PIL import Image
face, folder = sys.argv[1], sys.argv[2]
BOX=(150,50,770,800)
pairs=sorted(glob.glob('pipeline/look/bench/vince_head_faces/*_%s_*F2.png'%face), key=os.path.getmtime)
last=Image.open(pairs[-1]).convert('RGB')
f2=last.crop((last.width-620,0,last.width,750))
keeps=sorted(glob.glob('out/work/vince_head/pair/*/preset_%s.png'%face), key=os.path.getmtime)
b=Image.open(keeps[-1]).convert('RGB').crop(BOX)
t=Image.open(os.path.join(folder,'preset_%s.png'%face)).convert('RGB').crop(BOX)
can=Image.new('RGB',(3*620+32,750),(128,128,128))
for i,c in enumerate((b,t,f2)): can.paste(c,(i*636,0))
can.save('/tmp/vh/tpraw_%s.png'%face)
subprocess.run(['python3','/tmp/vh/fz.py','/tmp/vh/tpraw_%s.png'%face,'/tmp/vh/tp_%s.png'%face]+sys.argv[3:])
