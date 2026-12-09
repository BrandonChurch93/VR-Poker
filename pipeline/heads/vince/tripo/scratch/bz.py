import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB'); box=(250,300,570,520)
t=a.crop(box).resize((960,660),Image.LANCZOS); r=a.crop((box[0]+1200,box[1],box[2]+1200,box[3])).resize((960,660),Image.LANCZOS)
c=Image.new('RGB',(1930,660)); c.paste(t,(0,0)); c.paste(r,(970,0)); c.save('/tmp/vh/B_eye.png')
