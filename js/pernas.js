// Pernas novas do sapo (estilo picoCAD, referência: perereca-de-pernas-tigradas em cofre/Referências/Sapo): peças
// facetadas no lugar das pernas do modelo, que sumiam na grama e pareciam de aranha. Cada peça vai de um osso ao próximo e é reposta a cada quadro, então segue as
// animações do Duet (mesmos ossos). Verde por cima, laranja com listras pretas
// por dentro e por baixo (material 'Perna'); pés compridos com dedos laranja em leque, membrana e ventosas nas pontas.
import { facetas } from './liso.js';
import * as THREE from 'three';
import { materialSapo } from './material.js';

// vértices das pernas velhas (pelos ossos que mandam neles) somem da malha; ombro e quadril ficam no corpo
const SOME = /^(Front(UpLeg|LowLeg|Foot)|Back(Leg|UpLeg|LowLeg|Foot))[LR]$/;

// Volume de cada peça: raio (m) ao longo do osso, de 0 (junta de cima) a 1 (junta de baixo). Só o desenho: os ossos,
// o IK e os limites de junta (sapo.js) não sabem destes números.
// Traseira: coxa em fuso (grossa perto do quadril, afina até o joelho), canela com a batata da perna no terço de cima e
// tarso comprido até o alvo BackFoot. Dianteira: braço e antebraço cheios que afinam no punho, até FrontFoot. Terminar no
// osso do pé (e não no _end da canela) fecha a folga de até 2–3 cm que aparecia no chute e no pouso.
const PERFIL = {
  coxa: [[0, 0.076], [0.17, 0.086], [0.36, 0.089], [0.58, 0.082], [0.8, 0.069], [1, 0.054]],
  canela: [[0, 0.054], [0.16, 0.058], [0.34, 0.059], [0.54, 0.053], [0.76, 0.044], [1, 0.037]],
  tarso: [[0, 0.037], [0.2, 0.039], [0.55, 0.034], [0.85, 0.034], [1, 0.036]],
  braco: [[0, 0.056], [0.3, 0.06], [0.7, 0.051], [1, 0.044]],
  antebraco: [[0, 0.044], [0.3, 0.052], [0.65, 0.043], [1, 0.031]],
};
// Quanto de cada osso das patas fica: membros curtos de sapo, com os mesmos ossos, nomes, giros e animações. Coxa e canela quase iguais
// fecham em Z rente ao corpo; braço e antebraço deixam o cotovelo ao lado do peito
const CURTO = { BackUpLeg: 0.74, BackLowLeg: 0.68, BackLowLeg_end: 0.62, FrontLowLeg: 0.65, FrontLowLeg_end: 0.67 };
/** encurta as patas de um modelo recém-aberto (o lugar de descanso dos ossos e as animações que mexem nele). Uma vez só por modelo */
export function encurtarPatas(raiz, animacoes = []) {
  const k = (n) => CURTO[n.replace(/\.?[LR](?=_end$|$)/, '')];
  raiz.traverse((o) => { const f = o.isBone || /Leg/.test(o.name) ? k(o.name) : 0; if (f && !o.userData.curto) { o.position.multiplyScalar(f); o.userData.curto = true; } });
  for (const a of animacoes) if (!a.curto) { a.curto = true; for (const t of a.tracks) { const [n, prop] = t.name.split('.').length > 2 ? [t.name.slice(0, t.name.lastIndexOf('.')), t.name.slice(t.name.lastIndexOf('.') + 1)] : t.name.split('.'), f = prop === 'position' ? k(n) : 0; if (f) t.values = t.values.map((v) => v * f); } }
}
//   osso de partida, osso de chegada, perfil, lados
const SEGS = (l) => [
  [`BackLeg${l}`, `BackUpLeg${l}`, 'coxa', 9],
  [`BackUpLeg${l}`, `BackLowLeg${l}`, 'canela', 7],
  [`BackLowLeg${l}`, `BackFoot${l}`, 'tarso', 6],
  [`FrontUpLeg${l}`, `FrontLowLeg${l}`, 'braco', 6],
  [`FrontLowLeg${l}`, `FrontFoot${l}`, 'antebraco', 6],
];
// juntas: bolinha facetada em cada osso do meio, no raio das peças que se encontram ali (maior vira calombo)
const JUNTAS = (l) => [
  [`BackLeg${l}`, 0.075, `BackUpLeg${l}`],
  [`BackUpLeg${l}`, 0.054, `BackLowLeg${l}`],
  [`BackLowLeg${l}`, 0.037, `BackFoot${l}`],
  [`FrontUpLeg${l}`, 0.055, `FrontLowLeg${l}`],
  [`FrontLowLeg${l}`, 0.044, `FrontFoot${l}`],
];
// pés: 5 dedos atrás (o 4º é o maior, como nos sapos) e 4 na frente, do lado de dentro para o de fora: ângulo (rad) e
// comprimento (m). palma: comprimento e meia largura; r: grossura do dedo; disco: raio da almofada; teia: até onde vai
// a membrana (fração do dedo menor de cada par)
const PE_TRAS = { dedos: [[-0.8, 0.08], [-0.4, 0.112], [-0.03, 0.14], [0.32, 0.155], [0.72, 0.115]], palma: 0.066, larg: 0.036, r: 0.0145, disco: 0.027, teia: 0.62 };
const PE_FRENTE = { dedos: [[-0.9, 0.066], [-0.3, 0.088], [0.3, 0.096], [0.88, 0.075]], palma: 0.034, larg: 0.03, r: 0.0135, disco: 0.023, teia: 0.25 };

/** junta geometrias (só posição) numa só: o pé inteiro sai em 3 desenhos, não em 9 */
function juntar(gs) {
  const pos = []; for (const g of gs) { const n = g.index ? g.toNonIndexed() : g; pos.push(...n.attributes.position.array); }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
}
/** pé no espaço dele: +z para a ponta dos dedos, +x para fora, espelhado em y (virado de sola para cima é igual) */
function modelarPe(P, lado) {
  const dedos = [], discos = [], teia = [], pontas = [];
  // palma em cunha: estreita no tornozelo, larga na raiz dos dedos
  const palma = new THREE.CylinderGeometry(P.larg, P.larg * 0.72, P.palma * 1.25, 6, 1); palma.rotateX(Math.PI / 2); palma.scale(1, 0.42, 1); palma.translate(0, 0, P.palma * 0.45); dedos.push(palma);
  const N = P.dedos.length;
  P.dedos.forEach(([ang, c], i) => {
    const x0 = lado * (i / (N - 1) - 0.5) * 1.5 * P.larg, z0 = P.palma * (0.92 - 0.35 * Math.abs(i / (N - 1) - 0.5)), a = ang * lado, sx = Math.sin(a), cz = Math.cos(a);
    const g = new THREE.CylinderGeometry(P.r * 0.72, P.r * 1.15, c, 5, 1); g.rotateX(Math.PI / 2); g.translate(0, 0, c / 2); g.rotateY(a); g.translate(x0, 0, z0); dedos.push(g);
    const no = new THREE.OctahedronGeometry(P.r * 1.3, 0); no.translate(x0 + sx * c * 0.52, 0, z0 + cz * c * 0.52); dedos.push(no);   // nó do dedo
    const d = new THREE.IcosahedronGeometry(P.disco, 0); d.scale(1, 0.55, 1.1); d.rotateY(a); d.translate(x0 + sx * c, 0, z0 + cz * c); discos.push(d);
    pontas.push({ x0, z0, sx, cz, c });
  });
  // membrana: entre dedos vizinhos, com a borda cavada; dos dois lados (o material só desenha a frente das faces)
  for (let i = 0; i + 1 < N; i++) {
    const p = pontas[i], q = pontas[i + 1], t = P.teia * Math.min(p.c, q.c);
    const A = [p.x0, p.z0], B = [q.x0, q.z0], C = [p.x0 + p.sx * t, p.z0 + p.cz * t], D = [q.x0 + q.sx * t, q.z0 + q.cz * t];
    const M = [(A[0] + B[0]) / 2 * 0.35 + (C[0] + D[0]) / 2 * 0.65, (A[1] + B[1]) / 2 * 0.35 + (C[1] + D[1]) / 2 * 0.65];
    for (const [u, v, w] of [[A, C, M], [A, M, B], [B, M, D]]) for (const tri of [[u, v, w], [w, v, u]]) for (const k of tri) teia.push(k[0], 0, k[1]);
  }
  return { dedos: juntar(dedos), discos: juntar(discos), teia: new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(teia, 3)) };
}

/** a mão do "nananinanão", de palma para quem olha: três dedos dobrados lado a lado, polegar aberto e o indicador em pé na beirada do polegar
 *  (no meio do punho ele vira outro gesto). Mesmo espaço do pé: +z para a ponta do dedo; +y é o lado que se vê; +x * lado é o lado do polegar */
function modelarIndicador(lado) {
  const dedos = [], discos = [], teia = [], cil = (r0, r1, c, n = 7) => new THREE.CylinderGeometry(r1, r0, c, n, 1).rotateX(Math.PI / 2).translate(0, 0, c / 2), bola = (r, x, y, z, e = [1, 1, 1], d = 1) => new THREE.IcosahedronGeometry(r, d).scale(...e).translate(x * lado, y, z);
  dedos.push(bola(0.1, -0.012, 0, 0.075, [0.98, 0.42, 0.72]), cil(0.03, 0.05, 0.05));   // palma larga e pulso
  teia.push(bola(0.1, -0.03, 0.022, 0.088, [0.8, 0.4, 0.56]));   // a sombra entre os dedos dobrados
  for (const [x, alto, r] of [[0.004, 0.142, 0.021], [-0.045, 0.134, 0.0205], [-0.09, 0.118, 0.0185]]) {   // médio, anelar e mindinho: dobrados, com a ventosa na palma
    dedos.push(cil(r * 0.95, r, alto - 0.07).translate(x * lado, 0.052, 0.07), bola(r * 1.08, x, 0.046, alto)); discos.push(bola(r * 1.12, x, 0.062, 0.062, [1, 0.8, 0.9]));
  }
  dedos.push(cil(0.03, 0.026, 0.085).translate(0.06 * lado, 0.02, 0.085), bola(0.0285, 0.06, 0.02, 0.168), cil(0.026, 0.023, 0.05).translate(0.06 * lado, 0.02, 0.17)); discos.push(bola(0.037, 0.06, 0.022, 0.236, [1, 0.8, 1]));   // indicador
  dedos.push(bola(0.036, 0.055, 0.02, 0.05), cil(0.027, 0.022, 0.085).rotateY(1.05 * lado).translate(0.06 * lado, 0.024, 0.05)); discos.push(bola(0.03, 0.142, 0.026, 0.098, [1, 0.8, 1]));   // polegar aberto
  return { dedos: juntar(dedos), discos: juntar(discos), teia: juntar(teia) };
}

/** o punho fechado, no tamanho da mão aberta: quatro nós na frente, as ventosas dobradas para dentro e o polegar por cima. Mesmo espaço do pé */
function modelarPunho(lado) {
  const dedos = [], discos = [], teia = [], bola = (r, x, y, z, e = [1, 1, 1], d = 1) => new THREE.IcosahedronGeometry(r, d).scale(...e).translate(x * lado, y, z);
  dedos.push(bola(0.05, 0, 0, 0.05, [1.05, 0.8, 0.95]), new THREE.CylinderGeometry(0.036, 0.024, 0.05, 7, 1).rotateX(Math.PI / 2).translate(0, 0, 0.012));
  for (const [x, r] of [[0.036, 0.0185], [0.012, 0.0195], [-0.013, 0.019], [-0.036, 0.0165]]) { dedos.push(bola(r, x, 0.008, 0.09, [0.92, 1.25, 1])); discos.push(bola(r * 0.8, x, -0.032, 0.07)); }
  teia.push(bola(0.046, 0, 0.002, 0.066, [1.06, 0.74, 0.8]));   // a sombra entre os nós
  dedos.push(new THREE.CylinderGeometry(0.0125, 0.016, 0.06, 6, 1).rotateZ(Math.PI / 2).translate(0.03 * lado, 0.036, 0.072)); discos.push(bola(0.0165, -0.004, 0.038, 0.074));   // polegar
  return { dedos: juntar(dedos), discos: juntar(discos), teia: juntar(teia) };
}

/** a mão fechada em volta de um cabo: quatro dedos dão a volta nele, um acima do outro, e o polegar fecha pelo outro lado. Aqui +y é o sentido do cabo,
 *  que passa em z = CABO, e o pulso fica em 0,0,0 */
const CABO = 0.062;
function modelarPega(lado) {
  const dedos = [], discos = [], teia = [], bola = (r, x, y, z, e = [1, 1, 1], d = 0) => new THREE.IcosahedronGeometry(r, d).scale(...e).translate(x * lado, y, z), R0 = 0.039;
  const volta = (r, y, de, ate, n = 7) => { const c = new THREE.CatmullRomCurve3(Array.from({ length: n }, (_, i) => { const a = de + (ate - de) * i / (n - 1); return new THREE.Vector3(lado * Math.sin(a) * R0, y, CABO - Math.cos(a) * R0); })); return new THREE.TubeGeometry(c, 7, r, 5); };
  dedos.push(bola(0.045, 0.01, 0, 0.022, [0.85, 1.15, 0.72], 1), new THREE.CylinderGeometry(0.034, 0.026, 0.05, 7, 1).rotateX(Math.PI / 2).translate(0, 0, 0));   // costas da mão e pulso
  for (const [y, r, ate] of [[0.039, 0.0165, 4.0], [0.0125, 0.018, 4.25], [-0.0145, 0.0175, 4.15], [-0.039, 0.015, 3.85]]) { dedos.push(volta(r, y, 0.55, ate), bola(r * 1.16, Math.sin(1.45) * R0, y, CABO - Math.cos(1.45) * R0), bola(r * 1.1, Math.sin(2.75) * R0, y, CABO - Math.cos(2.75) * R0)); discos.push(bola(r * 1.25, Math.sin(ate) * R0 * 1.02, y, CABO - Math.cos(ate) * R0 * 1.02, [1, 0.9, 1])); }
  teia.push(bola(0.044, 0, 0, CABO - 0.004, [0.98, 1.05, 0.9]));   // a sombra entre os dedos
  dedos.push(volta(0.0165, 0.052, -0.5, -2.35, 6), bola(0.021, -0.026, 0.04, 0.026)); discos.push(bola(0.021, Math.sin(-2.45) * R0, 0.052, CABO - Math.cos(-2.45) * R0));   // polegar, por cima, fechando a volta
  return { dedos: juntar(dedos), discos: juntar(discos), teia: juntar(teia) };
}

export function montarPernas(cena, raiz, ossoPorNome) {
  // 1) tira os triângulos das pernas velhas
  raiz.traverse((o) => {
    if (!o.isSkinnedMesh || !o.geometry.index) return;
    const g = o.geometry, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, ossos = o.skeleton.bones;
    const some = new Uint8Array(si.count);
    for (let v = 0; v < si.count; v++) {
      let m = 0; for (let k = 1; k < 4; k++) if (sw.getComponent(v, k) > sw.getComponent(v, m)) m = k;
      some[v] = SOME.test(ossos[si.getComponent(v, m)]?.name ?? '') ? 1 : 0;
    }
    const idx = g.index?.array ?? Array.from({ length: g.attributes.position.count }, (_, i) => i), fica = [];
    for (let t = 0; t < idx.length; t += 3) if (!(some[idx[t]] || some[idx[t + 1]] || some[idx[t + 2]])) fica.push(idx[t], idx[t + 1], idx[t + 2]);
    if (fica.length !== idx.length) g.setIndex(fica);
  });

  let tam = 1; const mats = {}, mat = (n) => (mats[n] ??= materialSapo(n));
  const pecas = [], juntas = [];
  // as peças ficam num grupo que segue o corpo de cena em cena (pátio, bosque, casa, vale): o jogo leva só o corpo
  // com trocarCena/sala.add, e peças presas à cena do vale sumiam nas outras. A matriz do grupo anula a do pai, então
  // a matriz de cada peça continua em coordenadas de mundo. Camada 1 = entram na máscara da sombra, como o corpo.
  const grupo = new THREE.Group(); grupo.name = 'pernasSapo'; grupo.matrixAutoUpdate = false; cena.add(grupo);
  const peca = (geo, nome, dentro = null) => {
    const g = facetas(geo, 30); if (nome === 'Perna') { const p = g.attributes.position, d = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) d.set(dentro ? dentro(p.getX(i), p.getY(i), p.getZ(i)) : [-1, 0], i * 2); g.setAttribute('aDentro', new THREE.BufferAttribute(d, 2)); }   // [1 = face de dentro da coxa, qual das pernas]
    const m = { geo: g, nome, matrix: new THREE.Matrix4(), visible: true }; todas.push(m); lotes.clear(); return m;
  };
  // celular: eram 36 desenhos por quadro só de pernas e pés (e outros 36 na sombra). As peças da mesma cor viram UMA malha em que cada
  // peça é um "osso" com a matriz dela: 4 desenhos, com os mesmos vértices nos mesmos lugares. Peça escondida = osso de tamanho zero
  const todas = [], lotes = new Map(), NADA = new THREE.Matrix4().makeScale(0, 0, 0);
  function juntarLotes() {
    for (const m of [...grupo.children]) { m.removeFromParent(); m.geometry.dispose(); m.skeleton.dispose(); }
    for (const p of todas) (lotes.get(p.nome) ?? lotes.set(p.nome, { pecas: [], ossos: [] }).get(p.nome)).pecas.push(p);
    for (const [nome, l] of lotes) {
      const g = new THREE.BufferGeometry(), n = l.pecas.reduce((s, p) => s + p.geo.attributes.position.count, 0), pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), idx = [], si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); let o = 0;
      l.pecas.forEach((p, i) => { const a = p.geo.attributes, k = a.position.count; pos.set(a.position.array, o * 3); nor.set(a.aFaceta.array, o * 4); if (p.geo.index) for (const q of p.geo.index.array) idx.push(q + o); else for (let q = 0; q < k; q++) idx.push(q + o); for (let v = o; v < o + k; v++) { si[v * 4] = i; sw[v * 4] = 1; } o += k; const b = new THREE.Bone(); b.matrixWorld = new THREE.Matrix4(); l.ossos.push(b); });
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aFaceta', new THREE.BufferAttribute(nor, 4, true)); g.setIndex(idx); if (nome === 'Perna') g.setAttribute('aDentro', new THREE.BufferAttribute(Float32Array.from(l.pecas.flatMap((p) => [...p.geo.attributes.aDentro.array])), 2)); g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
      const m = l.malha = new THREE.SkinnedMesh(g, mat(nome)); m.name = 'pernas' + nome; m.bindMode = 'detached'; m.bind(new THREE.Skeleton(l.ossos, l.ossos.map(() => new THREE.Matrix4())), new THREE.Matrix4());
      m.boundingSphere = new THREE.Sphere(); m.matrixAutoUpdate = false; m.frustumCulled = false; m.userData.pernaSapo = true; m.layers.enable(1); grupo.add(m);
    }
  }
  /** as matrizes das peças vão para os ossos das malhas juntas */
  function levar() {
    if (!lotes.size) juntarLotes();
    for (const l of lotes.values()) { let ve = false; for (let i = 0; i < l.pecas.length; i++) { const p = l.pecas[i]; l.ossos[i].matrixWorld.copy(p.visible ? p.matrix : NADA); ve ||= p.visible; } l.malha.visible = ve; }
  }
  // peça de y = 0 a y = 1 (esticada no comprimento do osso a cada quadro), com o raio do perfil em cada anel
  const rolico = (perfil, lados) => {
    const g = new THREE.CylinderGeometry(1, 1, 1, lados, perfil.length - 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const [y, r] = perfil[Math.round((p.getY(i) + 0.5) * (perfil.length - 1))]; p.setXYZ(i, p.getX(i) * r, y, p.getZ(i) * r); }
    return g;
  };
  for (const l of ['L', 'R']) {
    for (const [a, b, perfil, lados] of SEGS(l)) {
      const A = ossoPorNome[a], B = ossoPorNome[b];
      if (A && B) { const lado = l === 'L' ? 1 : -1, coxa = perfil === 'coxa'; pecas.push({ A, B, coxa: coxa ? lado : 0, C: coxa ? ossoPorNome[`BackLowLeg${l}`] : null, m: peca(rolico(PERFIL[perfil], lados), 'Perna', coxa ? (x, y, z) => [(0.9 * x - 0.436 * lado * z) / (Math.hypot(x, z) || 1), lado] : null) }); }
    }
    for (const [o, r, prox] of JUNTAS(l)) {
      const O = ossoPorNome[o]; if (!O) continue;
      // orientada pela peça que sai dela: as facetas giram com a perna
      juntas.push({ O, P: ossoPorNome[prox], m: peca(new THREE.IcosahedronGeometry(r, /BackUpLeg|FrontLowLeg/.test(o) ? 1 : 0), 'Perna') });
    }
    for (const [pe, tor, modelo] of [[`BackFoot${l}`, `BackLowLeg${l}`, PE_TRAS], [`FrontFoot${l}`, `FrontLowLeg${l}`, PE_FRENTE]]) {
      const P = ossoPorNome[pe], T = ossoPorNome[tor];
      if (!P || !T) continue;
      const lado = l === 'L' ? 1 : -1, g = modelarPe(modelo, lado);
      pecas.push({ nome: pe.replace('Foot', ''), pe: P, tor: T, frente: pe.startsWith('Front'), lado, malhas: [peca(g.dedos, 'Dedos'), peca(g.teia, 'Teia'), peca(g.discos, 'Barra')] });
    }
  }

  const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _x = new THREE.Vector3(), _z = new THREE.Vector3(),
    _y = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), _s = new THREE.Vector3(), _cima = new THREE.Vector3(), _f = new THREE.Vector3(), _v = new THREE.Vector3(), _n = new THREE.Vector3();
  let fechadas = false, cabo = null; const _cc = new THREE.Vector3(); const _frente = new THREE.Vector3(), _qf = new THREE.Quaternion(); let direto = true;
  /** onde o osso está no mundo. O corpo inteiro acabou de ser refeito: basta ler (refazer a corrente de ossos, uma vez por osso, eram ~100 voltas por quadro) */
  const lugar = (o, v) => (direto ? v.setFromMatrixPosition(o.matrixWorld) : o.getWorldPosition(v));
  return {
    grupo,
    /** fecha a mão e deixa só o indicador em pé. Devolve { giro }: quanto o dedo tomba para os lados (rad), que quem chama balança */
    apontar(nome) {
      const p = pecas.find((q) => q.nome === nome), g = modelarIndicador(p.lado); for (const m of p.malhas) todas.splice(todas.indexOf(m), 1);
      p.malhas = [peca(g.dedos, 'Dedos'), peca(g.discos, 'Barra'), peca(g.teia, 'Teia')]; return (p.dedo = { giro: 0 });
    },
    /** fecha as duas mãos em punho, ou abre de novo. Os punhos nascem na primeira vez */
    punhos(sim) {
      if (sim === fechadas) return; fechadas = sim;
      for (const p of pecas) if (p.frente) { if (!p.punho) { const g = modelarPunho(p.lado); p.aberta = p.malhas; p.punho = [peca(g.dedos, 'Dedos'), peca(g.discos, 'Barra'), peca(g.teia, 'Teia')]; } for (const m of p.malhas) m.visible = false; p.malhas = sim ? p.punho : p.aberta; }
    },
    /** mãos num cabo. o: { cima: sentido do cabo no mundo, L e R: o ponto dele em cada mão, aperto: [L, R], 0 a 1 } ou null para abrir */
    get segurando() { return !!cabo; },
    segurar(o) {
      if (!o === !cabo) { cabo = o; return; } cabo = o;
      for (const p of pecas) if (p.frente && !p.dedo) { if (!p.pega) { const g = modelarPega(p.lado); p.solta = p.malhas; p.pega = [peca(g.dedos, 'Dedos'), peca(g.discos, 'Barra'), peca(g.teia, 'Teia')]; } if (o) p.solta = p.malhas; for (const m of p.malhas) m.visible = false; p.malhas = o ? p.pega : p.solta; }
    },
    /** livre: 0 = pé apoiado (deitado no chão), 1 = solto no ar ou na água (os dedos seguem a direção da perna) */
    /** grossura das pernas de um sapo que não é do tamanho do carteiro (o Deus Sapo) */
    tamanho(v) { tam = v; },
    atualizar(corpo, livreTodos = 0, visivel = true, piso = null, soltas = null, parede = null) {
      const pai = corpo.parent;
      if (pai && grupo.parent !== pai) pai.add(grupo);
      if (pai) { pai.updateWorldMatrix(true, false); grupo.matrix.copy(pai.matrixWorld).invert(); } else grupo.matrix.identity();
      grupo.matrixWorldNeedsUpdate = true;   // só a cena em si: mandar refazer tudo o que há no mapa, a cada quadro, custava caro no celular
      corpo.updateMatrixWorld(true); direto = corpo.visible;
      _cima.set(0, 1, 0).applyQuaternion(corpo.getWorldQuaternion(_q));
      const cimaCorpo = _cc.copy(_cima), frenteCorpo = _frente.set(0, 0, 1).applyQuaternion(corpo.getWorldQuaternion(_qf));
      // grudado na pedra: a sola deita na face dela e as mãos apontam para cima
      if (parede) { _cima.set(parede.nx, 0, parede.nz); frenteCorpo.set(0, 1, 0); }
      for (const p of pecas) {
        if (p.A) {
          lugar(p.A, _a); lugar(p.B, _b); _d.subVectors(_b, _a); const L = _d.length(); _d.normalize();
          _q.setFromUnitVectors(_y.set(0, 1, 0), _d);
          // a coxa sabe qual é a face de dentro: x vira para o corpo, e a dobra com a canela fica sempre do mesmo lado
          if (p.coxa) { lugar(p.C, _v).sub(_b).normalize(); (mats.Perna?.uniforms.abre.value ?? _v).setComponent(p.coxa > 0 ? 0 : 1, THREE.MathUtils.smoothstep(_v.dot(_d), -0.55, 0.25)); }   // joelho fechado = 0, abrindo = 1: o azul sai da dobra junto com a perna
          if (p.coxa) { _x.crossVectors(cimaCorpo, frenteCorpo).multiplyScalar(-p.coxa); _x.addScaledVector(_d, -_x.dot(_d)); if (_x.lengthSq() > 1e-4) { _x.normalize(); _m.makeBasis(_x, _d, _z.crossVectors(_x, _d)); _q.setFromRotationMatrix(_m); } }
          p.m.matrix.compose(_a, _q, _s.set(tam, L, tam)); p.m.visible = visivel;
          continue;
        }
        // pé apoiado: deitado, para onde a perna aponta (pé de trás) ou para a frente aberto para fora (mão);
        // solto: continua a linha da perna, dedos esticados. Gira em volta do eixo lateral do corpo, como um tornozelo
        const dela = parede?.patas?.[p.nome]; if (dela) _cima.copy(dela); else if (parede?.patas) _cima.copy(cimaCorpo);   // no tronco, cada pata deita no pedaço de casca embaixo dela
        const livre = Math.max(livreTodos, soltas?.[p.nome] ?? 0);   // andando, só a pata que está no arco solta os dedos
        lugar(p.pe, _a); lugar(p.tor, _b); _f.subVectors(_a, _b).normalize();
        if (p.frente) _z.copy(frenteCorpo).applyAxisAngle(_cima, -0.42 * p.lado); else if (parede) _z.set(-_cima.z * p.lado, dela ? 1.5 : 0.55, _cima.x * p.lado); else _z.copy(_f);
        // piso: altura do chão que se vê. O pé deita na inclinação do pedaço de chão embaixo DELE (não na do corpo)
        const cima = _n.copy(_cima);
        if (piso && livre < 0.99) {
          const zx = _z.x, zz = _z.z, L = Math.hypot(zx, zz) || 1, fx = zx / L, fz = zz / L, c = p.frente ? 0.1 : 0.2, h0 = piso(_a.x, _a.z), hf = piso(_a.x + fx * c, _a.z + fz * c), he = piso(_a.x + fx * c * 0.6 + fz * 0.07, _a.z + fz * c * 0.6 - fx * 0.07), hd = piso(_a.x + fx * c * 0.6 - fz * 0.07, _a.z + fz * c * 0.6 + fx * 0.07);
          // ladeira de verdade é reta; se o meio do pé não está na linha, é beirada: vale só a inclinação até o meio (os dedos passam dela)
          const hm = piso(_a.x + fx * c * 0.5, _a.z + fz * c * 0.5), reta = Math.abs(hm - (h0 + hf) / 2) < 0.025;
          const g = Math.max(-0.8, Math.min(0.8, reta ? (hf - h0) / c : (hm - h0) / c)), t = Math.abs(he - hd) > 0.11 ? 0 : (he - hd) / 0.14;
          _v.set(-g * fx - t * fz, 1, -g * fz + t * fx).normalize(); p.n = p.n ? p.n.lerp(_v, 0.4).normalize() : _v.clone(); cima.copy(p.n);
        } else p.n = null;
        _z.addScaledVector(cima, -_z.dot(cima)); if (_z.lengthSq() < 1e-8) _z.copy(frenteCorpo); _z.normalize();
        _z.lerp(_f, livre); if (_z.lengthSq() < 1e-6) _z.copy(_f); _z.normalize();
        _x.crossVectors(cima, frenteCorpo); _x.addScaledVector(_z, -_x.dot(_z)); if (_x.lengthSq() < 1e-6) _x.copy(cima); _x.normalize();
        _m.makeBasis(_x, _y.crossVectors(_z, _x), _z); _q.setFromRotationMatrix(_m);
        if (p.dedo) { _z.copy(_cima).applyAxisAngle(frenteCorpo, p.dedo.giro); _x.crossVectors(frenteCorpo, _z); _m.makeBasis(_x, frenteCorpo, _z); _q.setFromRotationMatrix(_m); }   // em pé, com a palma para quem olha
        if (cabo && p.malhas === p.pega) { const alvo = p.lado > 0 ? cabo.L : cabo.R, f = 1 + 0.07 * (1 - cabo.aperto[p.lado > 0 ? 0 : 1]); _y.copy(cabo.cima); _z.subVectors(alvo, _a); _z.addScaledVector(_y, -_z.dot(_y)).normalize(); _x.crossVectors(_y, _z); _m.makeBasis(_x, _y, _z); _q.setFromRotationMatrix(_m); _a.copy(alvo).addScaledVector(_z, -CABO * f); for (const m of p.malhas) { m.matrix.compose(_a, _q, _s.set(f, f, f)); m.visible = visivel; } continue; }
        _a.addScaledVector(cima, 0.011 * tam * (1 - livre));   // a sola encosta no chão, não o meio do pé
        for (const m of p.malhas) { m.matrix.compose(_a, _q, _s.set(tam, tam, tam)); m.visible = visivel; }
      }
      for (const j of juntas) {
        lugar(j.O, _a);
        _q.identity(); if (j.P) { lugar(j.P, _b); _d.subVectors(_b, _a); if (_d.lengthSq() > 1e-10) _q.setFromUnitVectors(_y.set(0, 1, 0), _d.normalize()); }
        j.m.matrix.compose(_a, _q, _s.set(tam, tam, tam)); j.m.visible = visivel;
      }
      levar(); grupo.updateMatrixWorld(true);
    },
  };
}
