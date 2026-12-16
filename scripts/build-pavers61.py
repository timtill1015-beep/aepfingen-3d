"""Generate source-independent, periodic rectangular stone-sett texture."""
import sys
import numpy as np
from pathlib import Path
from PIL import Image
out=Path(sys.argv[1] if len(sys.argv)>1 else 'data/street')
n=512
rng=np.random.default_rng(61497)
j,i=np.mgrid[:n,:n]
row=j//64
x=(i+(row%2)*32)%n
col=x//64
stone=rng.normal(168,14,(8,8))[row,col]
warm=rng.normal(5,3.8,(8,8))[row,col]
X=x%64-31.5;Y=j%64-31.5
radius=5.1
d=np.sqrt(np.maximum(np.abs(X)-24,0)**2+np.maximum(np.abs(Y)-23,0)**2)-radius
grain=rng.normal(0,5,(n,n))
fill=np.clip(-d/2.0,0,1)
a=87*(1-fill)+(stone+grain)*fill
a-=np.exp(-np.power((d+2.5)*.8,2))*12
rgb=a[:,:,None]+np.stack([warm,.30*warm,-.29*warm],axis=2)
height=fill*.4+np.clip(-d/8,0,1)*.18
dx=(np.roll(height,-1,1)-np.roll(height,1,1))*.68
dy=(np.roll(height,-1,0)-np.roll(height,1,0))*.68
z=(dx*dx+dy*dy+1)**-.5
for name,item in [('Diffuse',rgb),('nor_gl',np.stack([(-dx*z+1)*127.5,(dy*z+1)*127.5,(z+1)*127.5],axis=2))]:
 Image.fromarray(np.clip(item,0,255).astype('uint8')).save(out/('setts_61-'+name+'.webp'),quality=83,method=6)
