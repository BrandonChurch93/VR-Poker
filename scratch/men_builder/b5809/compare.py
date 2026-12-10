import sys, math; sys.path.insert(0,'out/work/men/b5762')
from model import *
for tier in ('rough','film'):
    old=prepare('out/work/men/b5762/yawpos.%s.txt'%tier); new=prepare('out/work/men/b5809/yawpos.%s.txt'%tier)
    print(tier,'sequences',len(old),len(new),'same keys',set(old)==set(new))
    worst={'R':(0,''),'L':(0,''),'H':(0,'')}; n=0; lens=0
    for key in old:
        if key not in new: continue
        a,b=old[key],new[key]
        if len(a)!=len(b): lens+=1
        for ra,rb in zip(a,b):
            n+=1
            for k in 'RLH':
                d=dist(ra['u'][k],rb['u'][k])
                if d>worst[k][0]: worst[k]=(d,'look %.1f %s %s record %d %s | %s'%(key[0],key[1],key[2],ra['i'],ra['drawn'][:28],rb['drawn'][:28]))
    print(' ',tier,n,'records;',lens,'sequences of another length; the place with the turn of the look taken out, before the form -> with it, farthest: right wrist %.3f mm (%s); left wrist %.3f mm (%s); hold %.3f mm (%s)'%(worst['R'][0],worst['R'][1],worst['L'][0],worst['L'][1],worst['H'][0],worst['H'][1]))
    look=[k[0] for k in new if abs(k[0])<1e-6][0]
    for sip in ('sip.1','sip.2'):
        for nm,data in (('before',old),('with the form',new)):
            W={r['i']:r for r in data[(look,sip,'W')]}
            print('   ',sip,nm,'steps 35..42, clip alone: hold',[round(dist(W[s-1]['u']['H'],W[s]['u']['H']),2) for s in range(35,43)],'wrist',[round(dist(W[s-1]['u']['R'],W[s]['u']['R']),2) for s in range(35,43)],'the hold about the wrist',[round(dist([W[s]['u']['H'][j]-W[s]['u']['R'][j] for j in range(3)],[W[s-1]['u']['H'][j]-W[s-1]['u']['R'][j] for j in range(3)]),1) for s in range(35,43)])
