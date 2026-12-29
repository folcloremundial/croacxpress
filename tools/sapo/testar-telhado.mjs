// Telhados e parede: o sapo anda na inclinação que se vê (não numa caixa) e não treme grudando rente ao chão.
//   node tools/sapo/testar-telhado.mjs [escola,vila,pantano,parede] [--raiz=pasta] [--fotos=pasta]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3), quais = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 'escola,vila,pantano,parede', raiz = arg('raiz') ?? new URL('../../sapo', import.meta.url).pathname, FOTOS = arg('fotos'); if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const ok = (n, v, x) => { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); };
const VALE = { fase: 'cartas', tutFeito: 2, vistos: { vale: true, casaDica: true, rolou: 9, seloTreino: true, dicaSelo: true } };
async function pagina(salvo) {
  const b = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo, menu: true }), { p } = b;
  await p.evaluate(async () => {
    const T = await import('three'), J = window.J = __jogo; J.irParaJogo(); const raio = new T.Raycaster(); raio.layers.enableAll();
    window.anda = (n, ate) => { for (let k = 0; k < n; k++) { __quadros(1); J.est.falas = []; if (ate?.()) return true; } return !ate; };
    window.tecla = (k, v) => dispatchEvent(new KeyboardEvent(v ? 'keydown' : 'keyup', { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true }));
    window.espera = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); window.zona = async (z) => { for (let i = 0; i < 9000 && (J.est.zona !== z || J.est.trans || J.est.montando); i++) { anda(1); if (J.est.montando || i % 20 === 0) await espera(); } return J.est.zona === z; };
    /** a altura desenhada embaixo dos pés: um raio de cima para baixo no cenário */
    let L = null; window.cenario = () => { const fora = new Set(); J.sapo.corpo.traverse((o) => fora.add(o)); L = []; for (const o of __motor.cenaAtual().children) o.traverse((m) => { if (m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && !fora.has(m) && !m.userData.pernaSapo && (m.geometry.attributes.aRampa || !m.material.transparent && m.geometry.attributes.position.count < 60000 && Math.hypot(m.position.x - -28, m.position.z - 77) < 1) && m.geometry.attributes.position.count > 300) L.push(m); }); };
    window.visto = (x, z, y) => { raio.set(new T.Vector3(x, y + 0.55, z), new T.Vector3(0, -1, 0)); raio.far = 3; let m = -99; for (const o of L) { const s = o.side; const h = raio.intersectObject(o, false)[0]; if (h) m = Math.max(m, h.point.y); } return m; };
    /** cruza o telhado andando, de (x0,z0) a (x1,z1): { sobe, erro médio e pior entre os pés e a telha, parou } */
    window.cruza = (x0, z0, x1, z1, y) => {
      const s = J.sapo; s.colocar(x0, z0, y); s.estado = 'ar'; s.vy = 0; s.t = 0.2; s.stamina = s.folegoMax; J.cam.alvo.set(x0, y, z0); anda(45); const D = Math.hypot(x1 - x0, z1 - z0); let e = [], ys = [], k = 0, chegou = false; tecla('w', 1);
      for (; k < 420; k++) { s.rumoAlvo = undefined; J.cam.yaw = Math.atan2(x1 - s.x, z1 - s.z) + Math.PI; anda(1); if (Math.hypot(x1 - s.x, z1 - s.z) < 0.45) { chegou = true; break; } if (s.y < y - 3) break; if (s.estado !== 'ar' ) { const v = visto(s.x, s.z, s.y); ys.push(+s.y.toFixed(2)); if (v > -90) e.push(Math.abs(s.y - v)); } }
      tecla('w', 0); anda(8); return { k, chegou, media: +(e.reduce((a, b) => a + b, 0) / Math.max(1, e.length)).toFixed(3), pior: +Math.max(0, ...e).toFixed(3), sobe: +(Math.max(...ys) - Math.min(...ys)).toFixed(2), n: e.length };
    };
  });
  b.foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelector('#carregando')?.remove(); const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; window.__desenhar = true; __quadros(1); window.__desenhar = false; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  b.fim = async (n) => { ok(`${n}: sem erros`, !b.erros.length, b.erros.slice(0, 3)); await b.fechar(); }; return b;
}
const bom = (r, sobe) => r.chegou && r.media < 0.09 && r.pior < 0.3 && r.sobe > sobe && r.n > 8;
const T = {
  async escola() {
    const b = await pagina({ tutFeito: 0, vistos: {}, chapeus: ['quepe'] }), { p } = b; ok('no quintal', await p.evaluate(() => zona('patio')));
    const r = await p.evaluate(async () => { const { EST } = await import('./js/patio.js'); cenario(); const x = J.treino.placa.x - EST.placa.u + EST.escola.u, z = J.treino.placa.z - EST.placa.v + EST.escola.v, y = J.altura(x, z) + 3; window.E = { x, z, y }; return [cruza(x - 0.8, z + 1.8, x - 0.8, z - 1.8, y), cruza(x - 1.8, z + 1.2, x + 1.8, z + 1.2, y + 0.4), cruza(x - 2, z, x + 0.4, z, y + 1.4)]; });
    ok('telhado da escola: sobe uma água, passa a cumeeira e desce a outra', bom(r[0], 0.5), r[0]); ok('de lado, na mesma altura', r[1].chegou && r[1].pior < 0.2 && r[1].sobe < 0.25, r[1]); ok('pela cumeeira', r[2].chegou && r[2].pior < 0.25, r[2]);
    await p.evaluate(() => { const { x, z, y } = E; J.sapo.colocar(x - 0.8, z + 1.1, y + 0.6); J.sapo.rumo = J.sapo.rumoAlvo = Math.PI; J.cam.yaw = 1.2; J.cam.pitch = 0.1; J.sapo.estado = 'ar'; J.cam.alvo.set(x, y, z); anda(80); }); await b.foto('escola');
    // subir da beirada: do chão, com o pulo alto na parede da frente, termina em cima da telha e nunca dentro do telhado
    ok('ninguém fica parado dentro do vão do telhado', await p.evaluate(() => { const { x, z, y } = E; for (let i = 0; i < 40; i++) { const px = x - 2.4 + (i % 8) * 0.68, pz = z - 1.9 + Math.floor(i / 8) * 0.95; J.sapo.colocar(px, pz, y - 0.35); J.sapo.estado = 'ar'; J.sapo.vy = 0; J.sapo.t = 0.2; anda(60); const v = visto(J.sapo.x, J.sapo.z, J.sapo.y + 1.4); if (J.sapo.y > y - 0.6 && v - J.sapo.y > 0.35) return false; } return true; }));
    await b.fim('escola');
  },
  async vila() {
    const b = await pagina(VALE), { p } = b; await p.evaluate(() => zona('vale')); await p.evaluate(() => { anda(5); cenario(); });
    const R = await p.evaluate(async () => { const o = {}, { CASA_SAPO } = await import('./js/terreno.js').then((m) => (m.CASA_SAPO ? m : import('./js/casa.js')).valueOf()), I = { concha: [2.6, 5.6], toca: [2.5, 4], casco: [2.5, 5.2], pedra: [1.3, 3.8] };
      const vai = (n, x, z, r, h, a = 0.8, f = 0.1) => { const y = J.altura(x, z) + h, dx = Math.sin(a) * r, dz = Math.cos(a) * r; o[n] = cruza(x + dx, z + dz, x - dx * f, z - dz * f, y); };
      for (const c of J.CASAS) if (I[c.tipo]) vai(c.tipo, c.x, c.z, ...I[c.tipo]); if (CASA_SAPO) for (const id of ['pedra', 'cogumelo', 'observatorio']) { J.casa.usar(id); cenario(); vai('casa do carteiro: ' + id, CASA_SAPO.x, CASA_SAPO.z, id === 'observatorio' ? 1.7 : 2.4, 5, 2.5); } J.casa.usar('pedra');
      const c = J.CORREIO; for (const a of [0.3, 1.9, 3.4]) vai('correio ' + a, c.x, c.z, 1.7, 5, a, 1); return o; });
    for (const [n, r] of Object.entries(R)) ok(`${n}: sobe pela inclinação`, r.media < 0.2 && r.pior < 0.5 && r.sobe > 0.2 && r.n > 3, r);
    await b.foto('vila'); await b.fim('vila');
  },
  async parede() {
    const b = await pagina({ tutFeito: 0, vistos: {}, chapeus: ['quepe'] }), { p } = b; await p.evaluate(() => zona('patio'));
    const r = await p.evaluate(() => { const s = J.sapo, a = J.treino.alto, X = a.x, Z = a.z; let trocas = 0, baixo = 9, casos = 0, agarrou = 0;   // corre e pula contra o muro de todo jeito, de lado e de frente
      for (const lado of [-1, 1]) for (const [dx, rumo] of [[-0.8, 0], [0, 0.5], [0.6, -0.7], [0.2, 1.1], [-0.4, -1.1]]) for (const pulo of [2, 5, 9, 14]) {
        const z = Z + lado * 1.05, r = (lado > 0 ? Math.PI : 0) + rumo; s.colocar(X + dx, z); s.rumo = s.rumoAlvo = r; s.stamina = casos % 3 ? s.folegoMax : 30; J.cam.yaw = r + Math.PI; anda(4); casos++; let ant = !!s.grudado, n = 0; tecla('w', 1); tecla(' ', 1); anda(pulo); tecla(' ', 0);
        for (let k = 0; k < 200; k++) { anda(1); const g = !!s.grudado; if (g !== ant) { n++; if (g) { agarrou++; baixo = Math.min(baixo, s.y - J.altura(s.x, s.z)); } } ant = g; } tecla('w', 0); anda(30); trocas = Math.max(trocas, n); } return { casos, agarrou, trocas, baixo: +baixo.toFixed(2) }; });
    ok('nenhum tremor: no máximo gruda e solta poucas vezes em 3 segundos', r.trocas <= 4, r); ok('só gruda com folga do chão', r.baixo >= 0.7, r.baixo); ok('e ainda gruda quando pula de verdade', r.agarrou > 5, r.agarrou);
    await b.fim('parede');
  },
};
await Promise.all(quais.split(',').filter((q) => T[q]).map((q) => T[q]())); console.log(falhas ? `${falhas} FALHA(S)` : 'TUDO CERTO'); process.exit(falhas ? 1 : 0);
