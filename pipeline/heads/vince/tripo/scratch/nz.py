from PIL import Image
a=Image.open('/tmp/vh/tr/A_pair.png'); b=Image.open('/tmp/vh/tr/B_pair.png'); W=a.size[0]//2
def crop(im,box,k): c=im.crop(box); return c.resize((c.size[0]*k,c.size[1]*k),Image.LANCZOS)
t=crop(a,(600-85,430,600+85,560),4); f=crop(a,(W+600-85,430,W+600+85,560),4)
o=Image.new('RGB',(t.size[0]*2+10,t.size[1]),'white'); o.paste(t,(0,0)); o.paste(f,(t.size[0]+10,0)); o.save('/tmp/vh/nf4.png')
p=crop(b,(260,480,480,650),3); q=crop(b,(W+260,480,W+480,650),3)
o=Image.new('RGB',(p.size[0]*2+10,p.size[1]),'white'); o.paste(p,(0,0)); o.paste(q,(p.size[0]+10,0)); o.save('/tmp/vh/np3.png')
