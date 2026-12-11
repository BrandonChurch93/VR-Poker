# sum2_b6435.py — B6435 (5), second print: what the two answers of sum.out do to the lining's other px. Paper only.
import numpy as np
IN=np.array([[0.59719,0.35458,0.04823],[0.07600,0.90834,0.01566],[0.02840,0.13383,0.83777]])
OUT=np.array([[1.60475,-0.53108,-0.07367],[-0.10208,1.10813,-0.00605],[-0.00327,-0.07276,1.07602]])
GAIN=np.array([1.13,0.93,0.93])
def l2s(c): c=np.clip(np.asarray(c,float),0,1); return np.where(c<0.0031308,c*12.92,1.055*c**(1/2.4)-0.055)
def fit(v): return (v*(v+0.0245786)-0.000090537)/(v*(0.983729*v+0.4329510)+0.238081)
def shown(c): c=np.maximum(np.asarray(c,float),0)/0.6; c=np.clip(OUT@fit(IN@c),0,1); return l2s(np.clip(c*GAIN,0,1))*255
def px(c): return np.floor(shown(c)+0.5).astype(int).tolist()
def luma(c): return float(np.dot(np.floor(shown(c)+0.5),[0.299,0.587,0.114]))
L=[0.0,0.0109,0.0358,0.0716,0.0879,0.1736,0.2455,0.3291,1.0]
print('lights (white; 1 = the lining gives back its whole colour): ',L)
print('the px that the print holds and the light the sum gives them: [0,0,0] under 0.0716; [1,0,0] 0.0716-0.1036; [4,0,0] 0.1736; red 7 0.2455; red 11 0.3291')
rows=[('as stored now [10, 2, 2], no floor',np.array([10,2,2])/255,np.zeros(3)),
      ('stored [39, 8, 8] (times 3.88), no floor',np.array([10,2,2])/255*3.88,np.zeros(3)),
      ('stored [255, 51, 51] (times 25.5), no floor',np.array([255,51,51])/255,np.zeros(3)),
      ('as stored now, floor of red alone 0.01156 linear',np.array([10,2,2])/255,np.array([0.01156,0,0])),
      ('as stored now, floor of the stored hue 0.01091 linear in red',np.array([10,2,2])/255,np.array([10,2,2])/10*0.01091)]
for name,st,fl in rows:
    print(name)
    print('   '+'; '.join('light %.4f: %s luma %.1f'%(l,px(l*st+fl),luma(l*st+fl)) for l in L))
