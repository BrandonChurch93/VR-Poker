import re
rows=[]
for l in open("/tmp/wp/fo49/compare.b3.txt",errors="replace"):
    m=re.match(r"UNIT (\w+) (\d+) (left|right)( \(forearm HELD[^)]*\))?: (\d+) read, (\d+) counted out, (\d+) held; (.*)",l)
    if not m: continue
    rest=m.group(8)
    words=[]
    for w in re.finditer(r"(\S+) (INSIDE|OUT|OPEN) (STANDS|FALLS|open): in it at or after the hold in (\d+) of (\d+) judged(?: \(([0-9.]+) to ([0-9.]+) mm under its top\))?",rest):
        s="%s %s of %s"%(w.group(1),w.group(4),w.group(5))
        if w.group(6): s+=" (%s to %s)"%(w.group(6),w.group(7))
        s+=" [%s%s]"%(w.group(2)," "+w.group(3) if w.group(3)!="open" else "")
        words.append(s)
    lw=re.search(r"glass.You ([0-9.]+) to ([0-9.]+), the bottle ([0-9.]+) to ([0-9.]+) mm",rest)
    rows.append("| %s %s | %s | %s/%s/%s | %s | %s to %s | %s to %s |"%(m.group(1),m.group(2),m.group(3),m.group(5),m.group(6),m.group(7),"; ".join(words) if words else "nothing",lw.group(1),lw.group(2),lw.group(3),lw.group(4)))
print("| place | hand | read/counted out/held | the cloth inside at or after the hold: thing, starts of judged (mm under its top) [the forecast's word] | least way to glass.You, mm | least way to the bottle, mm |")
print("|---|---|---|---|---|---|")
for r in rows: print(r)
print(); print("rows",len(rows))
