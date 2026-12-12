from PIL import Image, ImageDraw
rows=[("6afd06e1 on the scratch (cb4dc3ada): sheet rises 38..48 deg","/tmp/k/slab/p_v1m"),("0e026383: sheet rises 30..40 deg, gives way with the collar","/tmp/k/slab/p_v3")]
cols=[("film","t0","tick 0, at rest"),("film","t124","tick 124, head turned"),("rough","t0","tick 0, at rest"),("rough","t124","tick 124, head turned")]
box=(236,56,416,216); S=3
w=(box[2]-box[0])*S; h=(box[3]-box[1])*S; pad=6; top=34
W=len(cols)*(w+pad)+pad; H=len(rows)*(h+top+pad)+pad
out=Image.new("RGB",(W,H),(24,24,24)); d=ImageDraw.Draw(out)
for r,(rl,dirn) in enumerate(rows):
    for c,(tier,t,cl) in enumerate(cols):
        im=Image.open(f"{dirn}/{tier}.{t}.png").convert("RGB").crop(box).resize((w,h),Image.NEAREST)
        x=pad+c*(w+pad); y=pad+r*(h+top+pad)
        d.text((x,y+2),f"{tier}, {cl}",fill=(230,230,230)); d.text((x,y+17),rl,fill=(230,230,230))
        out.paste(im,(x,y+top))
        # the row's box x 307..347 y 96..167
        bx=(x+(307-box[0])*S, y+top+(96-box[1])*S, x+(348-box[0])*S, y+top+(168-box[1])*S)
        ImageDraw.Draw(out).rectangle(bx,outline=(255,255,0))
out.save("/tmp/k/slab/pair/b2461_4_final.jpg",quality=88); print(out.size)
