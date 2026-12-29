# Render picoCAD em Python (espelha lib/render-picocad: 128 px, 2 tons + xadrez, PICO-8, vizinho mais próximo)
import json, struct, numpy as np
from PIL import Image
PICO8=[0x000000,0x1d2b53,0x7e2553,0x008751,0xab5236,0x5f574f,0xc2c3c7,0xfff1e8,0xff004d,0xffa300,0xffec27,0x00e436,0x29adff,0x83769c,0xff77a8,0xffccaa]
SOMBRA=[0,0,1,1,2,1,5,6,2,4,9,3,13,5,8,4]
def rgb(i): h=PICO8[i]; return ((h>>16)&255,(h>>8)&255,h&255)
CT={1:'b',3:'B',5:'H',6:'f',2:'b',4:'B'}

def quat_m(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def trs(t,r,s):
    M=np.eye(4); M[:3,:3]=quat_m(r)*np.array(s)[None,:]; M[:3,3]=t; return M

class GLB:
    def __init__(s,path):
        d=open(path,'rb').read(); n=struct.unpack('<I',d[12:16])[0]
        s.j=json.loads(d[20:20+n]); o=20+n; ln=struct.unpack('<I',d[o:o+4])[0]; s.bin=d[o+8:o+8+ln]
    def acc(s,i):
        a=s.j['accessors'][i]; bv=s.j['bufferViews'][a['bufferView']]
        dt={5126:np.float32,5123:np.uint16,5121:np.uint8,5125:np.uint32}[a['componentType']]
        k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
        off=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride',0); isz=np.dtype(dt).itemsize*k
        if st and st!=isz:
            raw=np.frombuffer(s.bin,np.uint8,a['count']*st,off).reshape(a['count'],st)[:,:isz].copy()
            return raw.view(dt).reshape(a['count'],k)
        return np.frombuffer(s.bin,dt,a['count']*k,off).reshape(a['count'],k)
    def mundos(s,local):
        W={}
        def go(i,P):
            W[i]=P@local[i]
            for c in s.j['nodes'][i].get('children',[]): go(c,W[i])
        for r in s.j['scenes'][0]['nodes']: go(r,np.eye(4))
        return W
    def locais(s,pose=None):
        L={}
        for i,nd in enumerate(s.j['nodes']):
            t=nd.get('translation',[0,0,0]); r=nd.get('rotation',[0,0,0,1]); sc=nd.get('scale',[1,1,1])
            if pose and i in pose: t,r,sc=pose[i].get('t',t),pose[i].get('r',r),pose[i].get('s',sc)
            L[i]=trs(t,r,sc)
        return L
    def amostra(s,anim,tempo):
        a=[x for x in s.j['animations'] if x['name']==anim][0]; pose={}
        for ch in a['channels']:
            sm=a['samplers'][ch['sampler']]; T=s.acc(sm['input'])[:,0]; V=s.acc(sm['output'])
            i=np.searchsorted(T,tempo)
            if i<=0: v=V[0]
            elif i>=len(T): v=V[-1]
            else:
                f=(tempo-T[i-1])/(T[i]-T[i-1]); a0,b0=V[i-1].astype(float),V[i].astype(float)
                if ch['target']['path']=='rotation':
                    if np.dot(a0,b0)<0: b0=-b0
                    v=a0*(1-f)+b0*f; v=v/np.linalg.norm(v)
                else: v=a0*(1-f)+b0*f
            k={'translation':'t','rotation':'r','scale':'s'}[ch['target']['path']]
            pose.setdefault(ch['target']['node'],{})[k]=list(v)
        return pose
    def malha(s,pose=None,locais=None):
        L=locais or s.locais(pose); W=s.mundos(L); tris=[]; mats=[]; s.ultimo_skin=[]; binds=[]
        for i,nd in enumerate(s.j['nodes']):
            if 'mesh' not in nd: continue
            m=s.j['meshes'][nd['mesh']]; sk=s.j['skins'][nd['skin']] if 'skin' in nd else None
            if sk:
                IB=s.acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
                J=np.array([W[jn]@IB[k] for k,jn in enumerate(sk['joints'])])
            for p in m['primitives']:
                P=s.acc(p['attributes']['POSITION']).astype(float); P4=np.c_[P,np.ones(len(P))]
                if sk:
                    jo=s.acc(p['attributes']['JOINTS_0']).astype(int); we=s.acc(p['attributes']['WEIGHTS_0']).astype(float)
                    M=np.einsum('vk,vkij->vij',we,J[jo]); X=np.einsum('vij,vj->vi',M,P4)[:,:3]
                else: X=(W[i]@P4.T).T[:,:3]
                idx=s.acc(p['indices'])[:,0] if 'indices' in p else np.arange(len(P))
                if sk: s.ultimo_skin.append((X[idx],M[idx]))
                binds.append(P[idx].reshape(-1,3,3)); tris.append(X[idx].reshape(-1,3,3)); mats+= [p.get('material',0)]*(len(idx)//3)
        s.ultimo_bind=np.concatenate(binds); return np.concatenate(tris), np.array(mats)

def render(tris, cores, tam=128, rotY=0.6, elev=0.17, fov=26, silhueta=False, alvo=0.85, base=0.06, luz=(-0.45,0.6,0.65), lim=(0.55,0.2), enquadre=None, pixels=None, recentrar=True, attr=None, campo=None):
    """tris: (n,3,3) mundo Y para cima; cores: lista por tri de (luz,sombra,tipo) índices PICO-8. devolve imagem índice (-1 = vazio)"""
    c,s_=np.cos(rotY),np.sin(rotY)
    Ry=np.array([[c,0,s_],[0,1,0],[-s_,0,c]])
    ce,se=np.cos(elev),np.sin(elev); Rx=np.array([[1,0,0],[0,ce,-se],[0,se,ce]])
    R=Rx@Ry
    V=tris.reshape(-1,3)@R.T
    if enquadre is None:
        lo,hi=V.min(0),V.max(0); enquadre=(lo,hi)
    lo,hi=enquadre
    h=hi[1]-lo[1]; f=1/np.tan(np.radians(fov)/2)
    tamq=max(h,hi[0]-lo[0])
    dist=(tamq/alvo)*f/2+ (hi[2]-lo[2])/2
    cx=(lo[0]+hi[0])/2; cy=lo[1]+h/2 - (0.5-base-h/tamq*alvo/2)*(tamq/alvo)
    Z=V[:,2]-(hi[2]+dist)  # câmera olhando para -z
    Z=V[:,2]-hi[2]-dist
    zc=-Z
    sx=(V[:,0]-cx)*f/zc; sy=(V[:,1]-cy)*f/zc
    px=(sx*0.5+0.5)*tam; py=(0.5-sy*0.5)*tam
    T=np.stack([px,py,zc],1).reshape(-1,3,3)
    TV=V.reshape(-1,3,3)
    n=np.cross(TV[:,1]-TV[:,0],TV[:,2]-TV[:,0]); nl=np.linalg.norm(n,axis=1)+1e-12; n=n/nl[:,None]
    cen=TV.mean(1); vd=-(cen-np.array([cx,cy,hi[2]+dist])); vd/=np.linalg.norm(vd,axis=1)[:,None]
    flip=(n*vd).sum(1)<0; n[flip]*=-1
    L=np.array(luz)/np.linalg.norm(luz); ld=n@L
    img=-np.ones((tam,tam),int); zb=np.full((tam,tam),1e9)
    for k in range(len(T)):
        (x0,y0,z0),(x1,y1,z1),(x2,y2,z2)=T[k]
        mnx=max(int(np.floor(min(x0,x1,x2))),0); mxx=min(int(np.ceil(max(x0,x1,x2))),tam-1)
        mny=max(int(np.floor(min(y0,y1,y2))),0); mxy=min(int(np.ceil(max(y0,y1,y2))),tam-1)
        if mnx>mxx or mny>mxy: continue
        den=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2)
        if abs(den)<1e-12: continue
        xs,ys=np.meshgrid(np.arange(mnx,mxx+1)+0.5,np.arange(mny,mxy+1)+0.5)
        a=((y1-y2)*(xs-x2)+(x2-x1)*(ys-y2))/den; b=((y2-y0)*(xs-x2)+(x0-x2)*(ys-y2))/den; g=1-a-b
        m=(a>=0)&(b>=0)&(g>=0)
        if not m.any(): continue
        z=a*z0+b*z1+g*z2
        sub=zb[mny:mxy+1,mnx:mxx+1]; ok=m&(z<sub)
        if not ok.any(): continue
        sub[ok]=z[ok]
        cl,cs,tp=cores[k][:3]
        if silhueta: col=np.zeros_like(z,int)
        else:
            v=ld[k]; xz=((xs.astype(int)+ys.astype(int))%2)==1
            if tp=='claro': v=v+0.35
            if tp=='chapado': col=np.full(z.shape,cl)
            else:
                if v>lim[0]: col=np.full(z.shape,cl)
                elif v>lim[1]: col=np.where(xz,cs,cl)
                else: col=np.full(z.shape,cs)
            if attr is not None and len(cores[k])>3 and (campo is not None or len(cores[k])>4):
                A=attr[k]; Pp=a[...,None]*A[0]+b[...,None]*A[1]+g[...,None]*A[2]
                dd=(cores[k][4] if len(cores[k])>4 else campo)(Pp); ml,ms=cores[k][3]
                cm=np.where(col==cl,ml,np.where(col==cs,ms,col))
                nucleo=dd<1.0; borda=(dd>=1.0)&(dd<1.2)&xz
                col=np.where(nucleo|borda,cm,col)
        img[mny:mxy+1,mnx:mxx+1][ok]=col[ok]
    if pixels and not silhueta:
        for (p,ci) in pixels:
            q=R@np.array(p); zc_=-(q[2]-hi[2]-dist); x=int(((q[0]-cx)*f/zc_*0.5+0.5)*tam); y=int((0.5-(q[1]-cy)*f/zc_*0.5)*tam)
            if 0<=x<tam and 0<=y<tam and zc_<=zb[y,x]+0.02*(hi[2]-lo[2]+1e-9): img[y,x]=ci
    if recentrar:
        rr=np.where((img>=0).any(1))[0]; cc=np.where((img>=0).any(0))[0]
        if len(rr):
            dy=int(round(tam*(1-base)-1-rr.max())); dx=int(round(tam/2-(cc.min()+cc.max()+1)/2))
            img=np.roll(np.roll(img,dy,0),dx,1); zb=np.roll(np.roll(zb,dy,0),dx,1)
    return img, enquadre, zb

def para_rgb(img, escala=3, fundo=1):
    t=img.shape[0]; out=np.zeros((t,t,3),np.uint8)
    for i in range(16): out[img==i]=rgb(i)
    out[img<0]=rgb(fundo) if fundo is not None else (0,0,0)
    return Image.fromarray(out).resize((t*escala,t*escala),Image.NEAREST)

def altura_px(img):
    r=np.where((img>=0).any(1))[0]; return (r.max()-r.min()+1) if len(r) else 0
