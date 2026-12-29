// Capítulo 4, em construção (?serra=1): a Serra grande em blocos simples, para testar tamanho, caminho, câmera e peso antes dos moradores e
// do acabamento. Não vai para o site. A forma do chão está em serra-forma.js e o desenho por setores em serra-setores.js; aqui ficam a água, a
// Gruta, os cristais, os degraus do eco e o tobogã. Só é montada quando o sapo entra e some da memória quando ele sai (memoria.js).
import * as THREE from 'three';
import { naGaleria, noCaminhoGal, tetoGaleria, alturaChao, GAL_CHAO, GAL_BOCAS, alturaSerra as alt, montarForma, soltarForma, dentro, daSala, SERRA, GRUTA, PAREDAO, QUEDA, LUGARES, POCAS, DEGRAUS, RIOS, RIO_W, PASSAGENS, TOBOGA, TOBOGA_COMP, noToboga, naGruta, tetoEm, molhada, pocaEm, rioEm, ladeira } from './serra-forma.js';
import { criarSetores, pintarSerra, CRISTAIS_G, PINGOS, PINGO_T, vivaGruta } from './serra-setores.js';
import { criarAguaSerra } from './serra-agua.js';
import { criarSegredos } from './serra-segredos.js';
import { criarPassagens } from './serra-passagens.js';
import { criarGaleria } from './serra-galeria.js';
import { criarArremesso } from './serra-arremesso.js';
import { criarGancho } from './serra-gancho.js';
import { criarGenteSerra } from './serra-gente.js';
import { materialMundo, uniformes, luzDoCeu, coresFixas, R } from './material.js';
import { peca, juntar, mat4, rng } from './geo.js';
import { criarColisao } from './colisao.js';
import { criarParticulas } from './particulas.js';
import { pedraFacetada } from './natureza.js';

const SX = SERRA.x, SZ = SERRA.z, Y = (u, v) => alt(SX + u, SZ + v), REG = () => 4;
// paredes lisas: o coaxo bate e volta. [ua, va, ub, vb, base, topo]
const raio = Math.hypot;
const PAREDES = [[...daSala(-24.9, -6.4).slice(0, 2), ...daSala(-24.9, -0.4).slice(0, 2), PAREDAO.chao, PAREDAO.chao + 3.7]];
const CRISTAIS = [[-16.3, -6], [-15.4, -2.6], [-17, 0.9]].map(([u, v]) => daSala(u, v));
// degraus de pedra que o cristal empurra para fora do paredão: [u, v, altura do topo]
const PASSOS = [[-22, -7.9, 6.1], [-20, -7.9, 7.2], [-18, -7.9, 8.2]].map((p) => daSala(...p));
const ABERTO = 14, PISCA = 3, RAIO_C = 0.8, ALCANCE = 19;   // segundos que o degrau fica; quando começa a piscar; tamanho do alvo; metros do eco
const POCO = POCAS[0];

const FRAG_CEU = `
#include <hash_seguro>
#include <ceu_luz>
  uniform vec3 pico[16]; varying vec3 vD;
  void main(){ vec2 p = floor(gl_FragCoord.xy); vec3 d = normalize(vD); float y = d.y, az = atan(d.x, -d.z), b = bac(p);
    float f = clamp(y * 7.0, 0.0, 2.99) + (b - 0.5) * 0.9; vec3 c = f < 0.6 ? pico[15] : f < 1.4 ? pico[7] : pico[12];
    float h = 0.03 + 0.06 * sin(az * 2.0 + 1.0) + 0.03 * sin(az * 5.0 + 0.4) + 0.01 * sin(az * 17.0); if (y < h) c = b < 0.25 + (h - y) * 2.0 ? pico[12] : pico[13];
    if (y < -0.03) c = b < 0.35 - y * 1.5 ? pico[7] : pico[12]; gl_FragColor = vec4(c, 1.0); }`;
const FRAG_CRISTAL = `
#include <hash_seguro>
#include <ceu_luz>
  uniform float tempo; uniform vec3 pal[6]; varying vec3 vW; varying vec3 vN2; varying float vA;
  void main(){ float b = bac(floor(gl_FragCoord.xy)), l = dot(normalize(vN2), normalize(vec3(-0.55, 0.65, 0.52))) * 0.5 + 0.5; float t = l + (b - 0.5) * 0.3;
    vec3 k = vA > 0.05 ? (t > 0.62 - 0.2 * vA ? pal[5] : t > 0.3 ? pal[4] : pal[3]) : (t > 0.7 ? pal[2] : t > 0.38 ? pal[1] : pal[0]); gl_FragColor = vec4(enevoar(k, distance(vW, cameraPosition), gl_FragCoord.xy), 1.0); }`;

/** monta a Serra aos poucos; andamento(0 a 1) é chamado para a tela de carregamento */
export async function criarSerra(andamento = () => {}) {
  const t0 = performance.now(); let fatia = t0; const tempos = {};
  const pausa = async (f) => { if (performance.now() - fatia < 45) return; andamento(f); await new Promise((r) => setTimeout(r)); fatia = performance.now(); };
  tempos.forma = montarForma(); await pausa(0.1);
  const cena = new THREE.Scene(), col = criarColisao(), part = criarParticulas(cena, alt), mat = pintarSerra(materialMundo());
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(60, 16, 10), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { ...luzDoCeu, pico: uniformes.pico }, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }', fragmentShader: FRAG_CEU }));
  ceu.frustumCulled = false; ceu.renderOrder = -10; cena.add(ceu);

  const setores = await criarSetores(col, (f) => pausa(0.1 + f * 0.8)); cena.add(setores.malha); tempos.setores = performance.now() - t0 - tempos.forma;

  // ── peças que não são chão nem planta: uma malha para cada lugar (some sozinha quando sai da vista) ──
  const listas = new Map(), por = (g, u, v) => { const k = v < -34 ? (u > 50 ? 'paredao' : 'alto') : u > 15 && v < 0 ? 'gruta' : u > 60 ? 'cantantes' : 'toboga'; if (!listas.has(k)) listas.set(k, []); listas.get(k).push(g); }, P3 = (geo, m, c, u, v) => por(peca(geo, m, c, c, REG), u, v);

  // teto da Gruta: uma laje com pingentes. Quem está em cima pisa nela; quem está dentro, não sente
  { const nA = 30, F = 1.13, anel = (k, y, onda = 0) => Array.from({ length: nA }, (_, i) => { const a = i / nA * Math.PI * 2; return [SX + GRUTA.u + Math.cos(a) * GRUTA.ru * F * k, y + onda * Math.sin(i * 2.7 + k * 9), SZ + GRUTA.v + Math.sin(a) * GRUTA.rv * F * k]; });
    const faixa = (A, B) => { const L = []; for (let i = 0; i < nA; i++) { const j = (i + 1) % nA; L.push(...A[i], ...B[i], ...A[j], ...A[j], ...B[i], ...B[j]); } return L; }, malha = (L, c) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); P3(g, null, c, GRUTA.u, GRUTA.v); };
    const y = GRUTA.topo, b = GRUTA.teto; malha([...faixa(anel(0.001, y), anel(0.55, y, 0.04)), ...faixa(anel(0.55, y, 0.04), anel(1, y - 0.05, 0.05))], R.liquen); { const H = [y - 0.05, y - 2.6, y - 5, y - 7.4, b - 0.1], K = [1, 1.035, 0.985, 1.03, 1]; for (let i = 0; i < 4; i++) malha(faixa(anel(K[i], H[i], i ? 0.35 : 0.05), anel(K[i + 1], H[i + 1], i < 3 ? 0.35 : 0.12)), i % 2 ? R.rochedo : R.rochedoClaro); }
    malha([...faixa(anel(1, b - 0.1, 0.12), anel(0.6, b, 0.12)), ...faixa(anel(0.6, b, 0.12), anel(0.001, b + 0.1))], R.rochedoSombra);
    // pingentes em grupos, do teto; blocos quebrados e estalagmites encostados na parede. A boca fica livre
    const s = rng(44), dente = (u, v, y, h, r, baixo) => P3(new THREE.ConeGeometry(r, h, 5), mat4(SX + u, baixo ? y + h / 2 - 0.12 : y - h / 2 + 0.12, SZ + v, s() * 6, 1, 1, 0.8, baixo ? 0 : Math.PI, (s() - 0.5) * 0.16), R.rochedoSombra, u, v), lugar = (a, d) => [GRUTA.u + Math.cos(a) * GRUTA.ru * d, GRUTA.v + Math.sin(a) * GRUTA.rv * d];
    for (let k = 0; k < 13; k++) { const [u, v] = lugar(k * 2.4 + s(), 0.3 + 0.62 * s()), h = 0.9 + s() * 1.1; dente(u, v, b, h, 0.2 + s() * 0.14); for (let i = 0; i < 3; i++) dente(u + (s() - 0.5) * 1.1, v + (s() - 0.5) * 1.1, b, h * (0.3 + 0.35 * s()), 0.12 + s() * 0.08); }
    // as grandes descem rente à parede do fundo e dos lados: é nelas que a câmera bate o olho
    for (let k = 0; k < 15; k++) { const a = Math.PI * (0.93 + k / 14 * 1.14), [u, v] = lugar(a, 0.86 + 0.08 * (k % 2)), h = 1.5 + (k * 7 % 5) * 0.32; if (Math.abs(u - CRISTAIS_G[0][0]) < 0.9) continue; dente(u, v, b, h, 0.3 + s() * 0.12); dente(u + 0.5, v + 0.15, b, h * 0.55, 0.2); }
    for (let k = 0; k < 34; k++) { const a = k / 34 * 6.283 + 0.08 * s(); if (Math.sin(a) > 0.62) continue; const [u, v] = lugar(a, 0.99), h = 0.9 + s() * 2.3, l = 0.55 + s() * 0.5; P3(new THREE.IcosahedronGeometry(1, 0), mat4(SX + u, GRUTA.chao + h * 0.35, SZ + v, a + s(), l, h, l * 0.8, (s() - 0.5) * 0.3), R.rochedoSombra, u, v); if (k % 2) { const [p, q] = lugar(a, 1); P3(new THREE.IcosahedronGeometry(1, 0), mat4(SX + p, GRUTA.teto - 0.5 - s() * 0.5, SZ + q, s() * 6, 0.9 + s() * 0.4, 0.8, 0.8), R.rochedoSombra, p, q); }
      if (k % 3 === 0 && Math.hypot(u - GAL_BOCAS[0].u, v - GAL_BOCAS[0].v) > 3.4) { const [p, q] = lugar(a + 0.09, 0.9), e = 0.5 + s() * 0.8; dente(p, q, GRUTA.chao, e, 0.22, true); col.adicionar({ x: SX + p, z: SZ + q, r: 0.2, base: GRUTA.chao - 0.3, topo: GRUTA.chao + e * 0.7, tipo: 'pedra' }); } }
    for (let v = -GRUTA.rv; v <= GRUTA.rv; v += 1.5) for (let u = -GRUTA.ru; u <= GRUTA.ru; u += 1.5) if (Math.hypot(u / GRUTA.ru, v / GRUTA.rv) < 1.08) col.adicionar({ x: SX + GRUTA.u + u, z: SZ + GRUTA.v + v, r: 1.15, base: GRUTA.teto, topo: GRUTA.topo, tipo: 'teto', soApoio: true });
  }
  // o cristal gigante: referência da Gruta
  const gigantes = []; for (const [u, v, h, r, t, g] of CRISTAIS_G) { P3(new THREE.CylinderGeometry(r * 0.75, r, h, 6), mat4(SX + u, GRUTA.chao + h / 2 - 0.15, SZ + v, g, 1, 1, 1, 0, -t * 0.5), R.brilho, u, v); P3(new THREE.ConeGeometry(r * 0.75, r * 1.3, 6), mat4(SX + u + Math.sin(t * 0.5) * (h / 2 + r * 0.6), GRUTA.chao + h - 0.15 + r * 0.5, SZ + v, g, 1, 1, 1, 0, -t * 0.5), R.brilho, u, v); col.adicionar({ x: SX + u, z: SZ + v, r: h > 3 ? 1 : r + 0.1, base: GRUTA.chao - 0.3, topo: GRUTA.chao + h, tipo: 'cristal' }); if (h > 2) gigantes.push([SX + u, SZ + v, r, GRUTA.chao + h + r]); }
  // cachos de cristal, azuis e rosados: rentes à parede, pendurados no teto e dois na boca, chamando para dentro
  const dentroG = []; { const s = rng(91), G = [0, 1, 2].map((k) => { const n = 5 + k % 2; return new THREE.CylinderGeometry(0.62, 1, 1, n).translate(0, 0.5, 0); }), pontaG = new THREE.ConeGeometry(0.62, 0.42, 5).translate(0, 1.21, 0), caco = (u, y, v, h, r, giro, tomba, baixo, c) => { const T = new THREE.Matrix4().makeTranslation(SX + u, y, SZ + v).multiply(new THREE.Matrix4().makeRotationY(giro)).multiply(new THREE.Matrix4().makeRotationZ(tomba + (baixo ? Math.PI : 0))).multiply(new THREE.Matrix4().makeScale(r, h * 0.78, r)); dentroG.push(peca(G[Math.floor(s() * 3)], T, c, c, REG), peca(pontaG, T, c, c, REG)); };
    const cacho = (u, y, v, e, baixo, c, n = 5) => { if (!baixo && Math.hypot(u - GAL_BOCAS[0].u, v - GAL_BOCAS[0].v) < 3.2) { s(); return; } for (let i = 0; i < n; i++) { const g = i * 2.4 + s(), f = i ? 0.45 + s() * 0.35 : 1, d = i ? 0.24 * e : 0; caco(u + Math.cos(g) * d, y + (baixo ? 0.1 : -0.12), v + Math.sin(g) * d, e * f, 0.17 * e * (0.7 + f * 0.4), -g, i ? -0.35 - s() * 0.4 : 0.08, baixo, c); } if (!baixo && e > 0.75) col.adicionar({ x: SX + u, z: SZ + v, r: 0.22 * e, base: y - 0.4, topo: y + e * 0.8, tipo: 'cristal' }); };
    const la = (a, d) => [GRUTA.u + Math.cos(a) * GRUTA.ru * d, GRUTA.v + Math.sin(a) * GRUTA.rv * d];
    for (let k = 0; k < 13; k++) { const a = Math.PI * (0.86 + k / 12 * 1.28), [u, v] = la(a, 0.84 + 0.07 * s()); if (CRISTAIS_G.some(([p, q]) => Math.hypot(p - u, q - v) < 1.5)) continue; cacho(u, GRUTA.chao, v, 0.75 + s() * 0.85, false, k % 3 === 1 ? R.flRosa : R.brilho); }
    for (let k = 0; k < 11; k++) { const a = k * 2.4 + 0.7, [u, v] = la(a, 0.25 + 0.55 * s()); cacho(u, GRUTA.teto, v, 0.7 + s() * 0.8, true, k % 3 === 0 ? R.flRosa : R.brilho, 4); }
    for (let k = 0; k < 9; k++) { const a = Math.PI * (0.98 + k / 8 * 1.04), [u, v] = la(a, 0.97); if (Math.hypot(u - GAL_BOCAS[0].u, v - GAL_BOCAS[0].v) < 3) continue; caco(u, GRUTA.chao + 1.6 + s() * 1.9, v, 0.7 + s() * 0.5, 0.17, -a, 1.25 + s() * 0.3, false, k % 2 ? R.flRosa : R.brilho); }
    for (const q of [-1, 1]) cacho(GRUTA.u + q * 6.4, Y(GRUTA.u + q * 6.4, GRUTA.v + 7.6), GRUTA.v + 7.6, 0.85, false, q < 0 ? R.brilho : R.flRosa, 6); }
  // parede lisa: polida e reta, para o eco voltar certo. As ventosas não seguram nela (tipo 'lisa')
  for (const [ua, va, ub, vb, b, t] of PAREDES) { const l = Math.hypot(ub - ua, vb - va), r = Math.atan2(ub - ua, vb - va); P3(new THREE.BoxGeometry(0.2, t - b + 0.4, l), mat4(SX + (ua + ub) / 2 - 0.1, (t + b) / 2 - 0.2, SZ + (va + vb) / 2, r), R.flBranca, ua, (va + vb) / 2); P3(new THREE.BoxGeometry(0.72, t - b + 0.4, l), mat4(SX + (ua + ub) / 2 - 0.54, (t + b) / 2 - 0.2, SZ + (va + vb) / 2, r), R.rochedo, ua, (va + vb) / 2); for (const q of [0, 1]) P3(new THREE.BoxGeometry(1.05, t - b + 0.7, 0.3), mat4(SX + (q ? ub : ua) - 0.45, (t + b) / 2, SZ + (q ? vb : va), r), R.rochedo, ua, va); P3(new THREE.BoxGeometry(1.05, 0.3, l + 0.3), mat4(SX + (ua + ub) / 2 - 0.45, t + 0.12, SZ + (va + vb) / 2, r), R.rochedo, ua, va); for (let k = 0; k <= l * 2; k++) { const f = k / (l * 2); col.adicionar({ x: SX + ua + (ub - ua) * f - 0.35, z: SZ + va + (vb - va) * f, r: 0.35, base: b - 1, topo: t, tipo: 'lisa' }); } }
  // o beiço de pedra de onde a queda pula
  P3(new THREE.BoxGeometry(6.4, 0.8, 2.2), mat4(SX + QUEDA.u, QUEDA.topo - 0.52, SZ + QUEDA.v - 0.7, 0, 1, 1, 1, 0.05), R.rochedo, QUEDA.u, QUEDA.v);
  const pedra = (u, v, e, h, i) => { const y = Y(u, v); por(pedraFacetada(e, h, 60 + i, [R.matacao, R.matacaoLuz, R.matacaoPe, R.musgoPedra].map((c) => [c, c]), mat4(SX + u, y - 0.15, SZ + v), REG), u, v); col.adicionar({ x: SX + u, z: SZ + v, r: e * 0.85, base: y - 0.6, topo: y + h * 0.86, tipo: 'pedra' }); };
  // pedras para atravessar o rio sem se molhar, onde a trilha cruza
  for (const p of PASSAGENS) for (const k of [-1.75, 0, 1.75]) { const r = rioEm(p.u, p.v), l = Math.hypot(r.du, r.dv), u = p.u - r.dv / l * k, v = p.v + r.du / l * k; P3(new THREE.CylinderGeometry(0.72, 0.95, 1.7, 7), mat4(SX + u, p.y - 0.62, SZ + v, k), R.rochedoClaro, u, v); col.adicionar({ x: SX + u, z: SZ + v, r: 0.78, base: p.y - 1.6, topo: p.y + 0.23, tipo: 'pedra' }); }

  // tobogã: calha de pedra lisa de fora a fora
  { const F = [[-1.12, -1.1], [-1.05, 0.5], [-0.86, 0.46], [-0.55, 0.05], [0, -0.07], [0.55, 0.05], [0.86, 0.46], [1.05, 0.5], [1.12, -1.1]], T = TOBOGA.filter((_, i) => i % 5 === 0 || i === TOBOGA.length - 1);
    const secao = (p) => { const l = Math.hypot(p.du, p.dv) || 1, nx = -p.dv / l, nz = p.du / l; return F.map(([a, h]) => [SX + p.u + nx * a, p.y + h, SZ + p.v + nz * a]); };
    for (let i = 0; i < T.length - 1; i++) { const A = secao(T[i]), B = secao(T[i + 1]), beira = [], dentro = []; for (let k = 0; k < F.length - 1; k++) (k > 1 && k < 6 ? dentro : beira).push(...A[k], ...B[k], ...A[k + 1], ...A[k + 1], ...B[k], ...B[k + 1]); for (const [L, c] of [[beira, R.rochedoClaro], [dentro, R.flBranca]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L, 3)); P3(g, null, c, T[i].u, T[i].v); } }
    for (const p of TOBOGA) if (p.s > 0.8 && p.s < TOBOGA_COMP - 1) col.adicionar({ x: SX + p.u, z: SZ + p.v, r: 0.85, base: p.y - 1, topo: p.y - 0.02, tipo: 'toboga' });
  }

  const pas = criarPassagens({ cena, mat, col, part }), gal = criarGaleria({ cena, mat, col, part, setores, falar: (k) => pas.falar(k) }); listas.get('gruta').push(gal.arco[0], ...gal.arco.slice(1, gal.arco.length / 2)); listas.set('saida', gal.arco.slice(gal.arco.length / 2));
  const pecasS = []; for (const l of listas.values()) { const m = new THREE.Mesh(juntar(l), mat); pecasS.push(m); cena.add(m); }
  const mCachos = new THREE.Mesh(juntar(dentroG), mat); cena.add(mCachos);   // os cachos só contam para quem está perto e abaixo da laje
  // halo azul dos cristais: um clarão pontilhado que não esconde nada e some com a distância
  { const P = [], C = []; for (const [u, v, h] of CRISTAIS_G) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { P.push(SX + u, GRUTA.chao + h * 0.6, SZ + v); C.push(a, b, 0.7 + h * 0.5); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('canto', new THREE.Float32BufferAttribute(C, 3));
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ depthWrite: false, uniforms: { ...luzDoCeu, tempo: uniformes.tempo, pico: uniformes.pico }, vertexShader: 'attribute vec3 canto; uniform float tempo; varying vec2 vC; varying float vL; void main(){ vC = canto.xy; vec4 q = viewMatrix * vec4(position, 1.0); q.xy += canto.xy * canto.z * (1.0 + 0.05 * sin(tempo * 1.3 + position.x)); vL = -q.z; gl_Position = projectionMatrix * q; }', fragmentShader: '#include <hash_seguro>\n#include <ceu_luz>\nuniform vec3 pico[16]; varying vec2 vC; varying float vL; void main(){ float d = 1.0 - length(vC); if (d <= 0.0 || bac(floor(gl_FragCoord.xy)) > d * d * 0.42 * smoothstep(1.0, 3.0, vL) * (1.0 - smoothstep(14.0, 24.0, vL))) discard; gl_FragColor = vec4(pico[12], 1.0); }' })); m.geometry.computeBoundingSphere(); m.geometry.boundingSphere.radius += 2; m.renderOrder = 5; m.userData.semSombra = true; cena.add(m); }
  await pausa(0.95);

  // a Gruta viva: gotas que caem do teto na poça (no compasso dos anéis da pintura) e brilhos soltos no ar
  let brilhoT = 0; const PESO_C = mCachos.geometry.attributes.position.count / 3, QUEDA_G = Math.sqrt(2 * (GRUTA.teto - 0.9 - GRUTA.chao) / 9);
  function gruta(dt, sapo) {
    const ve = sapo.y < GRUTA.topo - 1.5 && Math.hypot(sapo.x - SX - GRUTA.u, sapo.z - SZ - GRUTA.v) < 36; if (ve !== mCachos.visible) { mCachos.visible = ve; setores.info.resto += ve ? PESO_C : -PESO_C; }
    vivaGruta.gOnda.value.z = Math.min(99, vivaGruta.gOnda.value.z + dt); vivaGruta.gQuem.value.set(sapo.x, sapo.z, sapo.estado === 'ar' ? 0 : 1); if (Math.hypot(sapo.x - SX - GRUTA.u, sapo.z - SZ - GRUTA.v) > 16) return;
    const T = uniformes.tempo.value; for (const [u, v, a] of PINGOS) { const f = (q) => Math.floor((q + a + QUEDA_G) / PINGO_T), g = (q) => Math.floor((q + a) / PINGO_T); if (f(T) !== f(T - dt)) part.emitir({ x: SX + u, y: GRUTA.teto - 0.9, z: SZ + v, vy: 0, grav: 9, vida: QUEDA_G, cores: [7, 12], tam: 2 }); if (g(T) !== g(T - dt)) for (let i = 0; i < 4; i++) { const r = i * 1.57 + T; part.emitir({ x: SX + u, y: GRUTA.chao + 0.05, z: SZ + v, vx: Math.cos(r) * 0.7, vy: 1.5, vz: Math.sin(r) * 0.7, grav: 8, vida: 0.35, cores: [7, 12], tam: 1 }); } }
    brilhoT -= dt; if (brilhoT < 0) { brilhoT = 0.16; const a = Math.random() * 6.28, d = Math.sqrt(Math.random()) * 0.85; part.emitir({ x: SX + GRUTA.u + Math.cos(a) * GRUTA.ru * d, y: GRUTA.chao + 0.3 + Math.random() * 2.6, z: SZ + GRUTA.v + Math.sin(a) * GRUTA.rv * d, vx: (Math.random() - 0.5) * 0.3, vy: 0.18, vz: (Math.random() - 0.5) * 0.3, grav: 0, vida: 2.6, cores: [13, 12, 7, 14, 12, 13], tam: 1 }); }
  }
  const agS = criarAguaSerra(cena); await pausa(0.97);
  const seg = criarSegredos(cena, mat, col, part, agS), gan = criarGancho({ cena, mat, col, part, ilha: () => (pas.pedra.fim ? pas.topoDaIlha() : 0) });
  const gente = await criarGenteSerra({ cena, col, alt, SX, SZ, emitir: (o) => part.emitir(o), pausa: () => pausa(0.98) }); tempos.gente = performance.now() - t0;
  const nivelRio = (u, v) => { const p = tetoEm(u, v) ? null : rioEm(u, v); if (!p) return -99; const l = Math.hypot(p.du, p.dv) || 1; return p.y + ((u - p.u) * p.du + (v - p.v) * p.dv) / l * (p.dy / l); };
  const agua = { superficie: (x, z) => pocaEm(x - SX, z - SZ)?.nivel ?? nivelRio(x - SX, z - SZ), profundidade: (x, z) => Math.max(0, agua.superficie(x, z) - alt(x, z)), perturbar() {},
    velocidade(x, z) { const u = x - SX, v = z - SZ, q = pocaEm(u, v); if (!q) { const p = rioEm(u, v); return p ? { x: p.du * 1.1, z: p.dv * 1.1 } : { x: 0, z: 0 }; } if (q.calma) { if (q.v === -128) { const du = u - 27, dv = v + 135.6, d = Math.hypot(du, dv) || 1, f = 1.4 * Math.max(0, 1 - d / 5); return { x: du / d * f, z: dv / d * f }; } return { x: 0, z: 0 }; } if (q.baixo) { const du = u - QUEDA.u, dv = v - QUEDA.v - QUEDA.alcance, d = Math.hypot(du, dv) || 1, f = 1.5 * Math.max(0, 1 - d / 7); return { x: du / d * f, z: dv / d * f }; }
      const i = POCAS.indexOf(q) - 1, b = i > 0 ? DEGRAUS[i - 1] : [44, 0]; const du = b[0] - q.u, dv = b[1] - q.v, d = Math.hypot(du, dv) || 1; return { x: du / d * 0.8, z: dv / d * 0.8 }; } };   // a queda empurra para fora; cada poça corre para a de baixo; o rio leva

  const arr = criarArremesso({ cena, mat, col, part, nivel: (x, z) => agua.superficie(x, z) });

  // ── cristais e degraus ──
  const cr = CRISTAIS.map(([u, v]) => { const y = Y(u, v); col.adicionar({ x: SX + u, z: SZ + v, r: 0.42, base: y - 0.3, topo: y + 1.3, tipo: 'cristal' }); return { x: SX + u, z: SZ + v, y, luz: 0, pista: 0 }; });
  const gC = juntarSimples([new THREE.CylinderGeometry(0.24, 0.34, 1, 6).translate(0, 0.45, 0), new THREE.ConeGeometry(0.24, 0.42, 6).translate(0, 1.16, 0), new THREE.CylinderGeometry(0.1, 0.17, 0.6, 5).rotateZ(-0.5).translate(0.34, 0.3, 0.05), new THREE.CylinderGeometry(0.09, 0.15, 0.5, 5).rotateZ(0.55).translate(-0.32, 0.25, 0.1)]);
  const aceso = new THREE.InstancedBufferAttribute(new Float32Array(3), 1); gC.setAttribute('aceso', aceso);
  const mC = new THREE.InstancedMesh(gC, new THREE.ShaderMaterial({ uniforms: { ...luzDoCeu, tempo: uniformes.tempo, pal: { value: coresFixas([1, 13, 12, 9, 10, 7]) } }, vertexShader: 'attribute float aceso; varying vec3 vW; varying vec3 vN2; varying float vA; void main(){ vA = aceso; vN2 = normal; vW = (modelMatrix * instanceMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }', fragmentShader: FRAG_CRISTAL }), 3); cr.forEach((c, i) => mC.setMatrixAt(i, mat4(c.x, c.y - 0.05, c.z, i * 2.1))); mC.computeBoundingSphere(); cena.add(mC);
  const ps = PASSOS.map(([u, v, y]) => { const s = col.adicionar({ x: SX + u, z: SZ + v, r: 0.85, base: -50, topo: -50, tipo: 'degrau' }); return { x: SX + u, z: SZ + v, y, resta: 0, f: 0, s }; });
  const mP = new THREE.InstancedMesh(juntar([peca(new THREE.BoxGeometry(1.7, 0.5, 2.4), mat4(0, -0.25, -0.35), R.rochedoClaro, R.rochedoClaro, REG), peca(new THREE.BoxGeometry(1.5, 0.08, 1.5), mat4(0, 0.0, 0), R.brilho, R.brilho, REG)]), pintarSerra(materialMundo()), 3); mP.frustumCulled = false; cena.add(mP);

  // ── Coaxo de Eco ──
  /** o caminho do coaxo: reto, bate na parede lisa e volta em ângulo. Diz que cristais toca antes e depois de bater */
  function caminho(x, z, y, dx, dz, alc = 1) {
    const pts = [{ x, y, z }], toca = [], direto = [], P = 0.15; let bateu = 0, s = 0, cortina = null; const L = ALCANCE * alc, naQueda = Math.min(1, Math.max(0, (QUEDA.topo - y) / (QUEDA.topo - POCO.nivel))), zq = SZ + QUEDA.v + QUEDA.alcance * Math.sqrt(naQueda);
    while (s < L) {
      const nx = x + dx * P, nz = z + dz * P; let virou = false;
      for (const [ua, va, ub, vb, b, t] of PAREDES) { if (y < b || y > t) continue; const ex = ub - ua, ez = vb - va, l = Math.hypot(ex, ez), px = -ez / l, pz = ex / l, d0 = (x - SX - ua) * px + (z - SZ - va) * pz, d1 = (nx - SX - ua) * px + (nz - SZ - va) * pz, k = ((x - SX - ua) * ex + (z - SZ - va) * ez) / (l * l);
        if (d0 * d1 <= 0 && d0 !== 0 && k > 0 && k < 1 && bateu < 2) { const q = dx * px + dz * pz; dx -= 2 * q * px; dz -= 2 * q * pz; bateu++; virou = true; pts.push({ x, y, z, parede: true }); } }
      if (!cortina && (z - zq) * (nz - zq) <= 0 && Math.abs(nx - SX - QUEDA.u) < 2.9 && y < QUEDA.topo) cortina = { u: nx - SX, s };   // passou pela água da queda
      if (!virou) { x = nx; z = nz; } s += P;
      if (alt(x, z) > y + 0.35) break;
      cr.forEach((c, i) => { if (Math.abs(c.y + 0.5 - y) < 1.2 && Math.hypot(c.x - x, c.z - z) < RAIO_C) { const l = bateu ? toca : direto; if (!toca.some((q) => q.i === i) && !l.some((q) => q.i === i)) l.push({ i, s }); } });
    }
    pts.push({ x, y, z }); return { pts, toca, direto: direto.filter((d) => !toca.some((q) => q.i === d.i)), s, bateu, cortina };
  }
  /** rocha íngreme cujo alto não está ao alcance da mão (com o topo logo ali, ele agarra a beirada) */
  const paredao = (x, z, y) => { const l = ladeira(x - SX, z - SZ); return l && alt(x - l.u * 0.6, z - l.v * 0.6) > y + 0.5 ? l : null; };
  const alturaDoEco = (sapo) => sapo.y + 0.45;
  /** entre o sapo e este ponto há uma parede lisa? (a câmera não fica do outro lado dela) */
  const atrasDaLisa = (m, x, z) => PAREDES.some(([ua, va, ub, vb, b, t]) => { if (m.y > t - 0.04 || m.y < b - 1) return false; const c = (p, q, r, s, X, Z) => (r - p) * (Z - q) - (s - q) * (X - p), U = m.x - SX, V = m.z - SZ, x1 = x - SX, z1 = z - SZ; const l = raio(ub - ua, vb - va), ds = c(ua, va, ub, vb, U, V) / l, dc = c(ua, va, ub, vb, x1, z1) / l, k = ((x1 - ua) * (ub - ua) + (z1 - va) * (vb - va)) / (l * l); if (Math.abs(ds) < 5 && Math.sign(dc) === Math.sign(ds) && Math.abs(dc) < Math.min(0.45, Math.abs(ds) * 0.5) && m.y < t - 0.5 && k > -0.1 && k < 1.1) return true; return ds * dc < 0 && c(U, V, x1, z1, ua, va) * c(U, V, x1, z1, ub, vb) < 0; });
  let voo = null, t = 0; const eventos = [];
  const S = {
    cena, mat, ceu, col, part, agua, queda: agS, segredos: seg, passagens: pas, gancho: gan, arremesso: arr, galeria: gal, gente, piso: (x, z) => molhada(x - SX, z - SZ), ingreme: (x, z, y) => paredao(x, z, y), eventos, cristais: cr, passos: ps, caminho, trilho: null,
    chegada: { x: SX - 34, z: SZ + 138, rumo: 2.45 }, setores, tempos, dentro: (x, z) => dentro(x - SX, z - SZ), firme: null,
    areas: [['A BOCA DA SERRA', 'boca', 8], ['VALE ABERTO', 'vale', 12], ['POÇO DA CACHOEIRA', [44, 12], 9], ['ESCADARIA DAS POÇAS', [71, 6.4], 4], ['PAREDÃO DOS ECOS', [70, -41], 4.5], ['CAMPO ALTO', 'campo', 14], ['NASCENTE', [18, -119.5], 7], ['GRUTA DOS CRISTAIS', [33, -22], 7], ['MATA DA NEBLINA', 'mata', 10], ['LAGOA ESCONDIDA', [-76, 14], 7], ['MIRANTE', 'mirante', 9], ['RODA DE PEDRAS', 'cantantes', 6], ['PICO DO NINHO', 'pico', 8], ['CUME DA SERRA', [23.4, -146], 6], ['DEGRAU DA MATA', [-74.4, -8.6], 5], ['GALERIA DOS VAGA-LUMES', [24.6, -23.7], 2.6]].map(([nome, q, r]) => { const [u, v] = typeof q === 'string' ? LUGARES[q] : q; return { nome, x: SX + u, z: SZ + v, y: Y(u, v), r }; }),
    /** toque: os cristais por perto respondem com um brilho, sem empurrar nada */
    toque(sapo, raio = 3) { gal.cantar(sapo, raio); for (const c of cr) if (Math.hypot(c.x - sapo.x, c.z - sapo.z) < 11) c.pista = 1.6; vivaGruta.gOnda.value.set(sapo.x, sapo.z, 0); seg.coaxo(sapo); gente.ouviu(sapo); },
    eco(sapo, dx, dz, alc) { const c = caminho(sapo.x, sapo.z, alturaDoEco(sapo), dx, dz, alc); voo = { ...c, em: 0, feito: 0 }; pas.sopro(sapo, dx, dz, alc); return c; },
    /** a mira enquanto o papo enche: pontinhos até a parede e de volta */
    mira(sapo, alc) { const c = caminho(sapo.x, sapo.z, alturaDoEco(sapo), Math.sin(sapo.rumo), Math.cos(sapo.rumo), alc), L = []; for (let i = 0; i < c.pts.length - 1; i++) { const a = c.pts[i], b = c.pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 0.55)); for (let k = i ? 1 : 0; k <= n; k++) L.push({ x: a.x + (b.x - a.x) * k / n, y: a.y - 0.3, z: a.z + (b.z - a.z) * k / n }); } const f = L[L.length - 1]; return { pts: L, fim: { ...f }, pode: c.toca.length > 0 }; },
    /** entrou na calha? O sapo desce de barriga até o Vale Aberto */
    tentarToboga(sapo) { if (S.trilho || sapo.nadando || sapo.estado === 'escala' || sapo.vy > 0.5 || (S.solta ?? 0) > 0) return false; const u = sapo.x - SX, v = sapo.z - SZ; for (const p of TOBOGA) if (p.s > 0.9 && p.s < TOBOGA_COMP - 6 && Math.abs(sapo.y - p.y) < 0.45 && Math.hypot(p.u - u, p.v - v) < 0.62) { S.trilho = { s: p.s, v: 5, lado: 0, t: 0, de: p.s }; sapo.grudado = sapo.guiado = sapo.parede = null; sapo.carga = null; eventos.push({ tipo: 'entrou' }); return true; } return false; },
    deslizar(dt, sapo, e) {
      const T = S.trilho, p = noToboga(T.s), l = Math.hypot(p.du, p.dv) || 1; T.t += dt; T.v = Math.max(5, Math.min(11, T.v + (-p.dy * 16 - T.v * 0.16) * dt)); T.s += T.v * dt;
      const q = noToboga(Math.min(TOBOGA_COMP, T.s)), quer = e.f > 0.1 ? THREE.MathUtils.clamp(e.x * -q.dv / l + e.z * q.du / l, -1, 1) * 0.42 : 0; T.lado += (quer - T.lado) * (1 - Math.exp(-dt * 5));
      const rumo = Math.atan2(q.du, q.dv), d = Math.atan2(Math.sin(rumo - sapo.rumo), Math.cos(rumo - sapo.rumo)); sapo.rumo = sapo.rumoAlvo = sapo.rumo + d * (1 - Math.exp(-dt * 12)); sapo.vy = -1.6; sapo.previa = null; sapo.posar(dt, SX + q.u - q.dv / l * T.lado, q.y + 0.06 + 0.5 * T.lado * T.lado, SZ + q.v + q.du / l * T.lado, 'ar', q.y);
      sapo.vx = q.du * T.v; sapo.vz = q.dv * T.v; sapo.stamina = Math.min(sapo.folegoMax, sapo.stamina + dt * 12);
      if (Math.random() < 0.7) part.emitir({ x: sapo.x, y: sapo.y + 0.08, z: sapo.z, vx: (Math.random() - 0.5) * 2 + sapo.vx * 0.4, vy: 1.2 + Math.random() * 1.4, vz: (Math.random() - 0.5) * 2 + sapo.vz * 0.4, grav: 8, vida: 0.45, cores: [7, 12, 6], tam: 2 });
      if (T.s >= TOBOGA_COMP) { S.trilho = null; S.solta = 1; sapo.estado = 'ar'; sapo.t = 0.2; sapo.alto = true; sapo.vx = q.du * T.v * 0.5; sapo.vz = q.dv * T.v * 0.5; sapo.vy = sapo.vy0 = 4; sapo.yTopo = sapo.y; eventos.push({ tipo: 'saiu', t: T.t, inteiro: T.de < 3 }); }
    },
    /** o sapo pulando dentro da Gruta não atravessa o teto */
    teto(sapo) { const c = tetoEm(sapo.x - SX, sapo.z - SZ); if (c && sapo.y < c.teto && sapo.y + 0.75 > c.teto) { sapo.y = c.teto - 0.75; if (sapo.vy > 0) sapo.vy = 0; } },
    passo(dt, sapo, emitir) {
      t += dt; agS.passo(dt, sapo); pas.passo(dt); gal.passo(dt, sapo); gruta(dt, sapo); if (setores.malha.visible === gal.funda) { setores.malha.visible = ceu.visible = !gal.funda; for (const m of pecasS) m.visible = !gal.funda; } seg.passo(dt, sapo, t); gente.passo(dt, sapo); setores.acompanhar(sapo);
      if (sapo.estado === 'chao' && !sapo.nadando && dentro(sapo.x - SX, sapo.z - SZ) > 1.5) S.firme = { x: sapo.x, z: sapo.z }; S.solta = Math.max(0, (S.solta ?? 0) - dt); part.atualizar(dt);
      if (voo) {
        const ant = voo.em; voo.em += dt * 17; let s = 0; for (let i = 0; i < voo.pts.length - 1; i++) { const a = voo.pts[i], b = voo.pts[i + 1], l = Math.hypot(b.x - a.x, b.z - a.z); for (let q = Math.max(ant, s); q < Math.min(voo.em, s + l); q += 0.12) { const f = (q - s) / l; part.emitir({ x: a.x + (b.x - a.x) * f, y: a.y + 0.12 * Math.sin(q * 5), z: a.z + (b.z - a.z) * f, vida: 0.55, cores: i ? [7, 10, 9] : [7, 12, 13], tam: 3 }); } s += l; if (b.parede && ant < s && voo.em >= s) { eventos.push({ tipo: 'bateu' }); for (let k = 0; k < 16; k++) { const g = k / 16 * 6.28; part.emitir({ x: b.x, y: b.y, z: b.z, vx: 0.4, vy: Math.sin(g) * 2, vz: Math.cos(g) * 2, vida: 0.4, cores: [7, 10], tam: 2 }); } } }
        for (const q of voo.toca) if (ant < q.s && voo.em >= q.s) { const c = cr[q.i]; ps[q.i].resta = ABERTO; for (const o of ps) if (o.resta > 0) o.resta = ABERTO; eventos.push({ tipo: 'cristal', i: q.i }); for (let k = 0; k < 18; k++) { const g = Math.random() * 6.28; part.emitir({ x: c.x, y: c.y + 0.9, z: c.z, vx: Math.cos(g) * 1.8, vy: 1 + Math.random() * 2, vz: Math.sin(g) * 1.8, grav: 3, vida: 0.8, cores: [7, 10, 9], tam: 2 }); } }
        if (voo.cortina && ant <= voo.cortina.s && voo.em > voo.cortina.s) { agS.abrir(voo.cortina.u); eventos.push({ tipo: 'cortina' }); seg.abriu(sapo); }
        for (const q of voo.direto) if (ant < q.s && voo.em >= q.s) { cr[q.i].pista = 0.6; eventos.push({ tipo: 'direto' }); }
        if (voo.em >= voo.s) voo = null;
      }
      ps.forEach((o, i) => { const ant = o.resta; o.resta = Math.max(0, o.resta - dt); if (ant && !o.resta) eventos.push({ tipo: 'fechou' }); o.f += ((o.resta > 0 ? 1 : 0) - o.f) * (1 - Math.exp(-dt * (o.resta > 0 ? 7 : 4))); const firme = o.f > 0.6; o.s.base = firme ? o.y - 0.5 : -50; o.s.topo = firme ? o.y : -50;
        const treme = o.resta > 0 && o.resta < PISCA ? 0.03 * Math.sin(t * 40) : 0; mP.setMatrixAt(i, mat4(o.x + treme, o.y - 0.04, o.z - 2.6 * (1 - o.f))); const c = cr[i]; c.pista = Math.max(0, c.pista - dt); c.luz = o.resta > 0 ? (o.resta < PISCA && Math.sin(t * 14) < 0 ? 0 : 1) : c.pista > 0 ? 0.3 : 0; aceso.setX(i, c.luz); });
      aceso.needsUpdate = true; mP.instanceMatrix.needsUpdate = true;
      { const g = Math.random() * 6.28, r = Math.random() * 3; if (!agS.seca() && Math.hypot(sapo.x - SX - QUEDA.u, sapo.z - SZ) < 45) part.emitir({ x: SX + QUEDA.u + Math.cos(g) * r, y: POCO.nivel + 0.1, z: SZ + QUEDA.v + QUEDA.alcance + Math.sin(g) * r, vx: Math.cos(g) * 0.6, vy: 1.4 + Math.random(), vz: Math.sin(g) * 0.6, grav: 3, vida: 0.9, cores: [7, 6, 6], tam: 3 }); }
    },
    // ── câmera ──
    /** o chão que a câmera respeita: o mais alto em volta dela (e o topo da parede lisa), para a frente da lente nunca entrar no barranco */
    piso4(x, z) { let h = alt(x, z); if (h < GAL_CHAO + 0.1 && naGaleria(x - SX, z - SZ) < 0) return h; for (let i = 0; i < 8; i++) h = Math.max(h, alt(x + Math.cos(i * 0.785) * 0.7, z + Math.sin(i * 0.785) * 0.7) - 0.15); for (const [ua, va, ub, vb, , t] of PAREDES) { const l = raio(ub - ua, vb - va), k = ((x - SX - ua) * (ub - ua) + (z - SZ - va) * (vb - va)) / (l * l), d = ((x - SX - ua) * (vb - va) - (z - SZ - va) * (ub - ua)) / l; if (k > -0.1 && k < 1.1 && Math.abs(d) < 0.35) h = Math.max(h, t + 0.3); } return h; },
    /** a laje da Gruta está neste ponto? (a câmera não passa por ela) */
    laje(x, y, z) { const c = tetoEm(x - SX, z - SZ); return !!c && y > c.teto - 0.3 && y < c.topo + 0.3; },
    /** altura em que a câmera pode ficar em cima ou embaixo da laje: segue o sapo quando ele está nela ou na Gruta; senão, fica do lado em que já estava */
    limite(p, sapo, chao) { if (sapo.y < 9.6 && naGaleria(sapo.x - SX, sapo.z - SZ) < 0 && alturaChao(p.x - SX, p.z - SZ) > 9) { const u = p.x - SX, v = p.z - SZ; if (naGaleria(u, v) > -0.45) { const k = noCaminhoGal(u, v), d = Math.hypot(u - k.u, v - k.v) || 1, f = Math.min(1, (k.w - 0.5) / d); p.x = SX + k.u + (u - k.u) * f; p.z = SZ + k.v + (v - k.v) * f; } return { max: Math.max(6.6, tetoGaleria(naGaleria(p.x - SX, p.z - SZ)) - 0.35) }; } const c = tetoEm(p.x - SX, p.z - SZ); if (!c) return null; const max = c.teto - 0.35, dentro = tetoEm(sapo.x - SX, sapo.z - SZ) && sapo.y < c.teto; return chao + 0.45 < max && sapo.y < c.teto && (dentro || p.y < (c.teto + c.topo) / 2) ? { max } : { min: c.topo + 0.4 }; },
    /** o cristal gigante fica solto no meio da Gruta: a câmera escorrega em volta dele */
    /** quanto (0 a 0,88) puxar a câmera para o sapo até a rocha sair do meio */
    encolhe(p, m) { const ve = (k) => { if (atrasDaLisa(m, p.x + (m.x - p.x) * k, p.z + (m.z - p.z) * k)) return false; const X = p.x + (m.x - p.x) * k, Z = p.z + (m.z - p.z) * k, H = Math.max(p.y, m.y + 0.55 + 2.9 * k); for (let i = 1; i <= 10; i++) { const f = i / 10; if (alt(m.x + (X - m.x) * f, m.z + (Z - m.z) * f) + 0.4 * f > m.y + 0.5 + (H - m.y - 0.5) * f) return false; } return true; }; for (let k = 0; k < 0.89; k += 0.08) if (ve(k)) { if (!k) return 0; let a = k - 0.08, b = k; for (let i = 0; i < 3; i++) { const c = (a + b) / 2; if (ve(c)) b = c; else a = c; } return b; } return 0.88; },
    desvia(p) { for (let i = 0; i < TOBOGA.length; i += 2) { const q = TOBOGA[i], d = Math.hypot(p.x - SX - q.u, p.z - SZ - q.v); if (d < 1.9 && p.y > q.y - 1) p.y = Math.max(p.y, q.y + 0.95 - Math.max(0, d - 1.1) * 2.4); } for (const [x, z, r, topo] of gigantes) { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz) || 1, m = r + 0.5; if (p.y < topo + 0.6 && d < m) { p.x = x + dx / d * m; p.z = z + dz / d * m; } } },
    olhar(sapo) { const T = S.trilho; if (!T) return null; const q = noToboga(Math.min(TOBOGA_COMP, T.s + 1.5)); return { rumo: Math.atan2(q.du, q.dv) + Math.PI, pitch: 0.5, dist: 4.7, x: SX + q.u, z: SZ + q.v }; },
    /** sai da memória: solta a placa de vídeo e as grades de altura */
    soltar() { cena.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const k of ['chaoA', 'chaoB']) setores.malha.material.uniforms[k].value.dispose(); cena.clear(); soltarForma(); },
    reiniciar() { S.trilho = null; voo = null; seg.reiniciar(); gan.reiniciar(); arr.reiniciar(); pas.reiniciar(); gal.reiniciar(); gente.reiniciar(); for (const o of ps) o.resta = o.f = 0; eventos.length = 0; },
  };
  const deGente = new Set(); for (const n of gente.lista) n.g.traverse((o) => deGente.add(o));   // moradores têm orçamento próprio e só um nível à vista: não entram na conta do cenário
  cena.traverse((o) => { const g = o.geometry; if (g && !deGente.has(o) && o !== setores.malha && g.attributes.position && !g.isInstancedBufferGeometry) setores.info.resto += (g.index ?? g.attributes.position).count / 3 * (o.isInstancedMesh ? o.count : 1); });
  setores.info.pesoCachos = PESO_C; setores.acompanhar(S.chegada, true); S.firme = { ...S.chegada }; S.passo(0, { ...S.chegada, y: 0 }); tempos.total = performance.now() - t0; andamento(1); return S;
}
function juntarSimples(l) { const p = []; for (const g of l) p.push(...g.toNonIndexed().attributes.position.array); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
