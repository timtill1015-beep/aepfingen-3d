"""Generate periodic, original PBR color/normal tiles for the Äpfingen scene."""
import math, random, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter
import numpy as np

out = Path(sys.argv[1] if len(sys.argv)>1 else 'data/street')
n = 512
rng = random.Random(58061)
noise = np.random.default_rng(58061)
u, v = np.meshgrid(np.arange(n)*2*math.pi/n,np.arange(n)*2*math.pi/n)
def tile(key, rgb, height, strength):
    rgb = np.clip(rgb,0,255).astype('uint8')
    dx = (np.roll(height,-1,1)-np.roll(height,1,1))*.5*strength
    dy = (np.roll(height,-1,0)-np.roll(height,1,0))*.5*strength
    z = 1 / np.sqrt(dx*dx+dy*dy+1)
    nor = np.float32(((-dx*z+1)*127.5,(dy*z+1)*127.5,(z+1)*127.5)).transpose((1,2,0))
    Image.fromarray(rgb).save(out/(key+'-Diffuse.webp'),quality=85,method=6)
    Image.fromarray(nor.astype('uint8')).save(out/(key+'-nor_gl.webp'),quality=86,method=6)
# Angular packed aggregate, with irregular sizes and smaller fragments on top.
cl=Image.new('RGB',(n,n),(104,100,92))
hm=Image.new('L',(n,n),11)
draw, elev = ImageDraw.Draw(cl),ImageDraw.Draw(hm)
for i in range(4300):
    x,y=rng.uniform(0,n),rng.uniform(0,n)
    sx=rng.uniform(2.5,7.3) if i<1300 else rng.uniform(.7,3.8)
    sy=sx*rng.uniform(.55,1.08)
    count=rng.choice((4,5,5,6,7));rot=rng.random()*math.tau
    pts=[]
    for j in range(count):
        a=rot+math.tau*j/count;s=rng.uniform(.79,1.15)
        pts.append((math.cos(a)*sx*s,math.sin(a)*sy*s))
    gray=rng.uniform(108,192);warm=rng.uniform(-6,13)
    for X in ([x]+([x+n] if x<12 else [x-n] if x>n-12 else [])):
        for Y in ([y]+([y+n] if y<12 else [y-n] if y>n-12 else [])):
            ring=[(X+px,Y+py) for px,py in pts]
            draw.polygon(ring,fill=(int(gray+warm),int(gray+warm*.35),int(gray-warm*.5-5)))
            elev.polygon(ring,fill=int(62+min(95,sx*10)+rng.random()*10))
            if sx>3.7:
                draw.line([ring[0],ring[1]],fill=(int(gray*.80),int(gray*.77),int(gray*.73)),width=1)
rgb=np.array(cl,dtype=float)
rgb+=(noise.normal(0,7,(n,n))+5*np.sin(u+2*v)+4*np.cos(2*u-v))[:,:,None]
tile('gravel_58',rgb,np.asarray(hm.filter(ImageFilter.GaussianBlur(1.05)),dtype=float)/255,.95)
# Anisotropic weathered grain. Boards and joints themselves remain true 3D.
warp=.39*np.sin(v)+.23*np.sin(2*v+3*u)+.31*np.sin(3*u-v)
grain=np.sin(43*(u+.014*warp))+.5*np.cos(71*(u+.011*warp)+.5*np.cos(v))
knots=np.sin(8*u+.7*np.sin(v))+np.cos(21*u+.33*np.cos(2*v))
fade=9*np.sin(u+1.4*np.sin(v))+12*np.cos(5*u+.44*np.cos(v))
micro=noise.normal(0,4,(n,n))
val=186+10*grain+7*knots+fade+micro
rgb=val[:,:,None]+np.array([6,1,-7])
tile('wood_58',rgb,(val-micro*.8)/255,.58)
