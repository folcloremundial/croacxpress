// O sapo da tela inicial: um boneco de cordinhas. Nada de clipe pronto: ele parte da pose sentada do modelo e todo o resto é mola. O corpo
// tem peso (abaixa, estica, inclina, pende), as quatro patas ficam plantadas na folha por IK enquanto o corpo se mexe, a cabeça e os olhos
// vão atrás do que chama a atenção, o papo respira e enche, e a língua sai de verdade. O pulo é um arco inteiro: agacha, estica as pernas,
// recolhe no alto, procura o pouso com as mãos e amassa ao cair.
import { abrirGlb } from './rede-segura.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { materialSapo } from './material.js';
import { ESCALA } from './sapo.js';
import { montarPernas, encurtarPatas } from './pernas.js';
import { facetas } from './liso.js';

const { sin, cos, PI, min, max, abs } = Math, liso = (a, b, x) => { const u = max(0, min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, MEIO = 0.2;
/** mola: valor que persegue o alvo com peso. f: frequência (Hz); z: amortecimento (1 = sem passar do ponto) */
export const mola = (f, z = 0.6, v = 0) => { const m = { v, d: 0, alvo: v, passo(dt) { const w = 2 * PI * f, n = max(1, Math.ceil(dt / 0.008)), h = dt / n; for (let i = 0; i < n; i++) { m.d += (w * w * (m.alvo - m.v) - 2 * z * w * m.d) * h; m.v += m.d * h; } return m.v; } }; return m; };

export async function criarSapoMenu(cena, pai, manchas) {
  const raiz = (await abrirGlb(new GLTFLoader(), 'assets/sapo-carteiro.glb')), modelo = raiz.scene, osso = {}, pose = []; encurtarPatas(modelo, raiz.animations);
  modelo.traverse((o) => { if (o.name) osso[o.name] = o; if (!o.isMesh) return; const n = o.userData.nomeM = o.material.name; o.material = materialSapo(n, manchas); facetas(o.geometry, n === 'Green' || n === 'Yellow' ? 0 : 24); o.frustumCulled = false; if (['Coroa', 'Gema', 'GemaAzul', 'Petala', 'Miolo'].includes(n)) o.visible = false; });
  modelo.scale.setScalar(ESCALA); modelo.position.y = -MEIO;
  const corpo = new THREE.Group(), pivo = new THREE.Group(); corpo.rotation.order = 'YXZ'; pivo.rotation.order = 'YXZ'; pivo.position.y = MEIO; pivo.add(modelo); corpo.add(pivo); pai.add(corpo);
  { const m = new THREE.AnimationMixer(modelo), c = raiz.animations.find((a) => a.name.endsWith('Frog_Idle')); if (c) { m.clipAction(c).play(); m.update(0); } }
  modelo.traverse((o) => { if (o.isBone) pose.push([o, o.position.clone(), o.quaternion.clone(), o.scale.clone()]); });
  const pernas = montarPernas(cena, modelo, osso); corpo.updateMatrixWorld(true);
  const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V(), e = V(), u = V(), q = new THREE.Quaternion(), qp = new THREE.Quaternion(), qi = new THREE.Quaternion();
  const local = (o) => corpo.worldToLocal(o.getWorldPosition(V()));

  // boca e papo, presos na cabeça
  const cor = (h) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace) }), boca = new THREE.Group(), papo = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 6), cor(0xffccaa));
  { const f = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4), cor(0x7e2553)), i = new THREE.Mesh(new THREE.SphereGeometry(0.7, 8, 4), cor(0xff77a8)), l = new THREE.Mesh(new THREE.SphereGeometry(0.42, 6, 4), cor(0xfff1e8));
    f.scale.set(0.11, 0.05, 0.05); i.scale.set(0.075, 0.034, 0.04); i.position.z = 0.012; boca.add(f, i); boca.position.set(0, 0.277 - MEIO, 0.43);
    papo.geometry.translate(0, -1, 0.4); l.position.set(0.25, -0.65, 0.95); papo.add(l); papo.position.set(0, 0.268 - MEIO, 0.3); pivo.add(boca, papo); corpo.updateMatrixWorld(true); osso.Head.attach(boca); osso.Head.attach(papo); }
  const bocaB = boca.scale.clone(), papoB = papo.scale.clone();
  // língua: um cordão que vai da boca até a ponta
  const lingua = new THREE.Group(), fita = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 1, 6, 1).translate(0, 0.5, 0), cor(0xff77a8)), ponta = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 1), cor(0xff004d)); lingua.add(fita, ponta); lingua.visible = false; cena.add(lingua);

  // patas: raiz, meio e fim da cadeia, e o pé (que é um osso solto do modelo)
  const patas = []; for (const L of ['L', 'R']) for (const [t, A, B, C, F] of [[1, `BackLeg${L}`, `BackUpLeg${L}`, `BackLowLeg${L}`, `BackFoot${L}`], [0, `FrontUpLeg${L}`, `FrontLowLeg${L}`, null, `FrontFoot${L}`]]) {
    const p = { tras: t, lado: L === 'L' ? 1 : -1, A: osso[A], B: osso[B], C: C && osso[C], F: osso[F] }; if (!p.A || !p.B || !p.F) continue; const fim = p.C ?? p.F;
    p.pe0 = local(p.F); p.fim0 = local(fim); p.meio0 = local(p.B);
    { const R = local(p.A), l = p.lado; if (t) { p.fim0.set(R.x + 0.07 * l, 0.04, R.z - 0.035); p.pe0.set(p.fim0.x - 0.004 * l, 0.004, p.fim0.z + 0.19); p.meio0.set(R.x + 0.05 * l, R.y + 0.3, R.z + 0.24); } else { p.pe0.set(R.x - 0.01 * l, 0.004, R.z + 0.12); p.fim0.copy(p.pe0); p.meio0.set(R.x + 0.17 * l, R.y - 0.1, R.z - 0.2); } }   /* sentado como no jogo (sapo.js): coxa e canela em Z, mãos à frente do peito */ p.r1 = p.A.getWorldPosition(a).distanceTo(p.B.getWorldPosition(b)); p.r2 = b.distanceTo(fim.getWorldPosition(c)); p.r3 = p.C ? c.distanceTo(p.F.getWorldPosition(d)) : 0; p.pe = p.pe0.clone(); p.fim = p.fim0.clone(); p.solto = 0; patas.push(p); }
  const escala = () => corpo.getWorldScale(e).x || 1;
  const mirar = (o, filho, alvo) => { o.getWorldPosition(a); filho.getWorldPosition(b).sub(a).normalize(); c.copy(alvo).sub(a).normalize(); q.setFromUnitVectors(b, c); o.parent.getWorldQuaternion(qp); o.quaternion.premultiply(qi.copy(qp).invert().multiply(q).multiply(qp)); o.updateMatrixWorld(true); };
  const girar = (o, eixo, g) => { if (!o || abs(g) < 1e-4) return; o.parent.getWorldQuaternion(qp); q.setFromAxisAngle(eixo, g); o.quaternion.premultiply(qi.copy(qp).invert().multiply(q).multiply(qp)); o.updateMatrixWorld(true); };
  const K = V(), T = V(), P = V(), T2 = V();
  function perna(p, k) {   // k: escala do mundo
    corpo.localToWorld(T.copy(p.fim)); p.A.getWorldPosition(P); const R1 = p.r1 * k, R2 = p.r2 * k; u.subVectors(T, P); let D = u.length(); u.divideScalar(D || 1); const alcance = (R1 + R2) * 0.985; if (D > alcance) { D = alcance; T.copy(P).addScaledVector(u, D); }
    D = max(D, abs(R1 - R2) + 0.004); const x = (R1 * R1 - R2 * R2 + D * D) / (2 * D), h = Math.sqrt(max(0, R1 * R1 - x * x));
    // o joelho dobra para onde já dobrava na pose sentada (girando junto com o corpo)
    pivo.localToWorld(K.copy(p.meio0).setY(p.meio0.y - MEIO)).sub(P); if (p.cot > 0) { corpo.localToWorld(T2.set(p.lado * 0.9, 0.12, -0.05)).sub(P); K.normalize().lerp(T2.normalize(), min(1, p.cot)); }   // cot: cotovelo aberto para o lado (festa)
    K.addScaledVector(u, -K.dot(u)); if (K.lengthSq() < 1e-8) K.set(0, 1, 0); K.normalize(); K.multiplyScalar(h).addScaledVector(u, x).add(P);
    mirar(p.A, p.B, K); if (p.C) mirar(p.B, p.C, T);
    // o pé: plantado onde deve; se a perna não alcança, vai com ela
    corpo.localToWorld(d.copy(p.pe)); const O = p.C ?? null; if (O) { O.getWorldPosition(a); b.subVectors(d, a); const l = b.length(); if (l > p.r3 * k) d.copy(a).addScaledVector(b, p.r3 * k / l); } else d.copy(T); p.F.parent.worldToLocal(d); p.F.position.copy(d); p.F.updateMatrixWorld(true);
  }

  const s = { corpo, pivo, t: 0, sq: mola(3.4, 0.36), abaixa: mola(2.6, 0.5), pitch: mola(2.2, 0.55, -0.16), roll: mola(1.5, 0.6), giro: mola(1.3, 0.75), yawC: mola(2.4, 0.7), pitC: mola(2.6, 0.7), rolC: mola(1.8, 0.6), frente: mola(2.0, 0.6),
    alvo: null, porte: 0, coaxoT: -9, boca: 0, aceno: 0, rumo: 0.5, pulo: null, noAr: false, chao: V(), sopro: 0, festa: false, alegre: mola(3, 0.5) };
  /** pula até (x, y, z), no espaço do pai. alto: altura do arco; dura: tempo no ar */
  s.pular = (x, y, z, { alto = 0.5, dura = 0.55, rumo = null, aoSair = null, aoCair = null, parafuso = 0 } = {}) => { if (s.pulo) return false; s.pulo = { t: 0, de: s.chao.clone(), ate: new THREE.Vector3(x, y, z), alto, dura, rumo, aoSair, aoCair, parafuso }; return true; };
  s.por = (x, y, z, rumo) => { s.chao.set(x, y, z); s.rumo = rumo; };
  s.coaxar = () => { s.coaxoT = s.t; s.sq.d -= 1.2; };
  s.apontar = () => (s.dedo = pernas.apontar('FrontR')); s.tamanho = (v) => pernas.tamanho(v); s.cabeca = osso.Head; s.pontaBoca = (v) => { boca.getWorldPosition(v); return v; };
  s.esconder = (sim) => { corpo.visible = !sim; };
  /** estica a língua até um ponto do mundo (null recolhe) */
  s.lingua = (alvo) => { lingua.visible = !!alvo; if (!alvo) return; s.pontaBoca(a); b.subVectors(alvo, a); const l = b.length(), k = escala(); lingua.position.copy(a); fita.quaternion.setFromUnitVectors(u.set(0, 1, 0), b.normalize()); fita.scale.set(k * (1 - 0.25 * min(1, l)), l, k * (1 - 0.25 * min(1, l))); ponta.position.copy(alvo).sub(a); ponta.scale.setScalar(k); };
  const AGACHA = 0.24, eixoX = V(), CIMA = new THREE.Vector3(0, 1, 0), G = new THREE.Quaternion();
  s.atualizar = (dt, folha = 0) => {
    s.alegre.alvo = s.festa ? 1 : 0; const W = THREE.MathUtils.clamp(s.alegre.passo(dt), 0, 1.15);   // 0 = o boneco de sempre
    s.t += dt; const t = s.t, J = s.pulo; let voo = -1, alto = 0; corpo.position.copy(s.chao); s.abaixa.alvo = 0; s.pitch.alvo = -0.16 - s.porte + 0.018 * sin(t * 0.9); s.frente.alvo = 0;   // porte: peito erguido (o Deus Sapo)
    if (J) {
      J.t += dt; const v = (J.t - AGACHA) / J.dura; if (J.rumo !== null) s.rumo += (J.rumo - s.rumo) * min(1, dt * 9);
      if (v < 0) { s.abaixa.alvo = -0.075; s.pitch.alvo = 0.02; s.frente.alvo = -0.05; }
      else if (v < 1) { if (!s.noAr) { s.noAr = true; s.sq.d += 3.0; s.abaixa.d += 1.6; J.aoSair?.(); } voo = v; alto = 4 * v * (1 - v) * J.alto; corpo.position.lerpVectors(J.de, J.ate, v); corpo.position.y += alto; s.pitch.alvo = v < 0.5 ? -0.62 + v * 0.7 : -0.27 + (v - 0.5) * 1.15; }
      else { s.chao.copy(J.ate); corpo.position.copy(s.chao); s.noAr = false; s.pulo = null; s.sq.d -= 3.6; s.abaixa.d -= 1.5; s.pitch.d += 1.2; J.aoCair?.(); }
    } else corpo.position.y += folha;
    // a festa do passe: um giro inteiro em pé, que fecha antes de tocar a folha, e a pose de comemorar: peito erguido e punhos fechados na altura dele
    const parafuso = voo >= 0 && J.parafuso ? 2 * PI * J.parafuso * liso(0.02, 0.94, voo) : 0, vibra = sin(t * 6.2);
    if (W > 0.001) { s.pitch.alvo += (-0.42 - s.pitch.alvo) * min(1, W); if (voo < 0 && !s.pulo) s.abaixa.alvo += 0.014 * abs(vibra) * W; }
    // olhar: o corpo vira um pouco, a cabeça vira mais
    let gy = 0.12 + 0.3 * sin(t * 0.43) + 0.12 * sin(t * 1.07), gp = 0.05 * sin(t * 0.61); if (s.alvo) { corpo.updateMatrixWorld(true); d.copy(s.alvo); corpo.worldToLocal(d); gy = THREE.MathUtils.clamp(Math.atan2(d.x, max(0.25, d.z)), -1.05, 1.05); gp = THREE.MathUtils.clamp(Math.atan2(d.y - 0.36, Math.hypot(d.x, d.z)), -0.35, 0.85); }
    if (parafuso) gy = 0;
    s.giro.alvo = voo >= 0 ? 0 : gy * 0.22; s.yawC.alvo = gy * 0.72; s.pitC.alvo = -gp * 0.62; s.rolC.alvo = -gy * 0.12 + 0.05 * sin(t * 0.7); s.roll.alvo = -gy * 0.05 + 0.028 * sin(t * 0.52); if (s.alvo && voo < 0) s.pitch.alvo -= gp * 0.22; if (W > 0.001 && voo < 0) { s.roll.alvo += 0.075 * vibra * W; s.rolC.alvo -= 0.05 * vibra * W; } s.pitC.alvo += 0.1 * W;
    // coaxo ("ri-bbit"): o papo enche duas vezes e o corpo acompanha
    const cx = t - s.coaxoT, infla = cx < 0.2 ? liso(0, 0.13, cx) * (1 - 0.5 * liso(0.13, 0.2, cx)) : cx < 0.85 ? 0.5 + 0.5 * liso(0.2, 0.36, cx) - liso(0.5, 0.85, cx) : 0, resp = 0.16 + 0.1 * sin(t * 2.4) + 0.12 * max(0, sin(t * 11)) * (sin(t * 0.8) > 0 ? 1 : 0);
    if (cx < 0.85) { s.pitC.alvo -= 0.16 * infla; s.abaixa.alvo += 0.018 * infla; }
    for (const m of [s.sq, s.abaixa, s.pitch, s.roll, s.giro, s.yawC, s.pitC, s.rolC, s.frente]) m.passo(dt);
    for (const [o, p, r, z] of pose) { o.position.copy(p); o.quaternion.copy(r); o.scale.copy(z); }
    corpo.rotation.y = s.rumo + parafuso; const sq = THREE.MathUtils.clamp(s.sq.v, -0.26, 0.26), ar = 0.013 * sin(t * 2.4);
    pivo.position.set(0.018 * sin(t * 0.52), MEIO + 0.035 + THREE.MathUtils.clamp(s.abaixa.v, -0.11, 0.08) + 0.006 * sin(t * 2.4), s.frente.v); pivo.rotation.set(s.pitch.v, voo >= 0 ? 0 : s.giro.v, s.roll.v); pivo.scale.set(1 - sq * 0.42 + ar * 0.6 + 0.03 * infla, 1 + sq + ar, 1 - sq * 0.42 + 0.03 * infla);
    corpo.updateMatrixWorld(true); corpo.getWorldQuaternion(G); eixoX.set(1, 0, 0).applyQuaternion(G);
    girar(osso.Neck, CIMA, s.yawC.v * 0.45); girar(osso.Head, CIMA, s.yawC.v * 0.55); girar(osso.Neck, eixoX, s.pitC.v * 0.4 - s.pitch.v * 0.3); girar(osso.Head, eixoX, s.pitC.v * 0.6 - s.pitch.v * 0.35); u.set(0, 0, 1).applyQuaternion(G); girar(osso.Head, u, s.rolC.v);
    // patas
    const k = escala(), livre = voo >= 0 ? liso(0, 0.12, voo) * (1 - liso(0.86, 1, voo)) : 0;
    for (const p of patas) {
      p.pe.copy(p.pe0); p.fim.copy(p.fim0); if (!p.tras) { p.pe.z += 0.02; p.fim.z += 0.02; }
      if (voo >= 0) {
        const vai = liso(0.52, 0.94, voo);   // procurando o pouso
        if (p.tras) { const estica = liso(0, 0.16, voo) * (1 - liso(0.34, 0.62, voo)), junta = liso(0.34, 0.6, voo) * (1 - vai), L = p.lado; a.set(L * 0.13, 0.06, -0.62); b.set(L * 0.2, 0.13, -0.12); p.pe.lerp(a, estica).lerp(b, junta); a.set(L * 0.13, 0.11, -0.4); b.set(L * 0.19, 0.2, -0.18); p.fim.lerp(a, estica).lerp(b, junta); if (voo < 0.16) { p.pe.y -= alto * (1 - estica); p.fim.y -= alto * (1 - estica); } }
        else { const recolhe = liso(0.02, 0.2, voo) * (1 - liso(0.42, 0.72, voo)), busca = liso(0.42, 0.72, voo) * (1 - liso(0.88, 1, voo)); a.set(p.lado * 0.15, 0.12, -0.02); b.set(p.lado * 0.14, 0.03, 0.5); p.pe.lerp(a, recolhe).lerp(b, busca); p.fim.copy(p.pe); }
      } else if (!p.tras && p.lado < 0 && s.aceno > 0.001) { const w = s.aceno; a.set(-0.27, 0.46 + 0.02 * sin(t * 9), 0.36); if (s.dedo) a.set(-0.4 + 0.022 * sin(t * 7.5), 0.36, 0.38); else a.x += 0.07 * sin(t * 13);   // dedo: o indicador que diz não (tela da trava); quem balança é o pulso
        p.pe.lerp(a, w); p.fim.copy(p.pe); p.solto = w; }
      if (W > 0.001) {
        if (p.tras) { if (parafuso) { p.pe.copy(p.pe0); p.fim.copy(p.fim0); p.pe.y -= 0.05 * livre; p.pe.x -= p.lado * 0.05 * livre; } }   // no giro as pernas pendem dobradas, sem o esticão do pulo
        else { const soco = voo < 0 ? sin(t * 6.2 + (p.lado > 0 ? 0 : PI)) : 0; a.set(p.lado * 0.125, 0.28 + 0.04 * soco, 0.425 + 0.02 * soco); p.pe.lerp(a, min(1, W)); p.fim.copy(p.pe); }
        p.cot = p.tras ? 0 : W;   // cotovelos dobrados, um punho de cada vez
      }
      else p.cot = 0;
      if (!(s.aceno > 0.001)) p.solto = 0; perna(p, k);
    }
    boca.scale.set(bocaB.x, bocaB.y * max(0.001, s.boca), bocaB.z); boca.visible = s.boca > 0.02; const f = (resp + infla * 1.5) * (1 + s.sopro) * (1 - 0.7 * min(1, W)); papo.scale.set(papoB.x * (0.05 + 0.1 * f), papoB.y * (0.02 + 0.085 * f), papoB.z * (0.05 + 0.09 * f));
    pernas.punhos(W > 0.4);
    pernas.atualizar(corpo, livre, corpo.visible, null, W > 0.001 ? { FrontR: max(s.aceno, min(1, W)), FrontL: min(1, W) } : s.aceno > 0.001 ? { FrontR: s.aceno } : null);
    return { infla, voo };
  };
  return s;
}
