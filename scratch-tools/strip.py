import sys
from PIL import Image
out=sys.argv[1]; box=tuple(int(x) for x in sys.argv[2].split(',')); files=sys.argv[3:]
W=400; H=int(W*(box[3]-box[1])/(box[2]-box[0])); gap=4
im=Image.new('RGB',(len(files)*W+(len(files)-1)*gap,H+225),(0,0,0))
for i,f in enumerate(files):
    a=Image.open(f).convert('RGB')
    im.paste(a.crop(box).resize((W,H),Image.LANCZOS),(i*(W+gap),0))
    im.paste(a.resize((W,225),Image.LANCZOS),(i*(W+gap),H))
im.save(out,quality=88)
print(out,im.size)
