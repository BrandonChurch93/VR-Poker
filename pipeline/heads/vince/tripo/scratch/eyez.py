import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB')
t=a.crop((430,330,770,440)).resize((1700,550),Image.LANCZOS); r=a.crop((1630,330,1970,440)).resize((1700,550),Image.LANCZOS)
c=Image.new('RGB',(1700,1110)); c.paste(t,(0,0)); c.paste(r,(0,560)); c.save('/tmp/vh/A_eye.png')
