// node tools/sapo/serra/tempo.mjs <vezes mais lento>: tempo de montagem e memória antes, durante e depois da Serra
import { abrir } from '../bancada.mjs';
const x=+(process.argv[2]??1);const {p,erros,fechar}=await abrir(new URL('../../../sapo', import.meta.url).pathname,{desenhar:false,dpr:1,tela:{width:422,height:195},busca:'&serra=1'});
await p.waitForTimeout(1500);const cdp=await p.context().newCDPSession(p);await cdp.send('Performance.enable');
const ram=async()=>{for(let i=0;i<3;i++){await cdp.send('HeapProfiler.collectGarbage');await p.waitForTimeout(150)}const h=await cdp.send('Runtime.getHeapUsage');return {heap:+(h.usedSize/1048576).toFixed(1),buffers:+((h.backingStorageSize??0)/1048576).toFixed(1)}};
const R={antes:await ram()};if(x>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:x});
for(let k=0;k<2;k++){R['entra'+k]=await p.evaluate(async()=>{const t=performance.now();await __jogo.irSerra();return {total:Math.round(performance.now()-t),...Object.fromEntries(Object.entries(__jogo.serra.tempos).map(([k,v])=>[k,Math.round(v)])),tri:Math.round(__jogo.serra.setores.info.tri),MB:+(__jogo.serra.setores.bytes/1048576).toFixed(1),soltos:+(__jogo.memoria.soltos/1048576).toFixed(1)}});
if(x>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});R['naSerra'+k]=await ram();
R['sai'+k]=await p.evaluate(async()=>{const t=performance.now();await __jogo.sairSerra();return Math.round(performance.now()-t)});await p.waitForTimeout(400);R['noVale'+k]=await ram();if(x>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:x});}
console.log(x,JSON.stringify(R,null,1),erros.slice(0,4));await fechar();
