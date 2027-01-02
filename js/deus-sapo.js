// O Deus Sapo, O Guardião da Névoa: um personagem só dele, esculpido em tools/sapo/deus-sapo/esculpir.mjs, sem nada do sapo carteiro. Pedra rachada com musgo vivo, elmo de
// árvores secas com poucos brotos, barba de raízes e entalhes azuis. O mesmo modelo vai na estátua do Vale, na do Ninho e nos avisos. É uma malha e um material: o que
// mexe (peito, cabeça, galhos, pálpebras) mexe na placa de vídeo, devagar e pesado.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { abrirGlb } from './rede-segura.js';
import { uniformes, luzDoCeu, rgb3 } from './material.js';

const liso = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, RUIDO = `
  float ru(vec3 p){ vec3 i = floor(p) + 61.0, f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(hs3(i), hs3(i + vec3(1,0,0)), f.x), mix(hs3(i + vec3(0,1,0)), hs3(i + vec3(1,1,0)), f.x), f.y), mix(mix(hs3(i + vec3(0,0,1)), hs3(i + vec3(1,0,1)), f.x), mix(hs3(i + vec3(0,1,1)), hs3(i + vec3(1,1,1)), f.x), f.y), f.z); }`;
// [luz, sombra] de cada tipo (TIPO, em esculpir.mjs): pedra, madeira, boca, broto, pétala, miolo, runa, olho, chapéu e pé do cogumelo, raiz da barba
const CORES = [[13, 1], [5, 1], [1, 1], [11, 3], [7, 14], [10, 9], [12, 12], [12, 12], [12, 1], [7, 6], [5, 1]], LISTA = (k) => ({ value: CORES.map((c) => rgb3(c[k])) });
let malhas = null;
const abrir = () => (malhas ??= abrirGlb(new GLTFLoader(), 'assets/deus-sapo.glb').then((g) => { const m = {}; g.scene.traverse((o) => { if (o.isMesh) { o.geometry.setAttribute('dado', o.geometry.attributes._dado); o.geometry.deleteAttribute('_dado'); m[o.name] = o.geometry; } }); return m; }, (e) => { malhas = null; throw e; }));

/** ceu: false nos avisos, que têm céu e luz próprios */
function material(U, ceu) {
  return new THREE.ShaderMaterial({ name: 'DeusSapo', defines: ceu ? { CEU: '' } : {}, uniforms: { ...luzDoCeu, luz: uniformes.luz, cl: LISTA(0), cs: LISTA(1), ...U },
    vertexShader: `attribute vec4 dado; flat varying float vT; varying vec3 vO; varying vec3 vL; varying vec3 vW; uniform float t, peito; uniform vec3 cabeca;
      mat3 giro(vec3 a){ vec3 c = cos(a), s = sin(a); return mat3(c.y, 0, -s.y, 0, 1, 0, s.y, 0, c.y) * mat3(1, 0, 0, 0, c.x, s.x, 0, -s.x, c.x) * mat3(c.z, s.z, 0, -s.z, c.z, 0, 0, 0, 1); }
      void main(){ vT = dado.x; vO = position; vec3 p = position; const vec3 PE = vec3(0.0, 2.75, -0.1);
        float sobe = smoothstep(0.4, 2.3, p.y) * (1.0 - smoothstep(2.9, 3.6, p.y)) * smoothstep(-0.6, 0.9, p.z); p += vec3(p.x * 0.05, 0.03, 0.09) * sobe * peito;   // o peito enche devagar
        p.y += 0.045 * peito * smoothstep(1.6, 3.0, p.y);
        float b = dado.z / 255.0, f = dado.w / 255.0 * 6.283; p += vec3(sin(t * 0.55 + f) * 0.16, 0.0, cos(t * 0.43 + f) * 0.1) * b;   // as árvores balançam pouco
        if (vT > 2.5 && vT < 3.5) p.y += sin(t * 1.7 + f * 3.0 + p.x * 4.0) * 0.02;
        p = mix(p, giro(cabeca) * (p - PE) + PE, dado.y / 255.0); if (vT > 9.5) p.z += max(0.0, cabeca.x) * 0.95 * sqrt(dado.y / 255.0);   // a barba escorrega por cima do peito quando o queixo desce
        vL = p; vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `#include <hash_seguro>
      #include <ceu_luz>
      ${RUIDO}
      flat varying float vT; varying vec3 vO; varying vec3 vL; varying vec3 vW; uniform vec3 cl[11], cs[11]; uniform vec3 luz; uniform float abre, pulso; uniform mat3 rumo;
      float bay(vec2 p){ ivec2 q = ivec2(p) & 3; return (float(int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5)[q.x + q.y * 4]) + 0.5) / 16.0; }
      const vec3 PRETO = vec3(0.114, 0.169, 0.325), LILAS = vec3(0.514, 0.463, 0.612), AZUL = vec3(0.161, 0.678, 1.0), CREME = vec3(1.0, 0.945, 0.91);
      void main(){ int T = int(vT + 0.5); vec2 px = floor(gl_FragCoord.xy); bool x = mod(px.x + px.y, 2.0) < 0.5, aceso = false; vec3 a = cl[T], b = cs[T];
        vec3 n = normalize(cross(dFdx(vL), dFdy(vL))); n = normalize(rumo * n); if (dot(n, cameraPosition - vW) < 0.0) n = -n; float v = dot(n, luz) * 0.5 + 0.5; vec3 q = floor(vO * 11.0 + 0.5) / 11.0;
        if (T == 0) {
          float g = ru(q * 1.6 + 9.0), r = ru(q * 1.7 + 4.0); v += (g - 0.5) * 0.14;
          if (n.z > -2.0 && vO.z > 0.3 && length((q.xy - vec2(0.0, 1.5)) / vec2(0.84, 0.72)) < 0.92 + 0.3 * (r - 0.5)) { a = vec3(0.761, 0.765, 0.78); b = LILAS; }
          if (abs(r - 0.5) + abs(g - 0.5) * 0.3 < 0.04) { a = vec3(0.494, 0.145, 0.325); b = a; }
          float m = n.y * 0.72 + (g - 0.5) * 1.35 + (hs3(floor(vO * 5.5) + 40.0) - 0.5) * 0.34; if (m > 0.56) { a = m > 0.86 ? vec3(0.0, 0.894, 0.212) : vec3(0.0, 0.529, 0.318); b = m > 0.86 ? vec3(0.0, 0.529, 0.318) : PRETO; }   // musgo vivo: no alto de cada volume, com o verde claro no meio
        } else if (T == 1 || T == 10) { if (hs3(floor(vec3(vO.x * 9.0, vO.y * 2.6, vO.z * 9.0)) + 20.0) > (T == 10 ? 0.9 : 0.7)) a = b; else if (n.y > 0.55 && hs3(floor(vO * 4.0) + 70.0) > 0.66) { a = vec3(0.0, 0.529, 0.318); }
          if (T == 10 && hs3(floor(vO * vec3(5.0, 4.0, 5.0)) + 9.0) + (vO.y - 2.0) * 0.35 > 0.86) { a = vec3(0.0, 0.529, 0.318); b = PRETO; } }   // tufos de musgo na barba
        else if (T == 6) { aceso = true; a = b = bay(px) < pulso * 1.25 - 0.1 ? AZUL : LILAS; }
        else if (T == 7) {   // a pálpebra de pedra sobe pesada; por trás dela, a luz azul
          vec2 o = vec2(abs(vO.x) - 1.03, vO.y - 3.97); float beira = mix(-0.27, 0.27, abre); if (o.y > beira) { a = LILAS; b = PRETO; if (o.y < beira + 0.045) a = b; } else { aceso = true; float r = length(o * vec2(1.0, 1.5)); a = abs(o.x) < 0.045 && abs(o.y) < 0.17 ? PRETO : r < 0.2 ? CREME : AZUL; if (bay(px) > abre * 1.6) a = r < 0.2 ? AZUL : PRETO; b = a; } }
        else if (T == 2) aceso = true;
        bool l = v > 0.60 || (v > 0.50 && x); vec3 c = l ? a : b;
        #ifdef CEU
        if (!aceso || T == 2) c = graduar(c, l, px); c = enevoar(c, distance(vW, cameraPosition), px);
        #endif
        gl_FragColor = vec4(c, 1.0); }`, side: THREE.DoubleSide });
}
/** luz em volta do olho: pixels em grade, sem transparência */
function halo(U) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthWrite: false, uniforms: { ...U, raio: { value: 0.72 } },
    vertexShader: 'varying vec2 v; uniform float raio; void main(){ v = uv * 2.0 - 1.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float e = length(modelMatrix[0].xyz); c.xy += v * raio * e; c.z += 0.34 * e; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 v; uniform float abre, pulso; void main(){ float r = length(v) / max(0.01, abre * (0.78 + 0.22 * pulso)); vec2 p = floor(gl_FragCoord.xy); if (r > 1.0 || r < 0.44 || (r < 0.66 ? mod(p.x + p.y, 2.0) > 0.5 : (mod(p.x, 2.0) > 0.5 || mod(p.y + floor(mod(p.x, 4.0) * 0.5), 2.0) > 0.5))) discard; gl_FragColor = vec4(0.161, 0.678, 1.0, 1.0); }' })); m.renderOrder = 3; m.frustumCulled = false; return m;
}
/** a névoa que mora nos pés dele: um anel aberto, pontilhado, que corre devagar */
function nevoa(U, ceu) {
  const faixa = (r, h, y) => new THREE.CylinderGeometry(r * 1.06, r, h, 20, 1, true).translate(0, y + h / 2, 0), G = [faixa(3.5, 1.15, -0.25), faixa(2.9, 1.5, -0.1)], A = [], P = [], I = []; G.forEach((g, k) => { const o = P.length / 3; for (let i = 0; i < g.attributes.position.count; i++) A.push(g.attributes.uv.getX(i), g.attributes.uv.getY(i), k); P.push(...g.attributes.position.array); I.push(...[...g.index.array].map((i) => i + o)); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('faixa', new THREE.Float32BufferAttribute(A, 3)); g.setIndex(I);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, depthWrite: false, defines: ceu ? { CEU: '' } : {}, uniforms: { ...luzDoCeu, ...U }, vertexShader: 'attribute vec3 faixa; varying vec3 v; varying vec3 vW; void main(){ v = faixa; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `#include <ceu_luz>
      varying vec3 v; varying vec3 vW; uniform float t, abre; void main(){ vec2 p = floor(gl_FragCoord.xy); float a = v.x * 6.283, k = v.z * 2.0, d = t * (0.13 + v.z * 0.07), q = 0.34 + 0.2 * sin(a * 3.0 + d * 2.0 + k) + 0.16 * sin(a * 5.0 - d * 3.0 + k * 1.7) + 0.06 * abre - abs(v.y - 0.36) * 1.15; if (q < bac(p + vec2(k, 1.0)) * 0.95 + 0.05) discard; vec3 c = q > 0.34 ? vec3(0.761, 0.765, 0.78) : vec3(0.514, 0.463, 0.612);
        #ifdef CEU
        c = enevoar(graduar(c, true, p), distance(vW, cameraPosition), p);
        #endif
        gl_FragColor = vec4(c, 1.0); }` })); m.renderOrder = 2; return m;
}
/** vaga-lumes: pontos quadrados que sobem e dão a volta nele */
function vagalumes(U, n = 16) {
  const g = new THREE.BufferGeometry(), a = []; for (let i = 0; i < n; i++) a.push(i * 2.399, 2.2 + (i * 0.37 % 1) * 1.7, i * 0.618 % 1); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3));
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ depthWrite: false, uniforms: { ...U, tela: { value: 200 } }, vertexShader: 'uniform float t, tela; varying float c; void main(){ float a = position.x + t * 0.11, h = fract(position.z + t * 0.035); vec4 m = modelViewMatrix * vec4(sin(a) * position.y, 0.3 + h * 5.4 + 0.15 * sin(t * 0.9 + position.x * 3.0), cos(a) * position.y, 1.0); c = step(0.35, 0.5 + 0.5 * sin(t * 1.3 + position.x * 5.0)) * step(0.06, h) * step(h, 0.94); gl_Position = projectionMatrix * m; gl_PointSize = c < 0.5 ? 0.0 : max(1.0, floor(tela * projectionMatrix[1][1] * 0.045 / -m.z + 0.5)); }',
    fragmentShader: 'uniform float abre; varying float c; void main(){ if (c < 0.5) discard; gl_FragColor = vec4(mix(vec3(1.0, 0.925, 0.153), vec3(0.161, 0.678, 1.0), step(0.5, abre) * step(0.5, fract(gl_FragCoord.x * 0.5 + gl_FragCoord.y * 0.5))), 1.0); }' })); m.frustumCulled = false; return m;
}
const _m = new THREE.Matrix4(), _c = new THREE.Vector2();
/** devolve { grupo, longe(bool), acordar(ja), dormir(), passo(t, dt), porte, cabeca }. porte: quanto ele olha para baixo, acordado (quem chega é pequeno). cabeca: giro a mais do pescoço, alcançado devagar */
export async function criarDeusSapo({ ceu = true, comNevoa = true, comVagalumes = true } = {}) {
  const G = await abrir(), U = { t: { value: 0 }, abre: { value: 0 }, pulso: { value: 0.3 }, peito: { value: 0 }, cabeca: { value: new THREE.Vector3(0.42, 0, 0) }, rumo: { value: new THREE.Matrix3() } }, grupo = new THREE.Group(), corpo = new THREE.Mesh(G.perto, material(U, ceu)); corpo.name = 'DeusSapo'; grupo.add(corpo);
  const olhos = [-1, 1].map((s) => { const h = halo(U); h.userData.casa = [s * 1.03, 3.97, 1.16]; grupo.add(h); return h; }), extra = []; if (comNevoa) extra.push(nevoa(U, ceu)); if (comVagalumes) extra.push(vagalumes(U)); if (extra.length) grupo.add(...extra);
  let alvo = 0, desde = null, longe = false; const nuca = new THREE.Vector3(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
  corpo.onBeforeRender = (r) => { U.rumo.value.setFromMatrix4(_m.extractRotation(corpo.matrixWorld)); for (const e of extra) if (e.isPoints) e.material.uniforms.tela.value = r.getRenderTarget()?.height ?? r.getDrawingBufferSize(_c).y; };
  const D = { grupo, corpo, U, cabeca: [0, 0, 0], porte: 0.2,
    acordar(ja = false) { if (!alvo) { alvo = 1; desde = ja ? -99 : 0; } }, dormir() { alvo = 0; desde = null; U.abre.value = 0; U.cabeca.value.set(0.42, 0, 0); }, get acordado() { return !!alvo; },
    longe(l) { if (l === longe) return; longe = l; corpo.geometry = l ? G.longe : G.perto; for (const e of extra) e.visible = !l; for (const o of olhos) o.visible = !l; },
    passo(t, dt) {
      if (desde !== null && desde < 99) desde = desde < 0 ? 99 : desde + dt; const s = desde ?? 0, u = U, resp = Math.sin(t * 0.75);
      u.t.value = t; u.peito.value = 0.5 + 0.5 * resp + 0.9 * Math.sin(liso(0.2, 2.6, s) * Math.PI);   // ao acordar, o primeiro fôlego é fundo
      u.abre.value = alvo ? 0.3 * liso(1.0, 1.9, s) + 0.7 * liso(2.3, 3.7, s) : 0;   // a pálpebra entreabre, pesa, e só então abre
      u.pulso.value = alvo ? 0.35 * liso(0.2, 1.4, s) + 0.4 * liso(1.4, 3.8, s) + 0.22 * Math.sin(t * 1.15) * liso(3, 5, s) + 0.15 : 0.2 + 0.14 * Math.sin(t * 0.6);
      const c = u.cabeca.value, k = 1 - Math.exp(-dt * 1.5), ergue = alvo ? 1 - liso(1.2, 4.4, s) : 1; c.x += (0.42 * ergue + D.porte * (1 - ergue) + 0.018 * resp + D.cabeca[0] - c.x) * k; c.y += (D.cabeca[1] + 0.05 * Math.sin(t * 0.23) * (1 - ergue) - c.y) * k; c.z += (D.cabeca[2] + 0.02 * Math.sin(t * 0.31) * (1 - ergue) - c.z) * k;
      eul.set(c.x, c.y, c.z); for (const o of olhos) { nuca.set(...o.userData.casa); nuca.y += 0.045 * u.peito.value - 2.75; nuca.z += 0.1; nuca.applyEuler(eul); o.position.set(nuca.x, nuca.y + 2.75, nuca.z - 0.1); }
    } };
  D.passo(0, 0); return D;
}
