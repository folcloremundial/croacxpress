# Manchas do sapo: esferas no espaço da malha (pose de ligação) cortando a pele -> borda orgânica, independente dos
# triângulos; deformam junto com a pele. Gera a lista (x, y, z, r) usada no render da folha e no shader do jogo.
import sys, json, numpy as np
sys.path.insert(0,'/home/claude/sapo-tools')
from pico import GLB
G=GLB(sys.argv[1])
tris,mats=G.malha(pose=G.amostra('FrogArmature|Frog_Idle',0)); B=G.ultimo_bind
nm=[m['name'] for m in G.j['materials']]
pele=np.array([nm[k]=='Green' for k in mats])
W=tris[pele].reshape(-1,3); Bb=B[pele].reshape(-1,3)
# escala mundo/ligação
i,j=0,len(W)//2; esc=np.linalg.norm(W[i]-W[j])/np.linalg.norm(Bb[i]-Bb[j])
def ponto(x,z,cima=True):
    d=np.hypot(W[:,0]-x,W[:,2]-z); c=np.where(d<0.07)[0]
    if not len(c): c=np.argsort(d)[:5]
    k=c[np.argmax(W[c,1])] if cima else c[np.argmin(W[c,1])]
    return Bb[k]
# (x, z, raio em m de mundo) — metade direita; a esquerda espelhada com leve desvio
LISTA=[(0.20,-0.62,0.14),(0.40,-0.30,0.10),(0.33,0.02,0.12),(0.13,0.30,0.09),(0.10,-0.92,0.10),(0.16,0.82,0.07),(0.55,-0.5,0.11),(0.52,0.18,0.09),(0.34,0.58,0.06)]
PINTAS=[(0.05,-0.35),(0.27,-0.85),(0.45,-0.1),(0.22,0.12),(0.42,0.38),(0.08,0.6),(0.58,-0.2),(0.3,-0.45)]
COXA=[(0.38,),(0.72,)]
out=[]
for sx,dx,dz in ((1,0,0),(-1,0.03,0.05)):
    for x,z,r in LISTA: p=ponto(sx*(x+dx),z+dz); out.append([*p.tolist(), r/esc])
    for x,z in PINTAS: p=ponto(sx*(x+dx*0.5),z-dz*0.7); out.append([*p.tolist(), 0.045/esc])
    A=np.array([0.51*sx,-1.02]); C=np.array([1.06*sx,-0.32])
    for (t,) in COXA:
        q=A+(C-A)*t; p=ponto(q[0],q[1]); out.append([*p.tolist(), 0.12/esc])
json.dump({'escala':float(esc),'manchas':out},open(sys.argv[2],'w'),indent=1)
print(len(out),'manchas; escala',esc)
