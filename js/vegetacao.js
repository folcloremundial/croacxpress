// Recorte do que é repetido no vale (capim, flores, seixos, folhas) e das miudezas soltas (insetos, bolotas).
// Cada tipo continua sendo UM desenho instanciado; as instâncias ficam arrumadas por quadrados de 8 m e, a cada quadro,
// só os quadrados que a câmera vê e que estão dentro da distância do tipo vão para a placa de vídeo. A lista só é
// refeita quando o conjunto de quadrados muda (parado ou olhando para o mesmo lado, não custa nada).
// Longe, a vegetação rareia: cada planta tem o seu limite, entre metade e o total da distância do tipo, e encolhe até
// sumir nele (material.js, LONGE). O lugar dela na fila do quadrado (0 a 1) vai na fração de aRegiao, e a placa só
// recebe o começo da fila: quem já sumiu não custa nada.
import * as THREE from 'three';
import { alcance, apertar } from './material.js';

// o teto do jogo é 92.000 triângulos por quadro (SKILL.md). A planta repetida é a única parte que pode ceder sem ninguém ver: quando o quadro passaria
// de TETO, ela some um pouco mais perto (o mesmo encolher de sempre); com folga, volta devagar
const TETO = 89500, SOBRA = 85000, MIN_AP = 0.45;
const CEL = 8, LEVE = 4, FOLGA = 1.5, BEIRA = 3, ADIANTE = 4;   // FOLGA: quanto a planta passa do quadrado (altura, vento, deitada pelo sapo)
export function criarRecorte(x0, z0, lado) {
  const N = Math.ceil(lado / CEL), cels = Array.from({ length: N * N }, () => ({ esf: new THREE.Sphere(), y0: Infinity, y1: -Infinity, d: 0, ve: false, quase: false })), larga = new THREE.Sphere();
  const vistos = []; let outros = 0;   // triângulos do último quadro que não são planta repetida
  const tipos = [], miudos = [], frusto = new THREE.Frustum(), m4 = new THREE.Matrix4();
  /** guarda as instâncias já colocadas na malha (regiões no atributo aRegiao) e passa a mandar só as visíveis */
  function plantar(malha, longe, leve = null, miudo = false) {   // miudo: some um pouco antes no celular (alcance.mi)
    // leve: a mesma planta com menos triângulos, para os quadrados a LEVE metros ou mais
    const n = malha.count, M = malha.instanceMatrix.array, reg = malha.geometry.attributes.aRegiao, qual = new Uint16Array(n), ini = new Uint32Array(N * N + 1);
    for (let i = 0; i < n; i++) {
      const ix = Math.min(N - 1, Math.max(0, Math.floor((M[i * 16 + 12] - x0) / CEL))), iz = Math.min(N - 1, Math.max(0, Math.floor((M[i * 16 + 14] - z0) / CEL))), c = iz * N + ix, y = M[i * 16 + 13];
      qual[i] = c; ini[c + 1]++; cels[c].y0 = Math.min(cels[c].y0, y); cels[c].y1 = Math.max(cels[c].y1, y);
    }
    for (let c = 0; c < N * N; c++) ini[c + 1] += ini[c];
    const mats = new Float32Array(n * 16), regs = new Float32Array(n), pos = ini.slice();
    for (let i = 0; i < n; i++) { const k = pos[qual[i]]++; mats.set(M.subarray(i * 16, i * 16 + 16), k * 16); const c = qual[i]; regs[k] = reg.array[i] + 0.4 * (k - ini[c] + 0.5) / (ini[c + 1] - ini[c]); }
    malha.instanceMatrix.setUsage(THREE.DynamicDrawUsage); reg.setUsage(THREE.DynamicDrawUsage);
    malha.count = 0; malha.visible = false;
    const tri = (g) => (g.index ? g.index.count : g.attributes.position.count) / 3;
    const T = { tris: [tri(malha.geometry), leve ? tri(leve) : 0], manda: 0, longe, miudo, ini, mats, regs, usa: new Uint16Array(N * N), fase: new Uint8Array(N * N), quer: new Uint16Array(N * N), modo: new Uint8Array(N * N), F: [{ malha, reg }] }; tipos.push(T);
    if (leve) {
      const r2 = new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage); leve.setAttribute('aRegiao', r2);
      const m2 = new THREE.InstancedMesh(leve, malha.material, n); m2.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m2.frustumCulled = false; m2.count = 0; m2.visible = false; malha.parent.add(m2); T.F.push({ malha: m2, reg: r2 });
    }
  }
  function fechar() {
    cels.forEach((c, i) => {
      if (c.y0 > c.y1) return;
      const h = (c.y1 - c.y0) / 2, m = CEL / 2;
      c.esf.center.set(x0 + (i % N + 0.5) * CEL, (c.y0 + c.y1) / 2, z0 + (Math.floor(i / N) + 0.5) * CEL); c.esf.radius = Math.hypot(m, m, h) + FOLGA;
    });
  }
  /** objetos soltos: os pequenos somem além da distância em que teriam menos de 2 pixels na tela; os outros, quando a névoa já os cobriu inteiros */
  function miudezas(cena) {
    for (const o of cena.children) {
      if (!o.isMesh || o.isInstancedMesh || !o.frustumCulled) continue;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const longe = o.geometry.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) * 225;
      if (longe < 90 && o.geometry.boundingSphere.center.length() < 1.5) miudos.push({ o, l2: Math.max(16, longe) ** 2 });
      else miudos.push({ o, l2: 0, r: (o.geometry.boundingSphere.radius + o.geometry.boundingSphere.center.length()) * Math.max(o.scale.x, o.scale.y, o.scale.z) });
    }
  }
  /** detalhes miúdos fundidos nos blocos (ferragens, frisos, capim de poste): além de CORTE m têm menos de um pixel de jogo.
   *  Ficam no fim da malha do bloco: cortar é só desenhar menos vértices, sem nenhum desenho a mais */
  const CORTE = 16, blocos = [], longes = [];
  /** o que está todo além da névoa não é desenhado (ela já cobriu tudo) */
  const naNevoa = (malha) => { if (!malha.geometry.boundingSphere) malha.geometry.computeBoundingSphere(); const e = malha.geometry.boundingSphere; longes.push({ malha, x: e.center.x + malha.position.x, z: e.center.z + malha.position.z, r: e.radius }); };
  const detalhar = (malha) => { naNevoa(malha); const c = malha.geometry.userData.corte; if (c) blocos.push({ g: malha.geometry, ...c, longe: false }); };
  function atualizar(camera, nevoa = 100) {
    const K = alcance.k;   // qualidade gráfica: miudezas mais perto ou mais longe
    for (const q of longes) q.malha.visible = Math.hypot(q.x - camera.position.x, q.z - camera.position.z) - q.r < nevoa;
    for (const b of blocos) { const longe = b.caixa.distanceToPoint(camera.position) > CORTE * K + (b.longe ? -1 : 1); if (longe !== b.longe) { b.longe = longe; b.g.setDrawRange(0, longe ? b.base : Infinity); } }
    camera.updateMatrixWorld(); frusto.setFromProjectionMatrix(m4.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    const px = camera.position.x, pz = camera.position.z;
    for (let i = 0; i < cels.length; i++) {
      const c = cels[i]; if (c.y0 > c.y1) continue;
      const dx = Math.max(0, Math.abs(px - c.esf.center.x) - CEL / 2), dz = Math.max(0, Math.abs(pz - c.esf.center.z) - CEL / 2);
      c.d = Math.floor(Math.sqrt(dx * dx + dz * dz) / 2) * 2;   // de 2 em 2 m: a lista não é refeita a cada passo
      if (API.tapado?.(c.esf.center.x, c.esf.center.z)) { c.ve = c.quase = false; continue; }
      c.ve = frusto.intersectsSphere(c.esf); larga.center = c.esf.center; larga.radius = c.esf.radius + BEIRA; c.quase = c.ve || frusto.intersectsSphere(larga);
    }
    // orçamento: quantos triângulos a planta vai pedir neste quadro, com cada aperto
    vistos.length = 0; if (API.orcamento) for (let i = 0; i < cels.length; i++) if (cels[i].quase) vistos.push(i);
    const pede = (ap) => { let t = 0; for (const T of tipos) { const ate = T.longe * K * (T.miudo ? alcance.mi * ap : 1), duas = T.F.length > 1; for (const i of vistos) { const c = cels[i], q = T.ini[i + 1] - T.ini[i]; if (q) t += Math.ceil(q * Math.min(1, Math.max(0, 2 * (1 - Math.max(0, c.d - ADIANTE) / ate)))) * T.tris[duas && c.d >= LEVE * K ? 1 : 0]; } } return t; };
    let ap = alcance.ap; if (API.orcamento) { const cabe = TETO - outros; let t = pede(ap); if (t > cabe) while (t > cabe && ap > MIN_AP) t = pede(ap = Math.max(MIN_AP, ap - 0.03)); else if (ap < 1 && t < SOBRA - outros) ap = Math.min(1, ap + 0.0015); }
    apertar(ap); let mandados = 0; for (const T of tipos) mandados += T.manda; const cheio = API.orcamento && mandados + outros > TETO;   // a lista guardada passou da conta: refaz agora
    for (const T of tipos) {
      // a lista leva também os quadrados logo fora da vista (BEIRA) e só é refeita quando falta planta à vista ou sobra demais: girar a
      // câmera refazia e reenviava tudo em quase todo quadro (118 KB por quadro no Vale)
      let falta = false, sobra = 0, tem = 0; const ate = T.longe * K * (T.miudo ? alcance.mi * alcance.ap : 1), duas = T.F.length > 1;
      for (let i = 0; i < cels.length; i++) {
        const c = cels[i], q = T.ini[i + 1] - T.ini[i], v = c.quase && q ? Math.ceil(q * Math.min(1, Math.max(0, 2 * (1 - c.d / ate)))) : 0, f = duas && c.d >= LEVE * K ? 1 : 0;
        const w = T.quer[i] = c.quase && q ? Math.ceil(q * Math.min(1, Math.max(0, 2 * (1 - Math.max(0, c.d - ADIANTE) / ate)))) : 0; T.modo[i] = f; tem += w;   // já com as que só vão brotar uns passos adiante (até lá, têm tamanho zero)
        if (c.ve && (v > T.usa[i] || (v && T.fase[i] !== f))) falta = true; else if (T.usa[i] > w) sobra += T.usa[i] - w;
      }
      if (!falta && !(cheio && sobra) && sobra <= tem * 0.35 && (tem || !sobra)) continue;
      T.usa.set(T.quer); T.fase.set(T.modo);
      T.manda = 0; for (let f = 0; f < T.F.length; f++) {
        const { malha, reg } = T.F[f], M = malha.instanceMatrix; let k = 0;
        for (let i = 0; i < cels.length; i++) {
          if (!T.usa[i] || T.fase[i] !== f) continue;
          const a = T.ini[i], b = a + T.usa[i]; M.array.set(T.mats.subarray(a * 16, b * 16), k * 16); reg.array.set(T.regs.subarray(a, b), k); k += b - a;
        }
        T.manda += k * T.tris[f]; malha.count = k; malha.visible = k > 0; if (!k) continue;
        M.clearUpdateRanges(); M.addUpdateRange(0, k * 16); M.needsUpdate = true;
        reg.clearUpdateRanges(); reg.addUpdateRange(0, k); reg.needsUpdate = true;
      }
    }
    for (let i = 0; i < miudos.length; i++) { const { o, l2, r } = miudos[i], dx = o.position.x - px, dz = o.position.z - pz; o.layers.mask = dx * dx + dz * dz < (l2 ? l2 * K * K : (nevoa + r) * (nevoa + r)) ? 1 : 0; }
  }
  /** tapado(x, z): opcional, diz se o quadrado está atrás de alguma coisa que o esconde por inteiro (a mata do Bosque) */
  const desenhou = (tri) => { let v = 0; for (const T of tipos) v += T.manda; outros = Math.max(0, tri - v); };   // tri: o total que a placa acabou de desenhar
  const API = { orcamento: false, desenhou, plantar, detalhar, naNevoa, fechar, miudezas, atualizar, tapado: null }; return API;
}
