// O Croac aparece: o Deus Sapo, de pedra e coroa, bravo, com o céu fechando e o trovão lá longe. Nada pula na tela, nada pisca forte e nenhum som começa alto: o céu
// escurece em dois segundos e o trovão cresce devagar (som.trovaoLonge). O que foi trapaceado vai embora pulando, como sapinhos. 1ª e 2ª vez: aviso. 3ª: o castigo.
import * as THREE from 'three';
import { criarSapoMenu } from '../../js/menu-sapo.js';
import { uniformes } from '../../js/material.js';
import { criarNuvemDoCastigo } from '../../js/castigo.js';
import { quepeTorto } from '../../js/chapeus.js';
import { criarDeusSapo } from './deusSapo.js';

const lin = (h) => new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace), cor = (h) => new THREE.MeshBasicMaterial({ color: lin(h) }), liso = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** onde fica o carteirinho: ao pé do trono, do lado de fora do cartão */
const CARTEIRO = [-0.74, 3.0];
/** o quepe torto do castigo na cabeça do boneco do menu, que não é o sapo do jogo */
function quepeDoCastigo(c) {
  const casas = {}, f = { chapeu: '', rumo: 0, chapeusFeitos: casas, naCabeca(o, x = 0, y = 0, z = 0) { c.corpo.updateMatrixWorld(true); c.corpo.add(o); o.position.set(x, 0.43 + y, 0.2 + z); c.corpo.updateMatrixWorld(true); c.cabeca.attach(o); } }; quepeTorto(f); casas.torto.scale.multiplyScalar(0.74);
  const retos = []; c.corpo.traverse((o) => ['Quepe', 'Aba', 'Distintivo'].includes(o.userData.nomeM) && retos.push(o)); return { visivel(v) { casas.torto.visible = v; for (const o of retos) o.visible = !v; } };
}
const REVISAO = 'reclamacoes.html#revisao';
const O_QUE = { moedas: ['AS MOEDAS FALSAS CRIARAM PERNA E FORAM EMBORA.', 'moeda'], velocidade: ['AS MOLAS ESCONDIDAS NO SEU PÉ FORAM EMBORA PULANDO.', 'mola'], voo: ['AS MOLAS ESCONDIDAS NO SEU PÉ FORAM EMBORA PULANDO.', 'mola'], hitbox: ['A LÍNGUA DE ELÁSTICO VOLTOU PARA A GAVETA.', 'mola'], passe: ['O CARIMBO PINTADO À MÃO VOLTOU PARA O BALCÃO.', 'bilhete'] };
export function textos({ n, tipo }) {
  const [foi] = O_QUE[tipo] ?? O_QUE.moedas;
  if (n >= 3) return ['AGORA VAI CHOVER', ['EU AVISEI DUAS VEZES, CARTEIRO.', 'DE HOJE EM DIANTE UMA NUVEM VAI COM VOCÊ, O QUEPE FICA TORTO, OS MORADORES RECUSAM AS CARTAS E A LOJA NÃO VENDE POR MOEDAS.'], 'O QUE FOI COMPRADO DE VERDADE CONTINUA SEU. FOI ENGANO? PEÇA REVISÃO COM O CÓDIGO'];
  return n === 2 ? ['DE NOVO, CARTEIRO?', [foi, 'ESTE É O ÚLTIMO AVISO.'], 'NA PRÓXIMA, O CASTIGO É PARA SEMPRE. FOI ENGANO? PEÇA REVISÃO COM O CÓDIGO'] : ['CROAC! EU VI ISSO.', [foi, 'O SEU PROGRESSO DE VERDADE ESTÁ GUARDADO.'], 'JOGUE LIMPO: QUEM INSISTE GANHA UM CASTIGO PARA SEMPRE. FOI ENGANO? PEÇA REVISÃO COM O CÓDIGO'];
}

/** o céu: faixas de cor chapada, com xadrez só na troca. fecha de 0 (fim de tarde) a 1 (tempestade), descendo de cima */
function ceu() {
  const U = { fecha: { value: 0 }, px: { value: 3 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = vec4(position.xy, 0.999, 1.0); }',
    fragmentShader: `varying vec2 vU; uniform float fecha, px; vec3 P(int i){ return i == 0 ? vec3(0.114, 0.169, 0.325) : i == 1 ? vec3(0.494, 0.145, 0.325) : i == 2 ? vec3(1.0, 0.467, 0.659) : i == 3 ? vec3(1.0, 0.639, 0.0) : i == 4 ? vec3(0.0) : vec3(0.373, 0.341, 0.31); }
      void main(){ vec2 c = floor(gl_FragCoord.xy / px); float x = mod(c.x + c.y, 2.0) * 0.035, y = vU.y + x; vec3 tarde = y > 0.86 ? P(0) : y > 0.62 ? P(1) : y > 0.44 ? P(2) : P(3), noite = y > 0.8 ? P(4) : P(0);
        float f = 1.12 - fecha * 1.3; gl_FragColor = vec4(y > f ? noite : tarde, 1.0); }` })); m.frustumCulled = false; m.renderOrder = -10; return { m, U };
}
function nuvem(semente) {
  const g = new THREE.Group(); for (let k = 0; k < 6; k++) { const s = Math.sin(semente * 9.1 + k * 4.7) * 0.5 + 0.5, x = (k - 2.5) * 0.42, r = 0.34 + s * 0.2 - Math.abs(k - 2.5) * 0.05; const a = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), cor(0x83769c)), b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.98, 1), cor(0x5f574f)); a.position.set(x, 0.06, 0); b.position.set(x + 0.02, -0.06, 0.03); a.scale.y = b.scale.y = 0.72; g.add(a, b); } return g;
}
function raio() { const L = [[0, 0], [-0.16, -0.42], [0.06, -0.48], [-0.1, -0.95], [0.1, -1.02], [-0.05, -1.5]], g = new THREE.Group(); for (let k = 0; k + 1 < L.length; k++) { const [x, y] = L[k], [u, v] = L[k + 1], m = new THREE.Mesh(new THREE.BoxGeometry(0.07, Math.hypot(u - x, v - y) + 0.05, 0.02), cor(k % 2 ? 0xffa300 : 0xffec27)); m.position.set((x + u) / 2, (y + v) / 2, 0); m.rotation.z = Math.atan2(u - x, -(v - y)); g.add(m); } return g; }
/** o que vai embora: um corpinho com olhos e duas coxas de sapo */
function fujao(tipo) {
  const g = new THREE.Group(), corpo = new THREE.Group(), por = (geo, c, x, y, z, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, cor(c)); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); corpo.add(m); return m; }; g.add(corpo);
  if (tipo === 'mola') for (let k = 0; k < 4; k++) por(new THREE.TorusGeometry(0.075, 0.016, 4, 8), k % 2 ? 0x83769c : 0xc2c3c7, 0, 0.05 + k * 0.045, 0, Math.PI / 2 + (k % 2 ? 0.16 : -0.16));
  else if (tipo === 'bilhete') { por(new THREE.BoxGeometry(0.24, 0.15, 0.03), 0xfff1e8, 0, 0.13, 0); por(new THREE.BoxGeometry(0.05, 0.15, 0.034), 0xff77a8, -0.07, 0.13, 0); }
  else { por(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 10), 0xffa300, 0, 0.13, -0.006, Math.PI / 2); por(new THREE.CylinderGeometry(0.086, 0.086, 0.05, 10), 0xffec27, 0, 0.13, 0, Math.PI / 2); }
  const y = tipo === 'mola' ? 0.24 : 0.2; for (const s of [-1, 1]) { por(new THREE.BoxGeometry(0.05, 0.05, 0.05), 0xfff1e8, s * 0.045, y, 0.02); por(new THREE.BoxGeometry(0.024, 0.03, 0.02), 0x000000, s * 0.045, y, 0.05); }
  const pernas = [-1, 1].map((s) => { const p = new THREE.Group(), c = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.1, 0.05), cor(0x00e436)), f = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.025, 0.11), cor(0x008751)); c.position.y = -0.04; f.position.set(0, -0.09, 0.03); p.add(c, f); p.position.set(s * 0.085, 0.07, 0); g.add(p); return p; });
  return { g, corpo, pernas };
}
let palco = null;
async function montar(manchas) {
  if (palco) return palco; const cena = new THREE.Scene(), g = new THREE.Group(), camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60), C = ceu(); cena.add(C.m, g);
  const rei = await criarDeusSapo(cena, manchas), [CX, CZ] = CARTEIRO, c = await criarSapoMenu(cena, g, manchas); c.por(CX, 0, CZ, 2.75); c.atualizar(0); const torto = quepeDoCastigo(c);
  for (const [x, z, r, h] of [[-9, -14, 5, 3.2], [-3, -16, 6, 2.2], [5, -15, 6, 3.0], [12, -16, 6, 2.4]]) { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 5), cor(0x1d2b53)), n = new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, h * 0.28, 5), cor(0x83769c)); m.position.set(x, h / 2, z); n.position.set(x, h * 0.87, z + 0.02); m.rotation.y = n.rotation.y = x; g.add(m, n); }
  const nuvens = [[-4.6, 5.3, -5, 1], [3.4, 5.5, -5.4, -1], [-0.6, 6.2, -6, 1], [7.4, 4.9, -6.4, -1], [-8.2, 4.7, -6.4, 1]].map(([x, y, z, l], k) => { const n = nuvem(k + 1); n.scale.setScalar(2.1); g.add(n); return { n, x, y, z, l }; }), R = raio(); R.visible = false; g.add(R);
  const chuva = criarNuvemDoCastigo(() => {});
  return (palco = { cena, camera, C, rei, c, torto, chuva, nuvens, R, g, fujoes: [] });
}

/** K: { pend: { n, tipo, levou }, codigo, renderer, tela, manchas, som, vibrar, aoFechar() } */
export function abrirCroac(K) {
  const { pend, codigo, tela, renderer, som } = K, P = window.__papel, X = { aberta: true }, por = (e, css) => { for (const r of css.split(';')) { const i = r.indexOf(':'); e.style.setProperty(r.slice(0, i), r.slice(i + 1)); } }, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // o código da conta não é palavra: o pé já vem traduzido e só é quebrado em linhas
  const partir = (s, max) => { const L = []; let a = ''; for (const p of s.split(' ')) { const t = a ? `${a} ${p}` : p; if (a && P.medir(t) > max) { L.push(a); a = p; } else a = t; } L.push(a); L.forEach(window.__idioma.pronto); return L; };
  const [titulo, linhas, fim] = textos(pend), rodape = `${window.__idioma.tr(fim)} ${codigo}.`, [, tipo] = O_QUE[pend.tipo] ?? O_QUE.moedas, host = document.createElement('div'), cv = document.createElement('canvas'), g = cv.getContext('2d'), sim = document.createElement('button'), rev = document.createElement('a'); let W = 0, H = 0, B = null, t = 0, antes = performance.now(), trovejou = 0;
  host.setAttribute('role', 'alertdialog'); host.setAttribute('aria-modal', 'true'); host.setAttribute('aria-label', [titulo, ...linhas, fim].map(window.__idioma.rotulo).join(' ') + ` ${codigo}`); por(host, 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:60;overflow:hidden;background:#1d2b53;touch-action:manipulation'); por(cv, 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated');
  sim.type = 'button'; sim.setAttribute('aria-label', window.__idioma.rotulo('ENTENDI')); rev.href = REVISAO; rev.target = '_blank'; rev.rel = 'noopener'; rev.setAttribute('aria-label', window.__idioma.rotulo('PEDIR REVISÃO')); host.append(cv, rev, sim); window.__deitado.caixa.append(host);
  for (const n of ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'mouseup', 'click', 'contextmenu']) host.addEventListener(n, (e) => e.stopPropagation());
  const tecla = (e) => e.stopPropagation(); window.addEventListener('keydown', tecla, true); X.fechar = () => { if (!X.aberta || t < 2) return; X.aberta = false; window.removeEventListener('keydown', tecla, true); som.toque(); host.remove(); K.aoFechar(); }; sim.addEventListener('click', X.fechar);
  const lugar = (e, x, y, w, h) => por(e, `position:absolute;display:block;margin:0;padding:0;border:0;background:transparent;opacity:0;cursor:pointer;left:${x / W * 100}%;top:${y / H * 100}%;width:${w / W * 100}%;height:${h / H * 100}%`), mira = new THREE.Vector3();
  function tresD(dt, emPe) {
    const { rei, c, camera, C, cena } = B, l = renderer.domElement.width, a = renderer.domElement.height, u = uniformes, ant = [u.fantasia.value, u.dorme.value, u.corteAgua.value], fecha = liso(0.3, 2.4, t); C.U.fecha.value = fecha; C.U.px.value = Math.max(2, Math.round(l / 200));
    for (const q of B.nuvens) { const e = 1 - liso(0.2, 2.6, t); q.n.position.set(q.x - q.l * e * 11 + Math.sin(t * 0.5 + q.x) * 0.16, q.y + Math.sin(t * 0.8 + q.z) * 0.07, q.z); }
    const ciclo = (t - 1.6) % 6, tem = !calmo && t > 1.6 && ciclo < 0.32; if (t > 1.6 && Math.floor((t - 1.6) / 6) + 1 > trovejou && trovejou < 2) { trovejou++; som.trovaoLonge?.(); }   // o raio cai longe, pequeno e sem clarear a tela
    B.R.visible = tem; B.R.position.set(trovejou % 2 ? 3.1 : -3.4, 4.9, -5.6); B.R.scale.set(1.9, 1.9 * Math.min(1, ciclo * 9), 1.9);
    const sol = u.luz.value.clone(); u.luz.value.set(-0.42, 0.5, 0.76).normalize(); u.fantasia.value = 0; u.dorme.value = 0; u.corteAgua.value = -999; u.tempo.value = t;
    rei.passo(dt, t, pend.n); const [CX, CZ] = CARTEIRO;
    // o carteirinho olha para cima, engole em seco e se encolhe quando o rei se inclina; na 3ª vez a nuvem dele chega
    c.alvo = mira.set(0, 2.9, 0.4); c.pitch.d += -rei.juiz * dt * 0.8; if (t > 2.3 && !B.engoliu) { B.engoliu = true; c.coaxar(); } c.sopro = 0; c.por(CX + (rei.juiz > 0.5 ? Math.sin(t * 34) * 0.006 : 0), 0, CZ, 2.75); c.atualizar(dt);
    const chove = pend.n >= 3 && t > 3; B.torto.visivel(chove); if (chove) { const q = { x: CX - 0.06, y: -0.82, z: CZ, chaoY: 0, topo: (v) => v.set(CX, 0.8, CZ) }; B.chuva.passo(dt, q, cena, false); B.chuva.objetos()[0].scale.multiplyScalar(0.62); } else B.chuva.some();
    passoFujoes(dt); camera.aspect = l / a; camera.updateProjectionMatrix();
    // câmera baixa, quase no chão, olhando para cima: é ele que enche a tela. Chega um palmo mais perto enquanto ele julga
    const d = (emPe ? Math.max(6.9, 2.5 / (Math.tan(20 * Math.PI / 180) * camera.aspect)) : 6.9) - 0.45 * liso(0, 5, t); camera.position.set(0.25, 0.95, d); camera.lookAt(0, 2.08, 0); camera.setViewOffset(l, a, emPe ? 0 : l * 0.27, emPe ? a * 0.2 : 0, l, a);
    renderer.setRenderTarget(null); renderer.setScissorTest(false); renderer.setViewport(0, 0, l, a); renderer.clear(); renderer.render(cena, camera); [u.fantasia.value, u.dorme.value, u.corteAgua.value] = ant; u.luz.value.copy(sol); g.drawImage(renderer.domElement, 0, 0, W, H);
  }
  // cada um salta do pé do Croac e vai embora em pulinhos, um atrás do outro
  function passoFujoes(dt) {
    if (pend.n >= 3 && tipo !== 'moeda') return; if (!B.fujoes.length) for (let k = 0; k < 9; k++) { const f = fujao(tipo); B.g.add(f.g); B.fujoes.push(f); }
    B.fujoes.forEach((f, k) => { const q = t - 2.4 - k * 0.28, lado = k % 3 === 2 ? -1 : 1, PULO = 0.46; if (q < 0) { f.g.visible = false; return; } const i = Math.floor(q / PULO), v = q / PULO - i, no = liso(0.12, 0.92, v), x = (i + no) * 0.5, arco = v > 0.12 && v < 0.92 ? Math.sin((v - 0.12) / 0.8 * Math.PI) : 0, amassa = v < 0.12 ? 1 - v / 0.12 : v > 0.92 ? (v - 0.92) / 0.08 : 0; f.g.visible = x < 7; f.g.position.set(CARTEIRO[0] + lado * (0.25 + x), arco * 0.5, CARTEIRO[1] + 0.1 + (k % 3) * 0.22); f.g.rotation.y = lado * 0.5; f.g.scale.setScalar(1.25); f.corpo.scale.set(1.2 + amassa * 0.22, 1 - amassa * 0.3 + arco * 0.1, 1 + amassa * 0.22); f.corpo.rotation.x = 0.25 * Math.cos(v * Math.PI) * arco; for (const p of f.pernas) { p.rotation.x = arco * 1.5; p.scale.y = 1 - amassa * 0.5 + arco * 0.35; } });
  }
  (function laco(agora = performance.now()) {
    if (!X.aberta) return; requestAnimationFrame(laco); const dt = Math.min(0.05, Math.max(0, agora - antes) / 1000); antes = agora; if (B) t += dt; if (W !== tela.larg || H !== tela.alt) { W = cv.width = tela.larg; H = cv.height = tela.alt; g.imageSmoothingEnabled = false; }
    const M = tela.margem ?? { e: 0, d: 0, b: 0 }, emPe = H > W; P.ret(g, 0, 0, W, H, 1); if (B?.rei) try { tresD(dt, emPe); } catch { B = { }; }
    const x = emPe ? M.e + 8 : Math.round(W * 0.43), w = W - x - M.d - 8, L = linhas.map((l) => P.quebrar(l, w - 20)), R = partir(rodape, w - 20), h = 20 + L.reduce((s, l) => s + l.length * 8 + 4, 0) + R.length * 8 + 6 + 22, y0 = emPe ? H - (M.b ?? 0) - h - 10 : Math.max(8, Math.round((H - h) / 2)), y = y0 + Math.round((1 - liso(0.9, 1.5, t)) * (H - y0 + 20));   // o cartão sobe de baixo, em passos de pixel
    P.cartao(g, x, y, w, h, titulo); let ly = y + 20; for (const l of L) { for (const s of l) { P.texto(g, s, x + 10, ly, 7); ly += 8; } ly += 4; } for (const s of R) { P.texto(g, s, x + 10, ly, 10); ly += 8; } ly += 4;
    const a = Math.floor((w - 24) / 2), pode = t >= 2; P.bloco(g, x + 10, ly, a, 17, 6); P.centro(g, 'PEDIR REVISÃO', x + 10 + a / 2, ly + 5, 1); P.bloco(g, x + 14 + a, ly, a, 17, pode ? 11 : 13); P.centro(g, 'ENTENDI', x + 14 + a + a / 2, ly + 5, 1); const q = `${x},${ly},${a},${W},${H}`; if (X.q !== q) { X.q = q; lugar(rev, x + 10, ly, a, 17); lugar(sim, x + 14 + a, ly, a, 17); }
  })();
  montar(K.manchas).then((b) => { b.fujoes.forEach((f) => b.g.remove(f.g)); b.fujoes.length = 0; b.engoliu = false; b.rei.zerar(); B = b; }, () => { B = {}; }); setTimeout(() => { if (!B) B = {}; }, 6000); sim.focus({ preventScroll: true }); return X;
}
