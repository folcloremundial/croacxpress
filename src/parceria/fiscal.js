// O fiscal do co-op: cada aparelho confere o que chega do sapo do outro. O impossível (velocidade, teleporte, pulo sem fim, língua comprida, carta demais) é
// ignorado, sem avisar ninguém e sem marcar conta: a palavra de um jogador nunca pune o outro. Internet ruim chega em blocos, então o que vale é a média:
// o tempo parado vira crédito de distância, e quem reaparece longe e fica lá (VIAJAR, volta de queda) é aceito logo depois.
import { FISICA, tempoNoAr } from '../config/fisica.js';
const h = FISICA.MEGA.h * FISICA.MEGA_FATOR, V = Math.max(FISICA.MEGA.dist * FISICA.MEGA_FATOR / tempoNoAr(h), FISICA.REGIA.IMPULSO) * 1.6, SOBE = Math.sqrt(2 * FISICA.G * h) * 1.3, ALTURA = h * 2.2;
export const FISCAL = Object.freeze({ v: V, cheio: V * 3 + 4, folga: V * 0.4 + 2, alturaMax: ALTURA, volta: 1.2, alcance: 9, entregas: 12 });
export function criarFiscal() {
  let u = null, credito = 0, visto = 0, novo = null, chao = null, minuto = { t: 0, n: 0 }; const F = { ignorou: 0 };
  /** d: a posição que chegou (d.em: hora da chegada, em segundos). Devolve d, ou null para ignorar */
  F.vale = (d) => {
    d.vy = Math.max(-60, Math.min(SOBE, d.vy)); if (d.l && Math.hypot(d.l[1] - d.x, d.l[2] - d.y, d.l[3] - d.z3) > FISCAL.alcance) d.l = null;
    const aceita = () => { u = d; novo = null; if (d.e !== 'ar' || d.g || d.f & 33 || chao === null || d.y < chao) chao = d.y; return d; };   // no chão, na parede, nadando ou planando: a conta da altura recomeça
    if (!u || u.z !== d.z || u.d !== d.d) { credito = FISCAL.folga; chao = null; visto = d.em; return aceita(); }
    const dt = Math.max(0, d.em - (novo ?? u).em), passo = Math.hypot(d.x - u.x, d.y - u.y, d.z3 - u.z3); credito = Math.min(FISCAL.cheio, credito + FISCAL.v * Math.max(0, d.em - visto)); visto = d.em;
    const voou = d.e === 'ar' && !d.g && !(d.f & 33) && !['ninho', 'lago', 'serra'].includes(d.z) && chao !== null && d.y - chao > FISCAL.alturaMax;
    if (passo <= credito && !voou) { credito -= passo; return aceita(); }
    F.ignorou++; if (!novo || Math.hypot(d.x - novo.x, d.y - novo.y, d.z3 - novo.z3) > FISCAL.v * Math.max(0.1, dt) + 1) { novo = { ...d, desde: d.em }; return null; }
    novo = { ...d, desde: novo.desde }; if (d.em - novo.desde < FISCAL.volta || voou) return null; credito = FISCAL.folga; chao = null; return aceita();   // ficou lá: foi levado de verdade
  };
  /** cartas por minuto: mais que isto ninguém entrega */
  F.cartas = (n, t) => { if (t - minuto.t > 60) minuto = { t, n: 0 }; minuto.n += n; return minuto.n <= FISCAL.entregas; };
  F.zerar = () => { u = novo = chao = null; credito = 0; };
  return F;
}
