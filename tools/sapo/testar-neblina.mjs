// Acima da Neblina (Fase 3): as argolas de raiz, o mirante, o telhado do Tio Cururu e a caixa que só o sopro descobre.  node tools/sapo/testar-neblina.mjs [trancado,rota,sopro,queda,menu,vista] [pasta das fotos]
import { mkdirSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [quais = 'trancado,rota,sopro,queda,menu,vista', FOTOS] = process.argv.slice(2), raiz = new URL('../../sapo', import.meta.url).pathname; if (FOTOS) mkdirSync(FOTOS, { recursive: true });
let falhas = 0; const conta = (L) => { for (const [n, v, x] of L) { if (!v) falhas++; console.log(v ? 'ok    ' : 'FALHOU', n, x === undefined ? '' : JSON.stringify(x)); } };
const C4 = { fase: 'fim', cartas: ['lala', 'nina', 'bento', 'eco'], lugares: [], segredos: [], luz: 3, pedra: true, pista: true, zumViu: true, eco: true, vez: 3, corrida: {} };
const FIM = { fase: 'fim', final: true, tutFeito: 2, ventosas: true, vida: 3, moedas: 80, selos: 6, fome: 95, vistos: { casaDica: true, dicaSelo: true, vale: true, rolou: 9, seloTreino: true, casa: true, trofeu: true, dicaRolar: true }, lugares: { moinho: true, ruina: true }, c2: { fase: 'fim' }, c3: { pronto: true, fase: 'fim', gancho: true, sopro: true, vozes: 4, quem: ['cururu', 'rita', 'maestro', 'pim'], cartas: ['ladislau', 'girinos', 'rita', 'jaca'], bolha: 3 }, c4: C4 };
async function pagina(salvo) {
  const b = await abrir(raiz, { virtual: true, desenhar: false, dpr: 1, tela: { width: 844, height: 390 }, busca: '', salvo }), { p } = b;
  await p.evaluate(() => {
    const J = window.J = __jogo, A = window.A = J.mirante; window.avisos = []; window.anda = (n, cala = true) => { for (let k = 0; k < n; k++) { __quadros(1); if (cala) J.est.falas = []; if (J.est.aviso && avisos.at(-1) !== J.est.aviso) avisos.push(J.est.aviso); } };
    const ev = (t, k) => dispatchEvent(new KeyboardEvent(t, { key: k, code: k === ' ' ? 'Space' : 'Key' + k.toUpperCase(), bubbles: true })); window.tecla = (k, n = 2) => { ev('keydown', k); anda(n); ev('keyup', k); anda(1); }; window.dedo = (b) => ev(b ? 'keydown' : 'keyup', 'v');
    /** põe o sapo em (u, v) do Pântano, na altura y (vazio = chão), olhando para o ponto o { x, z } do mundo */
    window.poe = (u, v, o, y) => { const X = 800 + u, r = Math.atan2(o.x - X, o.z - v); J.sapo.colocar(X, v, y); J.sapo.rumo = J.sapo.rumoAlvo = r; J.cam.yaw = r + Math.PI; J.cam.alvo.set(X, J.sapo.y + 0.6, v); J.sapo.stamina = J.sapo.folegoMax; J.sapo.tonto = 0; anda(6); };
    window.arg = (id) => A.gancho.argolas.find((a) => a.id === id); window.onde = () => [+(J.sapo.x - 800).toFixed(1), +J.sapo.z.toFixed(1), +J.sapo.y.toFixed(2), J.sapo.estado];
    /** anda com o W, virando a câmera, até f() valer */
    window.ate = (o, f, max = 200) => { const w = (t) => dispatchEvent(new KeyboardEvent(t, { key: 'w', code: 'KeyW', bubbles: true })); let k = 0; for (; k < max && !f(); k++) { J.cam.yaw = Math.atan2(o.x - J.sapo.x, o.z - J.sapo.z) + Math.PI; if (!k) w('keydown'); anda(1); } w('keyup'); anda(20); return k; };
    window.acao = (r) => J.est.acoes.find((a) => a.rot === r); J.irParaJogo(); anda(300); J.entrarPelaHistoria(); anda(60); window.sopra = (n = 70) => { dispatchEvent(new KeyboardEvent('keydown', { key: 'c', code: 'KeyC', bubbles: true })); anda(n); dispatchEvent(new KeyboardEvent('keyup', { key: 'c', code: 'KeyC', bubbles: true })); anda(1); };
  });
  b.testa = (f, x) => p.evaluate(`((x) => { const o = [], ok = (n, v, x) => o.push([n, !!v, x]); (${f})(ok, x); return o; })(${JSON.stringify(x ?? null)})`).then(conta);
  b.foto = async (n) => { if (!FOTOS) return; await p.evaluate(() => { document.querySelector('#carregando')?.remove(); const d = document.querySelector('#depurar'); if (d) d.style.display = 'none'; window.__desenhar = true; __quadros(1); window.__desenhar = false; }); await p.screenshot({ path: `${FOTOS}/${n}.png` }); };
  b.fim = async (n) => { conta([[`${n}: sem erros`, !b.erros.length, b.erros.length ? b.erros.slice(0, 4) : undefined]]); await b.fechar(); }; return b;
}
const TUDO = { viu: true, neblina: { viu: true } };
const PARTES = {
  async trancado() {
    const b = await pagina({ ...FIM, c4: { ...C4, fase: 'vez' } });
    await b.testa((ok) => { ok('no Pântano, tudo recolhido', J.est.zona === 'pantano' && !A.aberto && A.gancho.argolas.length === 4 && A.arremesso.caixas.length === 2, J.pantano.quartos); poe(-8.7, -19.2, arg('raiz1')); anda(20); ok('raiz1: não puxa', !A.gancho.mirada, onde()); J.est.linguaT = J.est.trancadoT = -99; avisos.length = 0; tecla('f'); anda(20); ok('raiz1: explica', avisos.some((a) => /RECOLHIDA/.test(a)) && !A.gancho.ativo, avisos.slice(-2)); }); await b.foto('1-trancado-raiz');
    await b.testa((ok) => { poe(-18.5, 9, A.bruma); sopra(); anda(40); ok('trancado: o sopro mostra a caixa pregada, sem botão', A.fecha < 0.2 && !J.est.arremesso, A.fecha); anda(220); ok('e explica', avisos.some((a) => /PREGADA/.test(a)), avisos.slice(-3)); const s = A.salas[1]; J.sapo.colocar(s.p.x, s.p.z, A.jirau); anda(5); ok('meias cobertas não se leem', !A.sala(J.sapo), onde()); }); await b.foto('2-trancado-telhado');
    await b.testa((ok) => { J.est.c4.fase = 'fim'; anda(400); ok('fim da Serra: solta tudo e avisa', A.aberto && J.est.f3.neblina.viu && !J.est.f3.copa.viu && avisos.some((a) => /PÂNTANO SE SOLTARAM/.test(a)), avisos.slice(-3)); }); await b.fim('trancado');
  },
  async rota() {
    const b = await pagina({ ...FIM, f3: { viu: true, segredos: ['moleiro'], caixas: ['torre'], neblina: { viu: true, segredos: ['lixo'], caixas: 7 } } });
    await b.testa((ok) => { ok('save: limpa o lixo e guarda o Vale', JSON.stringify(J.est.f3.neblina) === '{"caixas":[],"segredos":[],"viu":true,"tudo":false}' && J.est.f3.caixas.join() === 'torre', J.est.f3); poe(-8.7, -19.2, arg('raiz1')); anda(30); ok('raiz1 na mira, de dentro do Pedregal', A.gancho.mirada?.id === 'raiz1', onde()); }); await b.foto('3a-pedregal');
    for (const [a, prox] of [['raiz1', 'raiz2'], ['raiz2', 'raiz3'], ['raiz3', 'raiz4'], ['raiz4', null]]) { await b.testa((ok, [a, prox]) => { tecla('f'); anda(80); ok(`${a}: pendurado${prox ? ', a próxima na mira' : ''}`, A.gancho.estado?.a.id === a && A.gancho.estado.fase === 'pende' && (!prox || A.gancho.mirada?.id === prox), [onde(), A.gancho.mirada?.id, J.sapo.stamina | 0]); }, [a, prox]); await b.foto(`3b-${a}`); }
    await b.testa((ok) => { tecla(' '); anda(90); ok('pousou no mirante, inteiro', J.sapo.estado === 'chao' && Math.abs(J.sapo.y - A.topo) < 0.1 && J.est.vida === 3 && !(J.sapo.tonto > 0), onde()); }); await b.foto('4-mirante');
    const le = async (i) => {
      await b.testa((ok, i) => { const s = A.salas[i]; const k = ate(s.p, () => !!acao(s.rot)); ok(`${s.id}: chega andando`, !!acao(s.rot), [k, onde()]); window.m0 = J.est.moedas; }, i); await b.foto(`5${i}a-sala`);
      await b.testa((ok, i) => { const s = A.salas[i]; acao(s.rot)?.f(); ok(`${s.id}: história e segredo`, J.est.falas.length > 0 && J.est.f3.neblina.segredos.includes(s.id)); anda(5, false); }, i); await b.foto(`5${i}b-ler`); await b.testa(() => anda(70));
      await b.testa((ok, i) => { anda(1); ok('15 moedas', J.est.moedas === m0 + 15, [m0, J.est.moedas]); window.m0 = J.est.moedas; acao(A.salas[i].rot)?.f(); }, i); await b.testa(() => anda(70)); await b.testa((ok) => ok('reler não paga', J.est.moedas === m0)); };
    const joga = async (cx, prep) => {
      await b.testa(prep, cx); await b.testa((ok, cx) => { ok(`${cx}: na mira, com botão`, A.arremesso.alvoAgora?.id === cx && !!J.est.arremesso, [A.arremesso.alvoAgora?.id, onde()]); dedo(1); let k = 0; while (k++ < 200 && !A.arremesso.linha(J.sapo)?.certo) anda(1); ok(`${cx}: arco verde`, k < 160, k); }, cx); await b.foto(`6-${cx}`);
      await b.testa((ok, cx) => { window.m0 = J.est.moedas; dedo(0); for (let k = 0; k < 400 && (A.arremesso.voando || k < 5); k++) anda(1); anda(20); ok(`${cx}: carta na caixa`, J.est.f3.neblina.caixas.includes(cx), J.est.f3.neblina); }, cx); await b.testa(() => anda(70)); await b.testa((ok) => { anda(1); ok('6 moedas', J.est.moedas === m0 + 6, [m0, J.est.moedas]); }); };
    await le(0); await joga('tronco', () => { anda(90); poe(-22.9, -11.9, A.arremesso.caixas[0], A.topo); anda(40); });
    // do mirante ao telhado: pulo de verdade, da beirada
    await b.testa((ok) => { poe(-25.1, -11, A.H, A.topo); anda(10); }); await b.foto('7a-beirada');
    await b.testa((ok) => { const w = (t) => dispatchEvent(new KeyboardEvent(t, { key: 'w', code: 'KeyW', bubbles: true })); w('keydown'); anda(6); tecla(' ', 6); window.rastro = []; for (let k = 0; k < 160 && (k < 12 || J.sapo.estado === 'ar'); k++) { J.cam.yaw = Math.atan2(A.H.x - J.sapo.x, A.H.z - J.sapo.z) + Math.PI; if (Math.hypot(A.H.x - J.sapo.x, A.H.z - J.sapo.z) < 0.5) w('keyup'); anda(1); if (k % 8 === 0) rastro.push([k, ...onde()].join(' ')); } w('keyup'); for (let i = 0; i < 15; i++) { anda(6); rastro.push(['depois', i, ...onde(), J.sapo.rola > 0, J.sapo.vy?.toFixed(1)].join(' ')); } ok('do mirante ao telhado num pulo, sem se machucar', Math.abs(J.sapo.y - A.jirau) < 0.15 && J.est.vida === 3 && !(J.sapo.tonto > 0), [onde(), A.jirau, rastro]); }); await b.foto('7b-telhado');
    await le(1); await joga('bruma', () => { anda(90); poe(-18.5, 9, A.bruma); sopra(); anda(45); });
    await b.testa(() => anda(260)); await b.testa((ok) => { anda(700); const g = J.lerSalvo(); ok('completa: mais 20, uma vez', J.est.f3.neblina.tudo && !J.est.f3.tudo && !J.est.f3.copa.tudo && J.est.moedas === 80 + 62, J.est.moedas); ok('guardado, sem mexer no resto', g.f3.neblina.tudo && g.f3.caixas.join() === 'torre' && !g.f3.copa.caixas.length && J.est.selos === 6 && !Object.keys(J.est.segredos ?? {}).length, g.f3); ok('caixa entregue: a neblina não volta', A.fecha < 0.05, A.fecha); J.sapo.colocar(800, 12); anda(30); ok('longe dali, queda volta ao normal', J.sapo.limiteQueda === undefined); });
    await b.fim('rota');
  },
  async sopro() {
    const b = await pagina({ ...FIM, f3: TUDO });
    await b.testa((ok) => { poe(-18.5, 9, A.bruma); avisos.length = 0; anda(60); ok('de perto, a neblina teimosa chama', avisos.some((a) => /TEIMOSA/.test(a)), avisos); ok('caixa escondida: não desenha, não mira', A.fecha > 0.95 && !A.bruma.m.visible && !A.arremesso.alvoAgora && !J.est.arremesso, A.fecha); }); await b.foto('8a-escondida');
    await b.testa((ok) => { tecla('c', 3); anda(60); ok('o toque curto não abre', A.fecha > 0.95 && !A.bruma.m.visible, A.fecha); J.sapo.stamina = J.sapo.folegoMax; poe(-18.5, 9, { x: 800, z: 9 }); sopra(); anda(60); ok('sopro para o outro lado não abre', A.fecha > 0.95, A.fecha); anda(700); poe(-18.5, 9, A.bruma); avisos.length = 0; sopra(); anda(40); ok('o sopro na direção dela abre', A.fecha < 0.1 && A.bruma.m.visible && !!J.est.arremesso, A.fecha); anda(60); ok('e avisa', avisos.some((a) => /ESCONDIDA NA NEBLINA/.test(a)), avisos); }); await b.foto('8b-aberta');
    await b.testa((ok) => { dedo(1); anda(700); ok('mirando nela, não fecha', A.fecha < 0.1 && A.arremesso.mirando, A.fecha); dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true })); dedo(0); for (let k = 0; k < 300 && A.arremesso.voando; k++) anda(1); const fez = J.est.f3.neblina.caixas.length; if (fez) J.est.f3.neblina.caixas = []; J.fecharMenu?.(); });
    await b.testa((ok) => { if (J.est.menu) J.est.menu = null; anda(900); ok('sem carta, ela fecha de novo', A.fecha > 0.95 && !A.bruma.m.visible, [A.fecha, J.est.menu]); });
    await b.testa((ok) => { J.pantano.abrirQuartos(0, true); anda(60); ok('com o Pântano na neblina, os fiapos não aparecem', A.bruma.poste.visible && A.fecha < 0.1, A.fecha); }); await b.fim('sopro');
  },
  async queda() {
    const b = await pagina({ ...FIM, f3: TUDO });
    await b.testa((ok) => { for (const [n, u, v, y] of [['mirante', -20.6, -10.6, A.topo + 0.3], ['raiz4', -21.3, -15.9, 10], ['telhado', -25.6, -4.0, A.jirau + 0.5]]) { J.sapo.colocar(800 + u, v, y); J.sapo.estado = 'ar'; J.sapo.t = 0.2; J.sapo.vy = 0; anda(200); ok(`${n}: cair não machuca nem tonteia`, J.est.vida === 3 && !(J.sapo.tonto > 0) && J.sapo.y < y - 2, onde()); }
      poe(-8.7, -19.2, arg('raiz1')); anda(20); tecla('f'); anda(70); J.sapo.stamina = 2; anda(160); ok('sem fôlego, solta e volta a pé', !A.gancho.ativo && J.sapo.estado !== 'ar' && J.est.vida === 3, onde()); });
    await b.testa((ok) => { const k = A.arremesso.caixas[0]; let n = 0; for (let g = 0; g < 24; g++) for (const r of [6, 9, 13, 18]) { const x = k.x + Math.sin(g * 0.262) * r, z = k.z + Math.cos(g * 0.262) * r; if (Math.hypot(x - 800, z) > 30) continue; J.sapo.y = Math.max(0, J.altura(x, z)); J.sapo.x = x; J.sapo.z = z; J.sapo.rumo = Math.atan2(k.x - x, k.z - z); if (A.arremesso.alvo(J.sapo, J.sapo.rumo + Math.PI)?.id === k.id) n++; } ok('tronco: não se acerta do chão', n === 0, n);
      J.irPantano?.(); anda(300); ok('passeio livre (teste do Pântano): nada do alto se mete', J.est.livre && !J.est.arremesso && !A.gancho.ativo, J.est.livre); }); await b.fim('queda');
  },
  async vista() {
    const b = await pagina({ ...FIM, f3: TUDO }); for (const [n, u, v, o, d] of [['a', -9, 3, 'M'], ['b', -16.4, -7, 'M'], ['c', -24.6, -0.6, 'H'], ['d', -18.5, 9, 'bruma']]) { await b.testa((ok, [u, v, o]) => { const a = A[o]; J.sapo.colocar(800 + u, v); const r = Math.atan2(a.x - 800 - u, a.z - v); J.sapo.rumo = J.sapo.rumoAlvo = r; J.cam.yaw = r + Math.PI; J.cam.pitch = o === 'M' ? 0.02 : 0.2; anda(260); }, [u, v, o]); await b.foto(`9${n}-vista`); } await b.fim('vista');
  },
  async menu() {
    const b = await pagina({ ...FIM, f3: { viu: true, segredos: ['moleiro'], caixas: ['moinho'], neblina: { viu: true, segredos: ['meias'], caixas: ['bruma'] } } }); await b.testa((ok) => { J.abrirMenu('segredos'); anda(40); ok('menu', true); }); await b.foto('10-segredos'); await b.testa((ok) => { J.abrirMenu('acimaNeblina'); anda(40); ok('menu Acima da Neblina', true); }); await b.foto('11-neblina'); await b.fim('menu');
  },
};
for (const q of quais.split(',')) await PARTES[q]();
console.log(falhas ? `${falhas} FALHOU` : 'tudo certo'); process.exit(falhas ? 1 : 0);
