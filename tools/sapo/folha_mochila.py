import sys, json; sys.path.insert(0,'/home/claude/sapo-tools')
from pico import *
from PIL import ImageDraw, ImageFont
import acessorios as AC
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',18)
G=GLB(sys.argv[1]); NM=[m['name'] for m in G.j['materials']]
RAMPA={'Green':(11,3,'2',(3,1)),'Yellow':(7,15,'claro'),'Red':(9,4,'2'),'Black':(0,0,'chapado'),'Alca':(4,2,'2'),
 'Bolsa':AC.COURO,'Tampa':AC.TAMPA,'Costura':AC.COSTURA,'Correia':AC.CINTA,'Fivela':AC.METAL,'Bolso':AC.TAMPA,'Argola':AC.METAL,
 'Carta':AC.PAPEL,'Lacre':AC.LACRE,'Selo':AC.SELO,'Coroa':AC.OURO,'Gema':AC.RUBI,'GemaAzul':AC.SAFIRA,'Quepe':AC.QUEPE,'Aba':AC.ABA,'Distintivo':AC.METAL,'Petala':AC.PETALA,'Miolo':AC.MIOLO}
MJ=json.load(open('/home/claude/sapo-tools/manchas.json')); ESC=MJ['escala']; MC=np.array(MJ['manchas'])
def campo(P):
    sh=P.shape[:-1]; Q=P.reshape(-1,3)
    d=np.min(np.linalg.norm(Q[:,None,:]-MC[None,:,:3],axis=2)/MC[None,:,3],axis=1)
    u=Q*ESC; d=d*(1+0.16*np.sin(9*u[:,0]+4*u[:,2])*np.sin(7*u[:,1]+5*u[:,0])); return d.reshape(sh)
def modelo(chapeu=None):
    tris,mats=G.malha(pose=G.amostra('FrogArmature|Frog_Idle',0)); bind=G.ultimo_bind
    esconder=set(sum([AC.GRUPOS[g] for g in ('Coroa','Quepe','Flor') if g!=chapeu],[]))
    k=np.array([NM[m] not in esconder for m in mats])
    tris,mats,bind=tris[k],mats[k],bind[k]
    cores=[RAMPA[NM[m]] for m in mats]
    # a gema vermelha/azul alternada: usa o índice da gema
    gi=[i for i,m in enumerate(mats) if NM[m]=='Gema']
    
    for i,mm in enumerate(mats):
        if NM[mm]=='Bolsa': cores[i]=(2,0,'2') if False else cores[i]
    E=tris[np.array([NM[m]=='Red' for m in mats])].reshape(-1,3); pix=[]
    for sx in (1,-1):
        e=E[E[:,0]*sx>0]; top=e[e[:,1]>e[:,1].max()-0.08].mean(0); pix.append(((top+np.array([0,0.02,0.02])).tolist(),7))
    return tris,cores,pix,bind
def modelo_p(anim,t):
    tris,mats=G.malha(pose=G.amostra(anim,t)); bind=G.ultimo_bind
    esconder=set(sum([AC.GRUPOS[g] for g in ('Coroa','Quepe','Flor')],[]))
    k=np.array([NM[m] not in esconder for m in mats]); tris,mats,bind=tris[k],mats[k],bind[k]
    cores=[RAMPA[NM[m]] for m in mats]
    E=tris[np.array([NM[m]=='Red' for m in mats])].reshape(-1,3); pix=[]
    for sx in (1,-1):
        e=E[E[:,0]*sx>0]; top=e[e[:,1]>e[:,1].max()-0.08].mean(0); pix.append(((top+np.array([0,0.02,0.02])).tolist(),7))
    return tris,cores,pix,bind
def vista(m,ry,el,meta=110):
    tris,cores,pix,bind=m
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,attr=bind,campo=campo)
    rr=np.where((im>=0).any(1))[0]; cc=np.where((im>=0).any(0))[0]; e=max(np.ptp(rr),np.ptp(cc))+1
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,alvo=0.85*meta/e,attr=bind,campo=campo); return para_rgb(im,3)
I='FrogArmature|Frog_Idle'; J='FrogArmature|Frog_Jump'
parado=modelo_p(I,0); est=modelo_p(J,0.42); ag=modelo_p(J,0.3); pou=modelo_p(J,0.6)
cel=[[('mochila: costas',vista(parado,3.1416,0.5)),('mochila: 3/4 de trás',vista(parado,2.5,0.45)),('mochila: de lado',vista(parado,1.5708,0.25)),('mochila: de frente (alças)',vista(parado,0.0,0.35))],
     [('pulo: agachando',vista(ag,2.5,0.4)),('pulo: pernas esticadas',vista(est,2.5,0.4)),('pulo: esticado de lado',vista(est,1.5708,0.2)),('pulo: pousando',vista(pou,2.5,0.4))]]
W=Image.new('RGB',(384*4,2*414),rgb(1)); d=ImageDraw.Draw(W)
for r,lin in enumerate(cel):
    for c,(t,im) in enumerate(lin): W.paste(im,(384*c,414*r+30)); d.text((384*c+8,414*r+6),t,fill=rgb(7),font=F)
W.save(sys.argv[2])
