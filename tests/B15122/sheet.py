"""Unchanged shot pixels at 1:1 before final JPEG encoding; no paint inside a shot."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, hashlib, shutil, sys

folder = Path(sys.argv[1])
assert shutil.disk_usage(folder).free >= 5 * 2**30
def read(name):
    f = folder / "frames" / (name + ".png")
    rec = json.loads(Path(str(f)+".record.json").read_text())
    assert hashlib.sha256(f.read_bytes()).hexdigest() == rec["sha256"]
    return Image.open(f).convert("RGB"), rec

stock, data = read("things")
proof = data["evidence"]
assert len(proof["shown"]) == len(proof["list"]) == 21
assert sorted(t["id"] for t in proof["shown"]) == sorted(t["id"] for t in proof["list"])
c = json.loads(Path("config/showcase.json").read_text())
assert sorted({t["item"] for t in proof["shown"]}) == sorted(t["id"] for t in c["shop"]["items"])
front, a = read("front-clear")
big, b = read("big-clear")
lying, l = read("lying")
assert not a["evidence"]["captions"] and not b["evidence"]["captions"]
assert l["evidence"]["thing"]["heldBy"] is None
paper="#1e201d"
ivory="#fff5de"
gold="#edb662"
def label(im,x,y,text,size,color=ivory,face="Bold",anchor="lt"):
    font=ImageFont.truetype("/usr/share/fonts/truetype/lato/Lato-"+face+".ttf",size)
    d=ImageDraw.Draw(im)
    assert d.textbbox((x,y),text,font=font,anchor=anchor)[2] <= im.width-16
    d.text((x,y),text,font=font,fill=color,anchor=anchor)

sheet=Image.new("RGB",(2880,3520),paper)
label(sheet,80,42,"The house card and all 18 items",78)
label(sheet,2800,68,"VR POKER     /     K     /     WORKING SHEET 02",37,gold,anchor="rt")
sheet.paste(stock,(80,152))
for x,title,im in [(80,"In hand   /   Bad ideas",front),(1456,"Big view   /   Road flare",big)]:
    label(sheet,x,1736,title,52)
    sheet.paste(im.crop((688,285,2032,1261)),(x,1816))
label(sheet,80,2847,"On the felt   /   Buy it again",52)
sheet.paste(lying.crop((688,489,2032,1049)),(80,2924))
label(sheet,1456,2847,"Back to front, left to right",52)
for i,line in enumerate(["Fire extinguisher, boombox","Whiskey, beer, glass, peanuts, camera, tonic, hairspray","Road flare, bottle rocket, pink ball, roll of quarters","Firecrackers, clippers, three darts, pair of dice, lighter"]):
    label(sheet,1456,2952+99*i,str(i+1).zfill(2),42,gold)
    label(sheet,1544,2952+99*i,line,43,ivory,"Regular")
label(sheet,1456,3410,"Rough game stills   /   12ae87145f   /   1987",37,gold)
for im in [sheet,sheet.resize((1047,1280),Image.Resampling.LANCZOS)]:
    name=f"VR Poker - The Buy Menu And Its Things 02 - {im.width}x{im.height}.jpg"
    im.save(folder/name,quality=96,subsampling=0)
    print(name)

comparison=Image.new("RGB",(2560,1640),paper)
for i,n in enumerate(["front","big"]):
    lens,lrec=read(n)
    seat,srec=read(n+"-seat")
    assert lrec["take"]==srec["take"] and lrec["frame"]==srec["frame"]
    for j,(pic,title) in enumerate([(seat,"Seat"),(lens,"26° reading lens")]):
        label(comparison,1280*j+36,820*i+30,title+"    /    frame "+str(lrec["frame"]),40)
        comparison.paste(pic.resize((1280,720),Image.Resampling.LANCZOS),(1280*j,820*i+100))
comparison.save(folder/"Same frames - seat and reading lens.jpg",quality=95,subsampling=0)
