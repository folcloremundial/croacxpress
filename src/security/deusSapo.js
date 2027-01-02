// O Deus Sapo dos avisos: o mesmo Guardião da Névoa do Vale e do Ninho (js/deus-sapo.js), sentado na ilha dele. Aqui ele acorda, ergue a cabeça e depois a baixa, pesada,
// para encarar o carteirinho. Nada é rápido: é uma montanha que olha.
import * as THREE from 'three';
import { criarDeusSapo as modelo } from '../../js/deus-sapo.js';
import { materialSapo } from '../../js/material.js';
const liso = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); }, chapada = (h) => new THREE.MeshBasicMaterial({ color: new THREE.Color().setHex(h, THREE.LinearSRGBColorSpace) });

export async function criarDeusSapo(cena) {
  const g = new THREE.Group(), M = await modelo({ ceu: false }); cena.add(g); g.add(M.grupo); M.grupo.scale.setScalar(0.68); M.grupo.position.set(0.1, 0.02, -0.5);
  const chao = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 0.1, 10), chapada(0x1d2b53)), ilha = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.3, 0.1, 9), materialSapo('Pedra')); chao.position.y = -0.06; ilha.position.set(0, -0.04, 0.5); ilha.rotation.y = 0.3; g.add(chao, ilha);
  const D = { grupo: g, juiz: 0, zerar() { D.juiz = 0; M.dormir(); },
    /** n: qual aviso (1, 2 ou 3). Acorda junto com o céu que fecha; de tempos em tempos baixa a cabeça para o carteiro e, nos dois primeiros, nega devagar */
    passo(dt, t, n) {
      if (t > 0.1) M.acordar(); const c = (t - 3.2) % 7, fala = t > 3.2 ? liso(0, 1.3, c) * (1 - liso(4.6, 6.2, c)) : 0; D.juiz = fala;
      M.cabeca[0] = 0.2 * fala; M.cabeca[1] = -0.14 * fala + (n < 3 ? 0.15 * Math.sin(t * 1.9) * fala : 0); M.cabeca[2] = n < 3 ? 0 : 0.06 * fala; M.passo(t, dt);
    } };
  return D;
}
