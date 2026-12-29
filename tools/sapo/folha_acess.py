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
def caber(m,ry,el,meta=110):
    tris,cores,pix,bind=m
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,attr=bind,campo=campo)
    rr=np.where((im>=0).any(1))[0]; cc=np.where((im>=0).any(0))[0]; e=max(np.ptp(rr),np.ptp(cc))+1
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,alvo=0.85*meta/e,attr=bind,campo=campo); return para_rgb(im,3)
def recorte(m,ry,el,cx,cy,lado):
    """zoom: renderiza grande e recorta (cx,cy em fração da imagem)"""
    im=caber(m,ry,el,meta=300); w=im.width; x0=int(cx*w-lado/2); y0=int(cy*w-lado/2)
    x0=max(0,min(w-lado,x0)); y0=max(0,min(w-lado,y0))
    return im.crop((x0,y0,x0+lado,y0+lado)).resize((384,384),Image.NEAREST)
sem=modelo(); rei=modelo('Coroa'); qp=modelo('Quepe'); fo=modelo('Flor')
cel=[[('bolsa: 3/4 de trás',caber(sem,2.5,0.45)),('bolsa: costas',caber(sem,3.1416,0.5)),('bolsa: de perto',recorte(sem,2.6,0.55,0.45,0.42,384)),('bolsa: de lado',caber(sem,1.5708,0.25))],
     [('Rei Sapo: 3/4',caber(rei,0.8,0.17)),('Rei Sapo: frente',caber(rei,0.0,0.17)),('Rei Sapo: de perto',recorte(rei,0.6,0.25,0.62,0.4,384)),('Rei Sapo: lado',caber(rei,1.5708,0.0))],
     [('quepe de carteiro',caber(qp,0.8,0.17)),('quepe: de perto',recorte(qp,0.6,0.25,0.62,0.4,384)),('flor na cabeça',caber(fo,0.8,0.17)),('sem chapéu',caber(sem,0.8,0.17))]]
W=Image.new('RGB',(384*4,3*414),rgb(1)); d=ImageDraw.Draw(W)
for r,lin in enumerate(cel):
    for c,(t,im) in enumerate(lin): W.paste(im,(384*c,414*r+30)); d.text((384*c+8,414*r+6),t,fill=rgb(7),font=F)
W.save(sys.argv[2])
