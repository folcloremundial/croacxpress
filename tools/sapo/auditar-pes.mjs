// Auditoria do contato pé × chão: node tools/sapo/auditar-pes.mjs <pasta do jogo> [saida.json]
// Põe o sapo parado (e andando) em muitos pontos de cada tipo de relevo e mede, com raio contra a MALHA DESENHADA, a
// distância entre a sola e o chão: positivo = flutua, negativo = afunda. Só mede quem está no chão (chao, pouso, agacha).
import { writeFile } from 'node:fs/promises';
import { abrir } from './bancada.mjs';
const [raiz = 'sapo', saida] = process.argv.slice(2);
const FILTRO = process.env.TIPO;   // TIPO=rampa mede só um tipo de relevo
const AREAS = { vale: ['trilha e campo', 'rampa', 'beira de barranco', 'margem', 'pedra', 'toco'], bosque: ['chão do bosque', 'pedra do bosque', 'raiz'] };
const partes = await Promise.all(Object.entries(AREAS).flatMap(([area, tipos]) => tipos.filter((t) => !FILTRO || t.includes(FILTRO)).map((t) => [area, t])).map(async ([area, tipo]) => {
  const { p, erros, fechar } = await abrir(raiz, { virtual: true, desenhar: false, tela: { width: 422, height: 195 }, dpr: 1 });
  const r = await p.evaluate(async ({ area, tipo }) => {
    const THREE = await import('./vendor/three.module.js').catch(() => import('three')); const T = await import('./js/terreno.js');
    const J = __jogo, { sapo, cam, est, controle } = J; if (area === 'bosque') J.irBosque(true);
    let s = 99; const ac = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const col = area === 'bosque' ? J.bosque.col : J.mundo.col, pts = [];
    const vazio = (x, z) => col.apoio(x, z, 99, 1.2, 0) === -Infinity && !col.bate(x, z, 0.5, T.altura(x, z), 0, 0.6);
    for (let k = 0; k < 40000 && pts.length < 24; k++) {
      const x = area === 'bosque' ? 372 + ac() * 56 : -34 + ac() * 68, z = area === 'bosque' ? -28 + ac() * 56 : -38 + ac() * 76, ny = T.normal(x, z)[1], dr = T.distRio(x, z);
      const lados = [[0.35, 0], [-0.35, 0], [0, 0.35], [0, -0.35]].map(([a, b]) => T.normal(x + a, z + b)[1]), mn = Math.min(ny, ...lados), dl = Math.hypot(x - 6, (z - 28) * 1.15), agua = dr < 2.8 || dl < 10;
      let y = null;
      if (tipo === 'trilha e campo') { if (agua || mn < 0.96 || !vazio(x, z)) continue; }
      else if (tipo === 'rampa') { if (agua || ny > 0.93 || ny < 0.78 || !vazio(x, z)) continue; }
      else if (tipo === 'beira de barranco') { if (agua || ny < 0.8 || mn > 0.72 || !vazio(x, z)) continue; }
      else if (tipo === 'margem') { if (!((dr > 1.5 && dr < 2.4) || (dl > 7.5 && dl < 9.5)) || !vazio(x, z)) continue; }
      else if (tipo === 'chão do bosque') { if (Math.hypot(x - 400, z) > 27 || !vazio(x, z)) continue; }
      else {
        const L = col.todos.filter((o) => (tipo === 'raiz' ? o.tipo === 'arvore' : tipo === 'toco' ? o.tipo === 'toco' : o.tipo === 'pedra' && o.r > 0.35 && o.r < 1.3 && !(area === 'bosque' && o.topo - o.base > 1.5))), o = L[pts.length % L.length], a = ac() * 6.283;
        const d = tipo === 'raiz' ? o.r * 1.2 + 0.45 + ac() * 0.7 : Math.sqrt(ac()) * (o.r + 0.15), px = o.x + Math.cos(a) * d, pz = o.z + Math.sin(a) * d;
        if (tipo !== 'raiz') y = o.topo; pts.push({ x: px, z: pz, y }); continue;
      }
      pts.push({ x, z, y });
    }
    const pes = ['FrontFootL', 'FrontFootR', 'BackFootL', 'BackFootR'].map((n) => sapo.corpo.getObjectByName(n)), V = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), rc = new THREE.Raycaster();
    const M = new THREE.Matrix4(), sol = [];
    let alvos = [];
    const juntaAlvos = () => { alvos = []; let c = sapo.corpo.parent; const grupo = c.getObjectByName('pernasSapo'); c.traverse((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.pernaSapo && o.visible) { let q = o, dentro = false; while (q) { if (q === sapo.corpo || q === grupo) dentro = true; q = q.parent; } if (dentro || o.name === 'ceu' || o.material.transparent) return; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const e = o.geometry.boundingSphere; if (o.geometry.type === 'SphereGeometry' && e.radius > 100) return; if (o.userData.malhao) return; if (o.geometry.attributes.aRampa) alvos.push(o); } });
      // o malhão guarda cada pedaço do mapa em 4 versões (perto … longe) e só desenha uma: aqui vale a de perto, que é a que se vê embaixo do sapo
      const ML = (area === 'bosque' ? J.bosque : J.mundo).malhao; for (const t of ML.blocos) for (const [de, n] of [t.n[0], t.fino]) { if (!n) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', ML.malha.geometry.attributes.position); g.setDrawRange(de, n); g.boundingSphere = t.esf; const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial()); m.updateMatrixWorld(); alvos.push(m); } };
    const chaoVisto = (x, y, z) => { rc.set(V.set(x, y + 0.24, z), D); rc.far = 1.2; const h = rc.intersectObjects(alvos.filter((o) => { const e = o.geometry.boundingSphere, c = e.center; return Math.hypot(c.x * o.matrixWorld.elements[0] + o.matrixWorld.elements[12] - x, c.z * o.matrixWorld.elements[10] + o.matrixWorld.elements[14] - z) < e.radius + 0.5; }), false); return h.length ? h[0].point.y : null; };
    juntaAlvos();
    const medir = (out) => {
      const g = sapo.corpo.parent.getObjectByName('pernasSapo'); if (!g) return;
      if (!sol.length) for (const pe of pes) { pe.getWorldPosition(V); let m = null; for (const c of g.getObjectByName('pernasDedos')?.skeleton.bones ?? []) { const e = c.matrixWorld.elements; if (Math.hypot(e[12] - V.x, e[14] - V.z) < 0.03 && Math.abs(e[13] - V.y) < 0.03) m = c; } sol.push(m); }
      sol.forEach((m, i) => { if (!m) return; for (const zl of i < 2 ? [0, 0.1] : [0, 0.12, 0.22]) { V.set(0, -0.011, zl).applyMatrix4(m.matrixWorld); const x = V.x, y = V.y, z = V.z, c = chaoVisto(x, y, z); out.push(c === null ? 0.5 : y - c); } });
    };
    const parado = [], andando = [], pontos = [];
    for (const q of pts) {
      sapo.nadando = false; sapo.estado = 'chao'; sapo.vx = sapo.vz = sapo.vy = 0; controle.teclas.clear(); controle.j = null; __semear(7);
      sapo.colocar(q.x, q.z); if (q.y !== null) sapo.y = sapo.sy = sapo.chaoY = q.y; sapo.rumo = sapo.rumoAlvo = ac() * 6.283; cam.yaw = sapo.rumo + Math.PI;
      __quadros(45, () => { est.falas = []; est.trans = null; est.fome = 100; }); if (sapo.nadando) continue;
      const a = []; medir(a); parado.push(...a); pontos.push({ x: +sapo.x.toFixed(2), z: +sapo.z.toFixed(2), pior: +(1000 * a.reduce((m, v) => (Math.abs(v) > Math.abs(m) ? v : m), 0)).toFixed(0) });
      controle.j = { id: 99, cx: 60, cy: 60, px: 60, py: 34 };
      __quadros(50, (i) => { est.falas = []; est.trans = null; if (i % 7 === 3 && !sapo.nadando && ['chao', 'pouso', 'agacha'].includes(sapo.estado)) medir(andando); }); controle.j = null;
    }
    return { parado, andando, pontos };
  }, { area, tipo });
  if (erros.length) console.log('ERROS', tipo, erros.slice(0, 3)); await fechar(); return [tipo, r];
}));
const res = (l) => { const o = [...l].sort((a, b) => a - b), q = (f) => Math.round(1000 * (o[Math.floor(f * (o.length - 1))] ?? 0)); return { amostras: l.length, 'afunda >2 cm %': +(100 * l.filter((v) => v < -0.02).length / l.length).toFixed(1), 'flutua 4–25 cm %': +(100 * l.filter((v) => v > 0.04 && v < 0.25).length / l.length).toFixed(1), 'fora da beirada %': +(100 * l.filter((v) => v >= 0.25).length / l.length).toFixed(1), 'p5 mm': q(0.05), 'p50 mm': q(0.5), 'p95 mm': q(0.95) }; };
console.log('PARADO'); console.table(Object.fromEntries(partes.map(([t, r]) => [t, res(r.parado)]))); console.log('ANDANDO'); console.table(Object.fromEntries(partes.map(([t, r]) => [t, res(r.andando)])));
if (saida) await writeFile(saida, JSON.stringify(Object.fromEntries(partes)));
