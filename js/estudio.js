// Estúdio do sapo: o carteiro sozinho num chão liso, fazendo cada movimento numa "esteira" (anda e pula de verdade,
// mas volta ao centro a cada quadro). Serve para comparar quadro a quadro com as referências do cofre
// (Referências/Sapo) e para acompanhar a evolução gráfica. Não faz parte do jogo.
// ?modo=parado|arrastar|andar|pulinho|pulo|alto|nado|coaxo  &cam=lado|tras|frente|tresq  &pausa=1  &t=segundos (fotos de teste)
import * as THREE from 'three';
import { carregarSapo } from './sapo.js';
import { uniformes, PICO8 } from './material.js';
import { altura } from './terreno.js';
import { criarEsteira } from './esteira.js';

const P = new URLSearchParams(location.search);
const X0 = -397, Z0 = 6, Y0 = altura(X0, Z0);
const canvas = document.getElementById('tela');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
renderer.setPixelRatio(1);
const cena = new THREE.Scene(); cena.background = new THREE.Color(PICO8[15]);
const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);

// chão em xadrez grande (1 casa = 25 cm) para dar noção de passo e altura
{
  const n = 64, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#c2c3c7' : '#fff1e8'; g.fillRect(i * 8, j * 8, 8, 8); }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t }));
  chao.position.set(X0, Y0 - 0.001, Z0); cena.add(chao);
}
// água do modo nado (meio transparente, como no jogo)
const NIVEL = Y0 + 0.55;
const agua = new THREE.Mesh(new THREE.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: PICO8[12] }));
agua.position.set(X0, NIVEL, Z0); agua.renderOrder = 3; cena.add(agua);

const manchas = await (await fetch('assets/manchas.json')).json();
const sapo = await carregarSapo(cena, 'assets/sapo-carteiro.glb', manchas);
window.__sapo = sapo;
sapo.colocar(X0, Z0); sapo.rumo = sapo.rumoAlvo = 0;

const seca = { superficie: () => -99, profundidade: () => 0, velocidade: () => ({ x: 0, z: 0 }), perturbar() {} };
const molhada = { superficie: () => NIVEL, profundidade: () => 1.2, velocidade: () => ({ x: 0, z: 0 }), perturbar() {} };
const col = { apoio: () => -Infinity, empurrar: (x, z) => ({ x, z, bateu: false }), adicionar() {}, todos: [] };

const MODOS = { parado: { f: 0 }, arrastar: { f: 0.17 }, andar: { f: 0.32 }, pulinho: { f: 0.72 }, pulo: { f: 1 }, alto: { f: 0, botao: true }, nado: { f: 0.6, agua: true }, coaxo: { f: 0, coaxo: true } };
const CAMS = { lado: Math.PI / 2, tras: Math.PI, frente: 0, tresq: Math.PI * 0.75 };
let modo = MODOS[P.get('modo')] ? P.get('modo') : 'andar', cam = CAMS[P.get('cam')] !== undefined ? P.get('cam') : 'lado';
const pausa = P.get('pausa') === '1', ALTO_CAM = +(P.get('alto') ?? 0.7);
const esteira = criarEsteira();
let espera = 0.45;

const barra = document.getElementById('barra');
function botoes() {
  barra.innerHTML = '';
  for (const m of Object.keys(MODOS)) { const b = document.createElement('button'); b.textContent = m.toUpperCase(); b.className = m === modo ? 'ativo' : ''; b.onclick = () => { modo = m; reiniciar(); botoes(); }; barra.append(b); }
  for (const c of Object.keys(CAMS)) { const b = document.createElement('button'); b.textContent = 'CÂMERA ' + c.toUpperCase(); b.className = c === cam ? 'ativo' : ''; b.onclick = () => { cam = c; botoes(); }; barra.append(b); }
}
botoes();
function reiniciar() { sapo.nadando = false; sapo.estado = 'chao'; sapo.colocar(X0, Z0); sapo.rumo = sapo.rumoAlvo = 0; agua.visible = !!MODOS[modo].agua; }
reiniciar();

function tamanho() {
  const w = innerWidth, h = innerHeight, k = Math.max(2, Math.round(Math.min(w, h) / 240));
  renderer.setSize(Math.ceil(w / k), Math.ceil(h / k), false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', tamanho); tamanho();

function passo(dt) {
  const m = MODOS[modo];
  // anda sempre para a frente (+z do sapo); a esteira devolve ele ao centro
  sapo.atualizar(dt, { x: 0, z: m.f, f: m.f }, { agua: m.agua ? molhada : seca, cogumelos: [], lirios: [], col });
  sapo.stamina = 100;
  uniformes.corteAgua.value = sapo.nadando && sapo.nivelAgua !== undefined ? sapo.nivelAgua - 0.01 : -9999; uniformes.projCam.value.copy(camera.projectionMatrix);
  if (m.coaxo) { espera += dt; if (espera > 1.2) { sapo.coaxar(); espera = 0; } }
  if (m.botao) { espera = sapo.estado === 'chao' ? espera + dt : 0; if (espera > 0.5) { sapo.pular(0, 1, 0.6); espera = 0; } }
  const vx = sapo.vx, vz = sapo.vz;
  sapo.marcha.levar(X0 - sapo.x, Z0 - sapo.z); sapo.x = X0; sapo.z = Z0; sapo.rumo = sapo.rumoAlvo = 0;
  esteira.atualizar(dt, sapo, cena); for (const o of cena.children) if (o.userData.vida !== undefined) { o.position.x -= vx * dt; o.position.z -= vz * dt; }   // esteira: a água corre para trás
  if (!m.agua && sapo.estado !== 'ar') { sapo.sy = sapo.y = Y0; }
}
function desenhar(t) {
  uniformes.tempo.value = t;
  const a = CAMS[cam], d = 3, yc = Math.max(Y0, sapo.y - sapo.afunda * 0), alvo = new THREE.Vector3(X0, yc + 0.3, Z0);
  camera.position.set(X0 + Math.sin(a) * d, yc + ALTO_CAM, Z0 + Math.cos(a) * d); camera.lookAt(alvo);
  renderer.render(cena, camera);
}
// fotos de teste: avança o tempo em passos fixos até ?t e para
window.__ambiente = { seca, molhada, col };   // testes: atualizar o sapo com outra entrada
window.__avancar = (seg) => { for (let i = 0; i < Math.round(seg * 120); i++) passo(1 / 120); desenhar(performance.now() / 1000); };
let ant = performance.now();
function quadro(agora) {
  const dt = Math.min(0.05, (agora - ant) / 1000); ant = agora;
  if (!pausa) passo(dt);
  desenhar(agora / 1000);
  requestAnimationFrame(quadro);
}
if (P.get('t')) window.__avancar(+P.get('t'));
requestAnimationFrame(quadro);
window.__pronto = true;
