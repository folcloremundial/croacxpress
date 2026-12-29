// Celular no mínimo do WebGL 2: 224 posições de uniform por pixel, 256 por vértice e 16 texturas. Passando disso a placa recusa o material e o que usa ele some
// (25/12/2026: chão, árvores e casas sumiam no celular da namorada do Caio). Conta todos os materiais em todos os mapas e fotografa como ficaria num aparelho desses.
//   node tools/sapo/testar-limites.mjs [pasta do jogo] [mapa,mapa] [pasta das fotos]
import { mkdirSync } from 'node:fs'; import { resolve } from 'node:path';
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', quais = 'patio,vale,bosque,pantano,serra,ninho', FOTOS] = process.argv.slice(2), PX = 224, VT = 256, TX = 16; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x) => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); };
const J = { patio: { salvo: { fase: undefined, tutFeito: 0, vistos: {} }, menu: true } };
for (const z of quais.split(',')) {
  const b = await abrir(resolve(raiz), { virtual: true, desenhar: false, dpr: 1, ...J[z] }), { p } = b;
  const r = await p.evaluate(async ([z, PX, VT, TX]) => {
    const J = __jogo, e = J.est, R = __motor.renderer, gl = R.getContext(), espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    if (z === 'patio') J.irParaJogo(); else if (z === 'bosque') J.irBosque(); else if (z === 'pantano') J.irPantano(); else if (z === 'serra') J.irSerra(); else if (z === 'ninho') J.entrarNoNinho({}, 0);
    for (let k = 0; k < 6000 && (e.zona !== z || e.trans || e.montando); k++) { __quadros(1); if (e.montando || k % 20 === 0) await espera(); } __quadros(60); e.falas = [];
    const conta = (q) => { const n = gl.getProgramParameter(q.program, gl.ACTIVE_UNIFORMS), fs = gl.getShaderSource(q.fragmentShader), vs = gl.getShaderSource(q.vertexShader); let f = 0, v = 0, t = 0;
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(q.program, i), usa = (s) => (s.match(new RegExp(`\\b${a.name.replace('[0]', '')}\\b`, 'g')) ?? []).length > 1; if ([gl.SAMPLER_2D, gl.SAMPLER_CUBE, gl.SAMPLER_2D_SHADOW].includes(a.type)) { t += a.size; continue; } const w = a.size * (a.type === gl.FLOAT_MAT4 ? 4 : a.type === gl.FLOAT_MAT3 ? 3 : 1); if (usa(fs)) f += w; if (usa(vs)) v += w; }
      return { f, v, t }; };
    const L = R.info.programs.map((q) => [q.program, conta(q)]), ruins = new Set(L.filter(([, c]) => c.f > PX || c.v > VT || c.t > TX).map(([g]) => g)), max = (k) => Math.max(...L.map(([, c]) => c[k]));
    // o aparelho fraco: material recusado não desenha nada
    let atual = null; const u = gl.useProgram.bind(gl); gl.useProgram = (g) => { atual = g; u(g); }; for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) { const o = gl[k].bind(gl); gl[k] = (...a) => { if (!ruins.has(atual)) o(...a); }; }
    document.querySelector('#carregando')?.remove(); const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; window.__desenhar = true; __quadros(2);
    return { zona: e.zona, materiais: L.length, recusados: ruins.size, pixel: max('f'), vertice: max('v'), texturas: max('t') };
  }, [z, PX, VT, TX]);
  if (FOTOS) await p.screenshot({ path: `${FOTOS}/${z}.png` });
  ok(z, r.zona === z && !r.recusados && !b.erros.length, { ...r, erros: b.erros.slice(0, 2) }); await b.fechar();
}
console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
