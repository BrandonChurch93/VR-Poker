# for two prints of a file: the words that differ in each differing line pair (clocks struck as in cmp2.py)
import re,sys,difflib
sys.path.insert(0,'out/work/men/b5951')
src=open('out/work/men/b5951/cmp2.py').read().split("a,b=sys.argv")[0]; exec(src)
a,b,f=sys.argv[1:4]
A,Bn=norm(pathof(a,f)),norm(pathof(b,f))
sm=difflib.SequenceMatcher(None,A,Bn,autojunk=False)
for tag,i1,i2,j1,j2 in sm.get_opcodes():
    if tag=='equal': continue
    if tag=='replace' and i2-i1==j2-j1:
        for x,y in zip(A[i1:i2],Bn[j1:j2]):
            wx,wy=x.split(),y.split(); s2=difflib.SequenceMatcher(None,wx,wy,autojunk=False)
            parts=[f"[{' '.join(wx[p1:p2])}] -> [{' '.join(wy[q1:q2])}]" for t,p1,p2,q1,q2 in s2.get_opcodes() if t!='equal']
            print(f"  {' '.join(wx[:7])[:90]} ...: "+'; '.join(parts)[:700])
    else:
        for x in A[i1:i2]: print('  - '+x[:400])
        for y in Bn[j1:j2]: print('  + '+y[:400])
