# B7802 (xv), the finer gaps and A SECOND ROAD for sum22's chief numbers (sum18's way and sat, the places from sum22's cast). By sum, weak.
import io,contextlib,math,sys
sys.argv=['x']; import sum22 as Q
src=open('/dev/shm/b7798/sum18.py').read().replace('if __name__=="__main__":','if False:')
G={}
with contextlib.redirect_stdout(io.StringIO()): exec(src,G)
G['place']=Q.place; base=G['paths']; PAR=[3,0]
def paths(picks):
    ps=base(picks)
    for p in ps: p['t0']=PAR[0]*(p['t0']//3)+PAR[1]*p['id'][0]
    return ps
G['paths']=paths
def second(picks,gapc,after):
    PAR[0]=gapc; PAR[1]=(4*gapc+31) if after else 0
    r=G['run'](picks,"as the lines stand"); return r.split(';')[0].replace('way-in-lain pairs','').strip().split(',')[0], r.split('both on their way')[1].split('of')[0].strip()
if __name__=="__main__":
    print("THE MEN ONE AFTER ANOTHER, finer gaps: gap, spread: both on their way; in a piece that lies (pairs)")
    for step in (18,27,36):
        print(f"  spread {step}: "+"; ".join(f"gap {g}: {t[2]}, {t[0]}" for g in (16,17,18,19,20) for (_,_,t,_) in [Q.one(g,step,True)]))
    print("THREE MEN ON ONE COUNT, finer gaps, spread 18 and 27: "+"; ".join(f"gap {g} spread {s}: {t[2]}, {t[0]}" for s in (18,27) for g in (17,18,19) for (_,_,t,_) in [Q.one(g,s)]))
    print("THE SECOND ROAD: gap, spread, men | sum22 (both on their way; in a piece that lies) | sum18's road")
    for gapc,step,after in ((3,18,False),(3,54,False),(20,27,False),(16,18,True),(20,18,True),(20,36,True),(18,18,True),(19,18,True)):
        picks,_,t,_=Q.one(gapc,step,after); a,b=second(picks,gapc,after)
        print(f"  gap {gapc:2} spread {step} {'one after another' if after else 'on one count':17} | {t[2]:2}; {t[0]:2} | {b}; {a}")
