from PIL import Image
a=Image.open('/tmp/vh/tr/A_pair.png'); b=Image.open('/tmp/vh/tr/B_pair.png')
def crop(im,box,k): c=im.crop(box); return c.resize((c.size[0]*k,c.size[1]*k),Image.LANCZOS)
W=a.size[0]//2
fa=crop(a,(W//2-110,340,W//2+110,560),2); fb=crop(a,(W+W//2-110,340,W+W//2+110,560),2)
pa=crop(b,(230,360,470,660),2); pb=crop(b,(W+230,360,W+470,660),2)
o=Image.new('RGB',(fa.size[0]*2+pa.size[0]*2+30,max(fa.size[1],pa.size[1])),(255,255,255))
x=0
for im in (fa,fb,pa,pb): o.paste(im,(x,0)); x+=im.size[0]+10
o.save('/tmp/vh/nose_now.png'); print(o.size)
