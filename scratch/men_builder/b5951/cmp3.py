# B5977 (2): for each of the 64 files, three prints: on 77035a24 (J), on 7d696ab7 alone (T), after the bake (K).
# clocks and wall times struck as in cmp2.py. Says where a difference first stands: the tip's (J->T) or the bake's (T->K).
import re,sys,os,difflib
src=open('out/work/men/b5951/cmp2.py').read().split("a,b=sys.argv")[0]; exec(src)
def words(A,Bn):
    out=[]; sm=difflib.SequenceMatcher(None,A,Bn,autojunk=False)
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if tag=='equal': continue
        if tag=='replace' and i2-i1==j2-j1:
            for x,y in zip(A[i1:i2],Bn[j1:j2]):
                wx,wy=x.split(),y.split(); s2=difflib.SequenceMatcher(None,wx,wy,autojunk=False)
                out.append(f"{' '.join(wx[:8])[:80]} ...: "+'; '.join(f"[{' '.join(wx[p1:p2])}] -> [{' '.join(wy[q1:q2])}]" for t,p1,p2,q1,q2 in s2.get_opcodes() if t!='equal')[:500])
        else:
            out+=['- '+x[:300] for x in A[i1:i2]]+['+ '+y[:300] for y in Bn[j1:j2]]
    return out
files=[l.strip() for l in open('out/work/men/b5951/order.tip64.txt') if l.strip()]
n=same=0; odd=[]
for f in files:
    J='out/work/men/b5921/read/%s.joined.raw.txt'%f; T='out/work/men/b5951/read/%s.tip.raw.txt'%f; K='out/work/men/b5951/read/%s.bake.raw.txt'%f
    if f in('scene.men.holds',) and not os.path.exists(J): J='out/work/men/b5921/read/%s.joined.raw.txt'%f
    if not os.path.exists(T) or 'END' not in open(T,errors='replace').read()[-200:]: continue
    n+=1; cj=count(J) if os.path.exists(J) else None; ct,ck=count(T),count(K)
    nj=norm(J) if os.path.exists(J) else None; nt,nk=norm(T),norm(K)
    jt=None if nj is None else words(nj,nt); tk=words(nt,nk)
    if jt==[] and tk==[] and cj==ct==ck: same+=1; print(f"{f}: {ct}; the same print on 77035a24, on 7d696ab7 and after the bake"); continue
    print(f"{f}: 77035a24 {cj} | 7d696ab7 {ct} | after the bake {ck}")
    print(f"   77035a24 -> 7d696ab7 (the tip's): {'no print of 77035a24' if jt is None else str(len(jt))+' lines differ'}")
    for l in (jt or [])[:12]: print('      '+l)
    print(f"   7d696ab7 -> after the bake (the bake's): {len(tk)} lines differ")
    for l in tk[:12]: print('      '+l)
    if jt and not tk: odd.append(f)
print(f"read on 7d696ab7 so far: {n} of {len(files)}; the same three ways {same}")
