// Regras da trava parental: resposta certa avança sozinha, erro prende, autorização vale uma vez. node tools/sapo/testar-trava.mjs
import { criarTrava } from '../../sapo/js/trava.js';
let T=0; const nova=()=>{const t=criarTrava({agora:()=>T});t.pedir({id:'x',nome:'X',centavos:290});return t;}, ok=(n,v)=>{ if (!v) process.exitCode = 1; console.log(v?'ok':'FALHOU',n); };
let falha=0; for(let i=0;i<400;i++){const t=nova();for(const k of String(t.conta.a*t.conta.b))t.tecla(k);if(t.estado()!=='autorizado')falha++;} ok('400 contas certas avançam sem OK',!falha);
{const t=nova();t.tecla('1');t.tecla('0');ok('errada não avança',t.estado()==='pergunta'&&t.digitado==='10');t.tecla('APAGA');t.tecla('APAGA');for(const k of String(t.conta.a*t.conta.b))t.tecla(k);ok('corrigir com APAGA funciona',t.estado()==='autorizado');ok('vale uma vez',t.usar('x',290)&&!t.usar('x',290));}
{const t=nova();for(let i=0;i<3;i++){t.tecla('1');t.tecla('0');t.tecla('OK');}ok('3 erros prendem',t.estado()==='preso');}
{const t=nova();for(let i=0;i<9;i++){while(t.digitado.length<2)t.tecla('1');t.tecla('APAGA');}ok('ir testando com APAGA também prende',t.estado()==='preso');}
