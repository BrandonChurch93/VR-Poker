# 45.415's sum, named and forecast there first. BY SUM, weak, zero starts. sum31's lay (a card at the level of what lies under its MIDDLE when it lands) with
# sum52's ends for the player's SLIDING fold of five, on a pile of n0 cards already laid in order (n0 0, 1, 2, 3, 6): the five laid in the counted order and in the
# order of their ends (a tie in the counted order).
import io,contextlib,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))); os.chdir(sys.path[0])
with contextlib.redirect_stdout(io.StringIO()):
    import sum31 as A, sum52 as B
S=A.S; Q=A.Q
def lay(seq,lying):
    lying=list(lying)
    for n in seq:
        p=n%3; lev=1+max([L for (q,L,_) in lying if S.inside(A.R[q],A.PARTS[p][0],A.PARTS[p][1])],default=0); lying.append((p,lev,n))
    return lying
def pairs(lying): return sum(1 for a in range(len(lying)) for b in range(a+1,len(lying)) if lying[a][0]!=lying[b][0] and lying[a][1]==lying[b][1] and Q.depth(A.R[lying[a][0]],A.R[lying[b][0]])>1e-3)
for n0 in (0,1,2,3,6):
    base=lay(range(n0),[])
    e=B.ends('You',tuple(range(5)),n0%3,4,'slides')
    counted=[n0+i for i in range(5)]; byend=[n0+i for i in sorted(range(5),key=lambda i:(e[i],i))]
    L1=lay(counted,base); L2=lay(byend,base)
    lv1={n:L for (_,L,n) in L1}; lv2={n:L for (_,L,n) in L2}
    print(f"pile of {n0}: ends {e}; landing order (the five by their count in the hand) {[n-n0 for n in byend]}; levels of the five in the counted order {[lv1[n] for n in counted]}, as they land {[lv2[n] for n in counted]}; cards at another level {sum(1 for n in counted if lv1[n]!=lv2[n])}; top {max(lv1.values())} against {max(lv2.values())}; box pairs at one level crossing {pairs(L1)} against {pairs(L2)}")
