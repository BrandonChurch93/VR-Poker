import sys, math, json, numpy as np
sys.path.insert(0,'/tmp/vh/hairtree4/pipeline/look/bench/donnie_hair/ears_tripo'); import ear_glbio as g
J,B=g.load(sys.argv[1]); M=g.read_mesh(J,B,'head'); UV=M['UV'].astype(np.float32).astype(float); T=M['T']; N=1024
def cells(t):
    x=[UV[T[t][j],0]*N for j in range(3)]; y=[UV[T[t][j],1]*N for j in range(3)]; n=0
    y0=max(0,math.ceil(min(y)-0.5)); y1=min(N-1,math.floor(max(y)-0.5))
    for r in range(y0,y1+1):
        yc=r+0.5; lo=math.inf; hi=-math.inf
        for j in range(3):
            k=(j+1)%3
            if y[j]==y[k] or yc<min(y[j],y[k]) or yc>max(y[j],y[k]): continue
            xc=x[j]+((yc-y[j])/(y[k]-y[j]))*(x[k]-x[j]); lo=min(lo,xc); hi=max(hi,xc)
        if lo<=hi: n+=max(0,min(N-1,math.floor(hi-0.5-1e-9))-max(0,math.ceil(lo-0.5+1e-9))+1)
    return n
nine=[5800,4991,5771,5770,5799,5801,5834,5798,5832]
c={t:cells(t) for t in nine}; print('nine temple rows, cells of 1,048,576:',c,'largest',max(c.values()),'=',round(max(c.values())/N/N*1000,3),'thousandths')
allc=[cells(t) for t in range(len(T))]; k=int(np.argmax(allc)); print('largest of all',len(T),'triangles: row',k,allc[k],'cells =',round(allc[k]/N/N*1000,3),'thousandths; over 1048 cells:',sum(1 for a in allc if a>N*N*0.001))
