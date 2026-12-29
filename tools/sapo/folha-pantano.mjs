// Fotos dos moradores do Pântano, um por um, com o material do jogo:
//   node tools/sapo/folha-pantano.mjs <pasta do jogo> <prefixo de saída> [nomes] [vistas]
import { writeFileSync } from 'node:fs';
import { abrir } from './bancada.mjs';
const [raiz, saida, quais = 'maestro,cururu,rita,pim,girinos,ladislau,jaca', vistas = 'tq,frente,lado,costas'] = process.argv.slice(2);
const { p, erros, fechar } = await abrir(raiz, { virtual: true, tela: { width: 320, height: 240 }, dpr: 1 });
const r = await p.evaluate(async ([quais, vistas]) => {
  const THREE = await import('three'), M = await import('./js/pantano-moradores.js'), { uniformes } = await import('./js/material.js'); await M.carregarBases('./assets/');
  window.__desenhar = true; const ROSTO = { maestro: [0, 0.95, 0.45, 0.62], cururu: [0, 0.52, 0.35, 0.44], rita: [0, 0.82, 0.3, 0.46], pim: [0, 0.3, 0.2, 0.32], girinos: [0, 0.3, 0.05, 0.34], ladislau: [0, 0.8, 0.3, 0.6], jaca: [0, 0.75, 2.7, 0.95] }; const G = { tq: [0.65, 0.22], frente: [0, 0.1], lado: [Math.PI / 2, 0.06], costas: [Math.PI + 0.4, 0.3], rosto: [0.45, 0.12], cara: [0, 0.05], dorme: [0.45, 0.12], cima: [0.3, 0.9] }, out = {}, W = 192;
  const ren = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true }); ren.setSize(W, W, false); ren.setPixelRatio(1);
  for (const n of quais) {
    const q = M[n](), cena = new THREE.Scene(); cena.background = new THREE.Color(0xc2c3c7); q.posar({}); q.mesh.frustumCulled = false; cena.add(q.mesh); q.mesh.geometry.computeBoundingBox(); const bb = q.mesh.geometry.boundingBox, c = bb.getCenter(new THREE.Vector3()), s = bb.getSize(new THREE.Vector3());
    for (const v of vistas) { const [y, x] = G[v], cam = new THREE.PerspectiveCamera(24, 1, 0.05, 80), alvo = c.clone(); let raio = s.length() * 0.5; q.posar({ pisca: v === 'dorme' ? 1 : 0 }); if (['rosto', 'cara', 'dorme'].includes(v)) { alvo.fromArray(ROSTO[n]); raio = ROSTO[n][3]; }
      cam.position.set(alvo.x + Math.sin(y) * Math.cos(x) * raio / 0.25, alvo.y + Math.sin(x) * raio / 0.25, alvo.z + Math.cos(y) * Math.cos(x) * raio / 0.25); cam.lookAt(alvo); ren.render(cena, cam); out[`${n}-${v}`] = ren.domElement.toDataURL(); }
    out['_' + n] = [q.mesh.geometry.attributes.position.count / 3, s.toArray().map((k) => +k.toFixed(2))];
  }
  { // a turma em escala real, com o carteiro no meio
    const cena = new THREE.Scene(); cena.background = new THREE.Color(0xc2c3c7); ren.setSize(540, 260, false);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-1.5708), new THREE.MeshBasicMaterial({ color: 0x83769c })); chao.position.y = -0.01; cena.add(chao);
    for (const [n, x, z, g] of [['jaca', 0.3, -3.1, 1.25], ['maestro', -2.9, 0.1, 0.35], ['cururu', -0.2, 0.9, 0.2], ['rita', 1.25, 0.9, -0.05], ['pim', 2.2, 1.6, -0.2], ['girinos', 3.0, 1.6, -0.3], ['ladislau', 3.75, 0.0, -0.3]]) { const q = M[n](); q.posar({}); q.mesh.frustumCulled = false; q.mesh.position.set(x, 0, z); q.mesh.rotation.y = g; cena.add(q.mesh); }
    const { sapo } = __jogo, { altura } = await import('./js/terreno.js'); let bom = [0, 0], pior = 1e9;   // o carteiro posa em chão plano; as pernas são peças à parte e vêm junto
    for (let x = -30; x <= 30; x += 1.5) for (let z = -30; z <= 40; z += 1.5) { const h = altura(x, z); let d = h < 0.35 ? 9 : 0; for (let a = 0; a < 12; a++) d = Math.max(d, Math.abs(altura(x + Math.cos(a / 2), z + Math.sin(a / 2)) - h)); if (d < pior) { pior = d; bom = [x, z]; } }
    sapo.colocar(...bom); __quadros(120); sapo.corpo.updateMatrixWorld(true); const pernas = sapo.corpo.parent.getObjectByName('pernasSapo'), antes = sapo.corpo.matrixWorld.clone(), y = sapo.corpo.position.y - sapo.sy; cena.add(sapo.corpo); sapo.corpo.position.set(-1.4, y, 1.7); sapo.corpo.rotation.set(sapo.corpo.rotation.x, 0.5, sapo.corpo.rotation.z); sapo.corpo.updateMatrixWorld(true);
    const leva = new THREE.Group(); leva.matrixAutoUpdate = false; leva.matrix.copy(sapo.corpo.matrixWorld).multiply(antes.invert()); pernas.matrix.identity(); leva.add(pernas); cena.add(leva);
    const cam = new THREE.PerspectiveCamera(22, 540 / 260, 0.1, 80); cam.position.set(0.35, 4.6, 11.6); cam.lookAt(0.35, 0.5, 0); uniformes.corteAgua.value = -9999; ren.render(cena, cam); out['turma-'] = ren.domElement.toDataURL();
  }
  return out;
}, [quais.split(','), vistas.split(',')]);
for (const k in r) if (k[0] === '_') console.log(k.slice(1), r[k][0], 'triângulos', r[k][1].join(' × '), 'm'); else writeFileSync(`${saida}${k}.png`, Buffer.from(r[k].split(',')[1], 'base64'));
if (erros.length) console.log('ERROS', erros); await fechar();
