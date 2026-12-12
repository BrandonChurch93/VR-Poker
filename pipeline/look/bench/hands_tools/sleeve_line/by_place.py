import re,json
u={}; order=[]
for l in open("/tmp/wp/fo49/read_table.md"):
    c=[x.strip() for x in l.strip().strip("|").split("|")]
    if len(c)!=6 or c[0] in("place","---"): continue
    ins=[] if c[3]=="nothing" else [re.sub(r" \[.*?\]","",w).replace(" 10 of 10","") for w in c[3].split("; ") if not re.search(r" 0 of ",w)]
    u[(c[0],c[1])]=", ".join(ins) if ins else "nothing"
    if c[0] not in order: order.append(c[0])
read={("%s %d"%(o,k)):w for o,k,w in json.load(open("/tmp/wp/fo44/places.json"))["read"]}
print("| place | the shop's list (B6577 (3), B6582) | right hand: the cloth in, 10 of 10 starts (mm under its top) | left hand: the cloth in, 10 of 10 starts (mm under its top) |")
print("|---|---|---|---|")
n=[0,0,0]
for p in order:
    w=read[p]; r=u.get((p,"right"),"not read (the shop's list has no such place for the right hand)"); l=u[(p,"left")]
    print("| %s | %s | %s | %s |"%(p.replace("_"," "),"both hands" if w=="both" else "the left hand alone",r,l))
    n[0]+=1; n[1]+=(r=="nothing"); n[2]+=(l=="nothing")
nr=sum(1 for p in order if (p,"right") in u)
print(); print("places",n[0],"; right hand read at",nr,", the cloth in nothing at",n[1],"; left hand read at",n[0],", the cloth in nothing at",n[2])
