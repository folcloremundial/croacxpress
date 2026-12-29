// Capítulo 4: o que cada capítulo ensinou abre um pedaço da Serra. Treino: nadar, pulo alto e mega pulo. Vale: ventosas (o tronco da fenda).
// Bosque: levar os vaga-lumes (serra-galeria.js) e quicar no cogumelo (a saliência do cume). Pântano: o sopro (a pedra redonda). Serra: o Coaxo de Eco (o Paredão, em serra.js).
// Aqui também fica o que acontece quando não dá: o sapo tenta, patina, escorrega e comenta. Nunca uma parede invisível muda.
import * as THREE from 'three';
import { alturaUV as Y, FENDA, CUME, POCAS, SERRA, ladeira, dentro, raiz } from './serra-forma.js';
import { cogumelo, pedraFacetada } from './natureza.js';
import { R } from './material.js';
import { peca, mat4 } from './geo.js';

const SX = SERRA.x, SZ = SERRA.z, REG = () => 4, LAGOA = POCAS.find((q) => q.u === -88);
// por onde a pedra rola: sai da fenda, pega a ladeira e cai na Lagoa Escondida, onde vira ilha
const ROTA = [[FENDA.pedra[0], FENDA.pedra[1]], [-74.8, -13], [-76, -9.5], [-78, -5], [-81, 1], [-84, 6.5], [-86.4, 10.5]];
export const FALAS = {
  ingreme: ['CAINDOOO...', 'ESCORREGUEI!', 'NÃO CONSIGO ALCANÇAR AQUI', 'QUASE! ...MENTIRA, NEM PERTO', 'MINHA BARRIGA NÃO AJUDOU', 'QUEM ENSABOOU ISSO?', 'EU DEIXEI. FOI DE PROPÓSITO', 'ESSA PEDRA NÃO GOSTOU DE MIM', 'A GRAVIDADE GANHOU DE NOVO', 'CARTA EU ENTREGO. MILAGRE, NÃO', 'DE BAIXO PARECIA MAIS BAIXO', 'NINGUÉM VIU, NÉ?', 'UIUIUIUI...', 'DEDO GRUDENTO TAMBÉM TEM LIMITE'],
  beira: ['PARA LÁ NÃO MORA NINGUÉM', 'NENHUM ENDEREÇO POR ALI', 'O MAPA DO CORREIO ACABA AQUI', 'ATÉ O VENTO DESISTE DESSA SUBIDA', 'NÃO CONSIGO ALCANÇAR AQUI'],
  eco: ['LISO DEMAIS. SÓ COM UM DEGRAU...', 'SE A PEDRA ME RESPONDESSE...', 'PRECISO DE UM CAMINHO QUE VOLTE'],
  pedra: ['HUMPF! NEM SE MEXE', 'É REDONDA... E SE EU SOPRAR?', 'NO PÂNTANO EU SOPRAVA TRONCO...'],
  sai: ['SAI DA FREEENTE!', 'EITA, ELA VEM PRA CÁ!'],
  breu: ['TÁ UM BREU LÁ DENTRO!', 'EU? COM MEDO? ...SIM', 'ALGUMA COISA PISCOU PRA MIM', 'SEM UMA LUZINHA EU NÃO VOU', 'E SE EU COAXAR PRA UM VAGA-LUME?', 'O ESCURO OLHOU DE VOLTA', 'NÃO ENXERGO NEM MINHA BARRIGA'],
  argola: ['ESTÁ RECOLHIDA. A CHAVE DEVE MORAR LÁ EM CIMA', 'QUEM RECOLHEU ISSO MORA NO CAMPO ALTO', 'A LÍNGUA ESCORREGOU. ESTÁ TRANCADA'],
  ducha: ['QUE DUCHA!', 'GELADAAA!', 'JÁ TOMEI BANHO ESTE MÊS!', 'GLUB... PESADA, ESSA ÁGUA'],
};

export function criarPassagens({ cena, mat, col, part }) {
  const ev = [], ult = {}, conta = {}; let t = 0, quieto = 0;
  /** uma fala da lista, na ordem embaralhada e sem repetir a última */
  const diz = (k) => { const L = FALAS[k]; conta[k] = conta[k] === undefined ? Math.floor(Math.random() * L.length) : (conta[k] + 1 + (Math.random() * (L.length > 5 ? 3 : 1) | 0)) % L.length; if (L[conta[k]] === ult[k]) conta[k] = (conta[k] + 1) % L.length; return ult[k] = L[conta[k]]; };
  let balao = null; const falar = (k) => { balao = { texto: diz(k), t: 0 }; ev.push({ tipo: 'fala', texto: balao.texto }); };

  // ── a pedra redonda da fenda ──
  const [pu, pv, pr] = FENDA.pedra, gp = pedraFacetada(pr, pr * 2, 77, [R.matacao, R.matacaoLuz, R.matacaoPe, R.musgoPedra].map((c) => [c, c]), null, REG);
  { const g = gp.attributes.position; for (let i = 0; i < g.count; i++) { const x = g.getX(i), y = g.getY(i) - pr, z = g.getZ(i), l = raiz(x, y, z) || 1, k = pr * (0.94 + 0.09 * Math.sin(x * 2.3 + y * 1.7) * Math.cos(z * 2.1)) / l; g.setXYZ(i, x * k, y * k, z * k); } gp.computeVertexNormals(); }
  const mPedra = new THREE.Mesh(gp, mat); cena.add(mPedra);
  // a grade da colisão é fixa: um sólido onde ela começa (alto, porque no redondo de cima nenhuma pata firma) e outro onde vira ilha
  const [fu, fv] = ROTA.at(-1), solido = [col.adicionar({ x: SX + pu, z: SZ + pv, r: pr * 0.95, base: Y(pu, pv) - 1, topo: Y(pu, pv) + pr * 2.9, tipo: 'pedra-redonda' }), col.adicionar({ x: SX + fu, z: SZ + fv, r: pr * 0.6, base: -50, topo: -50, tipo: 'pedra-redonda' })], lados = [-1.35, 1.35].map((d) => col.adicionar({ x: SX + pu + d, z: SZ + pv - 0.2, r: 1.3, base: Y(pu, pv) - 1, topo: Y(pu, pv) + pr * 2.9, tipo: 'pedra-redonda' })), rola = { s: 0, v: 0, em: 0, vai: false, fim: false, treme: 0 }, eixo = new THREE.Vector3(), giro = new THREE.Quaternion();
  const COMP = ROTA.slice(1).map(([u, v], i) => raiz(u - ROTA[i][0], v - ROTA[i][1])), TOTAL = COMP.reduce((a, b) => a + b, 0);
  const naRota = (s) => { let i = 0; while (i < COMP.length - 1 && s > COMP[i]) s -= COMP[i++]; const f = Math.min(1, s / COMP[i]), a = ROTA[i], b = ROTA[i + 1]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };
  const porPedra = () => { const [u, v] = naRota(rola.s), boia = rola.fim ? LAGOA.nivel - pr * 0.1 : -99, y = Math.max(Y(u, v) + pr * 0.9, boia); mPedra.position.set(SX + u + 0.05 * Math.sin(rola.treme * 40) * Math.min(1, rola.treme * 2), y, SZ + v);
    const cima = rola.vai && rola.em <= 0 || rola.fim ? -50 : Y(pu, pv) + pr * 2.9; for (const o of lados) o.topo = cima; solido[0].topo = cima; solido[0].base = cima < 0 ? -50 : Y(pu, pv) - 1; for (const o of lados) o.base = solido[0].base; solido[1].topo = rola.fim ? y + pr * 0.93 : -50; solido[1].base = rola.fim ? y - pr : -50; };
  porPedra();

  // ── o tronco no fundo da fenda: seco, em pé, encostado na parede ──
  { const [u, v] = FENDA.tronco, y = Y(u, v), alto = FENDA.topo + 0.35, h = alto - y, P = (g, m, c) => { const x = new THREE.Mesh(peca(g, m, c, c, REG), mat); cena.add(x); };
    P(new THREE.CylinderGeometry(0.4, 0.56, h + 0.4, 8), mat4(SX + u, y + h / 2 - 0.2, SZ + v, 0.4), R.tronco); P(new THREE.CylinderGeometry(1.25, 0.9, 0.34, 9), mat4(SX + u, alto - 0.15, SZ + v, 0.2), R.musgo);
    for (const [a, b, l] of [[0.6, 0.35, 0.9], [2.7, 0.55, 1.1], [4.4, 0.72, 0.8]]) P(new THREE.CylinderGeometry(0.06, 0.13, l, 5), mat4(SX + u + Math.cos(a) * 0.65, y + h * b, SZ + v + Math.sin(a) * 0.65, -a, 1, 1, 1, 0, -1.1), R.tronco);
    // encaixado entre duas costelas de pedra: não há volta por trás, onde ele ficaria preso
    for (const d of [-1.3, 1.3]) { P(new THREE.CylinderGeometry(0.42, 0.6, h, 6), mat4(SX + u + d, y + h / 2 - 0.35, SZ + v + 0.25, d), R.rochedo); P(new THREE.IcosahedronGeometry(0.62, 0), mat4(SX + u + d * 1.05, y + h * 0.42, SZ + v + 0.2, d * 2), R.rochedoClaro); col.adicionar({ x: SX + u + d, z: SZ + v + 0.25, r: 0.56, base: y - 0.5, topo: alto - 0.5, tipo: 'costela' }); }
    col.adicionar({ x: SX + u, z: SZ + v, r: 0.46, base: y - 0.5, topo: alto - 0.3, tipo: 'arvore', casca: { n: 8, giro: 0.4, y0: y - 0.4, y1: y + h, r0: 0.56, r1: 0.4 } }); col.adicionar({ x: SX + u, z: SZ + v, r: 1.2, base: alto - 0.32, topo: alto + 0.02, tipo: 'copa', soApoio: true }); }

  // ── o cogumelo do cume: joga o sapo na saliência ──
  const cogumelos = []; { const [u, v] = CUME.cogumelo, y = Y(u, v) - 0.32, g = cogumelo(1, 61, [[R.palha, R.palha], [R.chapeu, R.chapeu], [R.lamela, R.lamela], [R.pinta, R.pinta]], null, null, { lados: 10, pintas: 9, cabo: [0.4, 0.29], perfil: [[1.02, 0.98], [0.9, 1.26], [0.5, 1.49], [0, 1.56]], tamPinta: 2.6 }), m = new THREE.Mesh(g, mat); m.position.set(SX + u, y - 0.03, SZ + v); cena.add(m);
    cogumelos.push({ x: SX + u, z: SZ + v, topo: y + 1.52, r: 1.2, malha: m, mola: 0 }); col.adicionar({ x: SX + u, z: SZ + v, r: 0.4, base: y, topo: y + 1, tipo: 'cogumelo' }); col.adicionar({ x: SX + u, z: SZ + v, r: 1, base: y + 0.95, topo: y + 1.52, tipo: 'chapeu-cogumelo', soApoio: true }); }

  // ── o escorregão ──
  let tombo = null, tenta = 0, tentaPedra = 0, molhado = 0; const pontos = (x, y, z, n, cores) => { for (let i = 0; i < n; i++) { const g = Math.random() * 6.28; part.emitir({ x: x + Math.cos(g) * 0.25, y: y + 0.06, z: z + Math.sin(g) * 0.25, vx: Math.cos(g) * 0.9, vy: 0.5 + Math.random() * 0.8, vz: Math.sin(g) * 0.9, grav: 4, vida: 0.5, cores, tam: 2 }); } };
  const chao = (x, z) => Y(x - SX, z - SZ), X = {
    cogumelos, eventos: ev, pedra: rola, lugarDaPedra: () => mPedra.position, topoDaIlha: () => solido[1].topo, get tombo() { return tombo; }, get balao() { return balao; }, falar,
    /** o sopro acertou a pedra? Ela estremece e desce rolando */
    sopro(sapo, dx, dz, alc = 1) { if (rola.vai || rola.fim) return false; const ex = mPedra.position.x - sapo.x, ez = mPedra.position.z - sapo.z, fr = ex * dx + ez * dz; if (fr < 0.5 || fr > 9 * alc || Math.abs(ex * dz - ez * dx) > pr + 0.3 || Math.abs(sapo.y - chao(mPedra.position.x, mPedra.position.z)) > 2.5) return false; rola.em = fr / 17 + 0.05; rola.vai = true; return true; },
    /** começa a escorregar daqui; subindo = primeiro ele tenta subir um pouco */
    escorregar(sapo, l, subindo) {
      if (tombo || quieto > 0) return; const x0 = sapo.x, z0 = sapo.z, k = 1 / Math.sqrt(1 + Math.min(l.g, 4) ** 2), sala = raiz(x0 - SX - 70, z0 - SZ + 46) < 20; sapo.carga = null; sapo.grudado = sapo.guiado = null; sapo.puloPendente = null; sapo.vx = sapo.vz = sapo.vy = 0;
      tombo = { x0, z0, l, k, t: 0, s: 0, v: 0, sobe: subindo ? 1.05 * k : 0, fase: subindo ? 0 : 2, max: 9 }; sapo.rumo = sapo.rumoAlvo = Math.atan2(-l.u, -l.v); falar(l.beira ? 'beira' : sala ? 'eco' : 'ingreme'); ev.push({ tipo: subindo ? 'patina' : 'escorrega' });
    },
    /** um passo do escorregão no lugar da física normal: patina subindo, fica um instante parado no ar da dúvida e desce de barriga */
    tombar(dt, sapo) {
      // pulou no meio do tombo (sai como num pulo de parede, para longe da rocha) ou foi levado para outro lugar: acabou o escorregão
      const T = tombo; if (T.x !== undefined && (sapo.estado === 'ar' || raiz(sapo.x - T.x, sapo.z - T.z) > 1)) { tombo = null; quieto = 0.4; if (sapo.estado === 'escala') { sapo.estado = 'ar'; sapo.arv = null; sapo.t = 0; sapo.alto = false; sapo.vy = 0; } return; }
      T.t += dt; sapo.angulo = Math.atan2(T.l.u, T.l.v); let estado = 'escala', treme = 0;
      if (T.fase === 0) { const f = Math.min(1, T.t / 0.55); T.s = T.sobe * (f + 0.06 * Math.sin(f * 25)); if (f === 1) { T.fase = 1; T.t = 0; } if (Math.random() < dt * 22) pontos(sapo.x, sapo.y, sapo.z, 1, [6, 13, 5]); }
      else if (T.fase === 1) { treme = 0.035 * Math.sin(T.t * 55); if (T.t > 0.34) { T.fase = 2; T.t = 0; ev.push({ tipo: 'escorrega' }); } }
      else { T.v = Math.min(5.2, T.v + 11 * dt); T.s -= T.v * T.k * dt; if (Math.random() < dt * 40) pontos(sapo.x, sapo.y, sapo.z, 1, [6, 13, 5]); }
      let x = T.x0 - T.l.u * T.s + T.l.v * treme, z = T.z0 - T.l.v * T.s - T.l.u * treme;
      if (T.fase === 2) { const l = ladeira(x - SX, z - SZ); if (l) { T.firme = 0; if (T.s < 0) { const q = 1 - Math.exp(-dt * 8); T.l = { ...T.l, u: T.l.u + (l.u - T.l.u) * q, v: T.l.v + (l.v - T.l.v) * q }; T.x0 = x + T.l.u * T.s; T.z0 = z + T.l.v * T.s; } } else T.firme = (T.firme ?? 0) + dt; }
      const y = chao(x, z); T.x = x; T.z = z; sapo.posar(dt, x, y, z, T.firme > 0 ? 'chao' : estado, y);
      if (T.fase === 2 && (T.firme > 0.12 || T.t > 4)) { tombo = null; quieto = 0.7; sapo.estado = 'pouso'; sapo.t = 0; sapo.sqv = (sapo.sqv ?? 0) + 3.5; sapo.vx = T.l.u * 1.4; sapo.vz = T.l.v * 1.4; sapo.stamina = Math.min(sapo.folegoMax, sapo.stamina + 10); pontos(x, y, z, 9, [6, 13, 5, 7]); ev.push({ tipo: 'sentou' }); }
    },
    /** depois da física normal: ele está insistindo numa parede que não dá? Pisou onde não para em pé? */
    reparar(dt, sapo, e, ant) {
      quieto = Math.max(0, quieto - dt);
      // a pedra vem rolando: ele salta de lado, nunca é atravessado
      if (rola.vai && rola.em <= 0 && rola.v > 0.3) { const p = mPedra.position, a = naRota(rola.s), b = naRota(Math.min(TOTAL, rola.s + 1)), fx = b[0] - a[0], fz = b[1] - a[1], f = raiz(fx, fz) || 1, ex = sapo.x - p.x, ez = sapo.z - p.z; if (raiz(ex, ez) < pr + 1.5 && (ex * fx + ez * fz) / f > -0.6 && Math.abs(sapo.y - p.y) < pr + 1) { const l = (ex * fz - ez * fx) / f, k = l >= 0 ? 1 : -1; if (Math.abs(l) < pr + 0.4) { if (sapo.estado !== 'ar') { sapo.estado = 'ar'; sapo.t = 0; sapo.alto = false; sapo.vy = sapo.vy0 = 5; sapo.carga = null; falar('sai'); } sapo.vx = fz / f * k * 7.5; sapo.vz = -fx / f * k * 7.5; } } }
      if (sapo.nadando || sapo.estado === 'escala' || sapo.estado === 'ar' && sapo.grudado) { tenta = 0; return; }
      const noChao = sapo.estado !== 'ar' && sapo.sobre == null && sapo.y < chao(sapo.x, sapo.z) + 0.12, aqui = noChao && ladeira(sapo.x - SX, sapo.z - SZ);
      if (aqui && chao(sapo.x - aqui.u * 0.6, sapo.z - aqui.v * 0.6) > sapo.y + 0.5) { X.escorregar(sapo, aqui, false); return; }
      if (e.f > 0.35 && !(sapo.carga > 0.1)) { const dx = e.x / e.f, dz = e.z / e.f, l = ladeira(sapo.x + dx * 0.4 - SX, sapo.z + dz * 0.4 - SZ), andou = raiz(sapo.x - ant.x, sapo.z - ant.z) / Math.max(dt, 1e-4), alto = chao(sapo.x + dx * 0.9, sapo.z + dz * 0.9) - sapo.y;
        tenta = l && -(l.u * dx + l.v * dz) > 0.55 && andou < 1.1 && alto > 0.8 ? tenta + dt : Math.max(0, tenta - dt * 2); if (tenta > 0.32 && noChao) { tenta = 0; X.escorregar(sapo, l, true); }
        // empurrando a pedra redonda
        const ex = mPedra.position.x - sapo.x, ez = mPedra.position.z - sapo.z, d = raiz(ex, ez); tentaPedra = !rola.vai && !rola.fim && d < pr + 0.55 && (ex * dx + ez * dz) / d > 0.7 && andou < 1 ? tentaPedra + dt : 0; if (tentaPedra > 0.6) { tentaPedra = -3; rola.treme = 0.4; falar('pedra'); ev.push({ tipo: 'empurra' }); }
      } else tenta = 0;
    },
    /** a cachoeira pesa: puxa para baixo quem está no ar e empurra para fora */
    ducha(dt, sapo, agS) { molhado = Math.max(0, molhado - dt); const d = agS.ducha(sapo.x, sapo.y, sapo.z); if (!d) return; if (sapo.estado === 'ar') { sapo.vy -= 20 * d.q * dt; sapo.vz += 7 * d.q * dt; sapo.grudado = null; } else if (!tombo) sapo.vz += 9 * d.q * dt;
      for (let i = 0; i < 2; i++) { const g = Math.random() * 6.28; part.emitir({ x: sapo.x + Math.cos(g) * 0.3, y: sapo.y + 0.6, z: sapo.z + Math.sin(g) * 0.3, vx: Math.cos(g) * 2.4, vy: 1 + Math.random() * 1.8, vz: Math.sin(g) * 2.4, grav: 9, vida: 0.5, cores: [7, 12, 7], tam: 2 }); }
      if (!molhado) { falar('ducha'); ev.push({ tipo: 'ducha' }); } molhado = 6; },
    passo(dt) {
      t += dt; for (const c of cogumelos) { c.mola *= Math.exp(-dt * 6); const k = c.mola * Math.cos(c.mola * 9); c.malha.scale.set(1 + k * 0.25, 1 - k * 0.35, 1 + k * 0.25); }
      if (balao && (balao.t += dt) > 2.4) balao = null; rola.treme = Math.max(0, rola.treme - dt);
      if (rola.vai) { if (rola.em > 0) { rola.em -= dt; if (rola.em <= 0) { rola.treme = 0.35; ev.push({ tipo: 'pedraVai' }); } } else {
        const a = mPedra.position.clone(); rola.v = Math.min(7.5, rola.v + (rola.s < 1 ? 1.6 : 4.2) * dt); rola.s = Math.min(TOTAL, rola.s + rola.v * dt); if (rola.s >= TOTAL) { rola.vai = false; rola.fim = true; }
        porPedra(); const p = mPedra.position, dx = p.x - a.x, dz = p.z - a.z, d = raiz(dx, dz); if (d > 1e-5) mPedra.quaternion.premultiply(giro.setFromAxisAngle(eixo.set(dz / d, 0, -dx / d), d / pr));
        if (!rola.fim && Math.random() < dt * 26) pontos(p.x, p.y - pr, p.z, 2, [5, 6, 4]);
        if (rola.fim) { for (let i = 0; i < 46; i++) { const g = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; part.emitir({ x: p.x + Math.cos(g) * pr * 0.8, y: LAGOA.nivel + 0.1, z: p.z + Math.sin(g) * pr * 0.8, vx: Math.cos(g) * v, vy: 3 + Math.random() * 4, vz: Math.sin(g) * v, grav: 9, vida: 1, cores: [7, 12, 7, 6], tam: 3 }); } ev.push({ tipo: 'pedraCaiu' }); } } }
      else if (rola.treme > 0 || rola.fim) porPedra();
    },
    /** a pedra já rolou numa visita anterior (jogo salvo) */
    assentar() { Object.assign(rola, { s: TOTAL, v: 0, em: 0, vai: false, fim: true, treme: 0 }); porPedra(); },
    reiniciar() { Object.assign(rola, { s: 0, v: 0, em: 0, vai: false, fim: false, treme: 0 }); mPedra.quaternion.identity(); porPedra(); tombo = balao = null; tenta = tentaPedra = quieto = molhado = 0; ev.length = 0; },
  };
  return X;
}
