exec(open('/tmp/vh/unturn_try.py').read().split("print('before any unturn")[0])
bi=np.where(body)[0]
for face,shapes in C['faces'].items():
    Q=mr.posed(g,shapes); al=(Q[bi]-c)@ax; o=np.argsort(-al)[:6]
    print(face,'furthest body points',[(int(bi[k]),round((al[k]-corner)*1e3,2)) for k in o])
b90=over(full0,90); b80=over(full0,80)
print('turned over 90:',int(b90.sum()),'over 80',int(b80.sum()))
for t in np.where(b80)[0]:
    q=tk[t]; e=[np.linalg.norm(P[q[i]]-P[q[(i+1)%3]])*1e3 for i in range(3)]
    print(' tri',q.tolist(),'body',body[q].astype(int).tolist(),'sides mm',np.round(e,2).tolist(),'moves along lens right mm',np.round(full0[q]@ax*1e3,2).tolist(),'move sizes',np.round(np.linalg.norm(full0[q],axis=1)*1e3,2).tolist(),'rest along mm',np.round((P[q]-c)@ax*1e3,2).tolist(), 'blink down mm', np.round(-blink[q,1]*1e3,1).tolist())
