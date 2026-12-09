import sys; sys.argv=[sys.argv[0]]+sys.argv[1:]
exec(open('/dev/shm/vh/cn/explore.py').read().split('if __name__')[0])
x0,x1,y0,y1=440,720,560,640
for tier in ("film","rough"):
    g, raw, G, b0, UV, im, bv, pic = load(tier); spec = json.load(open("/dev/shm/vh/pw/t/laugh.%s.json" % tier)); Q = A.lay(g, spec["shapes"]); p = A.proj(Q, spec["world"], CAM); T = front(p, g["tri"], g["part"])
    O, K, Z = raster(p, T, UV, x0, x1, y0, y1); I = Image.open(io.BytesIO(pic)); Wd, H = I.size; tx = O[..., 0] * Wd - 0.5; ty = O[..., 1] * H - 0.5
    print(tier); print('      '+' '.join('%9d'%x for x in range(x0,x1+1,20)))
    for y in range(y0,y1+1,8):
        print('%4d  '%y+' '.join(('%4.0f,%4.0f'%(tx[y-y0,x-x0],ty[y-y0,x-x0]) if not np.isnan(tx[y-y0,x-x0]) else '    -    ') for x in range(x0,x1+1,20)))
