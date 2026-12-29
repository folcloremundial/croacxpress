// Bolha de lama com uma voz dormindo dentro. O corpo só se vê de perto; os anéis do canto atravessam a neblina e dizem onde ela está.
import * as THREE from 'three';
import { coresFixas, materialMundo, rgb3, uniformes, brumaPantano, R } from './material.js';
import { peca, juntar, mat4 } from './geo.js';

const BAC = 'float ba2(vec2 a){ a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); } float ba(vec2 a){ return ba2(0.25 * a) * 0.0625 + ba2(0.5 * a) * 0.25 + ba2(a); }';
/** cor: [borda, meio] na paleta PICO-8 */
export function criarBolha(cena, { cor = [15, 4], canto = 10 } = {}) {
  const pele = new THREE.ShaderMaterial({
    uniforms: { tempo: uniformes.tempo, treme: { value: 0 }, estica: { value: new THREE.Vector3(1, 1, 1) }, borda: { value: rgb3(cor[0]) }, meio: { value: rgb3(cor[1]) }, luz: { value: rgb3(canto) } },
    vertexShader: `uniform float tempo, treme; uniform vec3 estica; varying vec3 vN; varying vec3 vV;
      void main(){ vec3 n = normalize(position); float o = sin(n.x * 3.0 + tempo * 2.6) * sin(n.y * 4.0 - tempo * 2.0) + 0.6 * sin(n.z * 5.0 + tempo * 3.4);
        vec3 q = position * (1.0 + (0.05 + 0.09 * treme) * o) * estica; q.y -= 0.03 * smoothstep(0.0, -1.0, n.y);
        vec4 v = modelViewMatrix * vec4(q, 1.0); vN = normalize(normalMatrix * n); vV = -v.xyz; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform float tempo; uniform vec3 borda, meio, luz; varying vec3 vN; varying vec3 vV; ${BAC}
      void main(){ vec2 p = floor(gl_FragCoord.xy); vec3 n = normalize(vN); float f = 1.0 - max(dot(n, normalize(vV)), 0.0), b = ba(p);
        const vec3 branco = vec3(1.0, 0.945, 0.910); vec3 c; vec2 j = n.xy - vec2(-0.36, 0.48); j.x += j.y * 0.5;
        if (abs(j.x) < 0.19 && abs(j.y) < 0.12) c = branco; else if (length(n.xy - vec2(-0.56, 0.14)) < 0.08) c = branco;
        else if (f > 0.62) c = n.y < -0.1 ? meio : borda;                                   // casca grossa de lama, mais escura embaixo
        else if (n.y < -0.42 + 0.06 * sin(n.x * 9.0 + tempo * 1.4)) c = b < 0.55 ? meio : borda;   // lama assentada no fundo
        else if (f > 0.3 && b < (f - 0.3) * 1.9) c = borda;
        else if (b < 0.1) c = luz; else discard;
        gl_FragColor = vec4(c, 1.0); }`,
  });
  const g = new THREE.Group(), casca = new THREE.Mesh(new THREE.SphereGeometry(0.4, 18, 12), pele); casca.renderOrder = 2; g.add(casca);
  // a voz: uma nota de olhinhos fechados, dormindo lá dentro
  const P = (geo, m, r) => peca(geo, m, r, r, () => 4), nota = new THREE.Mesh(juntar([
    P(new THREE.SphereGeometry(0.105, 8, 6), mat4(-0.04, -0.09, 0, 0, 1.2, 0.9, 0.8), R.lanterna), P(new THREE.BoxGeometry(0.035, 0.3, 0.035), mat4(0.065, 0.06, 0), R.lanterna), P(new THREE.BoxGeometry(0.12, 0.05, 0.035), mat4(0.12, 0.18, 0, 0, 1, 1, 1, 0, -0.5), R.lanterna),
    ...[-0.085, 0.0].map((x) => P(new THREE.BoxGeometry(0.045, 0.014, 0.02), mat4(x, -0.075, 0.085), R.escuro)), P(new THREE.BoxGeometry(0.02, 0.02, 0.02), mat4(-0.043, -0.12, 0.085), R.escuro)]), materialMundo());
  g.add(nota); g.traverse((o) => { o.frustumCulled = false; }); cena.add(g);
  // anéis do canto: três círculos que abrem, um atrás do outro, por cima da neblina
  const gA = new THREE.BufferGeometry(); gA.setAttribute('position', new THREE.Float32BufferAttribute(new Array(9).fill(0), 3)); gA.setAttribute('fase', new THREE.Float32BufferAttribute([0, 0.333, 0.667], 1));
  const uA = { bruma: brumaPantano.bruma, alturaTela: { value: 200 }, ciclo: { value: 0 }, forca: { value: 1 }, pal: { value: coresFixas([canto, 9]) } }, V4 = new THREE.Vector4();
  const aneis = new THREE.Points(gA, new THREE.ShaderMaterial({ depthWrite: false, depthTest: false, uniforms: uA,
    vertexShader: 'attribute float fase; uniform float alturaTela, ciclo, forca; uniform vec4 bruma; varying float a; varying float px; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); a = fract(ciclo + fase); float d = distance(w.xz, bruma.xy); gl_Position = projectionMatrix * viewMatrix * w; float t = max(14.0, alturaTela * 0.9 / gl_Position.w) * (0.3 + a) * (0.75 + 0.5 * forca); px = min(t, 120.0) * (1.0 - step(19.0, d)); gl_PointSize = px; }',
    fragmentShader: `uniform vec3 pal[2]; varying float a; varying float px; ${BAC} void main(){ if (px < 2.0) discard; float r = length(gl_PointCoord - 0.5) * 2.0, e = 2.6 / px; if (r > 1.0 || r < 1.0 - 2.0 * e) discard; if (ba(gl_FragCoord.xy) > 1.25 - a * 1.2) discard; gl_FragColor = vec4(pal[a < 0.45 ? 0 : 1], 1.0); }` }));
  aneis.frustumCulled = false; aneis.renderOrder = 5; aneis.onBeforeRender = (rd) => { uA.alturaTela.value = rd.getCurrentViewport(V4).w; }; g.add(aneis);
  const B = { g, x: 0, y: 0, z: 0, treme: 0, ciclo: 0, visivel: false, t: 0 };
  B.por = (x, y, z) => { B.x = x; B.y = y; B.z = z; };
  /** canta = 0 a 1 (tamanho dos anéis); corpo = a neblina deixa ver a casca. Devolve true na hora em que começa um anel */
  B.passo = (dt, { canta = 1, corpo = true, escala = 1, puxa = 0 } = {}) => {
    B.t += dt; B.treme *= Math.exp(-dt * 1.6); const ant = Math.floor(B.ciclo * 3); B.ciclo += dt * 0.55; g.visible = B.visivel; g.position.set(B.x, B.y, B.z); g.scale.setScalar(Math.max(0.01, escala));
    pele.uniforms.treme.value = B.treme; pele.uniforms.estica.value.set(1 - 0.18 * puxa, 1 + 0.3 * puxa + 0.04 * Math.sin(B.t * 2.1), 1 - 0.18 * puxa); casca.visible = nota.visible = corpo;
    nota.position.y = 0.03 * Math.sin(B.t * 1.6); nota.rotation.set(0, 0.5 * Math.sin(B.t * 0.8), 0.16 * Math.sin(B.t * 1.1) + 0.3 * B.treme * Math.sin(B.t * 30));
    uA.ciclo.value = B.ciclo; uA.forca.value = canta; aneis.visible = canta > 0; return canta > 0 && Math.floor(B.ciclo * 3) !== ant;
  };
  g.visible = false; return B;
}
