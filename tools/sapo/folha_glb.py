import sys; sys.path.insert(0,'/home/claude/sapo-tools')
from pico import *
from PIL import ImageDraw, ImageFont
import sapo as S
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',18)
G=GLB(sys.argv[1])
RAMPA={'Green':(11,3,'2',(3,1)),'Yellow':(7,15,'claro'),'Red':(9,4,'2'),'Black':(0,0,'chapado'),
 'Mancha':(3,1,'2'),'Flanco':(12,1,'2'),'Barra':(15,9,'claro'),'Dedos':(9,4,'claro'),'Labio':(7,15,'claro'),'Pinta':(7,15,'claro'),
 'Bolsa':(4,2,'2'),'Tampa':(9,4,'2'),'Carta':(7,6,'2'),'Fivela':(10,9,'2')}
NM=[m['name'] for m in G.j['materials']]
import json
MJ=json.load(open(sys.argv[4] if len(sys.argv)>4 else '/home/claude/sapo-tools/manchas.json')); ESC=MJ['escala']; MC=np.array(MJ['manchas'])
def campo(P):
    sh=P.shape[:-1]; Q=P.reshape(-1,3)
    d=np.min(np.linalg.norm(Q[:,None,:]-MC[None,:,:3],axis=2)/MC[None,:,3],axis=1)
    u=Q*ESC; d=d*(1+0.16*np.sin(9*u[:,0]+4*u[:,2])*np.sin(7*u[:,1]+5*u[:,0]))
    return d.reshape(sh)
ATTR=[None]
def modelo(anim='FrogArmature|Frog_Idle',t=0):
    tris,mats=G.malha(pose=G.amostra(anim,t)); cores=[RAMPA[NM[m]] for m in mats]; ATTR[0]=G.ultimo_bind
    E=tris[np.array([NM[m]=='Red' for m in mats])].reshape(-1,3); pix=[]
    for sx in (1,-1):
        e=E[E[:,0]*sx>0]; top=e[e[:,1]>e[:,1].max()-0.08].mean(0); pix.append(((top+np.array([0,0.02,0.02])).tolist(),7))
    return tris,cores,pix
def caber(tris,cores,ry,el,pix=None,sil=False,meta=110):
    at=ATTR[0] if len(ATTR[0])==len(tris) else None
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,silhueta=sil,attr=at,campo=campo)
    rr=np.where((im>=0).any(1))[0]; cc=np.where((im>=0).any(0))[0]; e=max(np.ptp(rr),np.ptp(cc))+1
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,silhueta=sil,alvo=0.85*meta/e,attr=at,campo=campo); return im
tris,cores,pix=modelo()
ang=[('3/4',0.8,0.17),('frente',0.0,0.17),('lado',1.5708,0.0),('costas',3.1416,0.17)]
L1=[];L2=[];L3=[]
for nm,ry,el in ang:
    im=caber(tris,cores,ry,el,pix); L1.append(para_rgb(im,3)); L2.append(para_rgb(caber(tris,cores,ry,el,sil=True),3,fundo=7))
for t in (0.25,0.45,0.65,0.85):
    tr,co,px=modelo('FrogArmature|Frog_Jump',t); L3.append(para_rgb(caber(tr,co,1.5708,0.0,px),3))
# zoom no rosto e no flanco (3/4 de perto)
zim=caber(tris,cores,0.9,0.45,pix,meta=150); z=para_rgb(zim,3)
W=Image.new('RGB',(384*4,384*4+90),rgb(1)); d=ImageDraw.Draw(W)
for i in range(4): W.paste(L1[i],(384*i,30)); W.paste(L2[i],(384*i,414)); W.paste(L3[i],(384*i,798+30))
for i,(nm,_,_) in enumerate(ang): d.text((384*i+8,8),nm,fill=rgb(7),font=F)
d.text((8,798+8),'pulo (lado): 4 quadros da animação',fill=rgb(7),font=F)
W.paste(z.crop((0,0,768,384)) if False else z,(0,1212+30)); d.text((8,1212+8),'zoom: rosto e manchas do dorso',fill=rgb(7),font=F)
# escala do painel anterior
esc=Image.open(sys.argv[3]).crop((0,1242,768,1626)) if len(sys.argv)>3 else None
if esc: W.paste(esc.crop((0,0,384,384)),(420,1242)); d.text((420,1220),'escala: ~5 cm',fill=rgb(7),font=F)
th=W.resize((W.width//5,W.height//5),Image.NEAREST); W.paste(th,(1536-th.width-20,1212+50)); d.text((1536-th.width-20,1212+22),'miniatura de celular (25%)',fill=rgb(7),font=F)
W.save(sys.argv[2])
