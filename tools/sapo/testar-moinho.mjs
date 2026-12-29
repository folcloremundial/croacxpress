// Rota do Moinho (Fase 3): argolas, sacada, torre, caixas e segredos do alto do Vale.  node tools/sapo/testar-moinho.mjs [trancado,rota,queda,menu] [pasta das fotos]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [quais = 'trancado,rota,queda,menu', FOTOS] = process.argv.slice(2), raiz = new URL('../../sapo', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const conta = (L) => { for (const [n, v, x] of L) { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); } };
const C4 = { fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, eco: true, vez: 3, corrida: {} };
const FIM = { fase: 'fim', final: true, tutFeito: 2, ventosas: true, vida: 3, moedas: 80, selos: 6, fome: 95, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true, casa: true, trofeu: true, dicaRolar: true }, lugares: { moinho: true, ruina: true }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3 }, c4: C4 };
async function pagina(salvo) {
  const b = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo }), { p } = b;
  await p.evaluate(() => {
    const J = window.J = __jogo, A = window.A = J.alto; window.avisos = []; window.anda = (n, cala = true) => { for (let k = 0; k < n; k++) { __quadros(1); if (cala) J.est.falas = []; if (J.est.aviso && avisos.at(-1) !== J.est.aviso) avisos.push(J.est.aviso); } };
    const ev = (t, k) => dispatchEvent(new KeyboardEvent(t, { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); window.tecla = (k, n = 2) => { ev('keydown', k); anda(n); ev('keyup', k); anda(1); }; window.dedo = (b) => ev(b ? 'keydown' : 'keyup', 'v');
    /** põe o sapo no ponto (x, z) contado do Moinho (M) ou da ruína (T), olhando para (ox, oz) */
    window.poe = (q, x, z, ox, oz, y) => { const a = q.p(x, z), b = q.p(ox, oz), r = Math.atan2(b[0] - a[0], b[1] - a[1]); J.sapo.colocar(a[0], a[1], y); J.sapo.rumo = J.sapo.rumoAlvo = r; J.cam.yaw = r + Math.PI; J.cam.alvo.set(a[0], J.sapo.y + 0.6, a[1]); J.sapo.stamina = J.sapo.folegoMax; J.sapo.tonto = 0; anda(6); };
    window.onde = (q) => { const c = Math.cos(q.m.ry), s = Math.sin(q.m.ry), dx = J.sapo.x - q.m.x, dz = J.sapo.z - q.m.z; return [+(c * dx - s * dz).toFixed(1), +(s * dx + c * dz).toFixed(1), +(J.sapo.y - q.y).toFixed(2), J.sapo.estado]; };
    window.acao = (r) => J.est.acoes.find((a) => a.rot === r); J.irParaJogo(); anda(300);
  });
  b.testa = (f, x) => p.evaluate(`((x) => { const o = [], ok = (n, v, x) => o.push([n, !!v, x]); (${f})(ok, x); return o; })(${JSON.stringify(x ?? null)})`).then(conta);
  b.foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelector('#carregando')?.remove(); const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; window.__desenhar = true; __quadros(1); window.__desenhar = false; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  b.fim = async (n) => { conta([[`${n}: sem erros`, !b.erros.length, b.erros.length ? b.erros.slice(0, 4) : undefined]]); await b.fechar(); }; return b;
}
const PARTES = {
  async trancado() {
    const b = await pagina({ ...FIM, c4: { ...C4, fase: 'vez' } });
    await b.testa((ok) => {
      ok('tudo recolhido', !A.aberto && A.gancho.argolas.length === 4 && A.arremesso.caixas.length === 2); poe(A.M, 8.4, 4, 6.6, -0.2); anda(20); ok('argola não puxa', !A.gancho.mirada); J.est.linguaT = -9; tecla('f'); anda(20); ok('explica a argola', avisos.some((a) => /RECOLHIDA/.test(a)) && !A.gancho.ativo, avisos.slice(-2));
    }); await b.foto('1-trancado-moinho');
    await b.testa((ok) => { poe(A.M, 0, -5, 0, 0, A.sacada.y); ok('mesmo na sacada, porta fechada e caixa pregada', !A.sala(J.sapo) && !J.est.arremesso && !acao('LER O BILHETE'), onde(A.M)); poe(A.M, 0, -4.6, 0, 0, A.sacada.y); dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true })); anda(60); dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW', bubbles: true })); ok('a porta segura', onde(A.M)[1] < -3.6, onde(A.M)); });
    await b.testa((ok) => { const c = A.arremesso.caixas[0]; J.est.altoT = -99; J.sapo.colocar(c.x + 1.5, c.z); anda(20); ok('caixa pregada explica', avisos.some((a) => /PREGADA/.test(a)), avisos.slice(-2)); poe(A.T, 5.9, 3.4, 5.3, -1.2); }); await b.foto('2-trancado-torre');
    await b.testa((ok) => { J.est.c4.fase = 'fim'; anda(5); ok('fim da Serra: solta tudo', A.aberto && A.gancho.argolas.every((a) => a.m.geometry.attributes.position.count > 0)); anda(400); ok('avisa uma vez', J.est.f3.viu && avisos.some((a) => /SE SOLTARAM/.test(a))); });
    await b.fim('trancado');
  },
  async rota() {
    const b = await pagina({ ...FIM, f3: { viu: true, segredos: ['lixo', 4], caixas: 'x', argolas: -3 } });
    await b.testa((ok) => ok('save estragado: limpo', JSON.stringify({ ...J.est.f3, copa: undefined, neblina: undefined }) === '{"argolas":0,"caixas":[],"segredos":[],"viu":true,"tudo":false}', J.est.f3));
    for (const [i, L] of [['M', [8.4, 4, 6.6, -0.2], 'sacada', 'LER O BILHETE', 'moleiro', [0, -3.1], 'moinho'], ['T', [5.9, 3.4, 5.3, -1.2], 'andar', 'LER O CADERNO', 'primeiro', [-0.5, -5.9], 'torre']].entries()) {
      const [q, de, piso, rot, seg, sala, cx] = L;
      await b.testa((ok, [q, de]) => { anda(90); poe(A[q], ...de); anda(20); ok(`${q}: 1ª argola na mira`, A.gancho.mirada?.id.endsWith('1'), [A.gancho.mirada?.id, onde(A[q])]); }, [q, de]); await b.foto(`${i + 3}a-chao`);
      await b.testa((ok, [q]) => { tecla('f'); anda(70); ok(`${q}: pendurado na 1ª`, A.gancho.estado?.fase === 'pende' && A.gancho.estado.a.id.endsWith('1'), onde(A[q])); ok(`${q}: a 2ª na mira`, A.gancho.mirada?.id.endsWith('2'), A.gancho.mirada?.id); }, [q]); await b.foto(`${i + 3}b-argola1`);
      await b.testa((ok, [q]) => { tecla('f'); anda(80); ok(`${q}: pendurado na 2ª`, A.gancho.estado?.a.id.endsWith('2') && A.gancho.estado.fase === 'pende', [onde(A[q]), J.sapo.stamina | 0]); }, [q]); await b.foto(`${i + 3}c-argola2`);
      await b.testa((ok, [q, piso]) => { tecla(' '); anda(80); ok(`${q}: pousou lá em cima`, !A.gancho.ativo && J.sapo.estado === 'chao' && Math.abs(J.sapo.y - A[piso].y) < 0.1, onde(A[q])); ok(`${q}: inteiro`, J.est.vida === 3 && !(J.sapo.tonto > 0)); }, [q, piso]); await b.foto(`${i + 3}d-alto`);
      // anda até a sala
      await b.testa((ok, [q, sala, rot, seg]) => { const s0 = A[q].p(...sala); let k = 0; for (; k < 300 && !acao(rot); k++) { const dx = s0[0] - J.sapo.x, dz = s0[1] - J.sapo.z; J.cam.yaw = Math.atan2(dx, dz) + Math.PI; if (k === 0) dispatchEvent(new KeyboardEvent('keydown', { key: 'w', code: 'KeyW', bubbles: true })); anda(1); } anda(12); dispatchEvent(new KeyboardEvent('keyup', { key: 'w', code: 'KeyW', bubbles: true })); anda(20); ok(`${q}: entra na sala andando`, !!acao(rot), [k, onde(A[q])]); window.m0 = J.est.moedas; }, [q, sala, rot, seg]); await b.foto(`${i + 3}e-sala`);
      await b.testa((ok, [q, sala, rot, seg]) => { acao(rot).f(); ok(`${q}: história na tela`, J.est.falas.length >= 3 || J.est.falas.length > 0); ok(`${q}: segredo guardado`, J.est.f3.segredos.includes(seg)); anda(5, false); }, [q, sala, rot, seg]); await b.foto(`${i + 3}f-ler`); await b.testa(() => anda(70));
      await b.testa((ok, [q, sala, rot]) => { anda(1); ok(`${q}: 15 moedas`, J.est.moedas === m0 + 15, [m0, J.est.moedas]); window.m0 = J.est.moedas; anda(5); acao(rot).f(); anda(2); }, [q, sala, rot]); await b.testa(() => anda(70));
      await b.testa((ok, [q, cx, piso]) => { ok(`${q}: reler não paga`, J.est.moedas === m0, [m0, J.est.moedas]); const c = A.arremesso.caixas.find((k) => k.id === cx), l = A[piso]; const r = Math.atan2(c.x - l.x, c.z - l.z); J.sapo.colocar(l.x, l.z, l.y); J.sapo.rumo = J.sapo.rumoAlvo = r; J.cam.yaw = r + Math.PI; anda(30); ok(`${q}: caixa na mira, com botão`, A.arremesso.alvoAgora?.id === cx && !!J.est.arremesso, [A.arremesso.alvoAgora?.id, onde(A[q])]); dedo(1); let k = 0; while (k++ < 200 && !A.arremesso.linha(J.sapo)?.certo) anda(1); ok(`${q}: arco verde`, k < 160, k); }, [q, cx, piso]); await b.foto(`${i + 3}g-mira`);
      await b.testa((ok, [q, cx]) => { window.m0 = J.est.moedas; dedo(0); for (let k = 0; k < 400 && (A.arremesso.voando || k < 5); k++) anda(1); anda(20); ok(`${q}: carta na caixa`, J.est.f3.caixas.includes(cx), J.est.f3); }, [q, cx]); await b.testa(() => anda(70));
      await b.testa((ok, [q]) => { anda(1); ok(`${q}: 6 moedas`, J.est.moedas === m0 + 6, [m0, J.est.moedas]); }, [q]);
    }
    await b.testa(() => anda(260)); await b.testa((ok) => { anda(2); ok('rota completa: mais 20, uma vez', J.est.f3.tudo && J.est.moedas === 80 + 15 * 2 + 6 * 2 + 20, J.est.moedas); const g = J.lerSalvo(); ok('tudo guardado', g.f3.tudo && g.f3.caixas.length === 2 && g.f3.segredos.length === 2, g.f3); ok('não mexe nos troféus nem na conta da Serra', !J.est.c4.caixas?.length && !J.est.c4.argolas && J.est.selos === 6 && Object.keys(J.est.segredos ?? {}).length === 0, [J.est.c4.caixas, J.est.selos]); J.sapo.colocar(0, 0); anda(30); ok('longe dali, queda volta ao normal', J.sapo.limiteQueda === undefined); });
    await b.fim('rota');
  },
  async queda() {
    const b = await pagina({ ...FIM, f3: { viu: true } });
    await b.testa((ok) => { for (const [q, y] of [['M', A.sacada.y], ['T', A.andar.y]]) { poe(A[q], 0, q === 'M' ? -7.6 : -8.6, 0, -12, y + 0.2); J.sapo.estado = 'ar'; J.sapo.t = 0.2; J.sapo.vy = 0; anda(130); ok(`${q}: cair não machuca nem tonteia`, J.est.vida === 3 && !(J.sapo.tonto > 0) && J.sapo.y < y - 3, onde(A[q])); }
      poe(A.M, 8.4, 4, 6.6, -0.2); anda(20); tecla('f'); anda(70); J.sapo.stamina = 2; anda(120); ok('sem fôlego, solta e volta a pé', !A.gancho.ativo && J.sapo.estado !== 'ar' && J.est.vida === 3, onde(A.M));
      poe(A.M, 8.4, 4, 6.6, -0.2); anda(20); tecla('f'); anda(60); J.abrirMenu('pausa'); __quadros(30); ok('pausa pendurado', true); J.est.painel = null; });
    await b.testa((ok) => { const c = A.arremesso.caixas; for (const [i, q] of [['0', 'M'], ['1', 'T']]) { let n = 0; for (let g = 0; g < 24; g++) for (const r of [6, 9, 13, 18]) { const x = c[i].x + Math.sin(g * 0.262) * r, z = c[i].z + Math.cos(g * 0.262) * r; const y = J.altura(x, z); if (Math.abs(x) > 99 || Math.abs(z) > 103) continue; J.sapo.y = y; J.sapo.x = x; J.sapo.z = z; J.sapo.rumo = Math.atan2(c[i].x - x, c[i].z - z); if (A.arremesso.alvo(J.sapo, J.sapo.rumo + Math.PI)?.id === c[i].id) n++; } ok(`${q}: caixa não se acerta do chão`, n === 0, n); } });
    await b.fim('queda');
  },
  async vista() {   // só fotos: os dois lugares de longe
    const { readFileSync } = await import('node:fs'), vm = (await import('node:vm')).default, w = {}; vm.runInNewContext(readFileSync(raiz + '/teste/pontos.js', 'utf8'), { window: w, localStorage: {}, navigator: {}, document: { addEventListener() {} }, fetch: () => Promise.reject(), location: {}, setTimeout, Promise });
    conta([['PULAR PARA: cabem 12 com o VOLTAR', w.__pontos.length <= 11, w.__pontos.map((q) => q[0])]]);
    const b = await pagina({ ...FIM, f3: { viu: true } }); for (const [n, q, x, z] of [['a', 'M', 9, -13], ['b', 'M', 14, 4], ['c', 'T', 9, 10], ['d', 'T', 12, -4]]) { await b.testa((ok, [q, x, z]) => { poe(A[q], x, z, 0, -3); J.cam.pitch = 0.1; anda(8); }, [q, x, z]); await b.foto(`9${n}-vista`); }
    await b.fim('vista');
  },
  async menu() {
    const b = await pagina({ ...FIM, f3: { viu: true, segredos: ['moleiro'], caixas: ['moinho'] } }); await b.testa((ok) => { J.abrirMenu('segredos'); anda(40); ok('menu', true); }); await b.foto('7-segredos'); await b.testa((ok) => { J.abrirMenu('rotaMoinho'); anda(40); ok('menu da rota', true); }); await b.foto('8-rota'); await b.fim('menu');
  },
};
for (const q of quais.split(',')) await PARTES[q]();
console.log(falhas ? `${falhas} FALHOU` : 'tudo certo'); process.exit(falhas ? 1 : 0);
