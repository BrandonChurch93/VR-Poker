import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGB')
box=(395,405,515,490)
l=a.crop(box).resize((840,595),Image.LANCZOS); r=a.crop((1200+box[0],box[1],1200+box[2],box[3])).resize((840,595),Image.LANCZOS)
o=Image.new('RGB',(1690,595),(255,255,255)); o.paste(l,(0,0)); o.paste(r,(850,0)); o.save(sys.argv[2])
