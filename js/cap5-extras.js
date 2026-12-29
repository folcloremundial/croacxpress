// Capítulo 5, o que abre depois do final: Frágil (bolha da Teca), Expressa (com o Capitão Zum), Carteiro ao Vento (60 s com o Ventinho), quatro segredos e quatro
// caixas distantes (a máquina das caixas é a do Arremesso, em ninho.js). Tudo opcional e repetível; o prêmio de cada entrega sai uma vez.
// Guardado em est.c5: extras { feitas: [ids], vento: medalha, melhor: envelopes }, segredos: [ids], caixas: [ids]
import * as THREE from 'three';
import { juntar, mat4, peca } from './geo.js';
import { R } from './material.js';
import { criarBolha } from './pantano-bolha.js';
import { ILHAS } from './ninho-mapa.js';
import { envelope } from './cap5-missao.js';
import { EXTRAS, SEGREDOS5 } from './cap5-textos.js';

export const PRAZO = 38, TEMPO = 60, METAS = [6, 11, 16], PREMIO5 = 18; const MED = ['', 'BRONZE', 'PRATA', 'OURO'], NV = 7;
const [VAR, VRL, RED, ARQ, NIN] = ILHAS, no = (i, g, d, y = 0) => ({ x: i.x + Math.sin(g / 57.29578) * d, z: i.z + Math.cos(g / 57.29578) * d, y: i.y + y });
const ONDE = { catavento: { ...no(VAR, 126, 5.7), r: 6.5 }, almofada: { x: 0.2, z: -3.6, y: NIN.y, r: 2.1 }, prendedor: { ...no(RED, 262, 4.5), r: 1.7 }, guardanapo: { ...no(ARQ, 222, 2.1), r: 1.9 } }, ROT = { almofada: 'OUVIR A ALMOFADA', prendedor: 'VER O PRENDEDOR VERMELHO', guardanapo: 'LER O GUARDANAPO' };

export function criarExtras(X) {
  const { est, sapo, som, vibrar, avisar, falar, salvar, emitir, S, N, G, dist, livre, chao, depois, perto, estouro, ganharMoedas } = X, E = {}, X5 = () => { const e = (S().extras ??= {}); e.feitas ??= []; return e; };
  let P = null, J = null, de = null, tt = 0; const _o = new THREE.Object3D(), sg = () => (S().segredos ??= []);
  const aberto = () => S().etapa === 'fim' && !!S().gancho; E.aberto = aberto; E.correndo = () => !!J;
  function montar() {
    const n = N(), p = (g, m, c) => peca(g, m, c, c, () => 4), a = ONDE.prendedor, b = ONDE.guardanapo; P = { n };
    P.pecas = new THREE.Mesh(juntar([p(new THREE.DodecahedronGeometry(0.34, 0), mat4(a.x, a.y + 0.24, a.z, 0.6, 1.2, 0.85, 1), R.rochedoClaro), ...[-1, 1].map((s) => p(new THREE.BoxGeometry(0.09, 0.42, 0.13), mat4(a.x + s * 0.07, a.y + 0.62, a.z, 0, 1, 1, 1, 0, s * 0.16), R.flVermelha)), p(new THREE.BoxGeometry(0.3, 0.05, 0.05), mat4(a.x, a.y + 0.6, a.z), R.rochedo),
      p(new THREE.BoxGeometry(0.3, 0.015, 0.3), mat4(b.x + 0.12, b.y + 0.66, b.z + 0.3, 0.7), R.conchaPele), ...[0, 1, 2].map((k) => p(new THREE.BoxGeometry(0.07, 0.02, 0.07), mat4(b.x + 0.04 + k * 0.08, b.y + 0.672, b.z + 0.24 + k * 0.05, 0.7 + k), R.flVermelha))]), n.mat); P.pecas.position.set(n.X0, 0, n.Z0);
    P.soltas = new THREE.InstancedMesh(envelope(1.15, R.pinta, R.flVermelha), n.mat, NV); P.soltas.frustumCulled = false; P.lista = [];
    P.caixa = new THREE.Mesh(juntar([p(new THREE.BoxGeometry(0.5, 0.36, 0.42), mat4(), R.trilha), p(new THREE.BoxGeometry(0.52, 0.05, 0.1), mat4(0, 0.1, 0), R.flVermelha), p(new THREE.BoxGeometry(0.1, 0.38, 0.44), mat4(), R.flVermelha)]), n.mat); P.bolha = criarBolha(n.cena, { cor: [12, 14], canto: 7 }); n.cena.add(P.pecas, P.soltas, P.caixa); P.soltas.visible = P.caixa.visible = false;
  }
  E.entrou = () => { if (P?.n !== N()) montar(); J = null; de = null; est.brinca = null; P.soltas.visible = P.caixa.visible = P.bolha.visivel = false; P.bolha.g.visible = false; P.pecas.visible = aberto(); };
  const fim = () => { J = null; est.brinca = null; P.soltas.visible = P.caixa.visible = P.bolha.visivel = P.bolha.g.visible = false; if (G().npcs.zum.modo === 1) { X.paraCasa('zum', 9); depois(3, () => { if (!J) G().npcs.zum.modo = 0; }); } };
  const falhou = (id, falas) => { fim(); de = { id, t: 14 }; if (falas) falar(falas); };
  const entregou = (id, falas) => { const e = X5(), novo = !e.feitas.includes(id); fim(); som.presente(); vibrar([20, 40, 60]); falar(novo ? falas.fim : falas.ja); if (novo) { e.feitas.push(id); est.stats && (est.stats.entregas = (est.stats.entregas ?? 0) + 1); salvar(); depois(0.3, () => ganharMoedas(PREMIO5)); } };
  const comecar = (id) => { de = null; som.carta(); vibrar(20); const t = EXTRAS[id === 'fragil' || id === 'expressa' ? id : 'vento'].oi; falar(X5()['viu' + id] ? t.slice(-1) : t); X5()['viu' + id] = true; J = { id, t: 0, n: 0, pronto: false }; if (id === 'expressa') G().npcs.zum.modo = 1; };
  const DE_NOVO = { fragil: () => X.irPara(no(VRL, 200, 3)), expressa: () => X.irPara(no(RED, 60, 3.6)) };

  // ── Carteiro ao Vento: os envelopes nascem à frente de quem voa, sempre num lugar a que a folha chega ──
  const livreEm = (x, y, z) => !ILHAS.some((i) => Math.hypot(i.x - x, i.z - z) < i.r + 0.8 && y > i.y - i.r * 0.9 && y < i.y + 0.9);
  const semeia = (q, longe) => { const n = N(), v = Math.hypot(sapo.vx, sapo.vz) > 1, b = v ? Math.atan2(sapo.vx, sapo.vz) : sapo.rumo; for (let k = 0; k < 30; k++) { const a = b + (Math.random() - 0.5) * (longe ? 1.5 : 2.4), d = 6 + Math.random() * (longe ? 11 : 7), x = sapo.x - n.X0 + Math.sin(a) * d, z = sapo.z - n.Z0 + Math.cos(a) * d, y = Math.max(-4.6, sapo.y + (sapo.estado === 'ar' ? 0.6 : 1.6) - d / 5.2 + (Math.random() - 0.4) * 0.9); if (Math.hypot(x, z) > 38 || !livreEm(x, y, z) || P.lista.some((o) => o !== q && Math.hypot(o.x - n.X0 - x, o.z - n.Z0 - z) < 3)) continue; Object.assign(q, { x: n.X0 + x, y, z: n.Z0 + z, f: Math.random() * 6, t: 0 }); return; } q.t = -0.4; };
  const passoVento = (dt) => {
    if (!J.pronto) { J.pronto = true; som.apito(); avisar('CARTEIRO AO VENTO: VALENDO!', 1.8); P.lista = Array.from({ length: NV }, () => ({ x: 0, y: -99, z: 0, f: 0, t: 0 })); for (const q of P.lista) semeia(q, true); } J.t += dt; const meta = METAS.filter((m) => J.n >= m).length;
    for (let i = 0; i < NV; i++) { const q = P.lista[i]; if ((q.t += dt) < 0 || q.y < -50) { if (q.t >= 0) semeia(q, true); } else { const d = Math.hypot(q.x - sapo.x, q.z - sapo.z); if (d < 1.95 && Math.abs(sapo.y + 0.7 - q.y) < 1.85) { J.n++; som.pim?.(1, J.n); vibrar(12); estouro(q, [10, 7, 12]); q.y = -99; q.t = -0.25; const m = METAS.indexOf(J.n); if (m >= 0) { som.presente(); avisar(`MARCA DE ${MED[m + 1]}!`, 1.6); } } else if (d > 21 || sapo.y - q.y < -6 || sapo.y - q.y > 9) semeia(q, true); }
      const k = q.y < -50 ? 0 : Math.min(1, Math.max(0, q.t) * 3); _o.position.set(q.x, q.y + 0.15 * Math.sin(tt * 2.4 + q.f), q.z); _o.rotation.set(0.9 + 0.2 * Math.sin(tt * 2 + q.f), tt * 1.6 + q.f, 0); _o.scale.setScalar(k); _o.updateMatrix(); P.soltas.setMatrixAt(i, _o.matrix); if (k && Math.random() < dt * 3) emitir({ x: q.x, y: q.y + 0.3, z: q.z, vy: 0.3, vida: 0.8, cores: [10, 7], tam: 2 }); }
    P.soltas.instanceMatrix.needsUpdate = true; P.soltas.visible = true; est.brinca = { nome: `AO VENTO: ${J.n}`, cor: 12, n: meta, total: 3, resta: TEMPO - J.t, tempo: TEMPO };
    if (J.t >= TEMPO) { const e = X5(), n = J.n, m = meta, novo = !e.feitas.includes('vento') && m > 0, rec = n > (e.melhor ?? 0); e.melhor = Math.max(e.melhor ?? 0, n); e.vento = Math.max(e.vento ?? 0, m); if (novo) e.feitas.push('vento'); fim(); salvar(); som.presente(); vibrar([20, 40, 60]); avisar(`${n} ENVELOPES${m ? ` - ${MED[m]}` : ''}${rec && !novo ? ' - RECORDE!' : ''}`, 3.4); depois(1.2, () => { falar(EXTRAS.vento.fim); if (novo) depois(0.3, () => ganharMoedas(PREMIO5)); }); }
  };

  /** a folha fechou no ar, ou ele caiu no mar de nuvens */
  E.evento = (ev) => {
    if (!J) return; const alto = !N().areas.some((a) => Math.hypot(a.x - sapo.x, a.z - sapo.z) < a.r + 0.4 && sapo.y - a.y > -0.5 && sapo.y - a.y < 1); if (J.id !== 'fragil' || !J.pronto) return;
    if (ev.tipo === 'mar' || ev.tipo === 'fecha' && sapo.estado === 'ar' && alto) { const b = P.bolha; for (let k = 0; k < 22; k++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 2; emitir({ x: b.x, y: b.y, z: b.z, vx: Math.sin(a) * v, vy: Math.random() * 2, vz: Math.cos(a) * v, grav: 3, vida: 0.7, cores: [12, 14, 7], tam: 2 }); } som.estoura(); vibrar([20, 30]); falhou('fragil'); depois(0.6, () => falar(EXTRAS.fragil.plof)); }
  };
  E.sopro = () => { if (livre() && dist(mundo(ONDE.catavento)) < ONDE.catavento.r && Math.abs(sapo.y - VAR.y) < 1) { som.quique(); achou('catavento'); } };
  const mundo = (q) => ({ x: N().X0 + q.x, y: q.y, z: N().Z0 + q.z });
  const achou = (id) => { const L = sg(), novo = !L.includes(id), [nome, falas] = SEGREDOS5[id]; if (id === 'almofada') som.ronco(); else som.carta(); falar(falas); if (!novo) return; L.push(id); salvar(); som.presente(); vibrar([20, 30, 40]); avisar(`SEGREDO DO NINHO ${L.length}/4: ${nome}`, 3.2); };

  E.passo = (dt) => {
    tt += dt; if (de && (de.t -= dt) <= 0) de = null; P.pecas.visible = aberto(); if (!J) return; if (!J.pronto && !livre()) { if (J.id === 'fragil') bolha(dt); return; }
    if (J.id === 'vento') return passoVento(dt); J.pronto = true;
    if (J.id === 'fragil') { bolha(dt); if (chao() && perto('urbano', 3.6) && livre()) { som.bolha(); entregou('fragil', EXTRAS.fragil); } return; }
    J.t += dt; const z = G().npcs.zum, r = sapo.rumo, k = 1 - Math.exp(-dt * 3.2), a = { x: sapo.x - Math.sin(r) * 1.4 + Math.cos(r) * 2.1, y: sapo.y + 1.2 + 0.2 * Math.sin(tt * 3), z: sapo.z - Math.cos(r) * 1.4 - Math.sin(r) * 2.1 }; G().ar('zum', z.x + (a.x - z.x) * k, z.y + (a.y - z.y) * k, z.z + (a.z - z.z) * k, r); P.caixa.visible = true; P.caixa.position.set(sapo.marcha.x + Math.cos(r) * 0.55, sapo.marcha.y + 1.3, sapo.marcha.z - Math.sin(r) * 0.55); P.caixa.rotation.y = r;
    const q = N().areas[3]; if (chao() && Math.hypot(q.x - sapo.x, q.z - sapo.z) < q.r + 0.8 && Math.abs(sapo.y - q.y) < 1) entregou('expressa', EXTRAS.expressa); else if (J.t > PRAZO) { som.escapa(); falhou('expressa', EXTRAS.expressa.tarde); }
  };
  const bolha = (dt) => { const b = P.bolha, r = sapo.rumo, k = 1 - Math.exp(-dt * 7), x = sapo.marcha.x + Math.sin(r) * 0.75, y = sapo.marcha.y + 1.05, z = sapo.marcha.z + Math.cos(r) * 0.75; if (!b.visivel) b.por(x, y, z); b.visivel = true; b.por(b.x + (x - b.x) * k, b.y + (y - b.y) * k, b.z + (z - b.z) * k); b.passo(dt, { canta: 0, corpo: true, escala: 1.15 }); b.g.children[1].visible = false; };

  E.acoes = () => {
    const L = []; if (!chao()) return L; if (J) return [{ rot: 'DESISTIR', icone: 'seta', cor: 6, f: () => { fim(); som.toque(); } }]; if (!aberto()) return L;
    if (de && DE_NOVO[de.id]) { const id = de.id; L.push({ rot: 'DE NOVO', icone: 'estrela', cor: 10, f: () => { DE_NOVO[id](); comecar(id); } }); }
    if (perto('teca', 3.4)) L.push({ rot: 'ENTREGA FRÁGIL', icone: 'carta', cor: 14, f: () => comecar('fragil') }); if (perto('zum', 3.2)) L.push({ rot: 'ENTREGA EXPRESSA', icone: 'carta', cor: 9, f: () => comecar('expressa') }); if (perto('ventinho', 3.4)) L.push({ rot: 'CARTEIRO AO VENTO', icone: 'estrela', cor: 12, f: () => comecar('vento') });
    for (const id in ROT) if (dist(mundo(ONDE[id])) < ONDE[id].r && Math.abs(sapo.y - ONDE[id].y) < 1) L.push({ rot: ROT[id], icone: id === 'guardanapo' ? 'carta' : 'fala', cor: sg().includes(id) ? 6 : 10, f: () => achou(id) }); return L;
  };
  E.alvo = () => { if (!J) return null; if (J.id === 'fragil') return { nome: 'SEU URBANO', ...G().npcs.urbano.lar }; if (J.id === 'expressa') return N().areas[3]; return null; };
  E.missao = () => (!J ? null : J.id === 'fragil' ? 'FRÁGIL: SÓ FECHE A FOLHA PERTO DO CHÃO' : J.id === 'expressa' ? (N().respiro(N().relogio) === 1 ? 'O VENTO LARANJA ESTÁ SOPRANDO: ENTRE!' : 'EXPRESSA: ESPERE O VENTO LARANJA SOPRAR') : 'JUNTE OS ENVELOPES PLANANDO!');
  E.cartao = () => (J?.id === 'expressa' && J.pronto ? { nome: 'EXPRESSA', cor: 9, resta: Math.max(0, PRAZO - J.t), tempo: PRAZO } : null);
  E.linhas = () => { if (!aberto()) return []; const e = X5(); return [`ENTREGAS ${e.feitas.filter((q) => q !== 'vento').length}/2 - AO VENTO: ${e.vento ? `${MED[e.vento]} (${e.melhor})` : e.melhor ? e.melhor : 'JOGUE COM O VENTINHO'}`, `SEGREDOS ${sg().length}/4 - CAIXAS ${(S().caixas ?? []).length}/4 - ENVELOPES ESPECIAIS ${(S().especiais ?? []).length}/4`]; };
  E.debug = () => ({ J, P }); return E;
}
