exec(open('/dev/shm/vh/cn/explore.py').read().split('if __name__')[0])
def lean(I):
    n = I.astype(float) / 127.5 - 1.0; n = n / np.maximum(np.linalg.norm(n, axis=-1, keepdims=True), 1e-9); return np.degrees(np.arccos(np.clip(n[..., 2], -1, 1))), n[..., 0], n[..., 1]
for tier,(u0,u1,du,v0,v1,dv) in {"film":(696,920,8,1256,1356,4),"rough":(684,764,3,26,70,2)}.items():
    g, raw, G, b0, UV, im, bv, pic = load(tier); NP=np.asarray(Image.open(io.BytesIO(pic)).convert('RGB')); l,nx,ny=lean(NP)
    print(tier,'lean from flat, degrees (mean of the cell); then the v part x100'); print('      '+' '.join('%3d'%u for u in range(u0,u1,du)))
    for v in range(v0,v1,dv): print('%5d '%v+' '.join('%3d'%round(l[v:v+dv,u:u+du].mean()) for u in range(u0,u1,du)))
    print('   v part x100'); 
    for v in range(v0,v1,dv): print('%5d '%v+' '.join('%3d'%round(100*ny[v:v+dv,u:u+du].mean()) for u in range(u0,u1,du)))
