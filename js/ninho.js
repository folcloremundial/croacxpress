// Capítulo 5: o Ninho das Nuvens. Aqui mora o que se mexe: o voo com a folha, os três ventos, a nuvem moldável, as nuvens que o sopro vira em ponte e
// o mar que devolve quem cai. As ilhas e as medidas do mapa estão em ninho-mapa.js. Mapa separado e leve; nada usa transparência: só pontilhado.
import { autorizarTeleporte, autorizarImpulso } from '../src/security/fisica.js';
import * as THREE from 'three';
import { NINHO } from './terreno.js';
import { materialMundo, R, uniformes } from './material.js';
import { peca, juntar, mat4 } from './geo.js';
import { criarColisao } from './colisao.js';
import { criarParticulas } from './particulas.js';
import { criarFolha } from './folha.js';
import { fita, malhaDeFitas, criarBrisa, helice as rosca } from './fitas.js';
import { criarGenteNinho } from './ninho-gente.js';
import { criarArremesso } from './serra-arremesso.js';
import { criarNuvensDoMar } from './ninho-nuvens.js';
import { criarVivos } from './ninho-vivos.js';
import { criarDeusSapo } from './deus-sapo.js';
import { ESTATUA } from './ninho-terras.js';
import { ILHAS, VENTOS, FITA, NUVEM, LAVADA, CAIXAS, PONTES, DESCE, rumoDe, montarMapa } from './ninho-mapa.js';

export { ILHAS, VENTOS, FITA, NUVEM, PONTES, DESCE };
const X0 = NINHO.x, Z0 = NINHO.z, MAR = NINHO.mar;
/** os números do voo, todos aqui para ajustar depois do teste no celular */
export const VOO = {
  cai: 1.0, murcha: 2.6,            // descida com a folha aberta e com ela murcha, sem fôlego (m/s)
  anda: 4.7, solto: 1.6,            // para a frente com o dedo todo para fora, e sem dedo
  vira: 2.7, pega: 2.4,             // quanto ele vira por segundo (rad) e com que pressa ganha velocidade
  folego: 6, volta: 34,             // fôlego gasto por segundo, e recuperado dentro do vento
  espera: 0.1,                      // segurar a seta este tanto abre a folha: um toque curto continua sendo só um toque
};
export const RESPIRO = { ciclo: 5, aviso: 0.7, sopra: 2.9 };   // o vento que respira: avisa, sopra e descansa
export const MOLDE = { dura: 20, afunda: 0.85, sobe: 1.15, meio: 0.8, quique: true };   // a nuvem moldável
export async function criarNinho() {
  const cena = new THREE.Scene(), mat = materialMundo(), col = criarColisao(), part = criarParticulas(cena, () => -99), eventos = [], REG = () => 4;
  // ── céu: azul fundo em cima, clareando até a linha das nuvens ──
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(150, 16, 10), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.9999; }',
    fragmentShader: `varying vec3 vD; void main(){ vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5, ral = mod(p.x, 2.0) < 0.5 && mod(p.y, 2.0) < 0.5; vec3 azul = vec3(0.161, 0.678, 1.0), branco = vec3(1.0, 0.945, 0.91), creme = vec3(1.0, 0.8, 0.667);
      float y = vD.y + 0.012 * sin(atan(vD.z, vD.x) * 9.0); gl_FragColor = vec4(y > 0.13 ? azul : y > 0.09 ? (ral ? branco : azul) : y > 0.055 ? (xz ? branco : azul) : y > 0.03 ? (ral ? azul : branco) : y > 0.005 ? (xz ? branco : creme) : branco, 1.0); }` }));
  ceu.frustumCulled = false; ceu.renderOrder = -1; cena.add(ceu);
  // ── mar de nuvens: uma malha só, ondulada, em dois tons ──
  // ela acompanha o sapo, de quadro em quadro da grade: as ondas ficam no lugar e o mar não acaba, por mais longe que se plane
  const desl = { value: new THREE.Vector2() }, QMAR = 260 / 56; let mareMalha = null;
  { const g = new THREE.PlaneGeometry(260, 260, 56, 56).rotateX(-Math.PI / 2), m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { tempo: uniformes.tempo, noite: uniformes.noiteFora, desl },
      vertexShader: 'uniform float tempo; uniform vec2 desl; varying vec3 vW; varying float vH; void main(){ vec3 p = position; p.xz += desl; float h = sin(p.x * 0.31 + tempo * 0.18) * cos(p.z * 0.27 - tempo * 0.13) + 0.5 * sin(p.x * 0.74 - p.z * 0.61 + tempo * 0.2); p.y += h * 0.75 - 0.6; vH = h; vW = p; p.xz -= desl; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }',
      fragmentShader: `varying vec3 vW; varying float vH; uniform float tempo, noite; uniform vec2 desl; void main(){ vec2 p = floor(gl_FragCoord.xy); bool xz = mod(p.x + p.y, 2.0) > 0.5; vec2 q = vW.xz; float r = sin(q.x * 0.9 + 1.7 * sin(q.y * 0.5 + tempo * 0.1)) * sin(q.y * 0.8 + 1.4 * sin(q.x * 0.45)); float l = vH * 0.55 + r * 0.55, longe = length(q - desl) / 125.0;
        vec3 branco = vec3(1.0, 0.945, 0.91), cinza = vec3(0.761, 0.765, 0.78), azul = vec3(0.514, 0.463, 0.612); if (noite > 0.5) { branco = cinza; cinza = azul; azul = vec3(0.114, 0.169, 0.325); } if (longe > 0.55) l = mix(l, 1.0, min(1.0, (longe - 0.55) * 3.0)); gl_FragColor = vec4(l > 0.42 ? branco : l > 0.22 ? (xz ? branco : cinza) : l > -0.45 ? cinza : l > -0.75 ? (xz ? cinza : azul) : azul, 1.0); }` })); m.position.set(X0, MAR, Z0); m.frustumCulled = false; cena.add(m); mareMalha = m; }
  const mare = (x, z) => { const a = Math.round((x - X0) / QMAR) * QMAR, b = Math.round((z - Z0) / QMAR) * QMAR; if (a === desl.value.x && b === desl.value.y) return; desl.value.set(a, b); mareMalha.position.set(X0 + a, MAR, Z0 + b); };

  const areas = montarMapa({ cena, mat, col, X0, Z0 }), A = areas[0], vivos = criarVivos({ cena, mat, part, X0, Z0 });
  // o Deus Sapo na Ilha da Chuva: dorme no pedestal e abre os olhos quando alguém chega perto
  const deus = await criarDeusSapo().catch(() => null); if (deus) { deus.grupo.scale.setScalar(0.46); deus.grupo.position.set(X0 + ESTATUA.x, ESTATUA.y, Z0 + ESTATUA.z); deus.grupo.rotation.y = ESTATUA.rumo; cena.add(deus.grupo); }

  // ── os três ventos ──
  const helice = (q, voltas, r, y0, y1, f, n) => rosca(X0 + q.x, Z0 + q.z, voltas, r, y0, y1, f, n);
  const um = { value: 1 }, resp = { value: 0 };
  const [SOPRO] = VENTOS.filter((q) => q.tipo === 'respira'), tubo = (q, n, voltas, larg) => Array.from({ length: n }, (_, k) => fita(helice(q, voltas * (1 + 0.16 * (k % 3 - 1)), q.r * [0.96, 0.8, 0.9, 1.04][k % 4], Math.max(MAR, q.base), q.topo + 0.4 + k % 2, k * 2.4, 34), larg * [1, 0.65, 0.8][k % 3])), veus = (q) => Array.from({ length: 3 }, (_, k) => fita(helice(q, (q.topo - Math.max(MAR, q.base)) / 15, q.r * [0.92, 0.8, 1][k], Math.max(MAR, q.base), q.topo + 0.8, k * 2.1, 30), [1.5, 1.1, 1.3][k]));
  const claro = (l) => { const m = malhaDeFitas(l.flatMap((q) => tubo(q, 5, (q.topo - Math.max(MAR, q.base)) / 11, 0.17).concat(veus(q))), [0xffffff, 0x6fc3f7], um, 5); cena.add(m); return m; }, sobem = VENTOS.filter((q) => q.tipo === 'sobe'); claro(sobem.filter((q) => !q.tranca));
  // o vento que fecha a volta do Mar de Nuvens só acorda depois do final: antes disso a subida é pelas ilhas
  const trancados = sobem.filter((q) => q.tranca && !q.novo), fitasTranca = claro(trancados), doCeu = sobem.filter((q) => q.novo), fitasCeu = claro(doCeu);
  // as correntes das ilhas novas também: acordam depois da última carta, ou para quem já pôs os pés numa delas (ninguém fica preso lá)
  const abrirCeu = (on) => { for (const q of doCeu) q.dorme = !on; fitasCeu.visible = on; vivos.mostra = on; }; const destrancar = (on) => { for (const q of trancados) q.dorme = !on; fitasTranca.visible = on; }; destrancar(false);
  cena.add(malhaDeFitas(tubo(SOPRO, 8, 1.1, 0.16).concat(veus(SOPRO)), [0xfff1d6, 0xffa94d], resp, 9));
  // cartas que o vento laranja carrega: caídas no fundo dele quando descansa, subindo em roda quando sopra
  const cartas = new THREE.Mesh(juntar(Array.from({ length: 9 }, (_, k) => { const a = k * 2.4, d = 1 + (k % 3) * 0.55, M = mat4(Math.sin(a) * d, k * 0.75, Math.cos(a) * d, a * 1.7, 1, 1, 1, 0.5, 0.35 * ((k % 3) - 1)); return [peca(new THREE.BoxGeometry(0.62, 0.05, 0.42), M, R.nuvemViva, R.nuvemViva, REG), peca(new THREE.BoxGeometry(0.13, 0.08, 0.13), M, [R.flVermelha, R.gota, R.flAmarela][k % 3], R.flVermelha, REG)]; }).flat()), mat); cartas.position.set(X0 + SOPRO.x, SOPRO.base, Z0 + SOPRO.z); cena.add(cartas);
  const curva = new THREE.CatmullRomCurve3(FITA.map(([x, y, z]) => new THREE.Vector3(X0 + x, y, Z0 + z))), COMP = curva.getLength(), eixo = curva.getSpacedPoints(80), tang = eixo.map((_, i) => curva.getTangentAt(i / 80));
  cena.add(malhaDeFitas([[1.15, 0], [1.15, 2.1], [1.15, 4.2], [0.5, 1.2]].map(([r, f]) => fita(eixo.map((p, i) => { const t = tang[i], a = f + i * 0.045, lx = -t.z, lz = t.x, n = Math.hypot(lx, lz); return new THREE.Vector3(p.x + lx / n * Math.cos(a) * r, p.y + Math.sin(a) * r, p.z + lz / n * Math.cos(a) * r); }), r > 1 ? 0.13 : 1.3)).concat([0, 2.09, 4.19].map((f) => fita(helice(DESCE, 1.5, DESCE.r, DESCE.y + 0.1, DESCE.y + 2.6, f).reverse(), 0.1))), [0xd9f1ff, 0x29adff], um, 8));
  /** o vento que respira agora: 0 parado, 0 a 0,35 avisando, 1 soprando */
  const respiro = (t) => { const f = t % RESPIRO.ciclo; return f < RESPIRO.aviso ? 0.35 * f / RESPIRO.aviso : f < RESPIRO.aviso + RESPIRO.sopra ? 1 : 0; };
  /** o vento em volta de um ponto: { tipo, sobe (velocidade para cima que ele quer dar), x, z (empurrão) } ou null */
  function vento(x, y, z, t = rel) {
    for (const q of VENTOS) { if (q.dorme) continue; const tipo = q.tipo, f = tipo === 'sobe' || respiro(t) === 1;
      const dx = X0 + q.x - x, dz = Z0 + q.z - z, d = Math.hypot(dx, dz); if (!f || d > q.r + 0.35 || y > q.topo + 1.5 || y < q.base - 0.6) continue;
      // perto do alto a força acaba aos poucos e o sapo fica boiando ali; no miolo ela puxa de leve para o meio, para o sapo não escapar sem querer
      const k = 1 - THREE.MathUtils.smoothstep(d, q.r * 0.75, q.r + 0.35), forca = tipo === 'sobe' ? 4 : 5.6; return { tipo, q, k, sobe: THREE.MathUtils.clamp((q.topo - y) * 1.8, -0.6, forca), x: dx * 0.35, z: dz * 0.35 };
    }
    let m = 0, md = 1e9; for (let i = 0; i < eixo.length; i++) { const p = eixo[i], e = (p.x - x) ** 2 + (p.y - y) ** 2 * 0.6 + (p.z - z) ** 2; if (e < md) { md = e; m = i; } } md = Math.sqrt(md);
    if (md > 2.1 || m >= eixo.length - 1) return null; const p = eixo[m], T = tang[m], k = 1 - THREE.MathUtils.smoothstep(md, 1.3, 2.1), fim = Math.min(1, (eixo.length - 1 - m) / 10); return { tipo: 'leva', k, sobe: THREE.MathUtils.clamp((p.y - y) * 3.5 + T.y * 7, -2, 5), x: T.x * 8.5 * (0.45 + 0.55 * fim) + (p.x - x) * 1.6, z: T.z * 8.5 * (0.45 + 0.55 * fim) + (p.z - z) * 1.6 };
  }

  // ── a nuvem moldável: sete gomos. O que afunda aqui sobe ali ──
  const gGomo = new THREE.IcosahedronGeometry(1, 2); { const p = gGomo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setY(i, y > 0.35 ? 0.35 + (y - 0.35) * 0.22 : y * 0.9); } }
  const malhaGomo = juntar([peca(gGomo, mat4(0, -0.49, 0, 0, 1.2, 1, 1.2), R.conchaCreme, R.conchaCreme, REG)]), _o = new THREE.Object3D();
  /** Q = { x, z, y, passo, r }. Os sete gomos são um desenho só */
  function criarMoldavel(Q) {
    const malha = new THREE.InstancedMesh(malhaGomo, mat, 7), molde = { t: 0, tipo: null, de: -1 }, cama = { x: X0 + Q.x, z: Z0 + Q.z, r: 0.95, topo: -999, mola: 0 }; malha.boundingSphere = new THREE.Sphere(new THREE.Vector3(X0 + Q.x, Q.y, Z0 + Q.z), 4.5); cena.add(malha);
    const M = { molde, cama, malha, ativa: true, Q }; M.gomos = Array.from({ length: 7 }, (_, i) => { const a = i * Math.PI / 3, x = X0 + Q.x + (i ? Math.sin(a) * Q.passo : 0), z = Z0 + Q.z + (i ? Math.cos(a) * Q.passo : 0), g = { i, a, x, z, dono: M, h: 0, v: 0, alvo: 0, amassa: 0 }; g.s = col.adicionar({ x, z, r: Q.r, base: Q.y - 1, topo: Q.y, tipo: 'nuvem', gomo: g }); return g; });
    /** pulo comum: afunda onde caiu e levanta o lado oposto; caiu no meio ou de mega pulo: o meio vira cama elástica */
    M.moldar = (g, mega) => {
      if (molde.tipo === 'cama' && !mega || molde.tipo === 'degrau' && !mega && (g.i === 0 || g.h > 0.3)) return;   // subir no degrau que ela fez não desfaz o caminho; pular num lado que não subiu molda de novo
      molde.t = MOLDE.dura; molde.de = g.i; molde.tipo = mega || g.i === 0 ? 'cama' : 'degrau';
      for (const o of M.gomos) o.alvo = molde.tipo === 'cama' ? (o.i ? 0.3 : -MOLDE.meio) : o.i === 0 ? 0 : o.i === g.i ? -MOLDE.afunda : [0, -0.35, 0.45, MOLDE.sobe][Math.min((o.i - g.i + 6) % 6, (g.i - o.i + 6) % 6)];
      if (mega) molde.lanca = 0.26; eventos.push({ tipo: 'moldou', como: molde.tipo }); for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; part.emitir({ x: g.x + Math.sin(a) * 0.7, y: Q.y + 0.05, z: g.z + Math.cos(a) * 0.7, vx: Math.sin(a) * 1.3, vy: 0.7, vz: Math.cos(a) * 1.3, grav: 0.9, vida: 0.8, cores: [7, 7, 6], tam: 3 }); }
    };
    M.passo = (dt) => {
      malha.visible = M.ativa; if (!M.ativa) { for (const o of M.gomos) { o.s.topo = -50; o.s.base = -51; } cama.topo = -999; return; }
      if (molde.t > 0 && (molde.t -= dt) <= 0) { molde.tipo = null; for (const o of M.gomos) o.alvo = 0; eventos.push({ tipo: 'desmoldou' }); }
      const n = Math.max(1, Math.ceil(dt / 0.01)), h = dt / n;
      for (const o of M.gomos) { for (let k = 0; k < n; k++) { o.v += ((o.alvo - o.h) * 46 - o.v * 8.5) * h; o.h += o.v * h; } o.amassa *= Math.exp(-dt * 6); const y = Q.y + o.h + 0.02 * Math.sin(rel * 1.6 + o.i); o.s.topo = y; o.s.base = y - 1; const e = THREE.MathUtils.clamp(o.h * 0.18 - o.amassa * 0.25, -0.3, 0.3); _o.position.set(o.x, y, o.z); _o.rotation.set(0, o.i * 1.3, 0); _o.scale.set(1 - e * 0.5, 1 + e, 1 - e * 0.5); _o.updateMatrix(); malha.setMatrixAt(o.i, _o.matrix); } malha.instanceMatrix.needsUpdate = true;
      cama.topo = molde.tipo === 'cama' ? M.gomos[0].s.topo + 0.06 : -999; cama.mola = 0;
    };
    M.zera = () => { molde.t = 0; molde.tipo = null; molde.lanca = 0; for (const o of M.gomos) o.h = o.v = o.alvo = 0; };
    return M;
  }
  const nuvens = [criarMoldavel(NUVEM), criarMoldavel(LAVADA)], cogumelos = nuvens.map((M) => M.cama), [{ gomos, molde }] = nuvens; nuvens[1].ativa = false;

  const mar = criarNuvensDoMar({ cena, mat, col, part, X0, Z0, eventos }), firmes = [...areas, ...areas.pedras, ...areas.novas];

  // ── caixas de correio distantes: a máquina é a do Arremesso da Serra; aqui cada caixa mora numa nuvenzinha própria. Só aparecem depois do final ──
  const casaDe = CAIXAS.map((c) => ({ ...c, u: c.p[0], v: c.p[1] })), chaoLonge = (u, v) => { for (const c of casaDe) if (Math.hypot(c.u - u, c.v - v) < 1.6) return c.y; return -99; };
  const antes = new Set(cena.children), arremesso = criarArremesso({ cena, mat, col, part, nivel: () => MAR + 0.5, lugar: { lista: CAIXAS.map(({ y, ...c }) => c), ox: X0, oz: Z0, Y: chaoLonge, REG } }), doCorreio = cena.children.filter((o) => !antes.has(o));
  { const l = []; for (const c of casaDe) { for (const [x, z, r] of [[0, 0, 1.5], [1, 0.5, 0.95], [-0.95, 0.6, 1], [0.2, -1, 0.9]]) l.push(peca(gGomo, mat4(c.u + x, c.y - r * 0.38, c.v + z, x * 3, r, r * 0.8, r), R.nuvemViva, R.nuvemViva, REG)); } const m = new THREE.Mesh(juntar(l), mat); m.position.set(X0, 0, Z0); cena.add(m); doCorreio.push(m); }
  const caixasSolidas = casaDe.map((c) => col.adicionar({ x: X0 + c.u, z: Z0 + c.v, r: 1.3, base: c.y - 1, topo: c.y, tipo: 'nuvem' })).concat(col.todos.filter((s) => s.tipo === 'poste')); for (const s of caixasSolidas) { s.b0 = s.base; s.t0 = s.topo; }
  const correioLonge = (on) => { if (S.correio === on) return; S.correio = on; for (const o of doCorreio) if (!o.userData.carta) o.visible = on; for (const s of caixasSolidas) { s.base = on ? s.b0 : -60; s.topo = on ? s.t0 : -60; } };

  // ── pontes: nuvens pequenas dormem encostadas na ilha; soprou para o lado certo, cada uma vai até o posto livre mais longe e fica ──
  const gNuvem = (() => { const l = [peca(gGomo, mat4(0, -0.5, 0, 0, 1.12, 1, 1.12), R.nuvemViva, R.nuvemViva, REG)]; for (let k = 0; k < 5; k++) { const a = k * 1.257 + 0.5; l.push(peca(new THREE.IcosahedronGeometry(0.46, 1), mat4(Math.sin(a) * 0.86, -0.46, Math.cos(a) * 0.86, a, 1, 0.8, 1), R.nuvemViva, R.nuvemViva, REG)); }
    for (const s of [-1, 1]) { l.push(peca(new THREE.BoxGeometry(0.17, 0.045, 0.05), mat4(s * 0.27, -0.34, -1.28, 0, 1, 1, 1, 0, s * 0.18), R.preto, R.preto, REG)); l.push(peca(new THREE.BoxGeometry(0.15, 0.08, 0.05), mat4(s * 0.47, -0.47, -1.24), R.flRosa, R.flRosa, REG)); } return juntar(l); })();
  const pontes = PONTES.map((B) => { const r = rumoDe(B.de, B.para), em = (d, g) => ({ x: X0 + B.de.x + Math.sin(r + g) * d, z: Z0 + B.de.z + Math.cos(r + g) * d }), par = (q, y, nuvem) => { const s = col.adicionar({ x: q.x, z: q.z, r: 1.05, base: y - 1, topo: y, tipo: 'ponte' }); return { ...q, y, s, nuvem }; };
    const dona = { id: B.id, r, ilha: areas.find((a) => a.id === B.de.id), postos: B.postos.map(([d, y]) => par(em(d, 0), y, null)) };
    dona.nuvens = B.dorme.map((g, i) => { const m = new THREE.Object3D(), c = par(em(B.de.r + 0.95, g), B.de.y + 0.12, null); return Object.assign(c, { i, m, giro: r + g, posto: null, u: 1, amassa: 0 }); });
    dona.turma = new THREE.InstancedMesh(gNuvem, mat, dona.nuvens.length); dona.turma.boundingSphere = new THREE.Sphere(); cena.add(dona.turma); return dona; });   // as nuvens de cada ponte saem num desenho só
  const vale = (q, on) => { q.s.topo = on ? q.y : -50; q.s.base = on ? q.y - 1 : -51; };
  /** a ponte do jeito que estava: n nuvens já no lugar */
  function armar(P, n) { P.postos.forEach((q) => { q.nuvem = null; vale(q, false); }); P.nuvens.forEach((c, i) => { c.posto = null; c.u = 1; vale(c, true); if (i < n) { const q = P.postos[P.postos.length - 1 - i]; q.nuvem = c; c.posto = q; vale(c, false); vale(q, true); } }); }
  const pronta = (P) => P.postos.every((q) => q.nuvem);
  function passoPontes(dt, sapo) {
    for (const P of pontes) for (const c of P.nuvens) {
      const q = c.posto; if (q && c.u < 1) { c.u = Math.min(1, c.u + dt / 1.5); if (c.u >= 1) { vale(q, true); c.amassa = 0.7; eventos.push({ tipo: 'encaixou', id: P.id, pronta: pronta(P) }); } }
      const k = q ? THREE.MathUtils.smootherstep(c.u, 0, 1) : 0, a = q ?? c, b = 0.035 * Math.sin(rel * 1.5 + c.i * 2); c.amassa *= Math.exp(-dt * 5); const pisa = q && c.u >= 1 && sapo.estado !== 'ar' && Math.hypot(q.x - sapo.x, q.z - sapo.z) < 1.2 && Math.abs(q.y - sapo.y) < 0.4; c.peso = (c.peso ?? 0) + ((pisa ? 0.07 : 0) - (c.peso ?? 0)) * (1 - Math.exp(-dt * 9));
      c.m.position.set(c.x + (a.x - c.x) * k, c.y + (a.y - c.y) * k + 0.5 * Math.sin(Math.PI * k) + (pisa ? 0 : b) - c.peso, c.z + (a.z - c.z) * k); c.m.rotation.y = c.giro + 0.05 * Math.sin(rel * 0.8 + c.i) + (q && c.u < 1 ? 0.5 * Math.sin(c.u * 6.283) : 0); const e = c.amassa * 0.25; c.m.scale.set(1 + e, 1 - e, 1 + e);
    }
    for (const P of pontes) { P.nuvens.forEach((c, i) => { c.m.updateMatrix(); P.turma.setMatrixAt(i, c.m.matrix); }); P.turma.instanceMatrix.needsUpdate = true; P.turma.computeBoundingSphere(); }
  }
  /** o sopro no Ninho: devolve 'foi', 'errou' (nuvem ao alcance, mas soprada para o lado errado), 'cheia' ou null */
  function soprar(sapo, dx, dz, f, alc) {
    if (vivos.soprar(sapo)) return 'foi';
    for (const c of areas.cataventos) { const ex = c.x - sapo.x, ez = c.z - sapo.z, fr = ex * dx + ez * dz; if (Math.abs(c.y - sapo.y) < 2 && fr > 0 && fr < 8 * alc && Math.abs(ex * dz - ez * dx) < 1.3 + fr * 0.15) c.soprar(f); }
    const D = 5.5 * alc * (0.7 + 0.3 * f); let m = null, md = D, dona = null;
    for (const P of pontes) for (const c of P.nuvens) { if (c.posto) continue; const ex = c.x - sapo.x, ez = c.z - sapo.z, fr = ex * dx + ez * dz, d = Math.hypot(ex, ez); if (Math.abs(c.y - sapo.y) > 2 || d > md || d > 0.9 && (fr < 0 || Math.abs(ex * dz - ez * dx) > 1.5 + fr * 0.12)) continue; m = c; md = d; dona = P; }
    if (!m) return null; m.amassa = 1; if (Math.cos(Math.atan2(dx, dz) - dona.r) < 0.55) return 'errou';
    const q = [...dona.postos].reverse().find((o) => !o.nuvem); if (!q) return 'cheia'; q.nuvem = m; m.posto = q; m.u = 0; vale(m, false); return 'foi';
  }

  const Fo = criarFolha(mat), { folha, copa } = Fo, brisa = criarBrisa(cena, mat), colunas = VENTOS.filter((q) => q.tipo !== 'leva').map((q) => ({ q, x: X0 + q.x, z: Z0 + q.z, r: q.r, base: Math.max(MAR, q.base), topo: q.topo + 0.5, get forca() { return q.dorme ? 0 : q.tipo === 'respira' ? resp.value : 1; } }));
  let rel = 0, segT = 0, segura = false, abre = 0, abreV = 0, inclina = 0, bico = 0, firme = null, volta = null, tFolha = 0, soprava = false, noVento = null, pousado = null, ventoT = 0;
  const S = {
    VENTOS, FITA, cena, col, part, ceu, mat, areas, cogumelos, eventos, gomos, molde, nuvens, arremesso, correioLonge, mar, destrancar, abrirCeu, vivos, novas: areas.novas, malhao: areas.malhao, folha, copa, vento, respiro, aberta: false, murcha: 0, chegada: { x: X0 + A.u - 0.6, z: Z0 + A.v + 1.4, y: 0.07, rumo: rumoDe(ILHAS[0], ILHAS[1]) }, pontes, soprar, armar, pronta, desce: { x: X0 + DESCE.x, z: Z0 + DESCE.z, y: DESCE.y }, X0, Z0, agua: { superficie: () => -99, profundidade: () => 0, velocidade: () => ({ x: 0, z: 0 }), perturbar() {} },
    tetoDoMar: { superficie: () => MAR + 0.5 },
    get noVento() { return noVento; }, get volta() { return volta; }, get relogio() { return rel; }, set relogio(v) { rel = v; }, get firme() { return firme; },
    /** chão que a câmera usa: o último lugar em que ele pisou, e não o mar lá embaixo */
    base: 0,
    segurar(v) { segura = v; if (!v) segT = 0; },
    /** chamado pela física do sapo a cada passo no ar: true = quem manda na velocidade é o voo (sem gravidade nem correção de pulo) */
    planar(dt, s, e) {
      if (S.conduz) { autorizarTeleporte(); S.aberta = true; S.murcha = 0; s.yTopo = s.y; s.plana = { F: Fo, gira: inclina, v: 3, vento: 1 }; return S.conduz(dt, s); }   // a chuva de envelopes: a espiral é do vento, e o jogador só solta as cartas
      if (volta) { autorizarTeleporte();   // caiu no mar de nuvens: ele quica e volta, num arco só, para a última ilha
        if (volta.espera > 0) { volta.espera -= dt; s.vx = s.vz = s.vy = 0; s.yTopo = s.y; return true; }
        volta.t += dt; const u = Math.min(1, volta.t / volta.T), h = THREE.MathUtils.smootherstep(u, 0.22, 1), alto = Math.max(volta.y0, volta.p.y) + 3.4, sobe = 0.6, y = u < sobe ? volta.y0 + (alto - volta.y0) * THREE.MathUtils.smoothstep(u, 0.07, sobe) - 0.45 * Math.sin(Math.PI * Math.min(1, u / 0.16)) : alto + (volta.p.y - 0.05 - alto) * ((u - sobe) / (1 - sobe)) ** 2;
        s.vx = (volta.x0 + (volta.p.x - volta.x0) * h - s.x) / dt; s.vz = (volta.z0 + (volta.p.z - volta.z0) * h - s.z) / dt; s.vy = (y - s.y) / dt; s.yTopo = s.y; if (u >= 1) { volta = null; s.vx = s.vz = 0; s.vy = -2; } return true;
      }
      segT = segura && !s.grudado && !s.guiado ? segT + dt : 0;
      const quer = segT > VOO.espera && s.vy < 4.5; if (quer && !S.aberta) { S.aberta = true; S.murcha = s.stamina > 1 ? 0 : 1; tFolha = 0; s.puloPendente = null; s.rola = 0; s.alto = true; s.miudo = null; abreV += 9; s.sqv -= 3; eventos.push({ tipo: 'abre' }); } else if (!segura && S.aberta) S.fechar();
      if (!S.aberta) return false;
      tFolha += dt; noVento = vento(s.x, s.y, s.z); const w = noVento, k = w?.k ?? 0;
      if (w) s.stamina = Math.min(s.folegoMax, s.stamina + VOO.volta * (w.q?.farto ?? 1) * k * dt); else s.stamina = Math.max(0, s.stamina - VOO.folego * dt); s.descanso = 0.5;
      const acabou = s.stamina <= 0 && !w; if (acabou && S.murcha < 0.05 && tFolha > 0.3) eventos.push({ tipo: 'murchou' }); S.murcha += ((acabou ? 1 : 0) - S.murcha) * (1 - Math.exp(-dt * (acabou ? 1.1 : 5)));   // sem fôlego ela murcha aos poucos, nunca de repente
      // rumo: a folha vira como um barco, com raio; a velocidade cresce e cai devagar
      const v = Math.hypot(s.vx, s.vz); let r = v > 0.4 ? Math.atan2(s.vx, s.vz) : s.rumo, gira = 0; const f = Math.min(1, e.f / 0.9);
      if (e.f > 0.05) { let d = Math.atan2(e.x, e.z) - r; d = Math.atan2(Math.sin(d), Math.cos(d)); gira = THREE.MathUtils.clamp(d * 4, -VOO.vira, VOO.vira); r += gira * dt; const de = Math.abs(d) > 2 ? 0.35 : 1; S.vel = VOO.solto + (VOO.anda - VOO.solto) * f * de; } else S.vel = VOO.solto;
      // dentro de um vento que sobe ele quase para no lugar: quem entra reto sobe até o alto sem ter de dar voltas; lá em cima volta a andar solto
      const q = w?.q ?? null, segue = q ? 1 - 0.68 * k * THREE.MathUtils.smoothstep(q.topo - s.y, 0.7, 2.2) : 1, frente = S.vel * (1 - 0.35 * S.murcha) * segue, nv = v + (frente - v) * (1 - Math.exp(-dt * (segue < 0.9 ? 5 : VOO.pega))); s.vx = Math.sin(r) * nv; s.vz = Math.cos(r) * nv;
      if (w?.tipo === 'leva') { const p = 1 - Math.exp(-dt * 3.2 * k); s.vx += (w.x + s.vx * 0.25 - s.vx) * p; s.vz += (w.z + s.vz * 0.25 - s.vz) * p; } else if (w) { s.vx += w.x * k * dt * 3; s.vz += w.z * k * dt * 3; }
      const queda = -(VOO.cai + (VOO.murcha - VOO.cai) * S.murcha), vy = w ? queda + (w.sobe - queda) * k : queda, pressa = s.vy < queda - 0.5 ? 6.5 : w ? 3 : 2.6;   // abrir caindo rápido freia num instante, com maciez
      s.vy += (vy - s.vy) * (1 - Math.exp(-dt * pressa)); s.yTopo = s.y; inclina += (THREE.MathUtils.clamp(-gira * 0.16, -0.42, 0.42) - inclina) * (1 - Math.exp(-dt * 5)); bico += (THREE.MathUtils.clamp(nv * 0.05, 0, 0.3) - bico) * (1 - Math.exp(-dt * 4)); s.plana = { F: Fo, gira: inclina, v: nv, vento: k }; return true;
    },
    fechar() { if (!S.aberta) return; S.aberta = false; abreV -= 3; noVento = null; eventos.push({ tipo: 'fecha' }); },
    reiniciar(sapo) { S.aberta = false; S.murcha = 0; segura = false; segT = abre = abreV = inclina = bico = 0; volta = noVento = pousado = null; firme = { x: S.chegada.x, y: A.y, z: S.chegada.z }; for (const P of pontes) armar(P, 0); S.base = A.y; rel = 0; S.conduz = null; for (const M of nuvens) M.zera(); mar.zera(); eventos.length = 0; arremesso.reiniciar(); sapo.corpo.add(folha); folha.visible = false; brisa.zerar(); },
    sair() { folha.removeFromParent(); },
    /** a chegada: ele fura as nuvens e cai na Varanda, no mesmo arco do mar que devolve */
    emergir(sapo, espera) { autorizarTeleporte(); const p = firme, r = S.chegada.rumo; sapo.x = p.x - Math.sin(r) * 9; sapo.z = p.z - Math.cos(r) * 9; sapo.y = MAR - 1.2; Object.assign(sapo, { estado: 'ar', nadando: false, vx: 0, vy: 0, vz: 0, alto: true, tipoPulo: null, miudo: null, carga: null }); volta = { t: 0, x0: sapo.x, y0: sapo.y, z0: sapo.z, p, T: 2.7, espera, chega: true }; S.base = MAR; },
    passo(dt, sapo) {
      rel += dt; if (deus) { const d = Math.hypot(sapo.x - X0 - ESTATUA.x, sapo.z - Z0 - ESTATUA.z); deus.grupo.visible = d < 90; deus.longe(d > 24); if (d < 8 && Math.abs(sapo.y - ESTATUA.y) < 6) deus.acordar(); if (d < 90) deus.passo(rel, dt); } mare(sapo.x, sapo.z); vivos.passo(dt, sapo); for (const M of nuvens) M.passo(dt); mar.passo(dt, sapo); for (const c of areas.cataventos) if (c.roda.visible = Math.hypot(c.x - sapo.x, c.z - sapo.z) < 45) c.passo(dt); passoPontes(dt, sapo); cartas.rotation.y -= dt * (0.5 + 4.5 * resp.value); { const y = SOPRO.base + (SOPRO.topo - 5 - SOPRO.base) * THREE.MathUtils.smoothstep(resp.value, 0.3, 1); cartas.position.y += (y - cartas.position.y) * (1 - Math.exp(-dt * (y > cartas.position.y ? 2.2 : 0.5))); } const chao = sapo.estado !== 'ar', sopra = respiro(rel); resp.value += (sopra - resp.value) * (1 - Math.exp(-dt * 7)); if ((sopra === 1) !== soprava) { soprava = sopra === 1; if (soprava) eventos.push({ tipo: 'soprou', longe: Math.hypot(X0 + SOPRO.x - sapo.x, Z0 + SOPRO.z - sapo.z) }); }
      if (chao) {
        if (S.aberta) S.fechar(); volta = null; segT = 0; S.base = sapo.sy ?? sapo.y; const q = col.qualApoio(sapo.x, sapo.z, sapo.y);
        // de onde ele caiu é para onde volta: o último chão firme de uma ilha, um passo para dentro da beira
        const i = firmes.find((a) => Math.abs(a.y - sapo.y) < 0.15 && Math.hypot(a.x - sapo.x, a.z - sapo.z) < a.r); if (i) { const dx = sapo.x - i.x, dz = sapo.z - i.z, m = Math.min(1, i.r * 0.8 / Math.max(Math.hypot(dx, dz), 1e-3)); if (m === 1 || firme.ilha !== i.id) firme = { x: i.x + dx * m, y: i.y, z: i.z + dz * m, ilha: i.id }; }
        if (sapo.estado === 'pouso' && pousado !== 'pouso' && q?.gomo) { q.gomo.amassa = 1; if (S.forte) q.gomo.dono.moldar(q.gomo, S.forte === 'mega'); }
        const M = q?.gomo?.dono; if (M && M.molde.lanca > 0 && (M.molde.lanca -= dt) <= 0) { sapo.estado = 'ar'; sapo.t = 0; sapo.alto = true; sapo.tipoPulo = null; sapo.miudo = null; sapo.carga = null; autorizarImpulso(); sapo.vy = sapo.vy0 = 13.5; sapo.eventos.push({ tipo: 'quique' }); }   // o mega pulo afunda o meio e ele devolve
      } else { for (const M of nuvens) M.molde.lanca = 0; S.forte = sapo.tipoPulo === 'mega' && sapo.alto ? 'mega' : sapo.alto ? 'alto' : null; if (sapo.y < S.base) S.base = sapo.y; if (!volta && sapo.y < MAR + 0.3) { S.fechar(); volta = { t: 0, x0: sapo.x, y0: MAR + 0.3, z0: sapo.z, p: firme, T: 1.8 + Math.hypot(firme.x - sapo.x, firme.z - sapo.z) * 0.045 }; sapo.stamina = sapo.folegoMax; sapo.sqv += 4; sapo.alto = true; sapo.tipoPulo = null; sapo.grudado = sapo.guiado = null; eventos.push({ tipo: 'mar' }); for (let k = 0; k < 26; k++) { const a = Math.random() * 6.283, v = 1 + Math.random() * 2.4; part.emitir({ x: sapo.x, y: MAR + 0.5, z: sapo.z, vx: Math.sin(a) * v, vy: 1.5 + Math.random() * 2.5, vz: Math.cos(a) * v, grav: 5, vida: 1.1, cores: [7, 7, 6], tam: 4 }); } } }
      pousado = sapo.estado;
      // a folha: abre com mola, tomba na curva, treme no vento e murcha com o fôlego
      { const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let k = 0; k < n; k++) { abreV += (((S.aberta ? 1 : 0) - abre) * 150 - abreV * 15) * h; abre += abreV * h; } folha.visible = S.aberta || abre > 0.06; const a = Math.max(0.05, abre), m = S.murcha, w = noVento?.k ?? 0; if (folha.visible) Fo.anima(a, m, noVento ? 1 : 0.35, rel, dt); if (S.aberta && Fo.brilho && Math.random() < dt * 16) { const c = Fo.brilho, g = Math.random() * 6.283; part.emitir({ x: sapo.x + Math.sin(g) * 0.8, y: sapo.marcha.y + 1.05, z: sapo.z + Math.cos(g) * 0.8, vx: 0, vy: -0.4, vz: 0, grav: 0.4, vida: 0.9, cores: [c[Math.random() * c.length | 0], 10, 13], tam: Math.random() < 0.3 ? 2 : 1 }); }
        if (folha.visible) Fo.voa(dt, { aberta: S.aberta, inclina, bico, vento: w, vy: sapo.vy, t: rel }); brisa.passo(dt, sapo, S.aberta, S.aberta ? Fo.pontas() : null, w, colunas.filter((c) => c.forca > 0)); if (!S.aberta) { inclina *= Math.exp(-dt * 6); bico *= Math.exp(-dt * 6); } }
      // pontinhos claros que sobem com o ar, no elevador e no respiro
      ventoT -= dt; if (ventoT <= 0) { ventoT = 0.09; for (const q of VENTOS) { if (q.dorme || Math.hypot(X0 + q.x - sapo.x, Z0 + q.z - sapo.z) > 45) continue; const l = q.tipo === 'respira', f = l ? (soprava ? 2 : 0) : Math.random() < 0.5 ? 1 : 0, b = Math.max(MAR + 1, q.base); for (let k = 0; k < f; k++) { const a = Math.random() * 6.283, d = q.r * Math.sqrt(Math.random()) * 0.9; part.emitir({ x: X0 + q.x + Math.cos(a) * d, y: b + Math.random() * (q.topo - b) * 0.6, z: Z0 + q.z + Math.sin(a) * d, vx: -Math.sin(a) * 1.4, vy: l ? 6 : 4, vz: Math.cos(a) * 1.4, vida: 1.3, cores: l ? [7, 15, 9] : [7, 7, 12], tam: Math.random() < 0.25 ? 2 : 1 }); } }
        // os postos ainda vazios da ponte piscam no ar para quem está na ilha: é para lá que a nuvem vai
        for (const P of pontes) if (firme?.ilha === P.ilha.id) for (const o of P.postos) if (!o.nuvem) { const a = Math.random() * 6.283; part.emitir({ x: o.x + Math.cos(a) * 0.95, y: o.y, z: o.z + Math.sin(a) * 0.95, vy: 0.15, vida: 0.8, cores: [7, 12, 7], tam: 2 }); } }
      gente.passo(dt, sapo); part.atualizar(dt);
    },
    info: { comp: COMP },
  };
  abrirCeu(false); correioLonge(false); const gente = S.gente = await criarGenteNinho({ cena, col, SX: X0, SZ: Z0, emitir: part.emitir }); return S;
}
