# Acessórios do sapo carteiro: bolsa detalhada e chapéus (coroa do Rei Sapo, quepe de carteiro, chapéu de folha).
# Cada peça é montada num referencial local, levada à pose parada e presa à pele do vértice do corpo mais próximo.
import numpy as np
def rotx(a): c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def roty(a): c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotz(a): c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def _faces(P,F):
    out=[]
    for f in F:
        for k in range(1,len(f)-1): out.append([P[f[0]],P[f[k]],P[f[k+1]]])
    return np.array(out,float)
def caixa(t, ch=0.0):
    """caixa centrada na origem, tamanho t; ch>0 chanfra as 12 arestas (fica arredondada, ainda low poly)"""
    a=np.array(t,float)/2
    if ch<=0:
        P=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)])*a
        return _faces(P,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
    # chanfro: 24 vértices (cada canto vira 3)
    P=[];idx={}
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1):
                for ax in range(3):
                    p=np.array([sx*a[0],sy*a[1],sz*a[2]]); d=np.array([sx,sy,sz],float)
                    q=p.copy()
                    for k in range(3):
                        if k!=ax: q[k]-=d[k]*ch
                    idx[(sx,sy,sz,ax)]=len(P); P.append(q)
    P=np.array(P); F=[]
    # faces grandes
    for ax in range(3):
        for s in(-1,1):
            o=[k for k in range(3) if k!=ax]
            cs=[]
            for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]:
                sg=[0,0,0]; sg[ax]=s; sg[o[0]]=u; sg[o[1]]=v; cs.append(idx[(sg[0],sg[1],sg[2],ax)])
            F.append(cs)
    # faixas das arestas
    for ax in range(3):
        o=[k for k in range(3) if k!=ax]
        for u in(-1,1):
            for v in(-1,1):
                sa=[0,0,0]; sa[o[0]]=u; sa[o[1]]=v
                q=[]
                for s in(-1,1):
                    sg=list(sa); sg[ax]=s
                    q.append(idx[(sg[0],sg[1],sg[2],o[0])]); q.append(idx[(sg[0],sg[1],sg[2],o[1])])
                F.append([q[0],q[1],q[3],q[2]])
    # triângulos dos cantos
    for sx in(-1,1):
        for sy in(-1,1):
            for sz in(-1,1): F.append([idx[(sx,sy,sz,0)],idx[(sx,sy,sz,1)],idx[(sx,sy,sz,2)]])
    return _faces(P,F)
def cilindro(r,h,n=8,r2=None,tampa=True):
    r2=r if r2 is None else r2; a=np.linspace(0,2*np.pi,n,endpoint=False)
    B=[[r*np.cos(x),-h/2,r*np.sin(x)] for x in a]; T=[[r2*np.cos(x),h/2,r2*np.sin(x)] for x in a]
    out=[]
    for i in range(n):
        j=(i+1)%n; out+=[[B[i],T[i],T[j]],[B[i],T[j],B[j]]]
        if tampa: out+=[[[0,h/2,0],T[j],T[i]],[[0,-h/2,0],B[i],B[j]]]
    return np.array(out,float)
def anel(r_ext,r_int,h,n=10):
    a=np.linspace(0,2*np.pi,n,endpoint=False); out=[]
    for i in range(n):
        j=(i+1)%n; c=lambda r,x,y:[r*np.cos(x),y,r*np.sin(x)]
        for (r,yy) in [(r_ext,None),(r_int,None)]:
            p,q=a[i],a[j]; out+=[[c(r,p,-h/2),c(r,p,h/2),c(r,q,h/2)],[c(r,p,-h/2),c(r,q,h/2),c(r,q,-h/2)]]
        for y in(-h/2,h/2):
            out+=[[c(r_int,a[i],y),c(r_ext,a[i],y),c(r_ext,a[j],y)],[c(r_int,a[i],y),c(r_ext,a[j],y),c(r_int,a[j],y)]]
    return np.array(out,float)
def ponta(b,h):
    """pirâmide de base quadrada b, altura h (pontas da coroa)"""
    P=np.array([[-b/2,0,-b/2],[b/2,0,-b/2],[b/2,0,b/2],[-b/2,0,b/2],[0,h,0]])
    return _faces(P,[(0,1,4),(1,2,4),(2,3,4),(3,0,4),(0,3,2,1)])
def mover(T,R=np.eye(3),t=(0,0,0)): return T.reshape(-1,3)@R.T+np.array(t)
def m(T,R,t): return mover(T,R,t).reshape(-1,3,3)

# rampas (luz, sombra, tipo)
COURO=(4,2,'2'); TAMPA=(4,2,'2'); CINTA=(2,0,'2'); METAL=(10,9,'2'); PAPEL=(7,6,'2'); LACRE=(8,2,'2'); SELO=(12,1,'2'); COSTURA=(15,4,'claro')
OURO=(10,9,'2'); RUBI=(8,2,'2'); SAFIRA=(12,1,'2'); QUEPE=(12,1,'2'); ABA=(1,0,'2'); FOLHA=(11,3,'2'); TALO=(3,1,'2')

def bolsa():
    """referencial: x lado, y cima, z para a cabeça; origem no centro do fundo da bolsa"""
    P=[]
    P.append((m(caixa([0.6,0.3,0.48],0.05),np.eye(3),(0,0.15,0)),COURO,'Bolsa'))
    # tampa: chapa em cima e aba que desce atrás (lado do rabo)
    P.append((m(caixa([0.64,0.04,0.5],0.015),np.eye(3),(0,0.315,0.0)),TAMPA,'Tampa'))
    P.append((m(caixa([0.64,0.2,0.04],0.015),np.eye(3),(0,0.22,-0.255)),TAMPA,'Tampa'))
    # costura clara na beira da tampa (fio fino)
    P.append((m(caixa([0.6,0.012,0.012]),np.eye(3),(0,0.123,-0.278)),COSTURA,'Costura'))
    for sx in(-1,1): P.append((m(caixa([0.012,0.18,0.012]),np.eye(3),(sx*0.3,0.22,-0.278)),COSTURA,'Costura'))
    # correia com fivela sobre a aba
    P.append((m(caixa([0.09,0.32,0.03]),np.eye(3),(0,0.2,-0.272)),CINTA,'Correia'))
    P.append((m(caixa([0.09,0.03,0.18]),np.eye(3),(0,0.34,-0.17)),CINTA,'Correia'))
    P.append((m(anel(0.06,0.04,0.025,8),rotx(np.pi/2),(0,0.17,-0.29)),METAL,'Fivela'))
    # bolso lateral
    for sx in(-1,1):
        P.append((m(caixa([0.07,0.17,0.26],0.02),np.eye(3),(sx*0.33,0.12,0.02)),TAMPA,'Bolso'))
        P.append((m(caixa([0.03,0.05,0.05]),np.eye(3),(sx*0.31,0.26,0.0)),METAL,'Argola'))
    # cartas saindo pela frente, por baixo da tampa
    for k,(dx,ang,c) in enumerate([(-0.12,0.18,LACRE),(0.06,-0.08,SELO),(0.18,0.25,LACRE)]):
        R=rotz(ang)@rotx(-0.35)
        P.append((m(caixa([0.2,0.012,0.15]),R,(dx,0.33,0.24)),PAPEL,'Carta'))
        P.append((m(caixa([0.05,0.016,0.04]),R,(dx,0.336,0.27)),c,'Lacre' if c==LACRE else 'Selo'))
    return P

def coroa():
    """origem no topo da cabeça; y para cima"""
    P=[(m(anel(0.22,0.19,0.11,10),np.eye(3),(0,0.07,0)),OURO,'Coroa')]
    for k in range(5):
        a=k*2*np.pi/5+np.pi/2
        x,z=0.205*np.cos(a),0.205*np.sin(a)
        P.append((m(ponta(0.1,0.17),roty(-a),(x,0.125,z)),OURO,'Coroa'))
        P.append((m(caixa([0.05,0.05,0.05]),rotx(0.6)@roty(0.7),(x,0.31,z)),RUBI if k%2==0 else SAFIRA,'Gema' if k%2==0 else 'GemaAzul'))
    P.append((m(caixa([0.06,0.06,0.025]),np.eye(3),(0,0.07,0.222)),SAFIRA,'GemaAzul'))
    return P
def quepe():
    P=[(m(cilindro(0.2,0.16,10,r2=0.215),np.eye(3),(0,0.1,0)),QUEPE,'Quepe'),
       (m(cilindro(0.235,0.03,10),np.eye(3),(0,0.19,0)),QUEPE,'Quepe')]
    aba=cilindro(0.18,0.022,10); aba=aba.reshape(-1,3); aba[:,2]*=0.7; aba=aba.reshape(-1,3,3)
    P.append((m(aba,np.eye(3),(0,0.05,0.2)),ABA,'Aba'))
    P.append((m(caixa([0.08,0.06,0.02]),np.eye(3),(0,0.12,0.212)),METAL,'Distintivo'))
    return P
PETALA=(14,2,'2'); MIOLO=(10,9,'2')
def flor():
    """flor presa de lado na cabeça (enfeite fofo): 6 pétalas rosa em volta de um miolo amarelo"""
    P=[]; base=np.array([-0.13,0.2,0.0]); R0=rotz(0.9)@rotx(0.3)
    for k in range(6):
        a=k*np.pi/3
        pet=caixa([0.22,0.04,0.12],0.015)
        T=mover(pet,roty(a),(0.15*np.cos(a),0,-0.15*np.sin(a)))
        P.append(((T@R0.T+base).reshape(-1,3,3),PETALA,'Petala'))
    P.append(((mover(caixa([0.13,0.08,0.13],0.025),np.eye(3),(0,0.03,0))@R0.T+base).reshape(-1,3,3),MIOLO,'Miolo'))
    return P
GRUPOS={'Bolsa':['Bolsa','Tampa','Costura','Correia','Fivela','Bolso','Argola','Carta','Lacre','Selo'],
        'Coroa':['Coroa','Gema','GemaAzul'],'Quepe':['Quepe','Aba','Distintivo'],'Flor':['Petala','Miolo']}
