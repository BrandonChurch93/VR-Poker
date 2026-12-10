# V1 (a COPY under /tmp, read only): Donnie's collar's back, row by row, at V1's own px (2720 x 1530 = twice the still's 1360 x 765).
from PIL import Image
im=Image.open('/tmp/gen/wr/collar/v1/V1.copy.png').convert('RGB')
def lum(c): return 0.299*c[0]+0.587*c[1]+0.114*c[2]
def kind(c):
    l=lum(c); r,g,b=c
    if l>=105 and r-b>=18 and g-b<12+ (r-g): 
        return 'C' if l>=118 else 'c'      # cream / pale (sleeve, piping, skin)
    if l<62:
        return 'B' if (r-b)>=16 else 'D'   # B = dark and red (the knit band in light); D = dark, no red (hair, stripe, shade)
    return 'r'                               # mid tones: the room's wall, or skin in shade
def runs(y,x0,x1):
    out=[]; 
    for x in range(x0,x1):
        k=kind(im.getpixel((x,y)))
        if out and out[-1][0]==k: out[-1][2]=x
        else: out.append([k,x,x])
    return out
print('kinds: B dark with red (knit band lit), D dark without red (hair, stripe, shade), C/c cream or pale (sleeve, piping, skin), r mid tone (wall; skin in shade)')
print('row | runs from x 2340 to 2540 as kind:first-last (runs under 3 px joined to the left one)')
rows={}
for y in range(690,772,2):
    rr=runs(y,2340,2540); j=[]
    for k,a,b in rr:
        if j and b-a+1<3: j[-1][2]=b
        else: j.append([k,a,b])
    m=[]
    for k,a,b in j:
        if m and m[-1][0]==k: m[-1][2]=b
        else: m.append([k,a,b])
    rows[y]=m
    print(y,'|',' '.join(f'{k}:{a}-{b}' for k,a,b in m))
print('outline against the room, row by row: the last dark or pale px before the wall begins for good (from the right, the first px with 8 dark px in the 10 to its left)')
prev=None
for y in range(690,800,2):
    x=2600
    while x>2400:
        d=sum(1 for q in range(x-10,x) if lum(im.getpixel((q,y)))<62)
        if d>=8: break
        x-=1
    # pale px right of it (piping)
    p=0
    while lum(im.getpixel((x+p,y)))>=100 and p<14: p+=1
    print(y,'dark ends x',x-1,'pale px right of it',p,'| outline x',x-1+p, '' if prev is None else f'(step {x-1+p-prev:+d})'); prev=x-1+p
