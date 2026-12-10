import json,sys,math
D='/tmp/k/b5801/'
for t in ['rough','film']:
    b=json.load(open(D+f'e.before.{t}.json')); a=json.load(open(D+f'e.after.{t}.json'))
    print('==',t)
    for k,o in [('before',b),('after',a)]:
        print(k,'home',o['home']); print(k,'sweep',o['sweep'])
    for name in a['clips']:
        ca=a['clips'][name]; cb=b['clips'][name]
        print(name,'steps',ca['steps'],'laysDown',ca['laysDown'],'fit before',{k:round(v,3) for k,v in cb['fitTurnDeg'].items()},'after',{k:round(v,3) for k,v in ca['fitTurnDeg'].items()})
        # E7 step growth
        worst=(0,None)
        for p in ca['pos']:
            pa=ca['pos'][p]; pb=cb['pos'][p]
            mxa=mxb=0
            for s in range(1,len(pa)):
                da=math.dist(pa[s],pa[s-1]); db=math.dist(pb[s],pb[s-1])
                mxa=max(mxa,da); mxb=max(mxb,db)
                if da-db>worst[0]: worst=(da-db,(p,s,round(db,3),round(da,3)))
            moved=max(math.dist(x,y) for x,y in zip(pa,pb))
            print('   ',p,'most step before %.3f after %.3f; most moved %.3f mm'%(mxb,mxa,moved))
        print('    most growth of a step: %.3f mm'%worst[0],worst[1])
        if 'idle' in name:
            for k,o in [('before',cb),('after',ca)]:
                r=min(o['rows'],key=lambda r:r['tipToAshtray']); print('   ',k,'nearest step to ashtray',r)
                r=min(o['rows'],key=lambda r:r['ringToAshtray']); print('   ',k,'nearest by ring',r)
        else:
            for k,o in [('before',cb),('after',ca)]:
                rows=o['rows'][2:o['steps']-2]
                r=min(rows,key=lambda r:r['cardToTip']); r2=min(rows,key=lambda r:r['cardToRing'])
                print('   ',k,'least card-tip (steps 2..n-3)',r['cardToTip'],'at',r['step'],'; least card-ring',r2['cardToRing'],'at',r2['step'])
