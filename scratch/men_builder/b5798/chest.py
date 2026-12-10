import math
def ph(t): T=(t//4)*4; return math.sin(2*math.pi*(T/60)/4.4)
def act(since,t,pulse=165):
    top=round((since+pulse*60/1000)/4)*4; T=(t//4)*4
    if T<since: return 0
    i=(T-top)//4+1; sh=[0.5,1,0.6,0.3,0.1]
    return sh[i] if 0<=i<5 else 0
def sm(t): x=max(0,min(1,t)); return x*x*(3-2*x)
def share(grab,s): return 1 if s>=grab else sm((s-(grab-6))/6)
def chest(t,off,since): return 0.004*ph(t)*(1-min(1,off)) + -0.004*act(since,t)*(1-min(1,max(0,off)))
since=38879
print('breath row D2.r04 said from tick',since,'(out/work/men/b5608/men.breathact.raw.txt, seed 2); the act\'s top tick',round((since+9.9)/4)*4)
print('phase at 38880 %.6f, at 38884 %.6f; the act at 38880 %.1f, 38884 %.1f, 38888 %.1f'%(ph(38880),ph(38884),act(since,38880),act(since,38884),act(since,38888)))
for grab,name in ((9,'the clip of bb21df51 / e21adde7 / b6d9ada6 (grab 9)'),(12,'the clip of d132284d (grab 12), were the same sip under way on the same ticks (UNKNOWN)')):
    o4=share(grab,4); o3=share(grab,3); a=chest(38880,o4,since); b=chest(38884,o3,since)
    print(name,': share at step 4 %.4f, at step 3 %.4f; chest at 38880 %.3f mm, at 38884 %.3f mm; step %r mm'%(o4,o3,a*1000,b*1000,abs(b-a)*1000))
print('the rise\'s own part of the step with grab 9: %.3f mm; the act\'s part 2.000 mm'%(abs(0.004*ph(38884)-0.004*ph(38880)*(1-share(9,4)))*1000))
print('the common ease\'s largest share step %.4f; times the rise\'s most 4.0 mm = %.3f mm'%(sm(3/6)-sm(2/6),(sm(3/6)-sm(2/6))*4))
for s in (33367,38879,52291):
    top=round((s+9.9)/4)*4
    print('row from',s,'top',top,'the chest\'s steps with no share, mm:',[(t,round(abs(chest(t,0,s)-chest(t-4,0,s))*1000,3)) for t in range(top-4,top+20,4)])
