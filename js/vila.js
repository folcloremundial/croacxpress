// Vida da vila, no estilo Little Kitty: quintais com cerquinha, caixotes, canteiros e janelas em cada casa; coisas
// em cima dos caixotes que o sapo derruba (vasos e xícaras quebram, regador e balde rolam e voltam depois);
// três mistérios (as meias da Dona Lesma, a carta na garrafa, o poço que responde) e alguns segredos escondidos.
import * as THREE from 'three';
import { altura, LAGOA, POCO } from './terreno.js';
import { materialMundo, R } from './material.js';
import { peca, juntar, mat4, fino, rng } from './geo.js';
import { criarMalhao, quadrados } from './juntos.js';
import { RAIO_CASA, kit } from './casas.js';
import * as Q from './quintal.js';

const DONOS = { lesma: 'DONA LESMA', tatu: 'SEU TATU', tartaruga: 'DONA TARTARUGA', grilos: 'OS GRILOS', coruja: 'DONA CORUJA', correio: 'CHEFE DO CORREIO' };
const BRONCAS = ['EI! MEU VASO!', 'AI, AI... DE NOVO?', 'SAPINHO LEVADO!', 'ESSE ERA O MEU PREFERIDO!', 'TUDO BEM... EU TINHA OUTRO.'];

export function criarVila(cena, mundo, casas, correio) {
  const mat = materialMundo(), sorte = rng(321), pecas = [], col = mundo.col;
  const coisas = [], extras = [], K = (x, z, ry = 0, y) => kit(pecas, col, x, z, ry, null, y);
  // ── a cara de cada morador: o que tem no quintal e o que ele faz ali (afazeres = lugares onde ele trabalha) ──
  function personalidade(c, fr, R0) {
    const lado = fr + Math.PI / 2, P = (f, l) => ({ x: c.x + Math.sin(fr) * f + Math.sin(lado) * l, z: c.z + Math.cos(fr) * f + Math.cos(lado) * l });
    const Y = (p) => altura(p.x, p.z), lista = [];
    if (c.id === 'tatu') {
      // horta de cenouras: três leiras de terra fofa (com as minhoquinhas dele) e a plaquinha
      for (let k = 0; k < 3; k++) { const p = P(0.4 + k * 0.7, R0 + 1.65); Q.leira(K(p.x, p.z, lado), k); }
      { const p = P(-0.15, R0 + 2.0); Q.estaca(K(p.x, p.z, fr), R.casco); }
      const a = P(0.2, R0 + 2.3), b = P(1.7, R0 + 2.3);
      lista.push({ ...a, acao: 'cavar', rumo: lado + Math.PI }, { ...b, acao: 'regar', rumo: lado + Math.PI }, { ...P(1.0, R0 + 2.4), acao: 'cavar', rumo: lado + Math.PI });
      // chaminé de cano na toca, soltando fumacinha
      const ch = P(-0.6, 0.8), ych = altura(c.x, c.z) + 3.1;
      Q.chamine(K(ch.x, ch.z, fr, ych)); fumacas.push({ x: ch.x, y: ych + 0.95, z: ch.z });
    } else if (c.id === 'tartaruga') {
      // varanda de tábuas com cadeira de balanço e mesinha com chá
      const v = P(R0 + 0.6, -1.95), y = Y(P(R0 + 0.6, -1.4)); Q.deque(K(v.x, v.z, fr, y), 2.8, 1.7);
      const cad = P(R0 + 0.6, -1.7), yc = Y(cad) + 0.12, me = P(R0 + 0.75, -2.75); Q.balanco(K(cad.x, cad.z, fr, y + 0.12)); Q.mesinhaCha(K(me.x, me.z, fr + 0.5, y + 0.12));
      lista.push({ ...cad, y: yc + 0.05, acao: 'balancar', rumo: fr, fixo: true }, { ...cad, y: yc + 0.05, acao: 'balancar', rumo: fr, fixo: true }, { ...P(1.5, R0 + 0.6), acao: 'regar', rumo: fr + Math.PI });
    } else if (c.id === 'coruja') {
      // cantinho de leitura ao pé da árvore: banco, pilha de livros e uma luneta para olhar as estrelas
      const b = P(2.6, 1.9), l = P(1.9, -2.95); Q.bancoLeitura(K(b.x, b.z, fr)); Q.luneta(K(l.x, l.z, lado + Math.PI));
      lista.push({ ...P(3.0, 1.3), acao: 'ler', rumo: fr }, { ...P(1.9, -2.4), acao: 'luneta', rumo: lado + Math.PI });
    } else if (c.id === 'grilos') {
      // palco dos grilos: tablado, bandeirolas, luzes e a estante da partitura
      const p = P(R0 + 0.9, -2.4), y = Y(p) + 0.25;
      Q.palco(K(p.x, p.z, fr, y - 0.25));
      col.adicionar({ x: p.x, z: p.z, r: 0.95, base: y - 0.4, topo: y, tipo: 'palco', soApoio: true });
      for (const s of [-0.6, 0, 0.6]) lista.push({ x: p.x + Math.cos(fr) * s, z: p.z - Math.sin(fr) * s, y, acao: 'tocar', rumo: fr });
    } else if (c.id === 'lesma') {
      // horta de alface e o caracol podado no vaso, o orgulho dela
      const h = P(1.9, R0 + 1.5), y = Y(h);
      { const k = K(h.x, h.z, fr, y); k.q(new THREE.CylinderGeometry(0.42, 0.42, 1.45, 9), mat4(0, 0, 0, 0, 1, 1, 0.38, 0, Math.PI / 2), R.terra); for (const s of [-1, 1]) k.q(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 6), mat4(0, 0.07, s * 0.43, 0, 1, 1, 1, 0, Math.PI / 2), R.tronco); for (let i = 0; i < 6; i++) Q.alface(k, ((i % 3) - 1) * 0.45, ((i > 2) - 0.5) * 0.4, i); }
      { const p = P(1.1, R0 + 1.7); Q.estaca(K(p.x, p.z, fr), R.capimVivo); }
      const a = P(-0.4, R0 + 1.7), ya = Y(a);
      Q.caracolPodado(K(a.x, a.z, fr));
      col.adicionar({ x: a.x, z: a.z, r: 0.5, base: ya, topo: ya + 1.2, tipo: 'moita' });
      lista.push({ ...P(-0.4, R0 + 0.8), acao: 'podar', rumo: lado }, { ...P(1.9, R0 + 0.7), acao: 'regar', rumo: lado });
    }
    return lista;
  }

  // ── coisas para derrubar ──
  const FORMAS = {
    vaso: { fragil: true, cor: [R.terra, R.flVermelha] },
    xicara: { fragil: true, cor: [R.nuvemViva, R.flBranca] },
    garrafa: { fragil: true, cor: [R.lirio, R.gota] },
    regador: { fragil: false, cor: [R.gota] },
    balde: { fragil: false, cor: [R.rocha] },
  };
  const colocar = (tipo, x, z, y, dono) => {
    const m = new THREE.Mesh(FORMAS[tipo].g ??= juntar(Q.MIUDEZAS[tipo]().map((q) => peca(...q))), mat); m.position.set(x, y, z); m.rotation.y = sorte() * 6; cena.add(m);
    coisas.push({ tipo, m, x, z, y, x0: x, z0: z, y0: y, vx: 0, vy: 0, vz: 0, gx: 0, gz: 0, estado: 'parado', dono, volta: 0 });
  };
  // caixote: dá pra subir num pulinho e tem coisas em cima
  const caixote = (x, z, dono, itens) => {
    const y = altura(x, z), h = 0.55;
    const ry = sorte(); sorte(); Q.caixote(K(x, z, ry * 0.6, y));
    col.adicionar({ x, z, r: 0.42, base: y - 0.1, topo: y + h, tipo: 'caixote' });
    itens.forEach((t, i) => colocar(t, x + (i - (itens.length - 1) / 2) * 0.28, z + (sorte() - 0.5) * 0.15, y + h, dono));
  };
  // quintal de cada casa: cerquinha atrás, canteiro, caixote com coisas, lanterna
  const quintal = (cx, cz, frente, raio, dono, itens) => {
    const cor = { lesma: R.flRosa, tatu: R.casco, tartaruga: R.capimVivo, grilos: R.flAmarela, coruja: R.lilas }[dono] ?? R.caixa, postes = [];
    for (let k = -5; k <= 5; k++) {
      const a = frente + Math.PI + k * 0.22, px = cx + Math.sin(a) * (raio + 1.4), pz = cz + Math.cos(a) * (raio + 1.4), py = altura(px, pz); postes.push({ x: px, y: py, z: pz }); Q.posteCerca(K(px, pz, a), cor);
      if (k % 2 === 0) col.adicionar({ x: px, z: pz, r: 0.14, base: py - 0.1, topo: py + 0.62, tipo: 'cerca' });
    }
    for (let i = 1; i < postes.length; i++) Q.vaoCerca(K, postes[i - 1], postes[i], i);
    // canteiro com flores de várias cores
    const lado = frente + Math.PI / 2, fx = cx + Math.sin(lado) * (raio + 0.6) + Math.sin(frente) * 0.6, fz = cz + Math.cos(lado) * (raio + 0.6) + Math.cos(frente) * 0.6; Q.canteiro(K(fx, fz, lado));
    // caixote do outro lado e um lampião
    const ox = cx - Math.sin(lado) * (raio + 0.7) + Math.sin(frente) * 0.4, oz = cz - Math.cos(lado) * (raio + 0.7) + Math.cos(frente) * 0.4;
    caixote(ox, oz, dono, itens);
    const lx = cx + Math.sin(frente + 0.7) * (raio + 0.9), lz = cz + Math.cos(frente + 0.7) * (raio + 0.9), ly = altura(lx, lz);
    Q.lampiao(K(lx, lz, frente), cor);
    col.adicionar({ x: lx, z: lz, r: 0.1, base: ly, topo: ly + 1.6, tipo: 'poste' });
  };
  const ITENS = { lesma: ['xicara', 'vaso'], tatu: ['balde', 'garrafa'], tartaruga: ['vaso', 'regador', 'vaso'], grilos: ['xicara', 'garrafa'], coruja: ['vaso', 'xicara'] };
  const RAIO = RAIO_CASA;
  const afazeres = {}, fumacas = [];
  for (const c of casas) {
    const fr = Math.atan2(correio.x - c.x, correio.z - c.z);
    quintal(c.x, c.z, fr, RAIO[c.tipo] ?? 2, c.id, ITENS[c.id] ?? ['vaso']);
    afazeres[c.id] = personalidade(c, fr, RAIO[c.tipo] ?? 2);
  }
  // vila do correio: dois caixotes de encomendas e um varal de cartas
  {
    const fr = Math.atan2(LAGOA.x - correio.x, LAGOA.z - correio.z);
    const L = (dx, dz) => [correio.x + Math.cos(fr) * dx + Math.sin(fr) * dz, correio.z - Math.sin(fr) * dx + Math.cos(fr) * dz];
    { const [x, z] = L(1.4, -0.75); fumacas.push({ x, y: altura(correio.x, correio.z) + 5.3, z }); }   // a chaminé do Correio
    const [ax, az] = L(2.8, 1.6), [bx, bz] = L(3.0, 0.5);
    caixote(ax, az, 'correio', ['xicara']); caixote(bx, bz, 'correio', ['garrafa', 'vaso']);
  }

  // ── mistérios ──
  const meiaG = (cor) => juntar(Q.meia(cor).map((q) => peca(...q)));
  const meias = [];
  const meia = (x, z, y, cor) => { const m = new THREE.Mesh(meiaG(cor), mat); m.position.set(x, y, z); cena.add(m); meias.push({ x, z, y, m, pega: false }); };
  const lesma = casas.find((c) => c.id === 'lesma');
  // 1) no alto da árvore mais perto da casa da lesma (tem que subir no tronco)
  const arv = [...mundo.arvores].sort((p, q) => Math.hypot(p.x - lesma.x, p.z - lesma.z) - Math.hypot(q.x - lesma.x, q.z - lesma.z))[0];
  const copa = col.todos.filter((s) => s.tipo === 'copa').sort((p, q) => Math.hypot(p.x - arv.x, p.z - arv.z) - Math.hypot(q.x - arv.x, q.z - arv.z))[0];
  meia(copa.x, copa.z, copa.topo + 0.02, R.flVermelha);
  // 2) numa folha de lírio da lagoa (pulando de folha em folha)
  const lir = [...mundo.lirios].sort((p, q) => Math.hypot(q.x - LAGOA.x, q.z - LAGOA.z) - Math.hypot(p.x - LAGOA.x, p.z - LAGOA.z))[Math.floor(mundo.lirios.length / 2)];
  meia(lir.x, lir.z, 0, R.gota); meias[1].lirio = lir;
  // 3) em cima das pedras da casa dos grilos (a pedra mais baixa: um pulo bem dado)
  const gr = casas.find((c) => c.id === 'grilos');
  const pg = col.todos.filter((s) => s.pedrinha && Math.hypot(s.x - gr.x, s.z - gr.z) < 5).sort((p, q) => p.topo - q.topo)[0];
  meia(pg.x, pg.z, pg.topo + 0.02, R.flAmarela);

  // garrafa com carta boiando na lagoa
  const garrafa = { x: LAGOA.x + 9, z: LAGOA.z - 5, achada: false };
  garrafa.m = new THREE.Mesh(juntar(Q.garrafaCarta().map((q) => peca(...q))), mat);
  cena.add(garrafa.m);

  // poço velho do bosque: seco, responde ao coaxo
  const poco = { ...POCO }; poco.y = altura(poco.x, poco.z);
  Q.poco(K(poco.x, poco.z, 0, poco.y));
  col.adicionar({ x: poco.x, z: poco.z, r: 1.0, base: poco.y - 0.5, topo: poco.y + 0.85, tipo: 'poco' });
  poco.agua = new THREE.Mesh(peca(new THREE.CircleGeometry(0.8, 8), mat4(0, 0, 0, 0, 1, 1, 1, -Math.PI / 2), R.gota), mat);
  poco.agua.position.set(poco.x, poco.y + 0.15, poco.z); poco.agua.visible = false; cena.add(poco.agua);

  // ── segredos ──
  // patinho de borracha na lagoa
  const pato = { x: LAGOA.x - 7, z: LAGOA.z + 4 };
  pato.m = new THREE.Mesh(juntar(Q.patinho().map((q) => peca(...q))), mat);
  cena.add(pato.m);
  // plaquinha escondida no alto do morro
  const placa = { x: 14, z: -92 }; placa.y = altura(placa.x, placa.z);
  Q.placaCoracao(K(placa.x, placa.z, 0.4));

  criarMalhao(cena, mat, quadrados(pecas, 12));

  // ── atualização ──
  function atualizar(t, dt, sapo, ag, ev) {
    for (const o of coisas) {
      if (o.estado === 'parado') {
        const dx = o.x - sapo.x, dz = o.z - sapo.z, d = Math.hypot(dx, dz);
        if (d < 0.5 && sapo.y > o.y - 0.45 && sapo.y < o.y + 0.5) {
          const k = d > 1e-3 ? 1 / d : 0, vx = sapo.vx || dx * k, vz = sapo.vz || dz * k, vm = Math.hypot(vx, vz) || 1;
          o.vx = (vx / vm) * 2.2 + dx * k * 0.6; o.vz = (vz / vm) * 2.2 + dz * k * 0.6; o.vy = 2.0; o.gx = (sorte() - 0.5) * 12; o.gz = (sorte() - 0.5) * 12;
          o.estado = 'caindo'; ev.push({ tipo: 'empurrou', obj: o });
        }
      } else if (o.estado === 'caindo') {
        o.vy -= 15 * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt;
        o.m.rotation.x += o.gx * dt; o.m.rotation.z += o.gz * dt;
        const chao = Math.max(altura(o.x, o.z), col.apoio(o.x, o.z, o.y, 0, 0.05));
        if (o.y <= chao && o.vy < 0) {
          o.y = chao;
          if (FORMAS[o.tipo].fragil) { o.estado = 'quebrado'; o.m.visible = false; o.volta = 40; ev.push({ tipo: 'quebrou', obj: o }); }
          else { o.estado = 'rolando'; o.m.rotation.x = Math.PI / 2; o.vy = 0; o.volta = 40; ev.push({ tipo: 'tombou', obj: o }); }
        }
        o.m.position.set(o.x, o.y, o.z);
      } else if (o.estado === 'rolando') {
        // rola um pouco e para, deitado
        o.vx *= Math.exp(-dt * 3); o.vz *= Math.exp(-dt * 3); o.x += o.vx * dt; o.z += o.vz * dt; o.y = altura(o.x, o.z) + 0.1;
        o.m.rotation.y += Math.hypot(o.vx, o.vz) * dt * 2; o.m.position.set(o.x, o.y, o.z);
      }
      // volta para o lugar quando o sapo está longe (alguém arrumou)
      if (o.estado !== 'parado' && o.estado !== 'caindo' && (o.volta -= dt) <= 0 && Math.hypot(o.x0 - sapo.x, o.z0 - sapo.z) > 10) {
        Object.assign(o, { x: o.x0, z: o.z0, y: o.y0, estado: 'parado' }); o.m.visible = true; o.m.rotation.set(0, sorte() * 6, 0); o.m.position.set(o.x, o.y, o.z);
      }
    }
    // meias: a do lírio boia junto com a folha
    for (const m of meias) {
      if (m.pega) continue;
      if (m.lirio) { m.x = m.lirio.x; m.z = m.lirio.z; m.y = m.lirio.malha.position.y + 0.05; }
      m.m.position.set(m.x, m.y + Math.sin(t * 3 + m.x) * 0.03, m.z); m.m.rotation.y = t * 1.2;
      if (Math.hypot(m.x - sapo.x, m.z - sapo.z) < 0.9 && Math.abs(m.y - sapo.y) < 0.9) { m.pega = true; m.m.visible = false; ev.push({ tipo: 'meia', n: meias.filter((q) => q.pega).length }); }
    }
    // garrafa e patinho boiam na lagoa
    for (const b of [garrafa, pato]) {
      if (!b.m.visible) continue;
      const sup = ag.superficie(b.x, b.z), prof = ag.profundidade(b.x, b.z);
      b.m.position.set(b.x, (prof > 0.05 ? sup : altura(b.x, b.z)) + Math.sin(t * 1.7 + b.x) * 0.03, b.z); b.m.rotation.y = Math.sin(t * 0.4 + b.z) * 0.8;
      if (b === pato && b.giro) { b.giro -= dt; b.m.rotation.y += b.giro * 12; }
    }
    if (!garrafa.achada && Math.hypot(garrafa.x - sapo.x, garrafa.z - sapo.z) < 0.9) { garrafa.achada = true; garrafa.m.visible = false; ev.push({ tipo: 'garrafa' }); }
    const dp = Math.hypot(pato.x - sapo.x, pato.z - sapo.z);
    if (dp < 0.7 && !pato.tocou) { pato.tocou = true; pato.giro = 0.6; ev.push({ tipo: 'pato' }); } else if (dp > 1.4) pato.tocou = false;
    const dl = Math.hypot(placa.x - sapo.x, placa.z - sapo.z);
    if (dl < 1.2 && !placa.lida) { placa.lida = true; ev.push({ tipo: 'placa' }); } else if (dl > 4) placa.lida = false;
  }
  const dono = (id) => DONOS[id] ?? '';
  const bronca = () => BRONCAS[Math.floor(sorte() * BRONCAS.length)];
  return { coisas, meias, garrafa, poco, pato, placa, atualizar, dono, bronca, afazeres, fumacas };
}
