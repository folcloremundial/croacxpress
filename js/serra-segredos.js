// Segredos da Serra: seis graças escondidas, todas com a mesma piada do capítulo (a resposta chega antes da pergunta). Só peças, estado e
// textos; quem fala, toca e avisa é main.js, pelos eventos: { tipo: 'segredo' | 'falas' | 'som', ... }. Nada aqui dá poder nem moeda.
import * as THREE from 'three';
import { alturaUV as Y, SERRA, GRUTA, LUGARES, QUEDA } from './serra-forma.js';
import { peca, juntar, mat4, rng } from './geo.js';
import { R } from './material.js';
import { pedraFacetada } from './natureza.js';

const SX = SERRA.x, SZ = SERRA.z, REG = () => 4, dist = (s, u, v) => Math.hypot(s.x - SX - u, s.z - SZ - v);
export const SEGREDOS = { registro: 'O REGISTRO DA CACHOEIRA', cortina: 'O TEATRO DA QUEDA', ovo: 'O OVO QUE RESPONDE', garrafa: 'A GARRAFA DE AMANHÃ', roda: 'A RODA QUE CANTA', apressado: 'O ECO APRESSADO' };
const REGISTRO = { u: 38.6, v: -20.6, seca: 24 }, NINHO = { u: -39.5, v: -115 }, GARRAFA = { u: -88, v: 12, r: 4.4, y: 12.5 }, MIRANTE = LUGARES.mirante;
const NOTAS = [523, 587, 659, 784, 880, 1047, 1175], CANCAO = [5, 4, 2, 0];   // as quatro notas do eco: a roda toca antes, o sapo repete
const OVO = [['OVO: OCUPADO!'], ['OVO: AINDA NÃO NASCI. DEIXE RECADO.'], ['CARTEIRO: TEM CARTA PRO SENHOR.', 'OVO: PASSA POR BAIXO.'], ['OVO: QUEM É?', 'CARTEIRO: EU NEM BATI.', 'OVO: EU SEI. ESTOU ADIANTADO.']];

export function criarSegredos(cena, mat, col, part, queda) {
  const eventos = [], achados = new Set(), achar = (id) => { if (achados.has(id)) return false; achados.add(id); eventos.push({ tipo: 'segredo', id, nome: SEGREDOS[id], n: achados.size, de: Object.keys(SEGREDOS).length }); return true; };
  const malha = (l, c = 1) => { const g = juntar(l), m = c > 1 ? new THREE.InstancedMesh(g, mat, c) : new THREE.Mesh(g, mat); cena.add(m); return m; }, P = (g, m, c) => peca(g, m, c, c, REG);
  const festa = (x, y, z, cores = [10, 9, 14, 7], n = 22) => { for (let k = 0; k < n; k++) { const a = k / n * 6.283; part.emitir({ x, y, z, vx: Math.cos(a) * 1.7, vy: 2 + Math.random() * 1.8, vz: Math.sin(a) * 1.7, grav: 5, vida: 1, cores, tam: 2 }); } };

  // ── 1. o registro: um cano que sai da beirada do rio e a roda vermelha que não era para mexer ──
  const ry = GRUTA.topo, { u: ru, v: rv } = REGISTRO;
  malha([P(new THREE.CylinderGeometry(0.17, 0.17, 3.2, 8), mat4(SX + ru - 1.55, ry + 0.3, SZ + rv, 0, 1, 1, 1, 0, Math.PI / 2), R.rochedoClaro), P(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 8), mat4(SX + ru - 0.75, ry + 0.3, SZ + rv, 0, 1, 1, 1, 0, Math.PI / 2), R.rochedo), P(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 8), mat4(SX + ru - 2.2, ry + 0.3, SZ + rv, 0, 1, 1, 1, 0, Math.PI / 2), R.rochedo), P(new THREE.BoxGeometry(0.62, 0.62, 0.62), mat4(SX + ru, ry + 0.3, SZ + rv), R.rochedoClaro), P(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 6), mat4(SX + ru, ry + 0.8, SZ + rv), R.rochedo),
    P(new THREE.CylinderGeometry(0.06, 0.08, 1.3, 6), mat4(SX + ru + 1.5, ry + 0.6, SZ + rv - 0.5), R.madeira), P(new THREE.BoxGeometry(1, 0.62, 0.08), mat4(SX + ru + 1.5, ry + 1.25, SZ + rv - 0.44, -0.35, 1, 1, 1, 0, 0.06), R.tabua), P(new THREE.BoxGeometry(0.12, 0.3, 0.1), mat4(SX + ru + 1.5, ry + 1.32, SZ + rv - 0.41, -0.35), R.telhado), P(new THREE.BoxGeometry(0.12, 0.09, 0.1), mat4(SX + ru + 1.5, ry + 1.06, SZ + rv - 0.41, -0.35), R.telhado)]);
  col.adicionar({ x: SX + ru, z: SZ + rv, r: 0.42, base: ry - 0.2, topo: ry + 0.62, tipo: 'pedra' }); col.adicionar({ x: SX + ru + 1.5, z: SZ + rv - 0.5, r: 0.14, base: ry - 0.2, topo: ry + 1.6, tipo: 'placa' });
  const roda = malha([P(new THREE.TorusGeometry(0.42, 0.075, 5, 10), mat4(0, 0, 0, 0, 1, 1, 1, Math.PI / 2), R.telhado), ...[0, 1].map((k) => P(new THREE.BoxGeometry(0.8, 0.07, 0.1), mat4(0, 0, 0, k * Math.PI / 2), R.telhado)), P(new THREE.CylinderGeometry(0.12, 0.12, 0.14, 6), mat4(0, 0.02, 0), R.palhaPonta)]); roda.position.set(SX + ru, ry + 1.02, SZ + rv);
  let seca = 0, giro = 0, alvoGiro = 0, vezes = 0;
  const girar = () => { alvoGiro += Math.PI * 3; seca = REGISTRO.seca; vezes++; queda.fecharAgua(); eventos.push({ tipo: 'som', som: 'rangido' }); if (achar('registro')) eventos.push({ tipo: 'falas', em: 2.6, falas: ['VOZ LONGE: EI! QUEM DESLIGOU A CACHOEIRA?', 'CARTEIRO: ...NINGUÉM!', 'VOZ LONGE: AH, BOM.'] }); else if (vezes === 2) eventos.push({ tipo: 'falas', em: 2.6, falas: ['VOZ LONGE: DE NOVO?', 'CARTEIRO: FOI O VENTO.'] }); };

  // ── 2. o ninho do Pico: gravetos, cartas extraviadas e um ovo que atende antes de alguém bater ──
  const ny = Y(NINHO.u, NINHO.v), s = rng(71), gravetos = [];
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283 * 2, k = i % 23 / 23, r = 1.75 + s() * 0.35, h = 0.12 + (i > 22 ? 0.34 : 0) + s() * 0.16; gravetos.push(P(new THREE.CylinderGeometry(0.06, 0.09, 1.5 + s() * 0.5, 5), mat4(SX + NINHO.u + Math.cos(a) * r, ny + h, SZ + NINHO.v + Math.sin(a) * r, -a + (s() - 0.5) * 0.7, 1, 1, 1, Math.PI / 2 + (s() - 0.5) * 0.35, 0), [R.madeira, R.tronco, R.palha][(i + (k > 0.5)) % 3])); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9 + 0.3, M = mat4(SX + NINHO.u + Math.cos(a) * 1.55, ny + 0.5 + s() * 0.12, SZ + NINHO.v + Math.sin(a) * 1.55, s() * 6, 1, 1, 1, -0.5 + s() * 0.5, s() * 0.5); gravetos.push(P(new THREE.BoxGeometry(0.62, 0.05, 0.42), M, R.pinta), P(new THREE.BoxGeometry(0.12, 0.07, 0.12), M, R.telhado)); }
  gravetos.push(P(new THREE.CylinderGeometry(1.5, 1.6, 0.16, 12), mat4(SX + NINHO.u, ny + 0.06, SZ + NINHO.v), R.palha)); malha(gravetos);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; col.adicionar({ x: SX + NINHO.u + Math.cos(a) * 1.8, z: SZ + NINHO.v + Math.sin(a) * 1.8, r: 0.38, base: ny - 0.4, topo: ny + 0.58, tipo: 'pedra' }); }
  const gOvo = new THREE.SphereGeometry(0.72, 9, 7); { const p = gOvo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * (1 - y * 0.16), y * 1.32, p.getZ(i) * (1 - y * 0.16)); } }
  const ovo = malha([P(gOvo, null, R.conchaCreme), ...[[0.3, 0.35, 0.16], [1.6, -0.1, 0.12], [2.7, 0.4, 0.13], [3.9, 0.05, 0.17], [5.1, 0.45, 0.1], [4.6, -0.4, 0.13], [0.9, -0.45, 0.14]].map(([a, y, r]) => { const q = Math.sqrt(1 - (y / 0.95) ** 2) * 0.72 * (1 - y * 0.12); return P(new THREE.SphereGeometry(r, 6, 4), mat4(Math.sin(a) * q, y, Math.cos(a) * q, a, 1, 1.1, 0.3), R.trilhaBorda); })]); ovo.position.set(SX + NINHO.u, ny + 0.98, SZ + NINHO.v);
  col.adicionar({ x: SX + NINHO.u, z: SZ + NINHO.v, r: 0.66, base: ny, topo: ny + 1.85, tipo: 'ovo' });
  let treme = 0, nOvo = 0, atendeu = 0;
  const falaOvo = () => { treme = 1; atendeu = 5; eventos.push({ tipo: 'som', som: 'mimica' }, { tipo: 'falas', em: 0.25, falas: OVO[nOvo++ % OVO.length] }); achar('ovo'); };

  // ── 3. a garrafa que boia na Lagoa Escondida ──
  const garrafa = malha([P(new THREE.CylinderGeometry(0.2, 0.22, 0.62, 7), mat4(0, 0, 0), R.sebe), P(new THREE.CylinderGeometry(0.09, 0.19, 0.18, 7), mat4(0, 0.4, 0), R.sebe), P(new THREE.CylinderGeometry(0.08, 0.09, 0.2, 6), mat4(0, 0.56, 0), R.sebe), P(new THREE.CylinderGeometry(0.07, 0.07, 0.16, 6), mat4(0, 0.7, 0), R.madeira), P(new THREE.BoxGeometry(0.3, 0.34, 0.46), mat4(0, -0.02, 0), R.pinta)]); let ga = 2.2, some = 0;
  const abrirGarrafa = () => { some = 9; eventos.push({ tipo: 'som', som: 'estoura' }, { tipo: 'falas', falas: achados.has('garrafa') ? ['BILHETE: EU DISSE QUE É AMANHÃ.', 'BILHETE: ASSINADO, VOCÊ. DE NOVO.'] : ['BILHETE: OI! SE VOCÊ ESTÁ LENDO ISTO, EU AINDA NÃO JOGUEI A GARRAFA.', 'BILHETE: ASSINADO, VOCÊ. AMANHÃ.', 'CARTEIRO: ...E A LETRA É MINHA MESMO.'] }); festa(garrafa.position.x, GARRAFA.y + 0.4, garrafa.position.z, [7, 12, 6]); achar('garrafa'); };

  // ── 4. a Roda: cada pedra tem uma nota. Elas tocam a canção sozinhas; quem coaxa ao lado de cada uma, na ordem, faz a roda dançar ──
  const C = LUGARES.cantantes, pedras = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + 0.4, u = C[0] + Math.cos(a) * 6.4, v = C[1] + Math.sin(a) * 6.4, h = 1.75 + i * 0.24, y = Y(u, v); col.adicionar({ x: SX + u, z: SZ + v, r: 0.64, base: y - 0.6, topo: y + h * 0.86, tipo: 'pedra' }); return { u, v, y, h, a, canta: 0 }; });
  const mR = malha([pedraFacetada(0.75, 1, 63, [R.matacao, R.matacaoLuz, R.matacaoPe, R.musgoPedra].map((c) => [c, c]), null, REG)], 7), M = new THREE.Matrix4(); mR.name = 'roda';
  // bolinhas claras no chão, na frente das quatro pedras da canção: 1, 2, 3 e 4 (dá para achar a ordem sem ler nada)
  malha(CANCAO.flatMap((i, n) => { const p = pedras[i], L = []; for (let k = 0; k <= n; k++) { const a = p.a + (k - n / 2) * 0.09, u = C[0] + Math.cos(a) * 4.9, v = C[1] + Math.sin(a) * 4.9; L.push(P(new THREE.CylinderGeometry(0.17, 0.2, 0.12, 6), mat4(SX + u, Y(u, v) + 0.03, SZ + v, a), R.pinta)); } return L; }));
  let passo = 0, mostra = 0, danca = 0, fila = [];
  const tocar = (i, k = 1) => { const p = pedras[i]; p.canta = 1; eventos.push({ tipo: 'nota', f: NOTAS[i], k }); for (let j = 0; j < 7; j++) part.emitir({ x: SX + p.u + (Math.random() - 0.5) * 0.7, y: p.y + p.h, z: SZ + p.v + (Math.random() - 0.5) * 0.7, vx: (Math.random() - 0.5) * 0.7, vy: 1.3 + Math.random(), vz: (Math.random() - 0.5) * 0.7, vida: 0.8, cores: [10, 9, 14], tam: 2 }); };

  // ── 5 e 6. a plateia da queda e o eco do Mirante, que responde antes ──
  let palco = 0, espera = 0, eco = 0;

  const S = {
    eventos, achados, total: Object.keys(SEGREDOS).length, nomes: Object.entries(SEGREDOS), girar, lugares: { REGISTRO, NINHO, GARRAFA, roda: pedras, garrafa: garrafa.position },
    acoes(sapo) {
      if (dist(sapo, ru, rv) < 1.7 && Math.abs(sapo.y - ry) < 1.3) return seca > 0 ? [] : [{ rot: 'GIRAR O REGISTRO', icone: 'mao', cor: 8, f: girar }];
      if (some <= 0 && Math.hypot(sapo.x - garrafa.position.x, sapo.z - garrafa.position.z) < 1.9) return [{ rot: 'ABRIR A GARRAFA', icone: 'carta', cor: 11, f: abrirGarrafa }];
      return [];
    },
    /** o sapo coaxou por perto */
    coaxo(sapo) {
      if (dist(sapo, NINHO.u, NINHO.v) < 5) { falaOvo(); return; }
      if (dist(sapo, C[0], C[1]) < 9.5 && !danca) { let m = -1, d = 2.1; pedras.forEach((p, i) => { const e = dist(sapo, p.u, p.v); if (e < d) { d = e; m = i; } }); if (m < 0) return; fila = []; mostra = 9; tocar(m);
        if (m === CANCAO[passo]) { passo++; if (passo === CANCAO.length) { passo = 0; danca = 5; achar('roda'); festa(SX + C[0], Y(C[0], C[1]) + 0.6, SZ + C[1], [10, 14, 11, 12], 30); } } else { if (passo > 1) eventos.push({ tipo: 'aviso', texto: 'QUASE! ELAS TOCAM DE NOVO PARA VOCÊ' }); passo = m === CANCAO[0] ? 1 : 0; } }
      if (dist(sapo, MIRANTE[0], MIRANTE[1]) < 11 && eco === 2) { eco = 3; eventos.push({ tipo: 'falas', em: 0.9, falas: ['ECO: ESSE EU JÁ RESPONDI.'] }); }
    },
    /** a cortina abriu: de dentro da Gruta, é teatro */
    abriu(sapo) { if (sapo.z - SZ < QUEDA.v + 4 && dist(sapo, GRUTA.u, GRUTA.v) < 13 && !palco) { palco = 5; eventos.push({ tipo: 'som', som: 'coro' }); if (achar('cortina')) eventos.push({ tipo: 'falas', em: 1.2, falas: ['PLATEIA: BRAVO! BRAVO!', 'CARTEIRO: EU SÓ ABRI A CORTINA.', 'PLATEIA: FOI A MELHOR PARTE.'] }); } },
    passo(dt, sapo, t) {
      giro += (alvoGiro - giro) * (1 - Math.exp(-dt * 3)); roda.rotation.y = giro;
      if (seca > 0 && (seca -= dt) <= 0) { alvoGiro -= Math.PI * 3; queda.abrirAgua(); eventos.push({ tipo: 'som', som: 'rangido' }); }
      // o ovo balança sozinho quando alguém chega e atende antes de o sapo dizer qualquer coisa
      treme = Math.max(0, treme - dt * 0.9); atendeu = Math.max(0, atendeu - dt); if (!nOvo && !atendeu && dist(sapo, NINHO.u, NINHO.v) < 3.4 && sapo.estado !== 'ar') falaOvo(); ovo.rotation.z = Math.sin(t * 22) * 0.16 * treme + Math.sin(t * 1.3) * 0.025; ovo.rotation.x = Math.cos(t * 17) * 0.07 * treme;
      // a garrafa dá a volta na lagoa, deitada, subindo e descendo
      ga += dt * 0.09; some = Math.max(0, some - dt); garrafa.visible = some <= 0; garrafa.position.set(SX + GARRAFA.u + Math.cos(ga) * GARRAFA.r, GARRAFA.y + 0.07 + 0.05 * Math.sin(t * 1.7), SZ + GARRAFA.v + Math.sin(ga) * GARRAFA.r * 0.8); garrafa.rotation.set(1.15 + 0.12 * Math.sin(t * 1.4), ga * 2.2, 0.1 * Math.sin(t * 1.1), 'YXZ');
      const dr = dist(sapo, C[0], C[1]); mostra = Math.max(0, mostra - dt); if (dr < 10 && !danca && !mostra && !fila.length && !achados.has('roda')) { fila = CANCAO.map((i, k) => [k * 0.45, i]); mostra = 7; } for (const f of fila) f[0] -= dt; while (fila.length && fila[0][0] <= 0) tocar(fila.shift()[1], Math.max(0, 1 - dr / 14));
      if (danca > 0) { const a = Math.floor(danca * 4); danca = Math.max(0, danca - dt); if (Math.floor(danca * 4) !== a && danca > 0.6) tocar([5, 4, 2, 0, 2, 4, 5, 6][a % 8], 0.7); }
      if (dr < 90) { pedras.forEach((p, i) => { p.canta = Math.max(0, p.canta - dt * 1.8); const pulo = danca > 0 ? Math.abs(Math.sin(t * 6.3 + i * 0.9)) * 0.28 * Math.min(1, danca) : 0, q = p.canta * 0.16 * Math.sin(p.canta * 14); mR.setMatrixAt(i, M.copy(mat4(SX + p.u, p.y - 0.15 + pulo, SZ + p.v, i * 1.7, 1 - q * 0.5, p.h * (1 + q), 1 - q * 0.5, 0, danca > 0 ? 0.1 * Math.sin(t * 6.3 + i) : 0))); }); mR.instanceMatrix.needsUpdate = true; }
      // no Mirante, o eco sai antes do coaxo
      if (dist(sapo, MIRANTE[0], MIRANTE[1]) < 7 && sapo.estado === 'chao') espera += dt; else espera = Math.max(0, espera - dt * 2); if (!eco && espera > 1.6) { eco = 2; eventos.push({ tipo: 'som', som: 'eco' }, { tipo: 'falas', em: 1.6, falas: ['ECO: CROAC! CROAC! CROAC!', 'CARTEIRO: EU NEM ABRI A BOCA.', 'ECO: ...DESCULPA. ACHEI QUE VOCÊ IA.'] }); achar('apressado'); }
      if (palco > 0) { palco = Math.max(0, palco - dt); if (Math.random() < dt * 16) part.emitir({ x: sapo.x + (Math.random() - 0.5) * 3, y: sapo.y + 3.2, z: sapo.z + (Math.random() - 0.5) * 3, vx: (Math.random() - 0.5), vy: -0.6, vz: (Math.random() - 0.5), grav: 0.6, vida: 2, cores: [[14, 14, 2], [8, 8, 2], [10, 9, 4]][Math.floor(Math.random() * 3)], tam: 3 }); }
    },
    reiniciar() { seca = 0; alvoGiro = giro = 0; queda.fechar(); fila = []; passo = 0; danca = mostra = palco = espera = 0; eventos.length = 0; },
  };
  mR.computeBoundingSphere?.(); pedras.forEach((p, i) => mR.setMatrixAt(i, mat4(SX + p.u, p.y - 0.15, SZ + p.v, i * 1.7, 1, p.h, 1))); mR.computeBoundingSphere(); mR.boundingSphere.radius += 1;
  return S;
}
