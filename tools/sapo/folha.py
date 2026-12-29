import sys; sys.path.insert(0,'/home/claude/sapo-tools')
from sapo import *
from PIL import ImageDraw, ImageFont
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',18)
def caber(tris,cores,ry,el,pix=None,sil=False,meta=110):
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,silhueta=sil)
    rr=np.where((im>=0).any(1))[0]; cc=np.where((im>=0).any(0))[0]; e=max(np.ptp(rr),np.ptp(cc))+1
    im,_,_=render(tris,cores,rotY=ry,elev=el,pixels=pix,silhueta=sil,alvo=0.85*meta/e)
    return im
tris,cores,pix=sapo()
ang=[('3/4',0.8,0.17),('frente',0.0,0.17),('lado',1.5708,0.0),('costas',3.1416,0.17)]
L1=[];L2=[];L3=[]
for nm,ry,el in ang:
    im=caber(tris,cores,ry,el,pix); L1.append(para_rgb(im,3)); print(nm,'alt',altura_px(im),'fora',[c for c in set(im[im>=0].tolist()) if c<0 or c>15])
    L2.append(para_rgb(caber(tris,cores,ry,el,sil=True),3,fundo=7))
for t in (0.25,0.45,0.65,0.85):
    tr,co,px=sapo('pulo',t); L3.append(para_rgb(caber(tr,co,1.5708,0.0,px),3))
te,ce,pe=cena_escala(); esc=para_rgb(caber(te,ce,0.7,0.3,pe,meta=120),3)
W=Image.new('RGB',(384*4,384*4+90),rgb(1)); d=ImageDraw.Draw(W)
for i in range(4): W.paste(L1[i],(384*i,30)); W.paste(L2[i],(384*i,414)); W.paste(L3[i],(384*i,798+30))
for i,(nm,_,_) in enumerate(ang): d.text((384*i+8,8),nm,fill=rgb(7),font=F)
d.text((8,798+8),'pulo (lado): 4 quadros da animação',fill=rgb(7),font=F)
W.paste(esc,(0,1212+30)); d.text((8,1212+8),'escala: sapo ~5 cm (sentado) numa folha do brejo, ao lado de uma margarida-do-campo ~8 cm',fill=rgb(7),font=F)
th=W.resize((W.width//4,W.height//4),Image.NEAREST); W.paste(th,(1536-th.width-20,1212+50)); d.text((1536-th.width-20,1212+22),'miniatura de celular (25%)',fill=rgb(7),font=F)
W.save('/home/claude/sapo-tools/folha_v6.png')
