# SCRATCH of the engine's eighth owner (Dec 2, 2026), kept beside the hand-over. Not read by the game or by any test.
# python3 src/core/HANDOVER.takediff.py <take A> <take B>: every place where two takes differ, counted by field, with the first one.
import json,sys,collections
a=json.load(open(sys.argv[1])); b=json.load(open(sys.argv[2]))
print("top keys", list(a.keys())[:20])
cnt=collections.Counter(); ex={}
def walk(x,y,path,gen):
    if type(x)!=type(y):
        cnt[gen+" :type"]+=1; ex.setdefault(gen+" :type",(path,str(x)[:80],str(y)[:80])); return
    if isinstance(x,dict):
        for k in set(x)|set(y):
            if k not in x: cnt[gen+"."+k+" :added"]+=1; ex.setdefault(gen+"."+k+" :added",(path+"."+k,None,json.dumps(y[k])[:200]))
            elif k not in y: cnt[gen+"."+k+" :gone"]+=1; ex.setdefault(gen+"."+k+" :gone",(path+"."+k,json.dumps(x[k])[:200],None))
            else: walk(x[k],y[k],path+"."+k,gen+"."+k)
    elif isinstance(x,list):
        if len(x)!=len(y): cnt[gen+"[] :len"]+=1; ex.setdefault(gen+"[] :len",(path,len(x),len(y)))
        for i,(p,q) in enumerate(zip(x,y)): walk(p,q,path+"[%d]"%i,gen+"[]")
    else:
        if x!=y:
            cnt[gen+" :value"]+=1; ex.setdefault(gen+" :value",(path,x,y))
walk(a,b,"","")
for k,v in sorted(cnt.items()): print(v,k,ex[k])
