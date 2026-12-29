# Sapo carteiro: malha Quaternius CC0 (Frog, Easy Enemy Pack) + bolsa de carteiro. Render picoCAD.
import sys; sys.path.insert(0,'/home/claude/sapo-tools')
from pico import *
def hull2(P):
    P=sorted(set(map(tuple,np.round(P,4))))
    def cr(o,a,b): return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    lo=[];up=[]
    for p in P:
        while len(lo)>=2 and cr(lo[-2],lo[-1],p)<=0: lo.pop()
        lo.append(p)
    for p in reversed(P):
        while len(up)>=2 and cr(up[-2],up[-1],p)<=0: up.pop()
        up.append(p)
    return np.array(lo[:-1]+up[:-1])
G=GLB('/home/claude/sapo-ref/Frog.glb')
# rampas: (luz, sombra, tipo)
R_CORPO=(11,3,'2'); R_BARRIGA=(7,15,'claro'); R_OLHO=(9,4,'2'); R_PUPILA=(0,0,'chapado')
R_BOLSA=(4,2,'2'); R_TAMPA=(9,4,'2'); R_ALCA=(4,2,'2'); R_CARTA=(7,6,'2')
MAT={0:R_CORPO,1:R_BARRIGA,2:R_OLHO,3:R_PUPILA}
def caixa(c,t,rot=np.eye(3)):
    c=np.array(c,float); t=np.array(t,float)/2
    P=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*t
    P=P@rot.T+c
    F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    out=[]
    for a,b,cc,d in F: out+= [[P[a],P[b],P[cc]],[P[a],P[cc],P[d]]]
    return np.array(out)
def roty(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def rotx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def alca(corpo, z0, larg=0.13, folga=0.035, ylim=0.62):
    V=corpo.reshape(-1,3); S=V[np.abs(V[:,2]-z0)<0.09]; S=S[np.abs(S[:,0])<0.95]
    P=hull2(S[:,:2])
    c=P.mean(0); ang=np.arctan2(P[:,1]-c[1],P[:,0]-c[0]); P=P[np.argsort(ang)]
    if ylim is not None: P=P[P[:,1]>ylim]; P=P[np.argsort(-P[:,0])]          # de x+ (lado da bolsa) para x-
    nrm=(P-c); nrm/=np.linalg.norm(nrm,axis=1)[:,None]; P=P+nrm*folga
    if ylim is None: P=np.vstack([P,P[:1]])   # volta inteira em torno do corpo (fecha o anel)
    tris=[]
    for i in range(len(P)-1):
        a,b=P[i],P[i+1]
        A=[a[0],a[1],z0-larg/2];B=[b[0],b[1],z0-larg/2];Cc=[b[0],b[1],z0+larg/2];D=[a[0],a[1],z0+larg/2]
        tris+=[[A,B,Cc],[A,Cc,D]]
    return np.array(tris), P
_ACESS=None
ZPEITO=0.12
import acessorios as AC
def acessorios():
    # monta bolsa, cinta e chapéus na pose parada e prende cada vértice à pele do vértice do corpo mais próximo
    global _ACESS
    if _ACESS: return _ACESS
    tris,mats=G.malha(pose=G.amostra('FrogArmature|Frog_Idle',0)); Xb,Mb=G.ultimo_skin[0]
    corpo=tris[mats==0]; zA=-0.2
    # só pontos do tronco seguram bolsa e alças (perna estica muito no pulo e arrancaria a cinta do lugar)
    p0=G.j['meshes'][0]['primitives'][0]; idx0=G.acc(p0['indices'])[:,0]
    J0=G.acc(p0['attributes']['JOINTS_0']); W0=G.acc(p0['attributes']['WEIGHTS_0'])
    nomes=[G.j['nodes'][n]['name'] for n in G.j['skins'][0]['joints']]
    TRONCO={'Body','Back','Shoulders','Neck','Hips','Torso','root'}
    dom=np.array([nomes[int(J0[v][np.argmax(W0[v])])] in TRONCO for v in idx0])
    cand=np.where(dom[::3])[0]
    # alças: tronco + juntas do quadril e do ombro (a pele da barriga perto das pernas segue essas juntas)
    RAIZ={'BackHip.L','BackHip.R','FrontLeg.L','FrontLeg.L.001'}
    dom2=np.array([nomes[int(J0[v][np.argmax(W0[v])])] in TRONCO|RAIZ for v in idx0]); cand2=np.where(dom2[::3])[0]
    def perto(V, c=None):
        c=cand if c is None else c
        d=((V[:,None,:]-Xb[c*3][None,:,:])**2).sum(2); return c[d.argmin(1)]*3
    tronco=corpo.reshape(-1,3)[dom].reshape(-1,1,3)   # corte das alças só no tronco (não abraça braços e pernas)
    # alças da mochila: duas cintas dando a volta inteira no corpo (costas, lados e barriga), uma atrás dos braços e
    # outra na cintura, segurando a bolsa no lugar
    A,P=alca(tronco,zA,larg=0.13,folga=0.085,ylim=None)
    A2,_=alca(tronco,ZPEITO,larg=0.12,folga=0.07,ylim=None)
    topo=P[np.argmax(P[:,1])]; inc=0.28
    pecas=[(A,(4,2,'2'),'Alca'),(A2,(4,2,'2'),'Alca')]
    Rb=rotx(-inc); ob=np.array([0.0, topo[1]-0.05, zA])
    for T,r,nm in AC.bolsa(): pecas.append(((T.reshape(-1,3)@Rb.T+ob).reshape(-1,3,3),r,nm))
    # topo da cabeça e inclinação
    V=corpo.reshape(-1,3)
    def topo_em(z):
        c=V[(np.abs(V[:,0])<0.12)&(np.abs(V[:,2]-z)<0.06)]; return c[:,1].max()
    zc=0.78; yc=topo_em(zc); pit=np.arctan2(topo_em(zc+0.15)-topo_em(zc-0.15),0.3)
    Rh=rotx(-pit); oh=np.array([0.0,yc-0.03,zc])
    for fn in (AC.coroa,AC.quepe,AC.flor):
        for T,r,nm in fn(): pecas.append(((T.reshape(-1,3)@Rh.T+oh).reshape(-1,3,3),r,nm))
    out=[]
    # a bolsa é rígida: todos os vértices dela seguem o mesmo ponto do corpo (o mais perto do fundo da bolsa), para ela
    # não esticar nem rasgar quando as pernas esticam no pulo; as alças acompanham a pele, vértice a vértice
    k0=int(perto(ob[None])[0])
    kh=int(((Xb[::3]-oh)**2).sum(1).argmin())*3
    for tt,r,nm in pecas:
        Vv=tt.reshape(-1,3)
        if nm in AC.GRUPOS['Bolsa']: k=np.full(len(Vv),k0)
        elif nm in AC.GRUPOS['Coroa']+AC.GRUPOS['Quepe']+AC.GRUPOS['Flor']: k=np.full(len(Vv),kh)
        elif nm=='Alca': k=perto(Vv,cand2)
        else: d=((Vv[:,None,:]-Xb[None,::3,:])**2).sum(2); k=d.argmin(1)*3
        Minv=np.linalg.inv(Mb[k]); loc=np.einsum('vij,vj->vi',Minv,np.c_[Vv,np.ones(len(Vv))])
        out.append((loc,k,r,len(tt),nm))
    _ACESS=out; return out
def sapo(pose='idle', t=0.0, bolsa=True):
    if bolsa: acessorios()
    anim={'idle':'FrogArmature|Frog_Idle','pulo':'FrogArmature|Frog_Jump'}[pose]
    tris,mats=G.malha(pose=G.amostra(anim,t)); cores=[MAT[m] for m in mats]
    pix=[]
    E=tris[mats==2].reshape(-1,3)
    for sx in (1,-1):
        e=E[E[:,0]*sx>0]; top=e[e[:,1]>e[:,1].max()-0.08].mean(0); pix.append(((top+np.array([0,0.02,0.02])).tolist(),7))
    if bolsa:
        Xp,Mp=G.ultimo_skin[0]
        for loc,k,r,n,nm in acessorios():
            V=np.einsum('vij,vj->vi',Mp[k],loc)[:,:3].reshape(-1,3,3)
            tris=np.concatenate([tris,V]); cores+=[r]*n
    return tris,cores,pix

def cilindro(c,r,h,n=12,eixo_y=True):
    c=np.array(c,float); a=np.linspace(0,2*np.pi,n,endpoint=False); out=[]
    top=[c+[r*np.cos(x),h/2,r*np.sin(x)] for x in a]; bot=[c+[r*np.cos(x),-h/2,r*np.sin(x)] for x in a]
    ct=c+[0,h/2,0]; cb=c-[0,h/2,0]
    for i in range(n):
        j=(i+1)%n; out+=[[ct,top[i],top[j]],[cb,bot[j],bot[i]],[top[i],bot[i],bot[j]],[top[i],bot[j],top[j]]]
    return np.array(out)
def cena_escala():
    tris,cores,pix=sapo()
    lo=tris.reshape(-1,3).min(0); comp=tris.reshape(-1,3)[:,2].ptp() if hasattr(np,'x') else np.ptp(tris.reshape(-1,3)[:,2])
    # sapo ~5 cm de focinho a cloaca; a malha mede `comp` (com pernas). 1 cm = comp/6
    cm=comp/6.0
    folha=cilindro([0,lo[1]-0.06,0.1],comp*0.62,0.08,16)
    # recorte em V da folha: só tira triângulos do setor
    cen=folha.mean(1); ang=np.arctan2(cen[:,2]-0.1,cen[:,0]); folha=folha[~((ang>-0.25)&(ang<0.25)&(np.hypot(cen[:,0],cen[:,2]-0.1)>0.05))]
    agua=cilindro([0.6,lo[1]-0.12,0.1],comp*1.0,0.02,20)
    fx=comp*0.95; fx=comp*1.25; barr=cilindro([fx,lo[1]-0.02,-0.4],comp*0.35,0.22,10); haste=caixa([fx,lo[1]+4*cm,-0.4],[0.14,8*cm,0.14])
    miolo=cilindro([fx,lo[1]+8*cm,-0.4],0.35*cm,0.12,10)
    petalas=[]
    for k in range(10):
        a=k*np.pi/5; petalas.append(caixa([fx+np.cos(a)*0.75*cm,lo[1]+8*cm-0.03,-0.4+np.sin(a)*0.75*cm],[0.9*cm,0.05,0.3*cm],roty(-a)))
    extra=[(barr,(4,2,'2')),(agua,(12,1,'2')),(folha,(3,1,'2')),(haste,(3,1,'2')),(miolo,(10,9,'2'))]+[(p,(7,6,'2')) for p in petalas]
    for tt,r in extra: tris=np.concatenate([tris,tt]); cores=cores+[r]*len(tt)
    return tris,cores,pix
