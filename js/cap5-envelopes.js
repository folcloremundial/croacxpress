// Depois do Capítulo 5: um envelope especial em cada mapa antigo (Vale, Bosque, Pântano e Serra), com uma conversa nova. Uma malha só, que muda de cena
// junto com o sapo. Guardado em est.c5.especiais: [ids dos mapas]
import * as THREE from 'three';
import { materialMundo, R } from './material.js';
import { envelope } from './cap5-missao.js';
import { ESPECIAIS } from './cap5-textos.js';

export function criarEspeciais(K) {
  const { est, sapo, som, vibrar, avisar, falar, ganharMoedas, salvar, emitir, altura } = K, m = new THREE.Mesh(envelope(1.3, R.conchaPele, R.flAmarela), materialMundo()); let zona = null, p = null, t = 0, paga = false, disse = false; m.visible = false;
  const feitos = () => (est.c5.especiais ??= []), livre = () => !est.falas.length && !est.trans && !est.titulo && !est.painel && !est.cartao;
  return {
    get lugar() { return p; },
    passo(dt, cena) {
      if (paga && livre()) { paga = false; ganharMoedas(18); if (feitos().length === 4) setTimeout(() => avisar('OS QUATRO ENVELOPES ESPECIAIS ENTREGUES!', 3.2), 2200); }
      if (est.zona !== zona || m.parent !== cena) { zona = est.zona; m.removeFromParent(); p = null; t = 0; disse = false; if (ESPECIAIS[zona] && !feitos().includes(zona)) { p = K.onde(zona); if (p) { p.y = altura(p.x, p.z) + 1.15; cena.add(m); } } }
      m.visible = !!p && !est.dentro; if (!m.visible) return; t += dt; m.position.set(p.x, p.y + 0.12 * Math.sin(t * 2), p.z); m.rotation.set(0.75, t * 0.9, 0.12 * Math.sin(t * 1.4)); const d = Math.hypot(p.x - sapo.x, p.z - sapo.z);
      if (d < 45 && Math.random() < dt * 9) emitir({ x: p.x + (Math.random() - 0.5) * 1.2, y: p.y + (Math.random() - 0.4), z: p.z + (Math.random() - 0.5) * 1.2, vy: 0.35, vida: 0.9, cores: [10, 7, 9], tam: 2 });
      if (!disse && t > 4 && livre() && !est.aviso) { disse = true; som.presente(); avisar(`ENVELOPE ESPECIAL ${ESPECIAIS[zona].onde}`, 3.6); }
      if (livre() && !K.ocupado() && sapo.estado !== 'ar' && d < 1.5 && Math.abs(sapo.y + 1.1 - p.y) < 1.6) { feitos().push(zona); salvar(); som.carta(); vibrar([20, 30, 40]); for (let k = 0; k < 20; k++) { const a = Math.random() * 6.283; emitir({ x: p.x, y: p.y, z: p.z, vx: Math.sin(a) * 2, vy: 1 + Math.random() * 2, vz: Math.cos(a) * 2, grav: 3, vida: 0.9, cores: [10, 7, 9, 14], tam: 3 }); } avisar(`ENVELOPE ESPECIAL ${feitos().length}/4`, 2.6); falar(ESPECIAIS[zona].falas); paga = true; p = null; m.removeFromParent(); m.visible = false; }
    },
    /** o selo por cima do envelope */
    selo(por) { if (p && m.visible) por('especial', p.x, p.y + 0.55, p.z, 'carta', 10, 9, 12); },
  };
}
