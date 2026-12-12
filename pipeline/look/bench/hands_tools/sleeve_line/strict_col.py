import re
rows=[]
for b in ('b1','b2','b3'):
    for l in open('/tmp/wp/fo44/placescloth.ad2d9f1e.%s.txt'%b,errors='replace'):
        m=re.match(r"PLACESCLOTH SUM (\w+) place (\d+) \[[^\]]*\] (left|right): (\d+) starts read, (\d+) counted out and not read; laid at the place in (\d+) \(off ([0-9.]+) to ([0-9.]+) mm\); held in (\d+)",l)
        if m: rows.append((b,)+m.groups())
    
out=["| place | hand | batch | starts read | counted out by the tool (the game tried another place, OR the thing over 3 mm from place k's own landing) | the stricter rule alone would count out | laid within 3 mm of the order's nearest landing (the way off, mm) |","|---|---|---|---|---|---|---|"]
for r in rows:
    b,o,k,s,rd,co,laid,a,z,held=r
    out.append("| %s %s | %s | %s | %s | %s | %s of %d | %s of %s (%s to %s) |"%(o,k,s,b[1],rd,co,("0" if co=="0" else "NOT READ"),int(rd)+int(co),laid,rd,a,z))
open('/tmp/wp/fo52/strict_col.md','w').write("\n".join(out)+"\n")
print("units",len(rows),"; starts read",sum(int(r[4]) for r in rows),"; counted out by the tool",sum(int(r[5]) for r in rows),"; units with any counted out",sum(1 for r in rows if r[5]!='0'),"; laid",sum(int(r[6]) for r in rows),"; the way off, the most %.2f mm"%max(float(r[8]) for r in rows),"; units not of 10 starts",sum(1 for r in rows if r[4]!='10'))
