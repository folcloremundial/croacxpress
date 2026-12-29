# Monta sapo-carteiro.glb: malha Quaternius CC0 intacta + bolsa de carteiro e cinta como primitivas extras com a pele
# (JOINTS/WEIGHTS) copiada do vértice do corpo mais próximo, em espaço da malha (pose de ligação).
import sys, json, struct, numpy as np
sys.path.insert(0,'/home/claude/sapo-tools')
import sapo as S
G=S.G
acc=S.acessorios()
j=json.loads(json.dumps(G.j)); binb=bytearray(G.bin)
p0=j['meshes'][0]['primitives'][0]
idx0=G.acc(p0['indices'])[:,0]
J0=G.acc(p0['attributes']['JOINTS_0']); W0=G.acc(p0['attributes']['WEIGHTS_0'])
def add_view(arr, target=None):
    global binb
    while len(binb)%4: binb.append(0)
    off=len(binb); b=arr.tobytes(); binb+=b
    v={'buffer':0,'byteOffset':off,'byteLength':len(b)}
    if target: v['target']=target
    j['bufferViews'].append(v); return len(j['bufferViews'])-1
def add_acc(arr, ctype, typ, minmax=False):
    bv=add_view(arr, 34962)
    a={'bufferView':bv,'componentType':ctype,'count':arr.shape[0],'type':typ}
    if minmax: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
    j['accessors'].append(a); return len(j['accessors'])-1
grupos={}
for loc,k,r,n,nm in acc:
    P=loc[:,:3].astype(np.float32)
    vi=idx0[k]  # vértice original
    grupos.setdefault(nm,[]).append((P,J0[vi],W0[vi]))
for nm,lst in grupos.items():
    P=np.concatenate([x[0] for x in lst]); Jn=np.concatenate([x[1] for x in lst]); Wn=np.concatenate([x[2] for x in lst]).astype(np.float32)
    T=P.reshape(-1,3,3); n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    N=np.repeat(n,3,0).astype(np.float32)
    j['materials'].append({'name':nm,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1]}})
    jt={5121:np.uint8,5123:np.uint16}[j['accessors'][p0['attributes']['JOINTS_0']]['componentType']]
    prim={'attributes':{'POSITION':add_acc(P,5126,'VEC3',True),'NORMAL':add_acc(N,5126,'VEC3'),
          'JOINTS_0':add_acc(Jn.astype(jt),j['accessors'][p0['attributes']['JOINTS_0']]['componentType'],'VEC4'),
          'WEIGHTS_0':add_acc(Wn,5126,'VEC4')},'material':len(j['materials'])-1}
    j['meshes'][0]['primitives'].append(prim)
# ── pele: padrão da perereca-de-olhos-vermelhos (Agalychnis callidryas), por FACE, seguindo a anatomia ──
tris,mats=G.malha(pose=G.amostra('FrogArmature|Frog_Idle',0))
T=tris[mats==0]; cen=T.mean(1); n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
I=idx0.reshape(-1,3); Jt=J0[I]; Wt=W0[I].astype(float)
dom=np.zeros(len(I),int)
for t in range(len(I)):
    acc_={}
    for v in range(3):
        for c in range(4): acc_[int(Jt[t,v,c])]=acc_.get(int(Jt[t,v,c]),0)+Wt[t,v,c]
    dom[t]=max(acc_,key=acc_.get)
classe=np.array(['Pele']*len(I),dtype=object)
# substitui a primitiva 0 por uma primitiva por classe (mesmo material 'Green' para Pele)
p0attrs=p0['attributes']; prims=j['meshes'][0]['primitives']; prims.pop(0)
for c in ['Pele']:
    sel=I[classe==c].reshape(-1).astype(np.uint32)
    if not len(sel): continue
    bv=add_view(sel,34963); j['accessors'].append({'bufferView':bv,'componentType':5125,'count':int(len(sel)),'type':'SCALAR'})
    if c=='Pele': mat=0
    else: j['materials'].append({'name':c,'pbrMetallicRoughness':{'baseColorFactor':[1,1,1,1]}}); mat=len(j['materials'])-1
    prims.insert(0,{'attributes':dict(p0attrs),'indices':len(j['accessors'])-1,'material':mat})
while len(binb)%4: binb.append(0)
j['buffers'][0]['byteLength']=len(binb)
js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
out=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(binb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(binb),b'BIN\x00')+bytes(binb)
open(sys.argv[1],'wb').write(out); print('ok',len(out),list(grupos))
