import sys, json, numpy as np
sys.path.insert(0,'/home/claude/sapo-tools')
from pico import render, para_rgb
T=np.fromfile('/home/claude/vid/pulo_tris.bin',np.float32).reshape(-1,3,3).astype(np.float64)
c=json.load(open('/home/claude/vid/pulo_cores.json')); C=[tuple(c[i:i+3]) for i in range(0,len(c),3)]
img,_,_=render(T,C,tam=int(sys.argv[2]) if len(sys.argv)>2 else 256,rotY=0,elev=0.05,fov=20,alvo=0.95,base=0.1)
r=np.where((img>=0).any(1))[0]; img=img[max(0,r.min()-4):r.max()+5]
from PIL import Image
from pico import rgb
out=np.zeros(img.shape+(3,),np.uint8)
for i in range(16): out[img==i]=rgb(i)
out[img<0]=rgb(7)
Image.fromarray(out).resize((img.shape[1]*2,img.shape[0]*2),Image.NEAREST).save(sys.argv[1]); print('ok')
