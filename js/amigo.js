// O sapo do amigo: o mesmo modelo, as mesmas pernas e as mesmas roupas do carteiro. Ele não tem física: a posição e o estado chegam prontos do outro
// aparelho (src/parceria), e aqui só se alisa o caminho entre uma notícia e outra e se pede a animação de sempre (sapo.seguir).
import * as THREE from 'three';
import { carregarSapo } from './sapo.js';
import { semEstilo } from './graficos.js';
import { materialMundo, uniformes } from './material.js';
import { FANTASIAS, acessorios, chapeuVitoria, gorroCururu, capaceteObra } from './fantasias.js';
import { capaceteCorrida, gorroNuvem, boneCarteiro, oculosMergulho, quepeTorto, chapeusDeMisterio } from './chapeus.js';
import { criarNuvemDoCastigo } from './castigo.js';
import { montarSkins } from './skins.js';
import { criarReceitas } from './receitas.js';
import { criarFolha, TEM_FOLHA } from './folha.js';

// a roupa é pintada por estes números, que o jogo todo divide: o amigo tem os dele, postos no lugar só enquanto se mexe com ele
const SEUS = { fantasia: { value: 0 }, dorme: { value: 0 }, tc: { value: new Float32Array(45) }, tp: { value: new THREE.Vector4() }, tf: { value: new THREE.Vector2(1, 0) } };
function noLugarDele(f) { const meus = {}; for (const k in SEUS) { meus[k] = uniformes[k]; uniformes[k] = SEUS[k]; } const volta = () => { for (const k in meus) uniformes[k] = meus[k]; }; try { return f(); } finally { volta(); } }
const ATRASO = 0.13, LONGE = 6, FASES = ['SWIM_GATHER', 'SWIM_KICK', 'SWIM_GLIDE'], volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));

/** K: { manchas, cenaAtual(), mundo(): o chão em que o meu sapo pisa, zona(), dentro(), emitir(o), chapeus(s): os chapéus do capítulo 5 */
export async function criarAmigo(K) {
  const berco = new THREE.Group(), sapo = await carregarSapo(berco, 'assets/sapo-carteiro.glb', K.manchas);
  const A = { sapo, visivel: false, x: 0, y: 0, z: 0 }; let amostras = [], cena = null, vestida, chapeuV, E = null, coaxos = null, linguas = null, lingua = null, t = 0, estadoT = '', folhaId = null;
  // as malhas nasceram com as cores do carteiro: troca pelas dele
  sapo.corpo.traverse(daCor); sapo.pernas?.traverse(daCor);
  function daCor(o) { const u = o.material?.uniforms; if (!u) return; for (const k in SEUS) if (u[k]) u[k] = SEUS[k]; }
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(0.36, 10).rotateX(-Math.PI / 2), semEstilo(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'varying vec2 vP; void main(){ float r = length(vP) / 0.36; if (r > 0.72 && mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) < 0.5) discard; gl_FragColor = vec4(0.114, 0.169, 0.325, 0.5); }' })));
  const fita = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xff77a8 })), folha = criarFolha(materialMundo(), 'taioba'), FOLHA = new THREE.Vector3(0, 0.95, 0.12), _b = new THREE.Vector3();
  for (const o of [sapo.corpo, sombra, fita]) o.visible = false; fita.visible = false; folha.folha.visible = false; folha.folha.position.copy(FOLHA); sapo.corpo.add(folha.folha);

  /** os guarda-roupas só são montados quando ele veste a primeira fantasia ou chapéu diferente */
  function roupas() { return E ??= noLugarDele(() => { const e = { enfeites: acessorios(sapo), novas: montarSkins(sapo), receitas: criarReceitas(sapo), chapeus: [chapeuVitoria(sapo), gorroCururu(sapo), capaceteObra(sapo), capaceteCorrida(sapo), gorroNuvem(sapo), boneCarteiro(sapo), oculosMergulho(sapo), quepeTorto(sapo), ...chapeusDeMisterio(sapo), ...(K.chapeus?.(sapo) ?? [])] }; for (const o of Object.values(e.enfeites)) o.visible = false; for (const k in e.novas) for (const g of e.novas[k].partes) g.visible = false; return e; }); }
  function vestir(f, c) {
    f = FANTASIAS[f] ? f : null; c = typeof c === 'string' ? c : null; if (f !== vestida) { const tem = !!f || !!E; vestida = f; sapo.alca(!f); chapeuV = undefined; if (tem) { const e = roupas(); noLugarDele(() => { uniformes.fantasia.value = FANTASIAS[f]?.tinta ?? 0; for (const [k, o] of Object.entries(e.enfeites)) o.visible = k === f; for (const k in e.novas) for (const g of e.novas[k].partes) g.visible = k === f; e.receitas.pintar(e.receitas.tem(f) ? f : null); e.receitas.enfeitar(f); }); sapo.corpo.traverse(daCor); } }
    if (c !== chapeuV) { chapeuV = c; if (c && c !== 'quepe' && c !== 'flor' && c !== 'coroa') roupas(); noLugarDele(() => sapo.vestir(f ? null : c)); }
  }
  function mudarDeCena(c) { if (cena === c) return; cena = c; for (const o of [sapo.corpo, sombra, fita]) c.add(o); if (sapo.pernas) c.add(sapo.pernas); }
  A.irPara = (c) => { if (cena) mudarDeCena(c); };
  A.objetos = () => [sapo.corpo, sombra, fita, ...(sapo.pernas ? [sapo.pernas] : [])];
  let nuvem = null; const mostrar = (v) => { if (!v) nuvem?.some(); A.visivel = v; sapo.corpo.visible = sombra.visible = v; if (sapo.pernas) sapo.pernas.visible = v; if (!v) { fita.visible = false; lingua = null; } };
  A.sumir = () => { amostras = []; mostrar(false); };
  /** uma notícia do outro aparelho */
  A.chegou = (d) => { const u = amostras.at(-1); if (u && (u.z !== d.z || u.d !== d.d || Math.hypot(u.x - d.x, u.y - d.y, u.z3 - d.z3) > LONGE)) { amostras = []; A.saltou = true; } amostras.push(d); if (amostras.length > 12) amostras.shift(); };

  function posar(dt) {
    const agora = performance.now() / 1000, u = amostras.at(-1), alvo = agora - ATRASO; let a = amostras[0], b = u; for (let i = 0; i < amostras.length - 1; i++) if (amostras[i + 1].em >= alvo) { a = amostras[i]; b = amostras[i + 1]; break; } else { a = b = amostras[i + 1]; }
    const vao = Math.max(0.001, b.em - a.em), k = a === b ? 0 : THREE.MathUtils.clamp((alvo - a.em) / vao, 0, 1), m = (q) => a[q] + (b[q] - a[q]) * k, s = sapo, x = m('x'), z = m('z3'), y = m('y'), d = k > 0.5 ? b : a;
    if (A.saltou) { A.saltou = false; s.x = x; s.z = z; s.vx = s.vz = 0; noLugarDele(() => s.seguir(0, K.mundo())); }
    const q = dt > 0 ? 1 - Math.exp(-dt * 14) : 1; s.vx += ((x - s.x) / Math.max(dt, 0.001) - s.vx) * q; s.vz += ((z - s.z) / Math.max(dt, 0.001) - s.vz) * q; s.x = x; s.z = z; s.y = s.sy = y; s.vy = d.vy; s.vy0 = d.vy0 || 1;
    s.rumo = s.rumoAlvo = a.r + volta(b.r - a.r) * k; const f = d.f, tem = (n) => (f & n) !== 0; s.nadando = tem(1); s.andando = tem(2); s.alto = tem(4); s.miudo = tem(8); s.dorme = tem(64) ? 1 : 0; s.deitado = tem(128) ? 1 : 0; s.naLama = tem(256); s.carga = d.c;
    if (tem(16)) { s.rola = Math.max(s.rola, 0.3); } else s.rola = 0; const eAntes = estadoT; estadoT = d.e; if (d.e !== eAntes) { s.t = 0; if (d.e === 'ar') { s.sqv -= s.alto ? 5 : 2; s.lancado = true; } if (d.e === 'pouso') { s.forcaPouso = THREE.MathUtils.clamp(-d.vy / 9, 0.2, 1); s.sqv += 3 * s.forcaPouso; } } else s.t += dt;
    s.estado = d.e; s.grudado = d.e === 'ar' && d.g ? { nx: d.g[0], nz: d.g[1], solido: null } : null;
    if (d.nd !== null && s.nadando) { const fase = FASES[d.nd]; if (s.nado?.fase !== fase) s.nado = { fase, t: 0, parado: 0 }; else s.nado.t += dt; } else if (!s.nadando) s.nado = null;
    const mundo = K.mundo(); if (d.e === 'escala') { s.angulo = d.a; if (!s.arv || Math.hypot(s.arv.x - s.x, s.arv.z - s.z) > 3) { s.arv = null; let perto = 3; for (const o of mundo?.col?.todos ?? []) { const l = Math.hypot(o.x - s.x, o.z - s.z) - o.r; if (o.casca && l < perto && s.y > o.base - 1 && s.y < o.topo + 1) { perto = l; s.arv = o; } } } if (!s.arv) { s.estado = 'ar'; s.grudado = { nx: Math.sin(s.angulo), nz: Math.cos(s.angulo), solido: null }; } } else s.arv = null;
    const piso = mundo ? s.pisoDe(x, z, y, mundo) : y; s.chaoY = d.e === 'ar' ? Math.min(y, piso) : y; s.yTopo = y;
    // o planador: a folha aberta em cima dele
    const plana = tem(32) && d.e === 'ar'; if (plana) { const id = TEM_FOLHA(d.s.p) ? d.s.p : 'taioba'; if (folhaId !== id) { folhaId = id; folha.fixar(id); } s.plana = { F: folha, gira: THREE.MathUtils.clamp(-volta(b.r - a.r) / vao * 0.12, -0.5, 0.5), v: Math.hypot(s.vx, s.vz), vento: d.vy > 0 ? 1 : 0 }; folha.anima(1, 0, 0.25, t, dt); } folha.folha.visible = plana;
    // coaxo e língua chegam como contagem: se uma notícia se perder, a seguinte ainda avisa
    if (coaxos !== null && u.k > coaxos) { s.coaxar(); A.coaxou = (A.coaxou ?? 0) + 1; A.aoCoaxar?.(s.x, s.y, s.z); } coaxos = Math.max(coaxos ?? 0, u.k);
    if (d.l) { if (linguas !== null && d.l[0] > linguas && Math.hypot(d.l[1] - s.x, d.l[2] - s.y, d.l[3] - s.z) < 9) lingua = { t: -0.07, x: d.l[1], y: d.l[2], z: d.l[3] }; linguas = Math.max(linguas ?? 0, d.l[0]); } else linguas ??= 0;
  }
  function aLingua(dt) {
    const L = lingua, s = sapo; s.boca += ((L ? (L.t < 0 ? 1 + L.t / 0.07 : L.t < 0.3 ? 1 : 0) : 0) - s.boca) * Math.min(1, dt * 30); if (!L) { fita.visible = false; return; } L.t += dt; if (L.t < 0) return; const k = L.t < 0.1 ? L.t / 0.1 : Math.max(0, 1 - (L.t - 0.1) / 0.14);
    s.bocaMalha.getWorldPosition(_b); const ex = _b.x + (L.x - _b.x) * k, ey = _b.y + (L.y - _b.y) * k, ez = _b.z + (L.z - _b.z) * k, n = Math.hypot(ex - _b.x, ey - _b.y, ez - _b.z); fita.visible = n > 0.02; fita.position.set((_b.x + ex) / 2, (_b.y + ey) / 2, (_b.z + ez) / 2); fita.scale.set(0.05, 0.035, Math.max(0.01, n)); fita.lookAt(ex, ey, ez); if (L.t > 0.24) { lingua = null; fita.visible = false; }
  }
  /** aqui: no mesmo lugar do meu sapo; desenha: falso quando a névoa já o cobre */
  A.passo = (dt, aqui, desenha = true) => {
    const u = amostras.at(-1); if (!u || !aqui) { if (A.visivel) mostrar(false); return; } t += dt; mudarDeCena(K.cenaAtual()); if (!A.visivel) { mostrar(true); A.saltou = true; }
    vestir(u.s.f, u.s.c); posar(dt); noLugarDele(() => sapo.seguir(dt, K.mundo())); sapo.eventos.length = 0; aLingua(dt); const s = sapo, m = s.marcha; A.x = m.x; A.y = s.y; A.z = m.z;
    if (E) noLugarDele(() => { const ar = s.estado === 'ar' && !s.nadando, n = E.receitas.tem(vestida) ? E.receitas.novas[vestida] : E.novas[vestida]; E.receitas.passoExtra(dt, ar); n?.passo(dt, ar); for (const c of E.chapeus) c.passo(dt, s, t); });
    if (u.s.n === 1 && desenha) (nuvem ??= criarNuvemDoCastigo(K.emitir ?? (() => {}))).passo(dt, s, cena, false); else if (nuvem?.visivel) nuvem.some();
    sombra.position.set(A.x, s.chaoY + 0.03, A.z); sombra.scale.setScalar(THREE.MathUtils.clamp(1 - (s.y - s.chaoY) * 0.12, 0.35, 1)); sombra.visible = desenha && !s.nadando && s.estado !== 'escala'; s.corpo.visible = desenha; if (s.pernas) s.pernas.visible = desenha; if (!desenha) fita.visible = false;
  };
  A.triangulos = () => { let n = 0; for (const r of A.objetos()) r.traverseVisible((o) => { if (o.isMesh) n += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); return Math.round(n); };
  mostrar(false); return A;
}
