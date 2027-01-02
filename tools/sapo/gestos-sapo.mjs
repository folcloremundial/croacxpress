// Os gestos do sapo no site (piscar e ajeitar o quepe, coaxar, acenar com a carta), feitos nos ossos do modelo do jogo. Usado pelas ferramentas que gravam os desenhos do site:
// a função roda dentro da página do jogo. Cada gesto é uma fila de quadros; o primeiro é sempre a pose parada, igual ao desenho que já está na tela.
export const QUADROS = { quepe: 20, coaxo: 12, aceno: 20 };
export const gestos = (THREE, s, uniformes, carta) => {
  const O = {}; s.corpo.traverse((o) => { if (o.isBone) O[o.name] = o; }); const V = (...a) => new THREE.Vector3(...a), Q = () => new THREE.Quaternion(), M = s.corpo, { sin, cos, PI, max } = Math;
  const vai = (a, b, v) => { v = Math.min(1, max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, ponto = (x, y, z) => V(x, y, z).applyMatrix4(M.matrixWorld), rumo = (x, y, z) => V(x, y, z).transformDirection(M.matrixWorld);
  const gira = (o, q) => { const p = o.parent.getWorldQuaternion(Q()); o.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p)); o.updateWorldMatrix(false, true); };
  const fixa = (o, v) => { o.parent.updateWorldMatrix(true, false); o.position.copy(o.parent.worldToLocal(v.clone())); o.updateWorldMatrix(false, true); };
  /** leva a mão do lado l (L ou R) até o ponto T do mundo, com o cotovelo para o lado "polo"; w: 0 = no chão, 1 = lá */
  const braco = (l, T, w, polo) => { const a = O['FrontUpLeg' + l], b = O['FrontLowLeg' + l], c = O['FrontFoot' + l], A = a.getWorldPosition(V()), B = b.getWorldPosition(V()), C = c.getWorldPosition(V()), L1 = A.distanceTo(B), L2 = B.distanceTo(C), d = C.clone().lerp(T, w).sub(A), D = Math.min(d.length(), (L1 + L2) * 0.985); d.normalize();
    const x = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(max(0, L1 * L1 - x * x)), p = B.clone().sub(A).normalize().lerp(polo.normalize(), w); p.addScaledVector(d, -p.dot(d)).normalize(); const E = A.clone().addScaledVector(d, x).addScaledVector(p, h), F = A.clone().addScaledVector(d, D);
    gira(a, Q().setFromUnitVectors(B.sub(A).normalize(), E.clone().sub(A).normalize())); const B2 = b.getWorldPosition(V()); gira(b, Q().setFromUnitVectors(c.getWorldPosition(V()).sub(B2).normalize(), F.clone().sub(B2).normalize())); fixa(b, E); fixa(c, F); return F; };
  const cabo = s.partes.Quepe[0].skeleton.bones[0], eixo = { x: cabo.rotation.x, z: cabo.rotation.z }, papo = (k) => { const b = s.papoBase; s.papo.scale.set(b.x * 0.11 * k, b.y * 0.085 * k, b.z * 0.1 * k); };
  const posa = (f) => { s.encena = f; cabo.rotation.x = eixo.x; cabo.rotation.z = eixo.z; s.seguir(0, s.mundoDele()); s.encena = null; uniformes.dorme.value = 0; if (carta) carta.visible = false; };
  const incha = (u, a) => (u < 0 || u > 1 ? 0 : u < a ? 1 - (1 - u / a) ** 3 : 1 - ((u - a) / (1 - a)) ** 2);
  return { braco, posa, ponto, rumo, O,
    /** l: lado da mão que aparece. u: 0 a 1, o andamento do gesto */
    quadro(tipo, i, n, l) { const u = i / n, k = l === 'L' ? 1 : -1; if (!i && tipo !== 'aceno') { posa(null); return; }
      if (tipo === 'quepe') { const w = vai(0.2, 0.42, u) * (1 - vai(0.78, 0.98, u)), m = u > 0.42 && u < 0.78 ? sin((u - 0.42) / 0.36 * PI * 4) : 0;   // pisca, a mão sobe, dá duas ajeitadas na aba e desce
        posa(() => { cabo.rotation.z += 0.13 * m * k; cabo.rotation.x -= 0.1 * Math.abs(m); cabo.updateWorldMatrix(false, true); O.Head.updateWorldMatrix(false, true); braco(l, ponto(k * (0.145 + 0.06 * sin(w * PI)), 0.415 + 0.012 * m, 0.2), w, rumo(k, 0.1, -0.1)); return { ['Front' + l]: w }; }); uniformes.dorme.value = i === 2 || i === 3 ? 1 : 0; }
      if (tipo === 'coaxo') { posa(null); papo(max(0.55, 1.3 * max(incha((u - 0.02) / 0.42, 0.45), 1.1 * incha((u - 0.44) / 0.54, 0.4)))); }
      if (tipo === 'aceno') { const a = sin(u * PI * 4) , alvo = ponto(k * (0.3 + 0.07 * a), 0.5 - 0.02 * Math.abs(a), 0.27); let F; posa(() => { F = braco(l, alvo, 1, rumo(k, -0.5, -0.1)); return { ['Front' + l]: 1 }; }); uniformes.dorme.value = i === 10 ? 1 : 0;
        if (carta) { carta.visible = true; carta.position.copy(F).add(V(0, 0.07, 0)); carta.userData.tomba = -0.35 * a * k; } }
    } };
};
