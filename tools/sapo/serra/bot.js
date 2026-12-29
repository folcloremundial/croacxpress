window.bot=(()=>{const J=__jogo,B={log:[],cam:{n:0,dentro:0,laje:0,col:0,fora:0,cega:0,cegaMax:0,perto:9,exemplos:[]}};let cega=0;const V=J.camera.position.clone();
const ler0=J.controle.ler;let w=null;J.controle.ler=()=>{if(!w)return ler0();const c=J.cam.yaw,sy=Math.sin(c),cy=Math.cos(c);return{x:(cy*w[0]-sy*w[1])*w[2],y:(-sy*w[0]-cy*w[1])*w[2],f:w[2]}};
B.confere=(onde)=>{if(J.est.trans)return;const p=J.camera.position,s=J.sapo,c=B.cam,h=(x,z)=>J.altura(x,z);c.n++;const ex=(t)=>{if(c.exemplos.length<14&&!c.exemplos.some(e=>e[0]==t&&e[1]==onde))c.exemplos.push([t,onde,+(s.x-1200).toFixed(1),+s.z.toFixed(1),+s.y.toFixed(1),+(p.x-1200).toFixed(1),+p.z.toFixed(1),+p.y.toFixed(1)])};
if(h(p.x,p.z)+.25>p.y){c.dentro++;ex('chao')}if(J.serra.laje(p.x,p.y,p.z)){c.laje++;ex('laje')}if(J.serra.col.bate(p.x,p.z,-.15,p.y-.1,0,.2,.12,true)){c.col++;ex('solido')}
J.camera.updateMatrixWorld();V.set(s.marcha.x,s.marcha.y+.3,s.marcha.z).project(J.camera);if(Math.abs(V.x)>.92||Math.abs(V.y)>.92||V.z>1){c.fora++;ex('fora')}
let b=false;for(let k=1;k<20&&!b;k++){const f=k/20,x=s.marcha.x+(p.x-s.marcha.x)*f,y=s.marcha.y+.45+(p.y-s.marcha.y-.45)*f,z=s.marcha.z+(p.z-s.marcha.z)*f;b=h(x,z)>y+.05||J.serra.laje(x,y,z)&&!(y>19||y<9.7)}cega=b?cega+1:0;if(b)c.cega++;if(cega>c.cegaMax){c.cegaMax=cega;if(cega>20)ex('cega')}
c.perto=Math.min(c.perto,Math.hypot(p.x-s.marcha.x,p.y-s.marcha.y,p.z-s.marcha.z))};
B.q=(n,onde)=>{for(let i=0;i<n;i++){__quadros(1);B.confere(onde)}};
B.ate=(u,v,o={})=>{const s=J.sapo,x=1200+u,z=v,max=o.max??420;let t=0,par=0,ux=s.x,uz=s.z;for(;t<max;t++){const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz);if(d<(o.r??.7)&&(o.y==null||Math.abs(s.y-o.y)<.6)&&s.estado!=='ar')break;if(J.serra.trilho&&!o.t)break;w=[dx/(d||1),dz/(d||1),o.f??1];
 if(o.pula&&s.estado!=='ar'&&d<(o.pula)&&s.stamina>30&&(t%12==0)){s.pular(dx/d,dz/d,Math.min(1,d/2.6))}
 B.q(1,o.n);if(t%30==29){if(Math.hypot(s.x-ux,s.z-uz)<.25&&s.estado!=='ar'&&s.stamina>30){par++;s.pular(dx/d,dz/d,1)}ux=s.x;uz=s.z}}
 w=null;B.log.push([o.n,t<max?'ok':'FALHOU',t,+(s.x-1200).toFixed(1),+s.z.toFixed(1),+s.y.toFixed(2),s.estado]);return t<max};
B.para=()=>{w=null};B.dir=(a)=>{w=a};return B})();
