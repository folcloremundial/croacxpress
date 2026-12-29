// Capítulo 5: a missão do Ninho das Nuvens, etapa por etapa. Progresso em est.c5.etapa (o fase: 'ninho' de quem já passeou por lá continua valendo):
// (vazia) → treino → teca → oculos → pega → cegonha → separar → chuva → ultima → fim. A chuva de envelopes está em cap5-chuva.js; os extras, em cap5-extras.js.
import { GANHOU } from './retorno-dados.js';
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { ILHAS, LAVADA, CESTAS, VENTOS, FITA } from './ninho-mapa.js';
import { CESTA_NOME, ENDERECOS, ERROU_CESTA, MISSAO, ULTIMA } from './cap5-textos.js';

export const ETAPAS = ['treino', 'teca', 'oculos', 'pega', 'cegonha', 'separar', 'chuva', 'ultima', 'fim'];
const REG = () => 4, B = (x, y, z) => new THREE.BoxGeometry(x, y, z), T = (r, t, n = 12) => new THREE.TorusGeometry(r, t, 5, n), C = (a, b, h, n = 6) => new THREE.CylinderGeometry(a, b, h, n), I = (r) => new THREE.IcosahedronGeometry(r, 1);
/** envelope com aba e lacre, deitado. papel e lacre são rampas */
export const envelope = (k = 1, papel = R.nuvemViva, lacre = R.flVermelha, sombra = R.nuvemSeca) => juntar([peca(B(0.62 * k, 0.06 * k, 0.42 * k), mat4(), papel, papel, REG), peca(new THREE.ConeGeometry(0.27 * k, 0.014, 3), mat4(0, 0.036 * k, -0.045 * k, Math.PI, 1, 1, 0.62), sombra, sombra, REG), peca(B(0.12 * k, 0.05 * k, 0.12 * k), mat4(0, 0.03 * k, 0.03 * k), lacre, lacre, REG)]);

export function criarMissao(X) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, S, N, G, dist, livre, chao, depois, perto, estouro, ganharMoedas, ganharSelos } = X, M = {};
  const [VAR, VRL, RED, ARQ, NIN] = ILHAS, no = (i, g, d, y = 0) => ({ x: N().X0 + i.x + Math.sin(g / 57.29578) * d, z: N().Z0 + i.z + Math.cos(g / 57.29578) * d, y: i.y + y });
  let P = null, tt = 0, voos = [], naMao = null, balaoC = null, errada = 0, carimbo = null, roda = 0; const etapa = () => S().etapa;
  M.passou = (e) => ETAPAS.indexOf(etapa()) > ETAPAS.indexOf(e);
  const vai = (e) => { S().etapa = e; salvar(); arruma(); };

  // ── peças: tudo pequeno e escondido enquanto a história não pede ──
  function montar() {
    const n = N(), mat = n.mat, por = (g) => { const m = new THREE.Mesh(g, mat); m.visible = false; n.cena.add(m); return m; }, p = (g, m, c) => peca(g, m, c, c, REG); P = { n };
    P.carta = por(envelope(1.25, R.pinta, R.telhado));   // a do Eco: a mesma que fugiu para cima no fim da Serra
    // os óculos (grandes, para se ver de longe) e o varalzinho em que secam: uma nuvem de guarda segura a corda
    P.oculos = por(juntar([...[-1, 1].flatMap((s) => [p(T(0.3, 0.05, 14), mat4(s * 0.36, 0, 0), R.bandeira), p(B(0.05, 0.05, 0.5), mat4(s * 0.68, 0.06, -0.25), R.bandeira)]), p(B(0.16, 0.05, 0.05), mat4(0, 0.06, 0), R.bandeira)]));
    P.corda = por(juntar([...[-1, 1].flatMap((s) => [p(C(0.02, 0.02, 1.1, 4), mat4(s * 0.36, 0.85, 0), R.nuvemViva), p(B(0.08, 0.2, 0.1), mat4(s * 0.36, 0.34, 0), R.flVermelha)]), p(I(0.85), mat4(0, 1.75, 0, 0, 1.3, 0.8, 1), R.nuvemViva), p(I(0.6), mat4(0.85, 1.6, 0.1, 0, 1, 0.8, 1), R.conchaPele), p(I(0.62), mat4(-0.85, 1.62, -0.1, 0, 1, 0.8, 1), R.nuvemViva)]));
    P.corda.position.set(n.X0 + LAVADA.x, LAVADA.y + 2.9, n.Z0 + LAVADA.z);
    // as quatro cestas do Arquivo: palha, faixa da cor do lugar e a plaquinha com o desenho dele
    const L = [], cor = { vale: R.flAmarela, bosque: R.lilas, pantano: R.taboa, serra: R.gota };
    for (const c of CESTAS) {
      const M4 = mat4(c.x, c.y, c.z, c.g), q = (g, m, r) => L.push(p(g, M4.clone().multiply(m), r)); q(C(0.52, 0.4, 0.5, 9), mat4(0, 0.25, 0), R.palha); q(C(0.545, 0.545, 0.1, 9), mat4(0, 0.48, 0), cor[c.id]); q(C(0.46, 0.46, 0.03, 9), mat4(0, 0.5, 0), R.escuro); q(C(0.035, 0.045, 1.25, 5), mat4(0, 0.62, 0.5), R.tabua); q(B(0.74, 0.6, 0.07), mat4(0, 1.42, 0.5), R.madeira);
      const f = (g, m, r) => { for (const s of [-1, 1]) q(g, mat4(0, 1.42, 0.5, s < 0 ? Math.PI : 0).multiply(mat4(0, 0, 0.06)).multiply(m), r); };
      if (c.id === 'vale') { for (let k = 0; k < 5; k++) f(B(0.14, 0.14, 0.04), mat4(Math.sin(k * 1.257) * 0.14, Math.cos(k * 1.257) * 0.14, 0, 0, 1, 1, 1, 0, -k * 1.257), R.flVermelha); f(B(0.12, 0.12, 0.06), mat4(), R.flAmarela); }
      else if (c.id === 'bosque') { f(B(0.09, 0.2, 0.04), mat4(0, -0.16, 0), R.tronco); f(new THREE.ConeGeometry(0.2, 0.26, 3), mat4(0, 0.02, 0, 0, 1, 1, 0.2), R.copaViva); f(new THREE.ConeGeometry(0.15, 0.2, 3), mat4(0, 0.16, 0.01, 0, 1, 1, 0.2), R.copaViva); }
      else if (c.id === 'pantano') { for (const x of [-0.14, 0, 0.14]) { f(B(0.03, 0.42, 0.03), mat4(x, -0.03, 0), R.junco); f(B(0.08, 0.17, 0.05), mat4(x, 0.12 - Math.abs(x) * 0.5, 0.01), R.taboa); } }
      else { f(new THREE.ConeGeometry(0.24, 0.4, 3), mat4(-0.05, 0, 0, 0, 1, 1, 0.15), R.rochedo); f(new THREE.ConeGeometry(0.1, 0.16, 3), mat4(-0.05, 0.12, 0.03, 0, 1, 1, 0.2), R.nuvemViva); f(B(0.06, 0.3, 0.04), mat4(0.17, -0.05, 0.02), R.gota); }
    }
    P.cestas = por(juntar(L)); P.cestas.position.set(n.X0, 0, n.Z0); P.solidos = CESTAS.map((c) => n.col.adicionar({ x: n.X0 + c.x, z: n.Z0 + c.z, r: 0.5, base: c.y, topo: c.y + 0.5, tipo: 'cesto' }));
    P.azul = por(envelope(1.5, R.gota, R.flAmarela, R.agua)); P.dela = por(envelope(1.4, R.conchaPele, R.flVermelha));
  }
  const cegonhaNoArquivo = () => { const p = no(ARQ, 251, 0.9); G().por('cegonha', p.x - N().X0, p.z - N().Z0, { y: ARQ.y, rumo: 71 / 57.29578 }); };
  /** deixa tudo no lugar desta etapa: roda ao entrar no Ninho e a cada virada */
  function arruma() {
    if (P?.n !== N()) montar(); const e = etapa(), oc = M.passou('oculos') || e === 'oculos', C5 = M.passou('cegonha');
    N().nuvens[1].ativa = oc; P.corda.visible = e === 'oculos'; P.oculos.visible = ['oculos', 'pega', 'cegonha'].includes(e); P.cestas.visible = e === 'separar'; for (const s of P.solidos) { s.base = e === 'separar' ? ARQ.y : -60; s.topo = e === 'separar' ? ARQ.y + 0.5 : -60; }
    P.carta.visible = false; P.dela.visible = false; P.azul.visible = e === 'fim' && S().gancho; if (naMao) naMao.visible = false; naMao = null; if (P.azul.visible) poeAzul();
    if (C5) G().npcs.cegonha.modo = 1; if (e === 'oculos') { P.oculos.position.set(N().X0 + LAVADA.x, LAVADA.y + 2.9, N().Z0 + LAVADA.z); P.oculos.rotation.set(0, 75 / 57.29578, 0); P.oculos.scale.setScalar(1.25); } N().correioLonge(e === 'fim');
  }
  const poeAzul = () => { const p = no(NIN, 200, 3.4, 1.25); P.azul.position.set(p.x, p.y, p.z); };
  M.entrou = () => {
    const c = S(), e = c.etapa; voos = []; tt = 0; balaoC = carimbo = null; c.treino ??= []; delete c.leu; arruma(); G().npcs.cegonha.modo = M.passou('cegonha') ? 1 : 0; G().npcs.cegonha.selo = null;
    if (e === 'separar') cegonhaNoArquivo(); if (e === 'ultima' || c.deve?.length) M.reunir(); if (e === 'chuva') { const p = no(NIN, 40, 5, 0.3); G().ar('ventinho', p.x, p.y, p.z, 3.8); } if (e === 'pega') { const p = estacao(c.pega ?? 0); G().ar('ventinho', p.x, p.y, p.z, 0); }
  };
  /** leva alguém pelo ar até um ponto; no fim chama f */
  const levar = (id, a, f, v = 9) => { const n = G().npcs[id], d = Math.hypot(a.x - n.x, a.y - n.y, a.z - n.z); voos = voos.filter((q) => q.id !== id); voos.push({ id, de: { x: n.x, y: n.y, z: n.z }, a, t: 0, T: Math.max(0.8, d / v), alto: Math.min(3, d * 0.12), f }); }; M.levar = levar;
  const paraCasa = (id, v = 9) => levar(id, { ...G().npcs[id].lar }, () => G().casa(id), v); M.paraCasa = paraCasa; M.voando = (id) => voos.some((q) => q.id === id);
  const passoVoos = (dt) => { for (const q of [...voos]) { q.t += dt; const n = G().npcs[q.id], u = Math.min(1, q.t / q.T), k = u * u * (3 - 2 * u), x = q.de.x + (q.a.x - q.de.x) * k, z = q.de.z + (q.a.z - q.de.z) * k, y = q.de.y + (q.a.y - q.de.y) * k + q.alto * Math.sin(Math.PI * k), r = Math.hypot(x - n.x, z - n.z) > 0.004 && u < 0.92 ? Math.atan2(x - n.x, z - n.z) : q.a.rumo ?? n.rumo; let d = r - n.rumo; d = Math.atan2(Math.sin(d), Math.cos(d)); G().ar(q.id, x, y, z, n.rumo + d * (1 - Math.exp(-dt * 7))); if (Math.random() < dt * 22) emitir({ x, y: y + 0.4, z, vx: (Math.random() - 0.5), vy: 0.2, vz: (Math.random() - 0.5), vida: 0.7, cores: q.id === 'ventinho' ? [11, 7, 12] : [7, 7, 6], tam: 2 }); if (u >= 1) { voos.splice(voos.indexOf(q), 1); q.f?.(); } } };

  // ── pega-vento: as três correntes e o lugar em que ele cansa ──
  const estacao = (i) => { const n = N(); if (i === 0) return { x: n.X0 + VENTOS[0].x, z: n.Z0 + VENTOS[0].z, y: VENTOS[0].topo - 1.2, r: 4 }; if (i === 1) { const f = FITA[2]; return { x: n.X0 + f[0], z: n.Z0 + f[2], y: f[1] + 0.3, r: 4.4 }; } if (i === 2) return { x: n.X0 + VENTOS[1].x, z: n.Z0 + VENTOS[1].z, y: VENTOS[1].topo - 1.6, r: 4.2 }; return { ...no(ARQ, 71, 1.4), r: 3, rumo: 71 / 57.29578 }; };
  const PEGA_DIZ = ['OPA! QUASE!', 'VOCÊ TAMBÉM PLANA?', 'UFA... ESPERA UM POUQUINHO...'];

  // ── cada etapa: onde é, para onde a seta aponta, a linha da missão e o que acontece ──
  const mundoDe = (a) => N().areas.find((q) => q.id === a.id), H = {
    treino: {
      onde: () => (S().treino.includes('varal') ? 'redemoinho' : 'varal'), alvo: () => { const f = S().falou; return !f.includes('ventinho') ? { nome: 'VENTINHO', ...pos('ventinho') } : { nome: 'A CARTA', x: P.carta.position.x, y: RED.y, z: P.carta.position.z }; },
      texto: () => (!S().falou.includes('ventinho') ? 'QUEM MORA NO MEIO DO REDEMOINHO?' : !S().falou.includes('zum') ? 'ALGUÉM VEM CHEGANDO...' : 'TEM UMA CARTA RODANDO NO VENTO: PEGUE!'),
      passo(dt) {
        const c = S(); if (chao()) for (const [i, k] of [[VRL, 2], [RED, 3]]) if (!c.treino.includes(i.id) && (k === 2 || c.treino.includes('varal')) && Math.hypot(mundoDe(i).x - sapo.x, mundoDe(i).z - sapo.z) < i.r && Math.abs(sapo.y - i.y) < 1.3) { c.treino.push(i.id); salvar(); som.presente(); vibrar([15, 25, 30]); avisar(k === 3 ? 'TREINO 3/3: VOCÊ JÁ SABE PLANAR!' : 'TREINO 2/3: BOM POUSO!', 2.6); }
        const on = c.treino.length === 2 && c.falou.includes('ventinho') && c.falou.includes('zum') && !X.voo(); P.carta.visible = on; if (!on) return; roda += dt * 1.15; const m = mundoDe(RED), a = roda, y = RED.y + 0.9 + 0.25 * Math.sin(roda * 2.3); P.carta.position.set(m.x + Math.sin(a) * 2.7, y, m.z + Math.cos(a) * 2.7); P.carta.rotation.set(0.4 + 0.2 * Math.sin(roda * 3), a, 0.3); brilha(P.carta.position, dt);
        if (livre() && dist(P.carta.position) < 1.6 && Math.abs(sapo.y + 0.7 - y) < 1.8) { estouro(P.carta.position, [10, 7, 9]); som.carta(); vibrar([20, 30, 40]); (c.cartas ??= []).push('eco'); vai('teca'); falar(MISSAO.carta); depois(0.4, () => ganharMoedas(18)); }
      } },
    teca: { onde: () => 'varal', alvo: () => ({ nome: 'TECA', ...pos('teca') }), texto: () => 'PERGUNTE À TECA SOBRE OS ÓCULOS', passo() { if (livre() && perto('teca', 3.6) && S().falou.includes('teca')) { G().npcs.teca.vida.festejar?.(1); vai('oculos'); som.quique(); for (const g of N().nuvens[1].gomos) emitir({ x: g.x, y: LAVADA.y + 0.2, z: g.z, vy: 1, vida: 0.9, cores: [7, 7, 12], tam: 4 }); falar(MISSAO.teca); } } },
    oculos: {
      onde: () => 'varal', alvo: () => ({ nome: 'NUVEM LAVADA', x: N().X0 + LAVADA.x, z: N().Z0 + LAVADA.z, y: LAVADA.y }), texto: () => (N().nuvens[1].molde.tipo === 'cama' ? 'VIROU CAMA ELÁSTICA: PULE DE NOVO NO MEIO!' : 'PULE BEM NO MEIO DA NUVEM LAVADA'),
      passo(dt) { const p = P.oculos.position; P.oculos.rotation.z = 0.1 * Math.sin(tt * 1.7); brilha(p, dt); if (livre() && Math.hypot(p.x - sapo.x, p.z - sapo.z) < 1.8 && Math.abs(sapo.y + 0.7 - p.y) < 1.15) { estouro(p, [10, 7, 9]); som.presente(); vibrar([20, 30, 50]); S().pega = 0; vai('pega'); const v = G().npcs.ventinho; G().ar('ventinho', sapo.x + 7, sapo.y + 5, sapo.z + 3, 0); v.vida.festejar?.(3); levar('ventinho', estacao(0), null, 6); som.farfalhar(); falar(MISSAO.oculos); } } },
    pega: {
      onde: () => ['varanda', 'varal', 'redemoinho', 'arquivo'][S().pega ?? 0], direto: () => true, alvo: () => ({ nome: 'VENTINHO', ...pos('ventinho') }), texto: () => ['SIGA O VENTINHO ATÉ O VENTO BRANCO!', 'ELE FOI PELAS FITAS AZUIS!', 'ELE SUBIU NO VENTO LARANJA!', 'ELE CANSOU! VÁ ATÉ O ARQUIVO'][S().pega ?? 0],
      passo(dt) {
        const c = S(), i = c.pega ?? 0, q = estacao(i), n = G().npcs.ventinho, parado = !M.voando('ventinho'), p = P.oculos.position; p.set(n.x, n.y + 1.75, n.z); P.oculos.rotation.set(0, n.rumo, 0.15 * Math.sin(tt * 5)); P.oculos.scale.setScalar(1);
        if (parado) G().ar('ventinho', q.x, q.y + (i < 3 ? 0.3 * Math.sin(tt * 2.6) : 0), q.z, Math.atan2(sapo.x - q.x, sapo.z - q.z)); if (!parado || Math.hypot(sapo.x - q.x, sapo.y - q.y, sapo.z - q.z) > q.r) return;
        if (i < 3) { c.pega = i + 1; salvar(); som.quique(); vibrar([15, 20, 30]); n.vida.festejar?.(1); estouro(n, [11, 7, 12]); balaoC = { id: 'ventinho', texto: PEGA_DIZ[i], t: 0 }; avisar(`PEGA-VENTO ${i + 1}/3`, 1.8); levar('ventinho', estacao(i + 1), null, i === 2 ? 5 : 8); }
        else if (livre() && chao()) { estouro(n, [11, 7, 10]); som.presente(); delete c.pega; if (!c.falou.includes('ventinho')) c.falou.push('ventinho'); vai('cegonha'); falar(MISSAO.cansou); depois(0.4, () => { avisar('ÓCULOS DA DONA CEGONHA: RECUPERADOS!', 2.6); paraCasa('ventinho'); }); }
      } },
    cegonha: { onde: () => 'ninho', alvo: () => ({ nome: 'DONA CEGONHA', ...pos('cegonha') }), texto: () => 'LEVE OS ÓCULOS À DONA CEGONHA', passo() { carrega(P.oculos); if (livre() && S().falou.includes('cegonha') && perto('cegonha', 3.6)) { const n = G().npcs.cegonha; vai('separar'); G().casa('cegonha'); n.modo = 0; P.cestas.visible = true; falar(MISSAO.cegonha); depois(0.1, () => { n.modo = 1; n.vida.festejar?.(3); estouro({ x: n.x, y: n.y + 1.9, z: n.z }, [10, 7, 9, 14]); som.presente(); vibrar([20, 40, 60]); falar(MISSAO.enxerga); depois(0.2, () => { const p = no(ARQ, 251, 0.9); levar('cegonha', { ...p, rumo: 71 / 57.29578 }, cegonhaNoArquivo, 7); som.farfalhar(); }); }); } } },
    separar: {
      onde: () => 'arquivo', alvo: () => { const c = S(); return !c.sepViu ? { nome: 'DONA CEGONHA', ...no(ARQ, 251, 0.9) } : null; }, texto: () => { const c = S(), i = c.sep ?? 0; return !c.sepViu ? 'A DONA CEGONHA ESPERA NO ARQUIVO' : i < ENDERECOS.length ? `CARTA ${i + 1}/${ENDERECOS.length}: ${ENDERECOS[i][0]}` : 'TUDO SEPARADO!'; },
      passo() {
        const c = S(); if (!c.sepViu) { if (livre() && !M.voando('cegonha') && perto('cegonha', 5) && chao()) { c.sepViu = true; c.sep ??= 0; salvar(); falar(MISSAO.separar); som.carta(); depois(0.1, le); } return; }
        if ((c.sep ?? 0) < ENDERECOS.length) { P.dela.visible = true; carrega(P.dela, 1.5); if (balaoC === null && tt - (c.leu ?? 0) > 9) le(); } else P.dela.visible = false;
      } },
    chuva: { onde: () => 'ninho', alvo: () => ({ nome: 'A BEIRA DO NINHO', ...beira() }), texto: () => 'VÁ À BEIRA DO NINHO E SALTE COM AS CARTAS', passo() {} },
    ultima: { onde: () => 'ninho', alvo: () => ({ nome: 'DONA CEGONHA', ...pos('cegonha') }), texto: () => 'ENTREGUE A ÚLTIMA CARTA', passo(dt) { passoUltima(dt); } },
  };
  const pos = (id) => { const n = G().npcs[id]; return { x: n.x, y: n.y, z: n.z }; }, beira = M.beira = () => { const p = no(NIN, 0, 5.7); return p; };
  const brilha = (p, dt) => { if (Math.random() < dt * 9) emitir({ x: p.x + (Math.random() - 0.5) * 1.1, y: p.y + (Math.random() - 0.4) * 0.8, z: p.z + (Math.random() - 0.5) * 1.1, vy: 0.3, vida: 0.8, cores: [10, 7, 9], tam: 2 }); };
  /** o que ele leva vai boiando ao lado da cabeça */
  const carrega = (m, alt = 1.45) => { m.visible = true; naMao = m; const r = sapo.rumo, k = 0.55; m.position.set(sapo.marcha.x + Math.cos(r) * k, sapo.marcha.y + alt + 0.06 * Math.sin(tt * 3), sapo.marcha.z - Math.sin(r) * k); m.rotation.set(m === P.oculos ? 0 : 0.9, r, 0.08 * Math.sin(tt * 2)); m.scale.setScalar(m === P.oculos ? 0.75 : 0.8); };
  const le = () => { const c = S(), i = c.sep ?? 0; c.leu = tt; if (i < ENDERECOS.length) { balaoC = { id: 'cegonha', texto: ENDERECOS[i][0], t: 0 }; som.resmungo('DONA CEGONHA', ENDERECOS[i][0]); } };
  const naCesta = (q) => {
    const c = S(), i = c.sep ?? 0, certo = ENDERECOS[i][1] === q.id, p = { x: N().X0 + q.x, y: q.y + 0.7, z: N().Z0 + q.z }, n = G().npcs.cegonha;
    if (!certo) { som.toque(); vibrar(20); errada++; const t = ERROU_CESTA[errada % ERROU_CESTA.length] + ENDERECOS[i][0]; balaoC = { id: 'cegonha', texto: t, t: 0 }; c.leu = tt; som.resmungo('DONA CEGONHA', t); return; }
    c.sep = i + 1; salvar(); som.placa(); vibrar([15, 25, 40]); estouro(p, [10, 7, CESTA_NOME[q.id][2]]); n.vida.festejar?.(1); if (c.sep < ENDERECOS.length) { avisar(`CESTA ${CESTA_NOME[q.id][1].replace(/^N/, 'D')}: CERTINHO!`, 1.6); depois(0.7, le); }
    else { P.dela.visible = false; balaoC = null; depois(0.8, () => { som.presente(); falar(MISSAO.separou); depois(0.2, () => { delete c.sep; delete c.sepViu; delete c.leu; vai('chuva'); ganharMoedas(18); paraCasa('cegonha', 7); levar('ventinho', no(NIN, 40, 5, 0.3), null, 9); }); }); }
  };

  // ── a última carta: o carimbo mais devagar do mundo, os prêmios e o envelope azul ──
  const RODA = { urbano: [140, 3.6], teca: [175, 3.4, 0.9], ventinho: [70, 3.8, 0.25], zum: [105, 3.9] };
  /** todos os moradores em roda no Ninho */
  M.reunir = () => { const c = pos('cegonha'); for (const id in RODA) { const [g, d, y = 0] = RODA[id], p = no(NIN, g, d, y); G().ar(id, p.x, p.y, p.z, Math.atan2(c.x - p.x, c.z - p.z)); G().npcs[id].modo = 0; } };
  let gancho = null, pagaT = 0;
  const passoUltima = (dt) => {
    const c = S(), n = G().npcs.cegonha;
    if (carimbo) { carimbo.t += dt; const t = carimbo.t; n.selo = t < 3 ? t / 3 : t < 3.5 ? 1 : null; if (t < 3) { P.dela.visible = true; P.dela.position.set(n.x + Math.sin(n.rumo) * 0.75, n.y + 1.0, n.z + Math.cos(n.rumo) * 0.75); P.dela.rotation.set(0.5, n.rumo, 0); P.dela.scale.setScalar(1); if (carimbo.v === undefined && t > 0.4) { carimbo.v = 1; avisar('BEM... DEVAGAR...', 2.2); } }
      if (t >= 3 && !carimbo.bateu) { carimbo.bateu = true; som.placa(); som.bum(0.35); vibrar([60, 40, 30]); estouro(P.dela.position, [8, 14, 7, 10], 44); n.vida.festejar?.(4); for (const id in RODA) G().npcs[id].vida.festejar?.(4); avisar('"RECEBIDO."', 2.6); }
      if (t > 4.4) { carimbo = null; n.selo = null; fim(); } return; }
    if (!livre() || !chao() || dist(n) > 4.5 || Math.abs(n.y - sapo.y) > 1.5) return; if (!c.entregou) { c.entregou = true; som.carta(); falar(ULTIMA.entrega); return; } carimbo = { t: 0 };
  };
  const fim = () => { const c = S(); delete c.entregou; (c.cartas ??= []).push('cegonha'); est.stats && (est.stats.entregas = (est.stats.entregas ?? 0) + 1); c.deve = ['carta', 'selos', 'moedas', 'chapeu', 'azul']; vai('fim'); P.dela.visible = false; som.presente(); falar(ULTIMA.recebido); depois(0.3, () => avisar('CAPÍTULO 5 CONCLUÍDO!', 3.4)); pagaT = 2.6; };
  /** os prêmios saem um a um, e o que falta fica guardado: fechar o jogo no meio da festa não perde nada */
  const passoPremios = (dt) => {
    const c = S(); if (gancho) { passoGancho(dt); return; } if (!c.deve?.length || !livre() || (pagaT -= dt) > 0) return; const q = c.deve.shift(); pagaT = 2.3; if (!c.deve.length) delete c.deve;
    if (q === 'carta') ganharMoedas(18); else if (q === 'selos') { ganharSelos(3, 'CAPÍTULO 5'); pagaT = 3.4; } else if (q === 'moedas') ganharMoedas(80);
    else if (q === 'chapeu') { if (!est.teste && !est.chapeus.includes('folha')) est.chapeus.push('folha'); if (!est.fantasia) sapo.vestir('folha'); salvar(); som.presente(); vibrar([20, 40, 30]); estouro({ x: sapo.x, y: sapo.y + 0.9, z: sapo.z }, [11, 3, 10, 7]); falar([...ULTIMA.chapeu, ...GANHOU.pena]); avisar('CHAPÉU NOVO: CHAPÉU DE FOLHA', 3.4); depois(4, () => avisar('GANHOU: PENA DE RAJADA!', 3.4)); }
    else if (q === 'azul') { gancho = { t: 0, f: 0 }; salvar(); }
  };
  const goteja = (dt, k = 1) => { const p = P.azul.position; if (Math.random() < dt * 2.2 * k) emitir({ x: p.x + 0.35, y: p.y - 0.05, z: p.z, vx: 1.5, vy: 0.12, vz: -0.1, grav: 0, vida: 1.9, cores: [12, 12, 7], tam: 3 }); };
  const passoGancho = (dt) => {
    const g = gancho, c = S(); g.t += dt; P.azul.visible = true; const d = no(NIN, 215, 11, 1.6), a = no(NIN, 200, 3.4, 1.25), k = Math.min(1, g.t / 2.6), s = k * k * (3 - 2 * k); P.azul.position.set(d.x + (a.x - d.x) * s, d.y + (a.y - d.y) * s + 1.2 * Math.sin(Math.PI * s), d.z + (a.z - d.z) * s); P.azul.rotation.set(0.7, 0.5 + tt * 0.5, 0.2 * Math.sin(tt * 2)); goteja(dt, 2);
    if (g.f === 0 && g.t > 1.4 && livre()) { g.f = 1; som.gota(); falar(ULTIMA.azul); } else if (g.f === 1 && livre()) { g.f = 2; som.gota(); for (let i = 0; i < 9; i++) emitir({ x: a.x + 0.3, y: a.y, z: a.z, vx: 1.2 + i * 0.22, vy: 0.1, vz: -0.1, grav: 0, vida: 2.4, cores: [12, 7, 12], tam: 4 }); falar([...ULTIMA.gota, ...ULTIMA.fim]); }
    else if (g.f === 2 && g.t > 2.7 && livre()) { gancho = null; poeAzul(); c.gancho = true; salvar(); avisar('PRÓXIMO DESTINO: LAGO REAL', 3.4); for (const id in RODA) paraCasa(id, 7); }
  };
  M.festa = () => !!(gancho || carimbo || S().deve?.length);

  M.passo = (dt) => {
    tt += dt; passoVoos(dt); if (balaoC) { balaoC.t += dt; const n = G().npcs[balaoC.id]; if (balaoC.t > 3.4 + balaoC.texto.length * 0.05) balaoC = null; else if (!est.falas.length && dist(n) < 24) est.baloes.push({ x: n.x, y: n.y + n.H + 0.35, z: n.z, texto: balaoC.texto, quem: X.NOME[balaoC.id], novo: false, idade: balaoC.t }); }
    const e = etapa(); if (!e) { if (X.historia() && livre() && S().falou.includes('urbano') && perto('urbano', 4)) { vai('treino'); falar(MISSAO.treino); som.apito(); depois(0.2, () => avisar('TREINO 1/3: DO MIRANTE PARA O VARAL', 2.8)); } return; }
    if (e === 'fim') { passoPremios(dt); if (S().gancho) { P.azul.position.y = NIN.y + 1.25 + 0.1 * Math.sin(tt * 1.6); P.azul.rotation.set(0.7, 0.5 + tt * 0.5, 0.2 * Math.sin(tt * 2)); if (dist(P.azul.position) < 30) goteja(dt); } return; }
    H[e]?.passo(dt);
  };
  /** botões da missão */
  M.acoes = () => {
    const L = [], e = etapa(); if (!chao()) return L;
    if (e === 'separar' && S().sepViu && (S().sep ?? 0) < ENDERECOS.length) { let m = null, d = 1.7; for (const q of CESTAS) { const k = Math.hypot(N().X0 + q.x - sapo.x, N().Z0 + q.z - sapo.z); if (k < d && Math.abs(sapo.y - q.y) < 1) { d = k; m = q; } } if (m) L.push({ rot: `PÔR ${CESTA_NOME[m.id][1]}`, icone: 'carta', cor: CESTA_NOME[m.id][2], f: () => naCesta(m) }); }
    if (e === 'chuva' && dist(beira()) < 2.6 && Math.abs(sapo.y - NIN.y) < 1) L.push({ rot: 'SALTAR COM AS CARTAS', icone: 'carta', cor: 10, f: X.comecarChuva });
    if (e === 'fim' && S().gancho && !est.brinca && dist(P.azul.position) < 2.2 && Math.abs(sapo.y - NIN.y) < 1) L.push({ rot: 'LER O ENVELOPE AZUL', icone: 'carta', cor: 12, f: () => { roda++; som.gota(); falar(ULTIMA.ler[Math.floor(roda) % 2]); } });
    return L;
  };
  M.agora = () => H[etapa()] ?? null; M.vai = vai; M.calada = () => ['pega', 'separar', 'ultima'].includes(etapa()) || !!S().deve?.length; M.balao = () => !!balaoC;
  return M;
}
