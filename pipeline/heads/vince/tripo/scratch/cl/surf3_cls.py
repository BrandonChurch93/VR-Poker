L=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); M=np.asarray(Image.open(sys.argv[2]).convert('RGB')).astype(float); over=float(sys.argv[3])
lum=L@[0.2126,0.7152,0.0722]; r,g,b=M[...,0],M[...,1],M[...,2]
cls=np.full(lum.shape,'other',dtype=object)
grey=(abs(r-g)<24)&(abs(g-b)<16)&(r>150)&(r<222); cls[grey]='skin before the line (grey)'
white=(r>=222)&(g>205)&(b>205)&(abs(g-b)<16); cls[white]='the mouth\'s lining, part 5 (white)'
cls[(r-g>110)&(r-b>110)]='upper teeth, part 1 (red)'
cls[(g-r>40)&(g-b>60)]='lower teeth, part 2 (green)'
cls[(r>200)&(g>180)&(b<150)&(r-b>70)]='tongue, part 3 (yellow)'
cls[(r>200)&(b>170)&(r-g>60)&(b-g>40)]='gums, part 4 (magenta)'
cls[(r>200)&(g>110)&(g<190)&(b<140)&(r-g>40)&(g-b>30)]='skin on the mouth piece\'s loop (orange)'
cls[(b-r>16)&(b-g>8)&~((r>200)&(b>170)&(r-g>60))]='skin behind the lips (blue, whole or mixed)'
cls[(g-r>60)&(b-r>60)]='skin seen from behind (cyan)'
