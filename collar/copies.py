# The figure's outline on his left where the collar stands, in the copies and in the stills (PIL only; copies are read, never written).
from PIL import Image
def lum(c): return 0.299*c[0]+0.587*c[1]+0.114*c[2]
p3=Image.open('/tmp/gen/refs/P3.png').convert('RGB')
print('P3 copy',p3.size,'front view, his left (the picture\'s right): by row, the last px from the left that is not the ground (ground = the px at x 640 on that row, off by more than 30 levels), its colour, and the colour 6 px inside')
for y in range(380,452,4):
    bg=lum(p3.getpixel((640,y))); x=640
    while x>450 and abs(lum(p3.getpixel((x,y)))-bg)<=30: x-=1
    print('  row',y,'x',x,'%02x%02x%02x'%p3.getpixel((x,y)),'inside %02x%02x%02x'%p3.getpixel((x-6,y)))
print('P3 copy side view (he looks to the picture\'s left; his nape to the right): by row, from the right, first px not the ground (ground = px at x 1330)')
for y in range(380,452,4):
    bg=lum(p3.getpixel((1330,y))); x=1330
    while x>1100 and abs(lum(p3.getpixel((x,y)))-bg)<=30: x-=1
    print('  row',y,'x',x,'%02x%02x%02x'%p3.getpixel((x,y)),'inside %02x%02x%02x'%p3.getpixel((x-6,y)))
D='/tmp/gen/wr/collar/'
for t in ('film','rough'):
    im=Image.open(D+t+'.plain.png').convert('RGB'); idm=Image.open(D+t+'.id.png').convert('RGB')
    print('still',t,': by row, x of the collar\'s last px (the last px that differs between the plain still and the lit one by more than 24 levels), then the dark px (under 70 levels) from there to x 1340: first, last, count')
    for y in range(297,357,3):
        xs=[x for x in range(1180,1360) if max(abs(im.getpixel((x,y))[k]-idm.getpixel((x,y))[k]) for k in range(3))>24]
        e=xs[-1] if xs else None
        dk=[x for x in range((e or 1290)+1,1341) if lum(im.getpixel((x,y)))<70]
        print('  row',y,'collar ends x',e,'| dark px',(dk[0],dk[-1],len(dk)) if dk else 'none')
