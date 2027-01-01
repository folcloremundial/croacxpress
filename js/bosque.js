// Capítulo 2 — o Bosque dos Vaga-lumes. Fica do outro lado do túnel do tronco, numa cena própria (como a sala da casa):
// uma bacia redonda e noturna de árvores gigantes. Lá em cima das copas moram a Vovó Mariposa, a Dona Aranha e o Seu
// Preguiça; as copas se ligam por pontes de galho. Os vaga-lumes perderam o brilho e se esconderam assustados em
// cinco lugares; o coaxo do carteiro acorda cada enxame, que passa a segui-lo até uma lanterna no alto de uma árvore.
// A cada lanterna acesa o bosque ganha cor (região 4 do material). Com as cinco, a Grande Lanterna da clareira acende.
// Secundárias: 10 bolotas de ouro para a sopa do Seu Preguiça, o coral dos cogumelos e o eco do tronco oco.
import * as THREE from 'three';
import { relevoDe } from './colisao.js';
import { alturaBosque as alt, BOSQUE, noRiacho } from './terreno.js';
import { materialAgua, materialMundo, pintar, R } from './material.js';
import { peca, juntar, mat4, rng, pontasDaTora, disco, versaoLonge } from './geo.js';
import { criarColisao } from './colisao.js';
import { criarChao, campo, torta, ruido, PINTURA } from './chao.js';
import { criarRecorte } from './vegetacao.js';
import { criarMalhao, quadrados, comLonge, gradeLarga, aoDesenhar } from './juntos.js';
import { pedraFacetada, cogumelo, touceira, touceiraLonge, raiz } from './natureza.js';
import * as BI from './bichos.js';
import * as VELHOS from './primeiros.js';
import { taboaParada } from './taboas.js';
import { criarPotes, respostaAoCanto } from './pote.js';
import * as EN from './enfeites.js';
import { criarParticulas } from './particulas.js';
import { criarInsetos } from './insetos.js';
import { ABRE } from './altos-nomes.js';
import { doCaminho, GIGANTES, naMata, PONTES_MATA, RAIO_MATA } from './mata-lugares.js';
import { criarMata } from './bosque-mata.js';
import { criarVivosDaMata } from './mata-vivos.js';

const BX = BOSQUE.x, BZ = BOSQUE.z;
const RG = () => 4;
const P = (g, m, seca, viva = seca) => peca(g, m, seca, viva, RG);

// árvores gigantes (u, v em volta do centro): h = altura do tronco até a copa onde se anda
export const ARVORES_B = [
  { id: 'mariposa', u: -14, v: -8, h: 10, r: 1.1 },
  { id: 'l1', u: -4, v: -19, h: 11, r: 1.2 },
  { id: 'aranha', u: 10, v: -15, h: 9, r: 1.0 },
  { id: 'l2', u: 19, v: -2, h: 10, r: 1.1 },
  { id: 'preguica', u: 13, v: 13, h: 9.5, r: 1.05 },
  { id: 'l4', u: -5, v: 18, h: 9, r: 1.0 },
  { id: 'anciã', u: -20, v: 7, h: 11.5, r: 1.35 },
];
const RC = 3.3;   // raio da copa onde se anda
const PONTES = [['mariposa', 'l1'], ['l1', 'aranha'], ['aranha', 'l2'], ['l2', 'preguica'], ['l4', 'anciã'], ['anciã', 'mariposa']];
const LANTERNAS = ['l1', 'l2', 'preguica', 'l4', 'anciã'];
// esconderijos dos enxames (no chão: o carteiro leva os vaga-lumes lá pra cima)
const ENXAMES = [
  { id: 'tronco', u: -8, v: 7, nome: 'NO TRONCO CAÍDO' },
  { id: 'samambaia', u: 7, v: 5, nome: 'NAS SAMAMBAIAS' },
  { id: 'cogumelos', u: 23, v: -11, nome: 'NA RODA DE COGUMELOS' },
  { id: 'flores', u: -21, v: -16, nome: 'NA MOITA DE FLORES' },
  { id: 'pedras', u: 4, v: 24, nome: 'EM CIMA DAS PEDRAS EMPILHADAS' },
];
// coral dos cogumelos: cantam do menor pro maior
const CORAL = [{ u: -9, v: -2, e: 1.1, nota: 392 }, { u: 5, v: -7, e: 0.55, nota: 262 }, { u: 3, v: 10, e: 1.4, nota: 523 }, { u: -3, v: -11, e: 0.8, nota: 330 }];

/** cena e col vêm de quem chama (sob-demanda.js): já existem antes do mapa */
export async function criarBosque(cena = new THREE.Scene(), col = criarColisao()) {
  const mat = materialMundo();
  const sorte = rng(202);
  const W = (u, v) => ({ x: BX + u, z: BZ + v });
  const pecas = [], pedras = [];
  const COR_PEDRA = [[R.noitePedra, R.rochedo], [R.rochedo, R.rochedoClaro], [R.noiteChao, R.rochedoSombra], [R.noiteMusgo, R.musgoPedra]];
  const COR_COGU = [[R.rosto, R.palha], [R.brilho, R.chapeu], [R.olho, R.lamela], [R.olho, R.pinta]], COR_COGU2 = [[R.rosto, R.palha], [R.lilas, R.palhaPonta], [R.olho, R.lamela], [R.olho, R.pinta]];
  // raiz que abraça o chão: desenho e apoio são o mesmo lombo (o sapo passa por cima, não por dentro)
  const sorteR = rng(77);   // sorteio só das raízes: não desloca as pedras e as árvores do sorteio principal
  const raizes = (x, z, n, r0, comp, alto) => { for (let k = 0; k < n; k++) {
    const { g, pontos } = raiz(x, z, k * 6.283 / n + sorteR() * 0.4, r0, comp, alto, alt, [R.noiteTronco, R.tronco], RG, (k % 2 ? 1 : -1) * 0.22); pecas.push(g);
    for (let q = 0; q < 9; q++) { const f = q / 8 * 2.7, i = Math.floor(f), u = f - i, A = pontos[i], B = pontos[i + 1], m = (c) => A[c] + (B[c] - A[c]) * u, w = m('w'), topo = m('y'), qd = topo - alt(m('x'), m('z')) + 0.1;
      col.adicionar({ x: m('x'), z: m('z'), r: Math.max(0.05, w - 0.2), base: topo - 0.8, topo, tipo: 'raiz', soApoio: true, perfil: { rt: 0.02, ro: w * 0.5, rb: w, qo: qd * 0.5, qb: qd } }); }
  } };

  // ── céu da noite: degradê pontilhado, estrelas presas ao céu e a lua ──
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(150, 16, 10), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { vida: { value: 0 } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }',
    fragmentShader: `
#include <hash_seguro>
varying vec3 vD; uniform float vida;
      float h(vec3 p){ return hs3(p); }
      void main(){ vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5;
        vec3 fundo = vec3(0.0), azul = vec3(0.114, 0.169, 0.325), roxo = vec3(0.494, 0.145, 0.325), lilas = vec3(0.514, 0.463, 0.612);
        float y = vD.y; vec3 c = y > 0.45 ? fundo : (y > 0.3 ? (xz ? azul : fundo) : (y > 0.14 ? azul : (y > 0.06 ? (xz ? azul : roxo) : (y > 0.0 ? roxo : (xz ? roxo : lilas)))));
        vec3 q = floor(vD * 90.0); float s = h(q);
        if (y > 0.12 && s > 0.985) c = s > 0.996 ? vec3(1.0, 0.945, 0.91) : vec3(0.761, 0.765, 0.78);
        vec3 lua = normalize(vec3(-0.5, 0.55, -0.66)); float dl = dot(vD, lua);
        if (dl > 0.9985) c = dl > 0.99925 || xz ? vec3(1.0, 0.945, 0.91) : vec3(1.0, 0.8, 0.667);
        else if (dl > 0.996 && xz) c = azul;
        if (vida > 0.5 && y > 0.2 && y < 0.5) { float a = sin(vD.x * 9.0 + vD.z * 4.0) * 0.5 + 0.5; if (a > 1.6 - vida && mod(p.x * 0.5 + p.y, 3.0) < 1.0) c = vec3(0.0, 0.894, 0.212); }
        gl_FragColor = vec4(c, 1.0); }`,
  }));
  ceu.frustumCulled = false; ceu.renderOrder = -1; cena.add(ceu);

  // ── chão: grade de 0,75 m pintada por inclinação, trilha de musgo do túnel à clareira e da clareira às árvores ──
  const PASSO = 0.75, QB = 16, BLOCO = PASSO * QB, NB = 18, FORA = 72, cabe = (x, z) => Math.hypot(x - BX, z - BZ) <= RAIO_MATA;   // em quadrados de 12 m; de longe a grade é mais larga (juntos.js)
  const trilhas = [[0, 30, 0, 3], ...ARVORES_B.map((a) => [0, 0, a.u * 0.82, a.v * 0.82])];
  const distTr = (u, v) => Math.min(...trilhas.map(([au, av, bu, bv]) => { const du = bu - au, dv = bv - av, L = du * du + dv * dv, t = Math.max(0, Math.min(1, ((u - au) * du + (v - av) * dv) / L)); return Math.hypot(u - au - du * t, v - av - dv * t); }));
  const doChao = (l) => { const pa = new Float32Array(l), g = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pa, 3)); return pintar(g, (t) => {
    const i = t * 9, ux = pa[i + 3] - pa[i], uy = pa[i + 4] - pa[i + 1], uz = pa[i + 5] - pa[i + 2], vx = pa[i + 6] - pa[i], vy = pa[i + 7] - pa[i + 1], vz = pa[i + 8] - pa[i + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    return Math.abs(ny / Math.hypot(nx, ny, nz)) < 0.7 ? [R.barrancoNoite, R.barranco] : [R.chao, R.chao];   // as cores do plano vêm do mapa pintado (chao.js)
  }, RG); };
  // cada ponto da grade é medido uma vez só (as três grades pedem os mesmos pontos, dezenas de vezes)
  const NG = NB * QB + 1, medido = new Float64Array(NG * NG).fill(NaN), noPonto = (x, z) => { const i = (x - BX + 38 + FORA) / PASSO, j = (z - BZ + 38 + FORA) / PASSO; if (i < 0 || j < 0 || i >= NG || j >= NG || i % 1 || j % 1) return alt(x, z); const k = j * NG + i; return Number.isNaN(medido[k]) ? (medido[k] = alt(x, z)) : medido[k]; };
  const perto = gradeLarga({ altura: noPonto, passo: PASSO, n: QB, pinta: doChao, vezes: [1], cabe }), larga = gradeLarga({ altura: noPonto, passo: PASSO, n: QB, pinta: doChao, cabe }), blocosChao = [];
  /** quadrado todo dentro da mata fechada, em cima do barranco: chão liso, sem trilha, basta a grade larga */
  const fechado = (u, v) => { if (Math.hypot(u + 6, v + 6) < 48) return false; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) if (naMata(u + i * 2, v + j * 2) < 4) return false; return true; };
  for (let k = 0; k < NB * NB; k++) { const x0 = BX - 38 - FORA + (k % NB) * BLOCO, z0 = BZ - 38 - FORA + Math.floor(k / NB) * BLOCO, g = (fechado(x0 - BX, z0 - BZ) ? larga : perto)(x0, z0, 0.06); if (g) blocosChao.push(comLonge(g, larga(x0, z0, 0.1), larga(x0, z0, 0.35))); }
  const dRio = (u, v) => Math.hypot(u - 0.8, v - Math.max(-27.4, Math.min(-4, v)));   // caminho da clareira ao riacho (só pintura: não muda o sorteio do mato)
  const dT = campo(BX - 38, BZ - 38, 76, (x, z) => distTr(x - BX, z - BZ));
  // a Mata em volta: o mapa cresce 64 m para cada lado, com o canto antigo no mesmo pixel. O meio da mata fechada, onde ninguém pisa, é só breu
  const MAIOR = 64, dF = campo(BX - 38 - MAIOR, BZ - 38 - MAIOR, 208, (x, z) => { const u = x - BX, v = z - BZ; return Math.hypot(u, v) < 24 ? 9 : doCaminho(u, v); });
  const chao = criarChao(BX - 38 - MAIOR, BZ - 38 - MAIOR, 208, (x, z, i, j) => { PINTURA.mata(x, z, i, j); const u = x - BX, v = z - BZ, r2 = u * u + v * v, d = r2 < 1444 ? Math.min(dT(x, z), dRio(u, v), dF(x, z) + 0.7) : dF(x, z) + 0.2; if (d < 1.8 && naMata(u, v) < 1.2) PINTURA.trilha(torta(d, x, z) * 0.95, i, j, true); }, MAIOR * 8);
  const recorte = criarRecorte(BX - 38 - MAIOR, BZ - 38 - MAIOR, 208); aoDesenhar(cena, (cam) => { if (!cam.isOrthographicCamera) { mata.atualizarVista(cam); recorte.atualizar(cam); } });

  // ── árvores gigantes: raízes, tronco grosso, orelhas-de-pau em espiral (degraus), copa larga onde se anda, ──
  // copa alta lá em cima, cipós pendurados. Tronco = 'arvore' (sobe com ventosa); copa = chão das casinhas
  const arv = {}, folhas = [];   // folhas: os trechos da mureta que se abrem quando a Copa Alta destranca (bosque-alto.js)
  for (const a of ARVORES_B) {
    const { x, z } = W(a.u, a.v), y = alt(x, z) - 0.2, topo = y + a.h, giro = sorte() * 6; arv[a.id] = { ...a, x, z, y, topo };
    pecas.push(P(new THREE.CylinderGeometry(a.r * 0.85, a.r * 1.3, a.h + 0.4, 9), mat4(x, y + a.h / 2, z, giro), R.noiteTronco, R.tronco));
    for (let k = 0; k < 6; k++) sorte();   // (mantém o sorteio das pedras)
    raizes(x, z, 6, a.r * 1.05, 2.0, 0.46); chao.folhas(x, z, a.r + 3.6, true); chao.contato(x, z, a.r * 1.25, 0.6);
    for (let k = 0; k < 3; k++) {   // anéis de musgo no tronco
      pecas.push(P(new THREE.CylinderGeometry(a.r * 0.92, a.r * 0.95, 0.25, 9), mat4(x, y + 2.5 + k * 2.6 + sorte(), z, sorte() * 6), R.noiteFolha, R.musgo));
    }
    // a copa onde se anda (disco folhoso) com tufos na beirada, e a copa alta lá em cima com galhos
    pecas.push(P(new THREE.CylinderGeometry(RC + 0.1, RC * 0.8, 0.55, 12), mat4(x, topo - 0.05, z), R.noiteCopa, R.copaViva));
    // a copa alta: galhos que saem da beirada e sobem até tufos grandes (o meio fica livre pro carteiro pousar)
    for (let k = 0; k < 4; k++) {
      const an = k * 1.571 + 0.4 + sorte() * 0.3, d0 = RC * 0.82, d = d0 + 0.8 + sorte() * 1.4, hy = topo + 5 + sorte() * 2.5;
      const L = Math.hypot(d - d0, hy - topo);
      pecas.push(P(new THREE.CylinderGeometry(0.1, 0.24, L, 5), mat4(x + Math.cos(an) * (d0 + d) / 2, (topo + hy) / 2, z + Math.sin(an) * (d0 + d) / 2, -an + Math.PI / 2, 1, 1, 1, 0, Math.atan2(d - d0, hy - topo)), R.noiteTronco, R.tronco));
      pecas.push(P(new THREE.IcosahedronGeometry(1.8 + sorte() * 0.8, 0), mat4(x + Math.cos(an) * d, hy, z + Math.sin(an) * d, sorte() * 6, 1, 0.65, 1), R.noiteCopa, R.copaViva));
    }
    pecas.push(P(new THREE.CylinderGeometry(a.r * 0.75, a.r * 0.9, 0.3, 9), mat4(x, topo + 0.12, z, sorte() * 6), R.noiteTronco, R.tronco));
    for (let k = 0; k < 7; k++) {   // cipós com frutinhas que brilham
      const an = k * 0.9 + sorte() * 0.5, cx = x + Math.cos(an) * (RC + 0.3), cz = z + Math.sin(an) * (RC + 0.3), L = 1.5 + sorte() * 3;
      pecas.push(P(new THREE.BoxGeometry(0.05, L, 0.05), mat4(cx, topo - 0.4 - L / 2, cz), R.noiteFolha, R.musgo));
      pecas.push(P(new THREE.IcosahedronGeometry(0.09, 0), mat4(cx, topo - 0.45 - L, cz), R.brilho, R.lanterna));
    }
    col.adicionar({ x, z, r: a.r * 0.95, base: y - 0.5, topo, tipo: 'arvore', casca: { n: 9, giro, y0: y - 0.2, y1: y + a.h + 0.2, r0: a.r * 1.3, r1: a.r * 0.85 } });
    col.adicionar({ x, z, r: RC, base: topo - 0.35, topo: topo + 0.22, tipo: 'copa', soApoio: true });
    arv[a.id].chao = topo + 0.22;
    // mureta de folhas na beirada da copa (não deixa o carteiro cair sem querer; só as pontes ficam abertas)
    const rumos = PONTES.filter((pp) => pp.includes(a.id)).map((pp) => { const o = ARVORES_B.find((q) => q.id === (pp[0] === a.id ? pp[1] : pp[0])); return Math.atan2(o.v - a.v, o.u - a.u); }), novos = PONTES_MATA.filter((pp) => pp.includes(a.id)).map((pp) => { const o = GIGANTES.find((q) => q.id === (pp[0] === a.id ? pp[1] : pp[0])); return Math.atan2(o.v - a.v, o.u - a.u); });
    const temEscada = ['mariposa', 'aranha', 'l4'].includes(a.id);
    if (temEscada) { const kTop = Math.floor((a.h - 1.0 - 1.3) / 1.25 - 1e-6); rumos.push(kTop * 1.15 + a.u); }   // abertura em cima da escadinha de orelhas-de-pau
    const tampa = { l: [], S: [] };
    for (let k = 0; k < 18; k++) {
      const an = k * 0.349; if (rumos.some((r) => Math.abs(Math.atan2(Math.sin(an - r), Math.cos(an - r))) < 0.42)) continue; if (novos.some((r) => Math.abs(Math.atan2(Math.sin(an - r), Math.cos(an - r))) < 0.42)) { sorte(); sorte(); continue; }   // a ponte para a Mata: abre sem mexer no sorteio
      const px = x + Math.cos(an) * (RC - 0.15), pz = z + Math.sin(an) * (RC - 0.15);
      const abre = a.id in ABRE && Math.abs(Math.atan2(Math.sin(an - ABRE[a.id]), Math.cos(an - ABRE[a.id]))) < 0.44;
      (abre ? tampa.l : pecas).push(P(new THREE.IcosahedronGeometry(0.66 + sorte() * 0.2, 0), mat4(px, topo + 0.75, pz, sorte() * 6, 1, 1.05, 1), R.noiteCopa, R.copaViva));
      const s = col.adicionar({ x: px, z: pz, r: 0.45, base: topo - 0.3, topo: topo + 1.55, tipo: 'mureta' }); if (abre) { s.y0 = s.base; s.y1 = s.topo; tampa.S.push(s); }
    }
    if (tampa.l.length) { tampa.m = new THREE.Mesh(juntar(tampa.l), mat); cena.add(tampa.m); folhas.push(tampa); }
    // orelhas-de-pau: escadinha em espiral no tronco (dá pra subir pulando, sem ventosa)
    if (temEscada) {
      for (let k = 0, hy = 1.3; hy < a.h - 1.0; k++, hy += 1.25) {
        const an = k * 1.15 + a.u, d = a.r * 0.95 + 0.42, px = x + Math.cos(an) * d, pz = z + Math.sin(an) * d;
        pecas.push(P(new THREE.CylinderGeometry(0.6, 0.38, 0.16, 7, 1, false, 0, Math.PI * 2), mat4(px, y + hy, pz, -an, 1, 1, 0.75), R.cogumelo, R.cogumelo));
        col.adicionar({ x: px, z: pz, r: 0.5, base: y + hy - 0.15, topo: y + hy + 0.08, tipo: 'orelha', soApoio: true });
      }
    }
  }
  // tronco oco da árvore anciã (porta escura na frente: lá dentro o coaxo dá eco)
  const anc = arv['anciã'], ocoAng = Math.atan2(-anc.u, -anc.v), oco = { x: anc.x + Math.sin(ocoAng) * (anc.r * 1.1), z: anc.z + Math.cos(ocoAng) * (anc.r * 1.1) };
  pecas.push(P(new THREE.CircleGeometry(0.75, 7), mat4(oco.x, anc.y + 0.95, oco.z, ocoAng, 1, 1.4, 1), R.preto));

  // ── pontes de galho entre as copas: tábuas num arco suave, com corrimão de cipó ──
  const pontes = [];
  for (const [ia, ib] of PONTES) {
    const A = arv[ia], B = arv[ib], dx = B.x - A.x, dz = B.z - A.z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, ry = Math.atan2(ux, uz);
    const x0 = A.x + ux * (RC - 0.5), z0 = A.z + uz * (RC - 0.5), comp = L - 2 * (RC - 0.5), n = Math.ceil(comp / 0.42);
    for (let k = 0; k <= n; k++) {
      const f = k / n, px = x0 + ux * comp * f, pz = z0 + uz * comp * f, topo = A.chao + (B.chao - A.chao) * f - 0.45 * Math.sin(Math.PI * f);
      pecas.push(P(new THREE.BoxGeometry(1.2, 0.1, 0.36), mat4(px, topo - 0.05, pz, ry + (sorte() - 0.5) * 0.08), R.noiteTronco, R.madeira));
      col.adicionar({ x: px, z: pz, r: 0.52, base: topo - 0.6, topo, tipo: 'ponte', soApoio: true });
      if (k % 2 === 0) for (const lado of [-1, 1]) pecas.push(P(new THREE.BoxGeometry(0.05, 0.05, comp / n * 2 + 0.05), mat4(px + uz * lado * 0.66, topo + 0.55, pz - ux * lado * 0.66, ry), R.noiteFolha, R.musgo));
      if (k % 4 === 0) for (const lado of [-1, 1]) pecas.push(P(new THREE.BoxGeometry(0.06, 0.6, 0.06), mat4(px + uz * lado * 0.66, topo + 0.25, pz - ux * lado * 0.66, ry), R.noiteTronco, R.tronco));
    }
    pontes.push({ a: ia, b: ib, meio: { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2, y: (A.chao + B.chao) / 2 - 0.45 } });
  }

  // ── casinhas nas copas: madeira, telhado de folha, janelinha acesa, caixa de correio ──
  const CASAS_B = [
    { id: 'mariposa', nome: 'VOVÓ MARIPOSA', arv: 'mariposa', ang: 2.4, telhado: R.lilas },
    { id: 'aranha', nome: 'DONA ARANHA', arv: 'aranha', ang: -0.6, telhado: R.petala },
    { id: 'preguica', nome: 'SEU PREGUIÇA', arv: 'preguica', ang: 0.9, telhado: R.copaViva },
  ];
  for (const c of CASAS_B) {
    const A = arv[c.arv], hx = A.x + Math.cos(c.ang) * 2.15, hz = A.z + Math.sin(c.ang) * 2.15, y = A.chao, fr = Math.atan2(A.x - hx, A.z - hz);
    if (c.id === 'preguica') {   // rede de dormir entre dois galhos (ele não liga para paredes)
      pecas.push(P(new THREE.BoxGeometry(0.12, 1.6, 0.12), mat4(hx - Math.cos(fr) * 0.9, y + 0.8, hz + Math.sin(fr) * 0.9), R.noiteTronco, R.tronco));
      pecas.push(P(new THREE.BoxGeometry(0.12, 1.6, 0.12), mat4(hx + Math.cos(fr) * 0.9, y + 0.8, hz - Math.sin(fr) * 0.9), R.noiteTronco, R.tronco));
      pecas.push(P(new THREE.SphereGeometry(0.95, 8, 3, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), mat4(hx, y + 1.2, hz, fr + Math.PI / 2, 1, 0.35, 0.45), R.flVermelha, R.caixa));
      col.adicionar({ x: hx, z: hz, r: 0.5, base: y, topo: y + 1.5, tipo: 'casa' });
    } else {
      pecas.push(P(new THREE.CylinderGeometry(0.85, 0.95, 1.5, 8), mat4(hx, y + 0.75, hz, fr), R.noiteTronco, R.madeira));
      pecas.push(P(new THREE.ConeGeometry(1.25, 1.3, 8), mat4(hx, y + 2.1, hz, fr + 0.2), c.telhado, c.telhado)); col.telhado(relevoDe(pecas.slice(-1)));
      pecas.push(P(new THREE.ConeGeometry(0.15, 0.5, 4), mat4(hx, y + 2.9, hz), R.noiteTronco, R.tronco));
      pecas.push(P(new THREE.CircleGeometry(0.35, 7), mat4(hx + Math.sin(fr) * 0.93, y + 0.62, hz + Math.cos(fr) * 0.93, fr, 1, 1.4, 1), R.preto));
      pecas.push(P(new THREE.BoxGeometry(0.34, 0.3, 0.05), mat4(hx + Math.sin(fr + 1.1) * 0.9, y + 1.0, hz + Math.cos(fr + 1.1) * 0.9, fr + 1.1), R.lanterna, R.lanterna));
      col.adicionar({ x: hx, z: hz, r: 0.92, base: y, topo: y + 1.7, tipo: 'casa' }); col.adicionar({ x: hx, z: hz, r: 0.4, base: y + 1.6, topo: y + 2.2, tipo: 'miolo' });
    }
    const ca = c.ang - 1.25, cx = A.x + Math.cos(ca) * 1.9, cz = A.z + Math.sin(ca) * 1.9;
    pecas.push(P(new THREE.BoxGeometry(0.1, 0.9, 0.1), mat4(cx, y + 0.45, cz), R.noiteTronco, R.madeira));
    pecas.push(P(new THREE.BoxGeometry(0.42, 0.34, 0.56), mat4(cx, y + 1.05, cz, fr), R.caixa, R.caixa));
    { const por = (g, m, s, v) => pecas.push(P(g, m, s, v)); EN.caixaDeCorreio(EN.local(por, cx, y + 1.05, cz, fr), 0.42, 0.34, 0.56, R.noiteTronco, R.madeira);
      const q = EN.local(por, cx, y, cz, fr); for (const s of [-1, 1]) q(new THREE.BoxGeometry(0.05, 0.05, 0.28), mat4(0, 0.78, s * 0.13, 0, 1, 1, 1, s * -0.75), R.noiteTronco, R.tronco);
      for (let k = 0; k < 3; k++) q(new THREE.SphereGeometry(0.05 + k * 0.012, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat4(Math.sin(k * 2.2) * 0.12, 0.05 + k * 0.03, Math.cos(k * 2.2) * 0.12), R.chapeuNoite, R.flRosa); }   // cogumelinhos no pé
    const bandeira = new THREE.Mesh(P(new THREE.BoxGeometry(0.04, 0.3, 0.16), mat4(0, 0.15, 0.08), R.bandeira, R.bandeira), mat);
    bandeira.position.set(cx + Math.cos(fr) * 0.23, y + 1.0, cz - Math.sin(fr) * 0.23); bandeira.rotation.set(Math.PI / 2, fr, 0); cena.add(bandeira);
    col.adicionar({ x: cx, z: cz, r: 0.3, base: y, topo: y + 1.2, tipo: 'caixa' });
    Object.assign(c, { caixa: { x: cx, y, z: cz }, casa: { x: hx, z: hz, y }, bandeira, entregue: false });
  }

  // ── lanternas no alto: poste com um pote grande em cima (pote.js) ──
  const potes = criarPotes(cena, LANTERNAS.length + 60);
  const lanternas = LANTERNAS.map((id, i) => {
    const A = arv[id], an = i * 1.9 + 0.5, x = A.x + Math.cos(an) * 1.7, z = A.z + Math.sin(an) * 1.7, y = A.chao;
    pecas.push(P(new THREE.BoxGeometry(0.14, 1.5, 0.14), mat4(x, y + 0.75, z), R.noiteTronco, R.madeira));
    pecas.push(P(new THREE.CylinderGeometry(0.34, 0.24, 0.1, 8), mat4(x, y + 1.5, z), R.noiteTronco, R.madeira));
    const L = { id, i, x, y: y + 1.92, z, acesa: false }; potes.por({ x, y: y + 1.92, z, r: 0.35, ry: i * 0.9, fonte: () => L.acesa });
    { const q = EN.local((g, m, s, v) => pecas.push(P(g, m, s, v)), x, y, z, 0); for (let k = 0; k < 4; k++) q(new THREE.BoxGeometry(0.06, 0.06, 0.3), mat4(Math.sin(k * 1.571) * 0.13, 1.36, Math.cos(k * 1.571) * 0.13, k * 1.571, 1, 1, 1, -0.7), R.noiteTronco, R.tronco); q(new THREE.BoxGeometry(0.2, 0.08, 0.2), mat4(0, 0.5, 0), R.noitePedra, R.pedra); EN.pe(q, 0.15, i, false); }
    col.adicionar({ x, z, r: 0.22, base: y, topo: y + 1.6, tipo: 'cerca' });
    return L;
  });

  // ── a Grande Lanterna da clareira: toco enorme com um pote do tamanho de uma casa ──
  const g0 = W(0, -1.5), gy = alt(g0.x, g0.z);
  pecas.push(P(new THREE.CylinderGeometry(2.2, 2.6, 1.6, 10), mat4(g0.x, gy + 0.6, g0.z), R.noiteTronco, R.tronco));
  pecas.push(P(new THREE.CylinderGeometry(2.15, 2.15, 0.05, 10), mat4(g0.x, gy + 1.42, g0.z), R.noiteTronco, R.madeira));
  raizes(g0.x, g0.z, 7, 2.35, 1.7, 0.5); chao.contato(g0.x, g0.z, 2.6, 0.6);
  col.adicionar({ x: g0.x, z: g0.z, r: 2.35, base: gy - 0.5, topo: gy + 1.45, tipo: 'pedra' });
  col.adicionar({ x: g0.x, z: g0.z, r: 1.0, base: gy + 1.4, topo: gy + 3.6, tipo: 'pedra' });
  const grande = { x: g0.x, z: g0.z, y: gy + 2.5, acesa: false };
  potes.por({ x: g0.x, y: gy + 1.45 + 1.22, z: g0.z, r: 1.14, ry: 0.4, fonte: () => grande.acesa });

  // ── o túnel do tronco (saída para o vale): tronco oco enorme deitado no barranco ──
  const t0 = W(0, 31.5), ty = alt(t0.x, t0.z);
  pecas.push(P(new THREE.CylinderGeometry(2.0, 2.1, 7, 10, 1, true), mat4(t0.x, ty + 1.0, t0.z + 1.5, 0, 1, 1, 1, Math.PI / 2), R.noiteTronco, R.tronco));
  pecas.push(P(new THREE.CircleGeometry(1.75, 10), mat4(t0.x, ty + 1.0, t0.z + 1.2), R.preto));
  pecas.push(P(new THREE.TorusGeometry(1.95, 0.22, 4, 10), mat4(t0.x, ty + 1.0, t0.z - 2.0), R.noiteFolha, R.musgo));
  for (const dz of [0.3, 2.7]) for (const s of [-1, 1]) col.adicionar({ x: t0.x + s * 2.0, z: t0.z + dz, r: 0.5, base: ty - 1, topo: ty + 3.2, tipo: 'tronco' });
  col.adicionar({ x: t0.x, z: t0.z + 5.0, r: 2.2, base: ty - 1, topo: ty + 3.2, tipo: 'tronco' });
  const saida = { x: t0.x, z: t0.z - 2.6 }, entrada = { x: t0.x, z: t0.z - 6.5, rumo: Math.PI };

  // ── esconderijos dos enxames ──
  const enx = ENXAMES.map((e) => { const p = W(e.u, e.v); return { ...e, ...p, y: alt(p.x, p.z), estado: 'escondido', fase: sorte() * 6 }; });
  {
    const T = enx[0];   // tronco caído oco
    pecas.push(P(new THREE.CylinderGeometry(0.75, 0.8, 4, 8, 1, true), mat4(T.x, T.y + 0.55, T.z, 0.6, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.tronco));
    pecas.push(P(new THREE.CircleGeometry(0.62, 8), mat4(T.x + Math.cos(0.6) * 1.95, T.y + 0.55, T.z - Math.sin(0.6) * 1.95, 0.6 + Math.PI / 2), R.preto));
    for (let k = -1; k <= 1; k += 2) col.adicionar({ x: T.x + Math.cos(0.6) * k * 1.2, z: T.z - Math.sin(0.6) * k * 1.2, r: 0.75, base: T.y - 0.3, topo: T.y + 1.25, tipo: 'tronco' });
    T.y += 0.55; T.x += Math.cos(0.6) * 1.6; T.z -= Math.sin(0.6) * 1.6;
  }
  {
    const S = enx[1];   // samambaias gigantes
    for (let k = 0; k < 14; k++) { const an = k * 0.45, d = 0.3 + (k % 3) * 0.35; pecas.push(P(new THREE.ConeGeometry(0.32, 2.1, 3), mat4(S.x + Math.cos(an) * d, S.y + 0.6, S.z + Math.sin(an) * d, -an, 1, 1, 0.3, 0, 1.05), R.noiteFolha, R.musgo)); }
    S.y += 0.4;
  }
  {
    const C = enx[2];   // roda de cogumelos que brilham
    for (let k = 0; k < 9; k++) { const an = k * 0.7, d = 1.4 + (k % 2) * 0.3, e = 0.5 + (k % 3) * 0.25, px = C.x + Math.cos(an) * d, pz = C.z + Math.sin(an) * d, py = alt(px, pz);
      pecas.push(cogumelo(e * 1.05, 700 + k, k % 3 ? COR_COGU : COR_COGU2, mat4(px, py - 0.02, pz, an), RG, { forma: k % 3, pintas: 5, lados: 8 })); chao.contato(px, pz, 0.08, 0.25); }
    C.y += 0.3;
  }
  {
    const F = enx[3];   // moita de flores fechadas
    for (let k = 0; k < 7; k++) pecas.push(P(new THREE.IcosahedronGeometry(0.55 + sorte() * 0.2, 0), mat4(F.x + (sorte() - 0.5) * 1.4, F.y + 0.4 + sorte() * 0.3, F.z + (sorte() - 0.5) * 1.4, sorte() * 6, 1, 0.75), R.noiteFolha, R.musgo));
    for (let k = 0; k < 10; k++) pecas.push(P(new THREE.ConeGeometry(0.1, 0.28, 5), mat4(F.x + (sorte() - 0.5) * 1.8, F.y + 0.9 + sorte() * 0.2, F.z + (sorte() - 0.5) * 1.8, 0, 1, 1, 1, Math.PI), R.lilas, R.petala));
    col.adicionar({ x: F.x, z: F.z, r: 1.0, base: F.y - 0.3, topo: F.y + 0.95, tipo: 'moita' });
    F.y += 1.0;
  }
  {
    const S = enx[4];   // pedras empilhadas (precisa do mega pulo ou de subir pela pedra menor do lado)
    const pedra = (dx, dz, r, base, h) => { pecas.push(P(new THREE.CylinderGeometry(r * 0.85, r, h, 7), mat4(S.x + dx, base + h / 2, S.z + dz, sorte() * 6), R.noitePedra, R.pedra)); col.adicionar({ x: S.x + dx, z: S.z + dz, r: r * 0.95, base: base - 0.3, topo: base + h, tipo: 'pedra' }); return base + h; };
    const t1 = pedra(0, 0, 1.4, S.y - 0.2, 1.3), t2 = pedra(0.2, 0.1, 1.0, t1 - 0.05, 1.0), t3 = pedra(-0.1, 0.1, 0.7, t2 - 0.05, 0.9);
    pedra(2.3, 0.4, 0.75, S.y - 0.2, 1.0);
    S.y = t3 + 0.5;
  }

  // ── coral dos cogumelos (cada um canta uma nota quando ouve o coaxo; do menor pro maior abre o baú do toco) ──
  const coral = CORAL.map((c, i) => {
    const p = W(c.u, c.v), y = alt(p.x, p.z), e = c.e;
    const g = cogumelo(e, 800 + i, [[R.rosto, R.palha], [R.brilho, R.brilho], [R.lilas, R.lamela], [R.olho, R.olho]], null, RG, { lados: 9, pintas: 7, cabo: [0.23, 0.15], perfil: [[0.62, 0.9], [0.52, 1.1], [0.27, 1.27], [0, 1.33]], tamPinta: 1.7 });
    const m = new THREE.Mesh(g, mat); m.position.set(p.x, y, p.z); cena.add(m);
    col.adicionar({ x: p.x, z: p.z, r: 0.25 * e, base: y, topo: y + 1.0 * e, tipo: 'cogumelo' });
    return { ...c, i, x: p.x, z: p.z, y: y + 1.1 * e, m, pulso: 0 };
  });
  const bau = (() => {   // baú escondido atrás do toco da Grande Lanterna (aparece quando o coral canta certo)
    const p = W(0, -4.6), y = alt(p.x, p.z);
    const g = juntar([P(new THREE.BoxGeometry(0.8, 0.5, 0.55), mat4(0, 0.25, 0), R.caixa, R.caixa), P(new THREE.CylinderGeometry(0.28, 0.28, 0.8, 6, 1, false, 0, Math.PI), mat4(0, 0.5, 0, 0, 1, 1, 1, 0, Math.PI / 2), R.caixa, R.caixa), P(new THREE.BoxGeometry(0.14, 0.18, 0.06), mat4(0, 0.45, 0.29), R.bandeira, R.bandeira)]);
    const m = new THREE.Mesh(g, mat); m.position.set(p.x, y, p.z); m.visible = false; cena.add(m);
    return { x: p.x, z: p.z, y, m, aberto: false };
  })();

  // ── bolotas de ouro (10): no alto das copas, no meio das pontes, atrás de raízes, em cima das pedras ──
  const bolotas = [];
  const bolota = (x, y, z) => bolotas.push({ x, y, z, pega: false });
  bolota(arv.mariposa.x - 1.2, arv.mariposa.chao + 0.4, arv.mariposa.z + 1.6);
  bolota(arv.l2.x + 1.4, arv.l2.chao + 0.4, arv.l2.z - 1.2);
  bolota(arv['anciã'].x, arv['anciã'].chao + 0.4, arv['anciã'].z - 2.4);
  for (const pt of [pontes[1], pontes[4]]) bolota(pt.meio.x, pt.meio.y + 0.4, pt.meio.z);
  { const A = arv.aranha, an = 2.6; bolota(A.x + Math.cos(an) * 2.3, A.y + 0.55, A.z + Math.sin(an) * 2.3); }
  { const A = arv.l1, an = -0.4; bolota(A.x + Math.cos(an) * 2.4, A.y + 0.55, A.z + Math.sin(an) * 2.4); }
  bolota(enx[4].x, enx[4].y - 0.1, enx[4].z + 0.25);
  bolota(oco.x, anc.y + 0.6, oco.z);
  { const p = W(-27, -4); bolota(p.x, alt(p.x, p.z) + 0.4, p.z); }
  const gBol = juntar([P(new THREE.SphereGeometry(0.16, 6, 4), mat4(0, 0, 0, 0, 1, 1.2, 1), R.bandeira, R.bandeira), P(new THREE.SphereGeometry(0.17, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat4(0, 0.06, 0), R.madeira, R.madeira), P(new THREE.BoxGeometry(0.03, 0.1, 0.03), mat4(0, 0.2, 0), R.noiteTronco, R.tronco)]);
  const mBol = new THREE.InstancedMesh(gBol, mat, bolotas.length); mBol.frustumCulled = false; cena.add(mBol);

  // ── teias-trampolim da Dona Aranha (quicam como os cogumelos do vale) ──
  const teias = [];
  for (const [u, v] of [[6, -10], [14, -8], [-10, -13]]) {
    const p = W(u, v), y = alt(p.x, p.z), topo = y + 0.9;
    const fios = []; for (let k = 0; k < 6; k++) fios.push(P(new THREE.BoxGeometry(2.2, 0.02, 0.03), mat4(0, 0, 0, k * 0.524), R.teia, R.teia));
    for (const rr of [0.4, 0.75, 1.05]) fios.push(P(new THREE.TorusGeometry(rr, 0.015, 3, 8), mat4(0, 0, 0, 0, 1, 1, 1, Math.PI / 2), R.teia, R.teia));
    for (let k = 0; k < 4; k++) fios.push(P(new THREE.BoxGeometry(0.06, 1.0, 0.06), mat4(Math.cos(k * 1.57 + 0.78) * 1.1, -0.45, Math.sin(k * 1.57 + 0.78) * 1.1), R.noiteTronco, R.tronco));
    const m = new THREE.Mesh(juntar(fios), mat); m.position.set(p.x, topo, p.z); cena.add(m);
    teias.push({ x: p.x, z: p.z, topo, r: 1.05, malha: m, mola: 0 });
  }

  // ── chão vivo: samambaias, capim, florzinhas que brilham, cogumelinhos, troncos e pedras ──
  const livre = (x, z, f = 1.2) => { const u = x - BX, v = z - BZ; if (Math.hypot(u, v) > 30 || Math.hypot(u, v) < 3.4) return false; if (Math.hypot(u, v - 26) < 4) return false; return !col.todos.some((o) => !o.soApoio && Math.hypot(o.x - x, o.z - z) < o.r + f && o.base < alt(x, z) + 2); };
  for (let k = 0, n = 0; k < 400 && n < 16; k++) {   // pedras com musgo
    const x = BX - 30 + sorte() * 60, z = BZ - 30 + sorte() * 60; if (!livre(x, z, 1.5)) continue; n++;
    const e = 0.5 + sorte() * 0.7, y = alt(x, z);
    const g = pedraFacetada(e, e * 0.75, 2000 + n, COR_PEDRA, mat4(x, y, z, sorte() * 6), RG); pecas.push(g); pedras.push({ x, z, e }); chao.contato(x, z, e * 0.95, 0.35);
    col.adicionar({ x, z, r: e * 0.85, base: y - 0.3, topo: y + e * 0.75, tipo: 'pedra', faces: g.userData.faces, rv: e * 1.1 });
  }
  for (let k = 0, n = 0; k < 300 && n < 6; k++) {   // troncos caídos com cogumelinhos
    const x = BX - 28 + sorte() * 56, z = BZ - 28 + sorte() * 56; if (!livre(x, z, 2.2)) continue; n++;
    const y = alt(x, z), ry = sorte() * 6;
    pecas.push(P(new THREE.CylinderGeometry(0.4, 0.45, 3.6, 7), mat4(x, y + 0.3, z, ry, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.tronco));
    for (let q = 0; q < 4; q++) { const d = -1.4 + q * 0.9; pecas.push(P(new THREE.SphereGeometry(0.13, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat4(x + Math.cos(ry) * d, y + 0.72, z - Math.sin(ry) * d, 0, 1, 0.6, 1), R.brilho, R.cogumelo)); }
    for (let q = -1; q <= 1; q++) col.adicionar({ x: x + Math.cos(ry) * q * 1.2, z: z - Math.sin(ry) * q * 1.2, r: 0.45, base: y - 0.2, topo: y + 0.72, tipo: 'tronco', perfil: { rt: 0.1, ro: 0.29, rb: 0.42, qo: 0.12, qb: 0.4 } });
  }
  const mata = criarMata({ cena, col, pecas, P, W, alt, chao, arv, potes, raizes, pontes, RG, COR_PEDRA, COR_COGU, COR_COGU2 }), MP = mata.plantas;
  const inst = (geo, n, tipo, longe, colocar, leve = null, daMata = []) => {   // daMata: as plantas de fora do miolo entram no mesmo desenho, depois das dele
    const m = new THREE.InstancedMesh(geo, materialMundo({ ...tipo, longe }), n + daMata.length), reg = new Float32Array(n + daMata.length).fill(4), d = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < n * 6 && k < n; i++) {
      const p = colocar(); if (!p) continue;
      d.position.set(p.x, alt(p.x, p.z) - 0.02, p.z); d.rotation.set(0, sorte() * 6.28, 0); d.scale.set(p.s ?? 1, (p.s ?? 1) * (p.h ?? 1), p.s ?? 1); d.updateMatrix();
      m.setMatrixAt(k++, d.matrix);
    }
    for (const p of daMata) { d.position.set(p.x, alt(p.x, p.z) - 0.02, p.z); d.rotation.set(0, p.ry, 0); d.scale.set(p.s, p.s * (p.h ?? 1), p.s); d.updateMatrix(); m.setMatrixAt(k++, d.matrix); }
    m.count = k; geo.deleteAttribute('aRegiao'); geo.setAttribute('aRegiao', new THREE.InstancedBufferAttribute(reg, 1));
    m.frustumCulled = false; cena.add(m); leve?.deleteAttribute('aRegiao'); recorte.plantar(m, longe, leve); return m;
  };
  const VENTO = { vento: true }, BROTA = { brota: true, vento: true };
  // o mato do bosque se junta nas pedras e em moitas; no meio delas o chão respira
  const moita = () => { const q = sorte(); let x, z, h = 0.7 + sorte() * 0.6; if (q < 0.2) { const p = pedras[Math.floor(sorte() * pedras.length)], a = sorte() * 6.28, d = p.e * 0.95 + sorte() * sorte() * 0.8; x = p.x + Math.cos(a) * d; z = p.z + Math.sin(a) * d; h += 0.4; return distTr(x - BX, z - BZ) > 0.9 ? { x, z, s: 0.7 + sorte() * 0.5, h } : null; }
    x = BX - 32 + sorte() * 64; z = BZ - 32 + sorte() * 64; return ruido(x * 0.3, z * 0.3 + 30) + (sorte() - 0.5) * 0.3 > 0.45 && livre(x, z, 0.3) && distTr(x - BX, z - BZ) > 0.95 ? { x, z, s: 0.6 + sorte() * 0.6, h } : null; };
  const ponto = (f = 0.6, s0 = 0.6, s1 = 1.2) => () => { const x = BX - 32 + sorte() * 64, z = BZ - 32 + sorte() * 64; return livre(x, z, f) && distTr(x - BX, z - BZ) > 0.9 ? { x, z, s: s0 + sorte() * (s1 - s0) } : null; };
  const samambaia = (longe = 0) => juntar(Array.from({ length: 6 }, (_, k) => P(longe ? new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0.55, 0, 0, -0.55, 0.15, 0, -0.55, -0.15, 0, 0.55, 0, 0.15, -0.55, 0, -0.15, -0.55, 0], 3)) : new THREE.ConeGeometry(0.16, 1.1, 3, 1, true), mat4(Math.cos(k * 1.05) * 0.25, 0.35, Math.sin(k * 1.05) * 0.25, -k * 1.05, 1, 1, 0.3, 0, 1.0), R.noiteFolha, R.musgo)));
  inst(samambaia(), 420, VENTO, 46, ponto(0.5, 0.6, 1.3), samambaia(1), MP.samambaia);
  const tufoB = [touceira, touceiraLonge].map((t) => t([[0.2, 0.05, 0.62, 0.045, 0.35], [2.2, 0.06, 0.44, 0.045, 0.6, 1], [4.2, 0.06, 0.55, 0.045, 0.45, 1]], [R.noiteFolha, R.capimPe], [R.capimMeio, R.capimPonta], [R.noiteMusgo, R.capimMeio]));
  inst(tufoB[0], 3800, VENTO, 36, moita, tufoB[1], MP.tufo);
  const florLuz = (cor, longe = 0) => juntar([P(new THREE.CylinderGeometry(0.02, 0.025, 0.5, 3, 1, true), mat4(0, 0.25, 0), R.noiteFolha, R.capimVivo),
    P(new THREE.ConeGeometry(0.09, 0.16, longe ? 3 : 5), mat4(0, 0.52, 0, 0, 1, 1, 1, Math.PI), cor, cor), ...(longe ? [] : [P(new THREE.IcosahedronGeometry(0.04, 0), mat4(0, 0.44, 0), R.lanterna, R.lanterna)])]);
  for (const [i, c] of [R.brilho, R.lilas, R.petala].entries()) inst(florLuz(c), 260, BROTA, 40, ponto(0.4, 0.7, 1.4), florLuz(c, 1), MP.flor[i]);
  // cogumelinhos em família: muitos filhotes, alguns do tamanho do sapo
  const cogumelinho = (k) => cogumelo(0.42, 900 + k, k ? COR_COGU2 : COR_COGU, null, null, { lados: 6, pintas: 3, forma: k }), cogumelonge = (k) => versaoLonge(cogumelinho(k), 0.13);
  let fam = null; const familia = () => { if (!fam || sorte() < 0.28) fam = ponto(0.5)(); if (!fam) return null; const a = sorte() * 6.28, d = sorte() * 0.7, x = fam.x + Math.cos(a) * d, z = fam.z + Math.sin(a) * d; return { x, z, s: 0.4 + Math.pow(sorte(), 3) * 1.7, h: 0.85 + sorte() * 0.4 }; };
  inst(cogumelinho(0), 380, {}, 44, familia, cogumelonge(0), MP.cogu[0]); inst(cogumelinho(1), 220, {}, 44, familia, cogumelonge(1), MP.cogu[1]);
  const folhaCaida = () => P(disco(0.12, 4), mat4(0, 0.03, 0, 0, 1.6, 1, 1, -Math.PI / 2), R.noiteCopa, R.copaViva);
  inst(folhaCaida(), 1400, {}, 30, () => { const a = ARVORES_B[Math.floor(sorte() * ARVORES_B.length)], an = sorte() * 6.28, r = a.r * 1.4 + Math.sqrt(sorte()) * 4, x = BX + a.u + Math.cos(an) * r, z = BZ + a.v + Math.sin(an) * r; return { x, z, s: 0.7 + sorte() * 0.8 }; }, null, MP.folha);

  // ── o riacho grande (caminho do Capítulo 3): água de nível fixo, pedras que fecham as duas pontas e o tronco amarrado na margem ──
  function criarRiacho() {
    const { nivel } = BOSQUE.riacho, s = rng(909), eixo = (u) => -29.4 + 0.45 * Math.sin(u * 0.22);
    const g = new THREE.PlaneGeometry(60, 8, 80, 12).rotateX(-Math.PI / 2), q = g.attributes.position, pf = new Float32Array(q.count);
    for (let i = 0; i < q.count; i++) { q.setZ(i, q.getZ(i) + eixo(q.getX(i))); pf[i] = nivel - alt(BX + q.getX(i), BZ + q.getZ(i)); }
    g.setAttribute('aProf', new THREE.BufferAttribute(pf, 1)); g.setAttribute('aVel', new THREE.BufferAttribute(new Float32Array(q.count), 1));
    const m = new THREE.Mesh(g, materialAgua({ rasa: 0.12 })); m.position.set(BX, nivel, BZ); m.renderOrder = 1; cena.add(m);
    for (const lado of [-1, 1]) for (let k = 0; k < 4; k++) {   // represa de pedras: a água passa, o carteiro não
      const u = lado * (15.4 + (k % 2) * 0.7), v = eixo(u) - 2.1 + k * 1.4, e = 1.05 + s() * 0.25, y = nivel - 0.9, p = pedraFacetada(e, 2.3 + s() * 0.4, 3000 + k + lado * 10, COR_PEDRA, mat4(BX + u, y, BZ + v, s() * 6), RG); pecas.push(p);
      col.adicionar({ x: BX + u, z: BZ + v, r: e * 0.95, base: y - 1, topo: y + 6, tipo: 'pedra' });
    }
    for (let k = 0; k < 26; k++) {   // taboas e pedrinhas na beira, menos onde se embarca
      const u = -14 + s() * 28, lado = k % 3 ? -1 : 1; let v = eixo(u) + lado * (1.75 + s() * 0.5); if (lado > 0 && Math.abs(u - 0.6) < 2.6) continue;
      const ingreme = () => Math.abs(alt(BX + u, BZ + v + lado * 0.3) - alt(BX + u, BZ + v - lado * 0.2)) > 0.3; for (let q = 0; q < 12 && ingreme(); q++) v -= lado * 0.1;   // no paredão, desce até o pé dele: nasce na beira da água
      const x = BX + u, z = BZ + v, y = alt(x, z), pe = (px, pz, r) => Math.min(alt(px, pz), alt(px + r, pz), alt(px - r, pz), alt(px, pz + r), alt(px, pz - r));
      if (k % 4 === 0) { pecas.push(pedraFacetada(0.3 + s() * 0.2, 0.3, 3100 + k, COR_PEDRA, mat4(x, pe(x, z, 0.3) - 0.02, z, s() * 6), RG)); continue; }
      for (let j = 0; j < 4; j++) { const a = j * 1.7 + k, h = 0.9 + s() * 0.7, bx = x + Math.cos(a) * 0.17, bz = z + Math.sin(a) * 0.17; const m = mat4(bx, pe(bx, bz, 0.06) - 0.04, bz, a, 1, 1, 1, 0.09); if (j < 2) taboaParada((g, q, c) => pecas.push(P(g, q, { [R.junco]: R.noiteFolha, [R.taboa]: R.noiteTronco }[c] ?? c, c)), m, h, { e: 0.8 }); else pecas.push(P(new THREE.CylinderGeometry(0.006, 0.03, h, 3), m.clone().multiply(mat4(0, h / 2, 0)), R.noiteFolha, R.junco)); }
    }
    { const x = BX + 2.7, z = BZ + eixo(2.7) + 2.6, y = alt(x, z);   // estaca com lampião e a plaquinha que aponta rio abaixo
      pecas.push(P(new THREE.CylinderGeometry(0.07, 0.1, 2, 6), mat4(x, y + 0.9, z), R.noiteTronco, R.madeira), P(new THREE.BoxGeometry(0.95, 0.3, 0.06), mat4(x + 0.35, y + 1.25, z + 0.09), R.madeira, R.palha), P(new THREE.ConeGeometry(0.21, 0.3, 4), mat4(x + 0.95, y + 1.25, z + 0.09, 0, 1, 1, 0.25, 0, -Math.PI / 2), R.madeira, R.palha));
      for (const d of [-0.05, 0.13, 0.31, 0.49]) pecas.push(P(new THREE.BoxGeometry(0.09, 0.09, 0.03), mat4(x + 0.1 + d, y + 1.25 + (d > 0.2 ? 0.03 : -0.02), z + 0.13), R.escuro, R.escuro));
      pecas.push(P(new THREE.CylinderGeometry(0.13, 0.15, 0.26, 6), mat4(x, y + 1.98, z), R.lanterna, R.lanterna), P(new THREE.ConeGeometry(0.22, 0.16, 6), mat4(x, y + 2.18, z), R.noiteTronco, R.caixa));
      col.adicionar({ x, z, r: 0.14, base: y - 1, topo: y + 1.9, tipo: 'cerca' }); }
    // o tronco: igual aos do Pântano (musgo, anel amarelo, broto), com três pontos de apoio
    const T = { bosque: true, u: 0, u0: 0, vv: 0, t: 0, m: new THREE.Mesh(juntar([
      P(new THREE.CylinderGeometry(0.44, 0.47, 2.7, 9, 1, true), mat4(0, -0.26, 0, 0, 1, 1, 1, Math.PI / 2), R.tronco, R.tronco), ...pontasDaTora(mat4(0, -0.26, 0, 0, 1, 1, 1, Math.PI / 2), 2.7, 0.44, 0.47, { lados: 9 }),
      P(new THREE.CylinderGeometry(0.5, 0.5, 0.17, 9), mat4(0, -0.26, 0.9, 0, 1, 1, 1, Math.PI / 2), R.lanterna, R.lanterna), P(new THREE.BoxGeometry(0.5, 0.05, 0.8), mat4(-0.05, 0.17, -0.55, 0.2), R.musgo, R.musgo),
      P(new THREE.CylinderGeometry(0.09, 0.13, 0.5, 5), mat4(0.45, 0.02, 0.5, 0, 1, 1, 1, 0, -0.9), R.tronco, R.tronco), P(new THREE.DodecahedronGeometry(0.17, 0), mat4(0.68, 0.18, 0.5, 1, 1, 0.8, 1), R.copaViva, R.copaViva)]), mat), pontos: [] };
    T.m.visible = false; T.m.rotation.order = 'YXZ'; T.m.frustumCulled = false; cena.add(T.m);
    for (const k of [-0.82, 0, 0.82]) T.pontos.push({ x: 0, z: 0, y: nivel + 0.2, r: 0.52, visivel: true, peso: 0, k, tronco: T, vx: 0, vz: 0 });
    const v0 = eixo(0) + 0.75; T.reiniciar = () => { T.u = 0; T.vv = 0; T.mover(0); };
    T.mover = (dt) => {
      T.t += dt; const ant = T.u; T.u = Math.min(11, T.u + T.vv * dt); const f = Math.min(1, T.u / 3), v = v0 + (eixo(T.u) - v0) * f * f * (3 - 2 * f), peso = Math.max(...T.pontos.map((l) => l.peso)), vel = dt > 0 ? (T.u - ant) / dt : 0; T.afunda = (T.afunda ?? 0) + (peso * 0.05 - (T.afunda ?? 0)) * (1 - Math.exp(-dt * 6));
      for (const l of T.pontos) { l.peso *= Math.exp(-dt * 3); const z = BZ + v; l.vz = dt > 0 && l.z ? (z - l.z) / dt : 0; l.x = BX + 0.6 + T.u + l.k; l.z = z; l.vx = vel; }
      T.m.position.set(BX + 0.6 + T.u, nivel + 0.02 - T.afunda + 0.012 * Math.sin(T.t * 1.7), BZ + v); T.m.rotation.set(0, Math.PI / 2, 0.02 * Math.sin(T.t * 1.2));
    };
    T.reiniciar();
    const superficie = (x, z) => { const u = x - BX, v = z - BZ; return Math.abs(noRiacho(u, v)) < BOSQUE.riacho.meia + BOSQUE.riacho.margem && Math.abs(u) < 17 ? nivel : mata.superficie(x, z); };
    return { tronco: T, vazio: mata.lirios, margem: { x: BX + 0.6, z: BZ + eixo(0) + 3.2, rumo: 0 }, get lirios() { return T.m.visible ? this.juntos ??= [...T.pontos, ...mata.lirios] : this.vazio; },
      agua: { superficie, profundidade: (x, z) => Math.max(0, superficie(x, z) - alt(x, z)), velocidade: (x, z) => (superficie(x, z) > -50 && Math.abs(x - BX) < 17 ? { x: 0.25, z: 0 } : { x: 0, z: 0 }), perturbar() {} } };
  }

  // a parede da bacia vira mata fechada: um anel de troncos enormes com copas escuras (o bosque parece não ter fim)
  const anel = [];
  for (let k = 0; k < 34; k++) {
    const an = k * 0.1848 + sorte() * 0.08, d = 33.5 + sorte() * 4, x = BX + Math.cos(an) * d, z = BZ + Math.sin(an) * d;
    if (Math.abs(Math.atan2(Math.sin(an - Math.PI / 2), Math.cos(an - Math.PI / 2))) < 0.14) continue;   // deixa o túnel à vista
    const y = alt(x, z) - 0.5, h = 13 + sorte() * 8, r = 0.9 + sorte() * 0.6;
    if (!mata.cabeTronco(x - BX, z - BZ, r)) { for (let q = 0; q < 16; q++) sorte(); continue; } anel.push([x - BX, z - BZ]);   // nas passagens e debaixo das pontes novas não nasce tronco (o sorteio segue igual)
    pecas.push(P(new THREE.CylinderGeometry(r * 0.7, r * 1.2, h, 7), mat4(x, y + h / 2, z, sorte() * 6), R.noiteTronco, R.tronco));
    for (let q = 0; q < 3; q++) pecas.push(P(new THREE.IcosahedronGeometry(2.6 + sorte() * 1.5, 0), mat4(x + (sorte() - 0.5) * 3, y + h + (sorte() - 0.3) * 2, z + (sorte() - 0.5) * 3, sorte() * 6, 1, 0.6, 1), R.noiteCopa, R.copaViva));
    col.adicionar({ x, z, r: r * 1.05, base: y - 1, topo: y + h, tipo: 'tronco' });
  }
  const riacho = criarRiacho();
  mata.montar(anel);
  const NIVEIS = [14, 28, 44];   // do alto das copas vê-se muito mais mapa: o detalhe de longe entra um pouco antes
  recorte.fechar(); const malhao = criarMalhao(cena, materialMundo({ chao: chao.uniformes }), quadrados([...blocosChao, ...pecas], BLOCO), { nivel: NIVEIS }); mata.esconder(malhao, recorte, (alto) => { NIVEIS[0] = alto ? 12 : 14; NIVEIS[1] = alto ? 23 : 28; NIVEIS[2] = alto ? 37 : 44; }); mata.vivos = criarVivosDaMata({ cena, col, mata, mat, alt, BX, BZ });

  // ── enxames (pontinhos de luz instanciados: 9 por enxame) ──
  const NV = 9, gV = P(new THREE.OctahedronGeometry(0.06, 0), mat4(), R.lanterna, R.lanterna);
  const mVag = new THREE.InstancedMesh(gV, mat, enx.length * NV); mVag.frustumCulled = false; cena.add(mVag);
  // vaga-lumes da festa (aparecem quando a Grande Lanterna acende)
  const NF = 90, mFesta = new THREE.InstancedMesh(gV, mat, NF); mFesta.frustumCulled = false; mFesta.visible = false; cena.add(mFesta);
  const festa = Array.from({ length: NF }, () => ({ u: (sorte() - 0.5) * 50, v: (sorte() - 0.5) * 50, h: 0.6 + sorte() * 9, f: sorte() * 6, r: 0.5 + sorte() * 2 }));

  // ── moradores do bosque (modelos em bichos.js: uma malha por morador) ──
  const npcs = {};
  const grupo = (bicho, x, y, z, ry = 0) => { const g = new THREE.Group(); g.add(bicho.mesh); g.position.set(x, y, z); g.rotation.y = ry; cena.add(g); bicho.posar({}); return { g, m: bicho.mesh, bicho, vida: BI.criarVida(), falando: false }; };
  // Luminho: o vaga-lume chefe (bumbum apagado no começo; acende junto com o bosque)
  {
    const p = W(2.6, 1.8), y = alt(p.x, p.z) + 1.4, o = grupo(BI.comNiveis((q) => VELHOS.luminho(q, 4)), p.x, y, p.z, Math.PI);
    npcs.luminho = { nome: 'LUMINHO', ...o, x: p.x, z: p.z, y0: y, H: 0.7 };
  }
  // Vovó Mariposa: na cadeira de balanço da varanda, xale rosa e óculos
  {
    const A = arv.mariposa, an = 2.4 + 1.3, x = A.x + Math.cos(an) * 1.6, z = A.z + Math.sin(an) * 1.6, y = A.chao, fr = Math.atan2(A.x - x, A.z - z) + Math.PI;
    const o = grupo(BI.comNiveis((q) => VELHOS.mariposa(q, 4)), x, y, z, fr);
    col.adicionar({ x, z, r: 0.45, base: y, topo: y + 1.4, tipo: 'casa' });
    npcs.mariposa = { nome: 'VOVÓ MARIPOSA', ...o, x, z, y0: y, H: 1.45 };
  }
  // Dona Aranha: redondinha, oito perninhas, tricotando
  {
    const A = arv.aranha, an = -0.6 - 1.6, x = A.x + Math.cos(an) * 1.7, z = A.z + Math.sin(an) * 1.7, y = A.chao, fr = Math.atan2(A.x - x, A.z - z) + Math.PI;
    const o = grupo(BI.comNiveis((q) => VELHOS.aranha(q, 4)), x, y, z, fr);
    col.adicionar({ x, z, r: 0.45, base: y, topo: y + 1.0, tipo: 'casa' });
    npcs.aranha = { nome: 'DONA ARANHA', ...o, x, z, y0: y, H: 1.0 };
  }
  // Seu Preguiça: pendurado de cabeça pra baixo num galho embaixo da copa (dá pra ver do chão e da copa)
  {
    const A = arv.preguica, an = 0.9 + 2.6, x = A.x + Math.cos(an) * (RC + 0.9), z = A.z + Math.sin(an) * (RC + 0.9), y = A.chao - 0.45;
    const galho = P(new THREE.CylinderGeometry(0.12, 0.16, RC + 1.4, 5), mat4((A.x + x) / 2 - A.x, 0, (A.z + z) / 2 - A.z, -an + Math.PI / 2, 1, 1, 1, 0, Math.PI / 2), R.noiteTronco, R.tronco);
    const mg = new THREE.Mesh(galho, mat); mg.position.set(A.x, y, A.z); cena.add(mg);
    const o = grupo(BI.comNiveis((q) => VELHOS.preguica(q, 4)), x, y, z, an + Math.PI / 2);
    npcs.preguica = { nome: 'SEU PREGUIÇA', ...o, x, z, y0: y, H: 0.2, pendurado: true };
  }

  // partículas e bichinhos do bosque
  const part = criarParticulas(cena, alt);
  const insetos = criarInsetos(cena, {
    area: { x0: BX - 28, w: 56, z0: BZ - 28, d: 56 }, semente: 77,
    tipos: {
      mariposa: { n: 14, fome: 12, cor: [R.nuvemViva, R.palha], vel: 1.1, alt: [0.8, 2.6], onde: (x, z) => Math.hypot(x - BX, z - BZ) < 27, nome: 'MARIPOSA' },
      besouro: { n: 10, fome: 18, cor: [R.lirio, R.escuro], vel: 0.6, alt: [0.05, 0.05], chao: true, onde: (x, z) => Math.hypot(x - BX, z - BZ) < 26, nome: 'BESOURO' },
    },
  });

  // ── atualização: lanternas, enxames, bolotas, cogumelos, moradores ──
  const d = new THREE.Object3D();
  const ev = [];
  let seguindo = null, ultimoCoral = [];
  function atualizar(t, dt, sapo) {
    ev.length = 0; potes.atualizar(dt);
    // enxames
    enx.forEach((e, ie) => {
      e.fase += dt;
      for (let k = 0; k < NV; k++) {
        const a = e.fase * (e.estado === 'seguindo' ? 2.2 : 0.7) + k * 0.698, rr = e.estado === 'seguindo' ? 0.55 + 0.15 * Math.sin(t * 3 + k) : 0.35;
        let x = e.x + Math.cos(a) * rr, z = e.z + Math.sin(a) * rr, y = e.y + 0.25 * Math.sin(t * 2.1 + k * 1.3);
        if (e.estado === 'escondido') { y = e.y - 0.15 + 0.12 * Math.sin(t * 1.3 + k); }
        let s = e.estado === 'escondido' ? (Math.sin(t * 1.7 + k * 2.1) > 0.55 ? 1 : 0.35) : 1;
        if (e.estado === 'entregue') { const L = lanternas[e.lanterna]; x = L.x + Math.cos(a * 1.5) * 0.18; z = L.z + Math.sin(a * 1.5) * 0.18; y = L.y + 0.1 * Math.sin(t * 3 + k); s = 0.6; }
        d.position.set(x, y, z); d.rotation.set(t * 2 + k, t * 3, 0); d.scale.setScalar(s + 1.1 * respostaAoCanto(x, y, z, t, k)); d.updateMatrix(); mVag.setMatrixAt(ie * NV + k, d.matrix);
      }
      if (e.estado === 'seguindo') {
        // segue o carteiro (até subindo a árvore), voando um pouco atrás e acima da cabeça
        const tx = sapo.x - Math.sin(sapo.rumo) * 0.6, tz = sapo.z - Math.cos(sapo.rumo) * 0.6, ty = sapo.y + 1.1;
        const k = 1 - Math.exp(-dt * 3); e.x += (tx - e.x) * k; e.z += (tz - e.z) * k; e.y += (ty - e.y) * k;
        if (Math.random() < dt * 8) part.emitir({ x: e.x + (Math.random() - 0.5) * 0.6, y: e.y, z: e.z + (Math.random() - 0.5) * 0.6, vy: -0.2, vida: 0.6, cores: [10, 9], tam: 1 });
        const L = lanternas.find((q) => !q.acesa && Math.hypot(q.x - sapo.x, q.z - sapo.z) < 2.6 && Math.abs(q.y - (sapo.y + 1)) < 2.2);
        if (L) { L.acesa = true; e.estado = 'entregue'; e.lanterna = L.i; seguindo = null; ev.push({ tipo: 'luz', i: L.i, n: lanternas.filter((q) => q.acesa).length }); }
      }
    });
    mVag.instanceMatrix.needsUpdate = true;
    for (const L of lanternas) if (L.acesa && Math.random() < dt * 2) part.emitir({ x: L.x + (Math.random() - 0.5) * 0.5, y: L.y + 0.2, z: L.z + (Math.random() - 0.5) * 0.5, vx: (Math.random() - 0.5) * 0.4, vy: 0.4, vz: (Math.random() - 0.5) * 0.4, vida: 1.6, cores: [10, 9, 10], tam: 1 });
    // bolotas
    bolotas.forEach((b, i) => {
      if (!b.pega && Math.hypot(b.x - sapo.x, b.z - sapo.z) < 0.75 && Math.abs(b.y - (sapo.y + 0.35)) < 0.8) { b.pega = true; ev.push({ tipo: 'bolota', n: bolotas.filter((q) => q.pega).length }); }
      d.position.set(b.x, b.y + Math.sin(t * 2 + i) * 0.06, b.z); d.rotation.set(0, t * 1.2 + i, 0); d.scale.setScalar(b.pega ? 0 : 1); d.updateMatrix(); mBol.setMatrixAt(i, d.matrix);
    });
    mBol.instanceMatrix.needsUpdate = true;
    // cogumelos do coral e teias
    for (const c of CASAS_B) { const a = c.entregue ? 0 : Math.PI / 2; c.bandeira.rotation.x += (a - c.bandeira.rotation.x) * (1 - Math.exp(-dt * 5)); }
    for (const c of coral) { c.pulso = Math.max(0, c.pulso - dt * 1.5); const k = 1 + c.pulso * 0.18; c.m.scale.set(k, 1 + c.pulso * 0.1, k); }
    for (const tq of teias) { tq.mola *= Math.exp(-dt * 6); tq.malha.scale.set(1, 1 - tq.mola * 0.6, 1); tq.malha.position.y = tq.topo - tq.mola * 0.25; }
    // festa
    if (mFesta.visible) { festa.forEach((f, i) => { d.position.set(BX + f.u + Math.sin(t * 0.4 + f.f) * f.r, alt(BX + f.u, BZ + f.v) + f.h + Math.sin(t * 1.1 + f.f) * 0.4, BZ + f.v + Math.cos(t * 0.33 + f.f) * f.r); { const p = d.position; d.scale.setScalar((Math.sin(t * 2 + f.f * 3) > -0.3 ? 1 : 0.3) + 1.3 * respostaAoCanto(p.x, p.y, p.z, t, i % 9)); } d.updateMatrix(); mFesta.setMatrixAt(i, d.matrix); }); mFesta.instanceMatrix.needsUpdate = true; }
    // moradores: respiram, piscam as asas, o Seu Preguiça balança devagarinho
    const N = npcs;
    { const fora = Math.hypot(sapo.x - BX, sapo.z - BZ) > 29; for (const id in N) { const n = N[id]; n.g.visible = !(fora && Math.hypot(n.x - sapo.x, n.z - sapo.z) > 30); } }   // de fora do miolo, os moradores antigos lá longe não pesam
    for (const id in N) {
      const n = N[id], yc = n.pendurado ? n.y0 - 1.1 : n.y0 + n.H * 0.75;
      if (Math.hypot(sapo.x - n.x, sapo.z - n.z) > 34) continue;   // longe: fica na última pose
      const V = n.vida.passo(dt, { frente: n.g.rotation.y, x: n.x, y: yc, z: n.z, sapo, falando: n.falando, alcance: 6, sono: id === 'preguica' ? (n.falando ? 0.45 : 0.8 + 0.08 * Math.sin(t * 0.4)) : 0 }), s = Math.sin, F = V.feliz;
      if (id === 'luminho') {
        n.g.position.y = n.y0 + s(t * 2.2) * 0.12 + V.pulo; n.g.rotation.y = Math.atan2(sapo.x - n.x, sapo.z - n.z) + F * s(t * 5) * 0.5;
        n.bicho.posar({ corpo: [0.06 + s(t * 2.2 + 1) * 0.05, 0, s(t * 1.3) * 0.06], cabeca: [V.pitch * 0.6 + V.aceno, V.cy * 0.6, s(t * 0.9) * 0.05 + V.cz], pisca: V.pisca, boca: V.boca, asaE: [0, 0, s(t * 38) * 0.45], asaD: [0, 0, -s(t * 38) * 0.45], bracoE: [V.bE - F * 2.2, 0, V.bE * -0.2], bracoD: [V.bD - F * 2.2, 0, 0] });
      } else if (id === 'mariposa') {
        const b = s(t * 1.2 * (1 + F * 0.4)) * (0.08 + F * 0.06), as = s(t * (1.5 + F * 6)) * (0.12 + F * 0.25);
        n.bicho.posar({ corpo: [b, 0, 0], cabeca: [V.pitch + V.aceno - b * 0.6, V.yaw + V.cy * 0.6, s(t * 0.7) * 0.04 + V.cz], pisca: V.pisca, boca: V.boca, asaE: [0, as, 0], asaD: [0, -as, 0], bracoE: [-F * 1.4 + s(t * 1.2) * 0.05, 0, 0], bracoD: [(V.bD + V.bE) * 0.7 - F * 1.4, 0, 0] });
      } else if (id === 'aranha') {
        const tr = (1 - F) * (V.conversa > 0.5 ? 0.4 : 1), a = s(t * 9) * 0.22 * tr;   // tricota; na conversa, mais devagar
        n.bicho.posar({ corpo: [0, 0, s(t * 1.7) * 0.03, Math.abs(s(t * 2.4)) * 0.02 + V.pulo, 1 + s(t * 2.4) * 0.02], cabeca: [V.pitch * 0.6 + V.aceno + 0.12 * tr * (1 - V.conversa), V.yaw + V.cy * 0.5, V.cz], pisca: V.pisca, boca: V.boca, bracoE: [a - F * 0.9, a * 0.6, 0], bracoD: [-a - F * 0.9, a * 0.6, 0], asaE: [s(t * 2.4) * 0.03, 0, F * s(t * 14) * 0.12], asaD: [-s(t * 2.4) * 0.03, 0, F * s(t * 14 + 2) * 0.12] });
      } else {
        // tudo dele é devagar: até a alegria
        const lento = 0.5 + F * 0.5; n.bicho.posar({ corpo: [s(t * 0.37) * 0.06, 0, s(t * 0.5 * (1 + F * 0.3)) * (0.12 + F * 0.12)], cabeca: [V.pitch * 0.5 + s(t * 0.6) * 0.05, V.yaw * 0.6, s(t * 0.3) * 0.08 * lento], pisca: V.pisca, boca: V.boca * 0.7 + (s(t * 0.23) > 0.94 ? 1 : 0), bracoD: [0, 0, F * (1.6 + s(t * 2) * 0.35)] });
      }
    }
    mata.vivos.passo(dt, t, sapo, part);
    part.atualizar(dt);
    insetos.atualizar(t, dt, sapo);
    return ev;
  }
  /** coaxo do carteiro: acorda um enxame perto, faz um cogumelo do coral cantar, o tronco oco responder */
  function cantar(sapo, raio) {
    const r = [];
    if (!seguindo) {
      const e = enx.find((q) => q.estado === 'escondido' && Math.hypot(q.x - sapo.x, q.z - sapo.z) < raio + 0.6 && Math.abs(q.y - sapo.y) < 3);
      if (e) { e.estado = 'seguindo'; seguindo = e; r.push({ tipo: 'enxame', e }); }
    } else if (enx.find((q) => q.estado === 'escondido' && Math.hypot(q.x - sapo.x, q.z - sapo.z) < raio + 0.6)) r.push({ tipo: 'umDeCada' });
    for (const c of coral) if (Math.hypot(c.x - sapo.x, c.z - sapo.z) < raio + 0.5) {
      c.pulso = 1; r.push({ tipo: 'nota', nota: c.nota });
      if (!bau.aberto) {
        ultimoCoral = [...ultimoCoral.filter((q) => performance.now() - q.t < 14000 && q.c !== c), { c, t: performance.now() }];
        const ordem = [...coral].sort((a, b) => a.e - b.e);
        if (ultimoCoral.length >= 4 && ultimoCoral.slice(-4).every((q, i) => q.c === ordem[i])) { bau.aberto = true; bau.m.visible = true; r.push({ tipo: 'bau' }); }
      }
    }
    if (Math.hypot(oco.x - sapo.x, oco.z - sapo.z) < 1.8) r.push({ tipo: 'oco' });
    return r;
  }
  function acenderGrande() { grande.acesa = true; mFesta.visible = true; }
  const estado = () => ({ luzes: lanternas.filter((l) => l.acesa).map((l) => l.i), enx: enx.map((e) => (e.estado === 'entregue' ? e.lanterna : -1)), bolotas: bolotas.map((b, i) => (b.pega ? i : -1)).filter((i) => i >= 0), cartas: CASAS_B.filter((c) => c.entregue).map((c) => c.id), grande: grande.acesa, bau: bau.aberto });
  function restaurar(s) {
    if (!s) return;
    (s.enx ?? []).forEach((li, i) => { if (li >= 0 && enx[i]) { enx[i].estado = 'entregue'; enx[i].lanterna = li; const L = lanternas[li]; L.acesa = true; } });
    for (const i of s.bolotas ?? []) if (bolotas[i]) bolotas[i].pega = true;
    for (const c of CASAS_B) if (s.cartas?.includes(c.id)) { c.entregue = true; c.bandeira.rotation.x = 0; }
    if (s.grande) acenderGrande();
    if (s.bau) { bau.aberto = true; bau.m.visible = true; }
  }
  enx.forEach((e) => { e.y0 = e.y; e.x0 = e.x; e.z0 = e.z; });
  return {
    cena, malhao, recorte, col, part, insetos, ceu, teias, riacho, folhas, arvores: arv, casas: CASAS_B, lanternas, grande, enxames: enx, coral, bau, bolotas, oco, npcs, entrada, saida, pontes, mata,
    atualizar, cantar, acenderGrande, estado, restaurar, get seguindo() { return seguindo; },
    soltarEnxame() { if (seguindo) { const e = seguindo; e.estado = 'escondido'; e.x = e.x0; e.z = e.z0; e.y = e.y0; seguindo = null; } },
    setVida(v) { ceu.material.uniforms.vida.value = v; },
  };
}
