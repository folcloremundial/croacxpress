// Vigia do movimento e do relógio (antiCheat.js decide o que fazer com o que ela acha). Não adivinha intenção: confere contas.
// - posição: em cada passo da física o sapo só anda o que a velocidade dele permite. A sobra (encostar, subir degrau) cai num balde que esvazia.
// - pulo: no ar a velocidade para cima só cai. Quem empurra de verdade (parede, cogumelo, vento, nuvem) avisa com autorizarImpulso().
// - velocidade: tetos tirados de config/fisica.js, por passo e na média de 2 segundos.
// - relógio: o tempo do jogo contra o do aparelho.
// Um caso isolado e pequeno nunca tranca: tudo soma e esvazia sozinho.
import { FISICA, tempoNoAr } from '../config/fisica.js';
import { AR, GRUDADO, LIVRE, SOLTO } from './julgamento.js';

let salto = false, impulso = false;
/** o jogo mudou o sapo de lugar (ou está carregando ele): save, troca de área, VIAJAR, PULAR PARA, volta de queda, rede, tobogã. Vale só para o passo atual */
export const autorizarTeleporte = () => { salto = impulso = true; };
/** o jogo empurrou o sapo para cima no ar. Vale só para o passo atual */
export const autorizarImpulso = () => { impulso = true; };

const F = FISICA, hMega = F.MEGA.h * F.MEGA_FATOR, vMega = F.MEGA.dist * F.MEGA_FATOR / tempoNoAr(hMega);
export const TETO = Object.freeze({
  vh: vMega * 1.4,                                                          // mega pulo mais forte, com folga para embalo e ladeira
  vy: Math.max(Math.sqrt(2 * F.G * hMega), F.QUIQUE, F.NUVEM[1]) * 1.15,
  media: vMega * 1.12,                                                      // metros por segundo em 2 s, já contando pousos
  pulo: Math.sqrt(2 * F.G * (F.PULO_ALTO.h + 4 * 0.2)) * 1.1,               // o pulo do botão, sem carregar, no nível 5
  leva: F.REGIA.IMPULSO * 1.15,                                             // o que mais depressa carrega o sapo: a Régia Real no impulso
  sobra: 3, vaza: 3,                                                        // m além da conta, e quanto esvazia por segundo
  empurrao: 12, cansa: 3,                                                   // m/s para cima sem dono, e quanto esvazia por segundo
});

export function criarVigia({ sapo: s, pegar }) {
  const V = { max: { vh: 0, vy: 0, media: 0, sobra: 0, empurrao: 0, pulo: 0 } }, M = V.max; let a = null, sobra = 0, empurrao = 0, rapido = 0, dist = 0, tempo = 0, janelas = 0, altos = 0;
  const marca = (k, v) => { if (v > M[k]) M[k] = v; };
  // os últimos segundos do caminho, para o servidor refazer a conta (julgamento.js) quando algo impossível acontecer. Nunca sai daqui sem isso
  const trilha = []; V.caminho = () => trilha.slice(); const c2 = (v) => Math.round(v * 100) / 100;
  /** extra: o que mais o leva agora (PLANANDO, NADANDO, LEVADO, ESCALANDO) */
  V.passo = (dt, extra = 0) => {
    const livre = salto, solto = impulso; salto = impulso = false; if (!(dt > 0)) return;
    const { x, y, z, vx, vy, vz } = s; if (trilha.push([Date.now(), Math.round(dt * 1e4) / 1e4, c2(x), c2(y), c2(z), (s.estado === 'ar' ? AR : 0) | (livre ? LIVRE : 0) | (solto ? SOLTO : 0) | (s.grudado ? GRUDADO : 0) | extra]) > 320) trilha.shift();
    const ar = s.estado === 'ar', b = a; if (!Number.isFinite(x + y + z + vx + vy + vz)) { a = null; return; }
    V.de = b; const vh = Math.hypot(vx, vz), v = Math.hypot(Math.min(vh, TETO.vh * 1.5), Math.min(vy, TETO.vy)), B = s.sobre, E = s.embalo, leva = Math.min(TETO.leva, Math.max(B ? Math.hypot(B.vx ?? 0, B.vz ?? 0) || 0 : 0, E ? Math.hypot(E.x, E.z) || 0 : 0));   // o tronco ou a Régia Real que carrega o sapo, nunca acima do teto
    a = { x, y, z, vy, v, ar, preso: !!s.grudado, leva };
    if (livre || !b) { dist = tempo = janelas = 0; return; }
    const passo = Math.hypot(x - b.x, y - b.y, z - b.z); sobra = Math.max(0, sobra - TETO.vaza * dt) + Math.max(0, passo - (Math.max(v, b.v) + Math.max(a.leva, b.leva)) * dt * 1.05); marca('sobra', sobra);
    if (sobra > TETO.sobra) { const d = sobra; sobra = 0; return pegar('teleporte', d); }
    if (ar && b.ar && !solto && !s.grudado && !b.preso) empurrao += Math.max(0, vy - b.vy + F.G * dt * 0.9); empurrao = Math.max(0, empurrao - TETO.cansa * dt); marca('empurrao', empurrao);
    if (empurrao > TETO.empurrao) { const d = empurrao; empurrao = 0; return pegar('pulo', d); }
    // saiu do chão pelo botão sem carregar: a altura tem limite certo
    altos = Math.max(0, altos - dt / 10); if (ar && !b.ar && !solto && s.tipoPulo !== 'mega' && s.tipoPulo !== 'carregado') { marca('pulo', vy); if (vy > TETO.pulo && ++altos > 1.5) { altos = 0; return pegar('pulo', vy); } }
    marca('vh', vh); marca('vy', vy); rapido = vh > TETO.vh || vy > TETO.vy ? rapido + 1 : 0; if (rapido >= 3) { rapido = 0; return pegar(vy > TETO.vy ? 'pulo' : 'velocidade', vy > TETO.vy ? vy : vh); }
    dist += Math.hypot(x - b.x, z - b.z) - Math.max(a.leva, b.leva) * dt; if ((tempo += dt) >= 2) { const m = dist / tempo; marca('media', m); dist = tempo = 0; janelas = m > TETO.media ? janelas + 1 : 0; if (janelas >= 2) { janelas = 0; return pegar('velocidade', m); } }
  };

  // ── relógio ── o jogo anda pelo relógio dos quadros; os aceleradores mexem nele e deixam a hora do aparelho em paz
  const RITMO = 1.35, JANELA = 2500, SEGUIDAS = 4; let r0 = null, antes = 0, seguidas = 0;
  V.relogio = (quadro) => {
    const hora = Date.now(), p = performance.now(), pulo = hora - antes; antes = hora;
    // aba escondida, aparelho dormindo, engasgo ou relógio acertado no meio: começa a contar de novo
    if (!r0 || document.hidden || pulo < 0 || pulo > 1000) { r0 = { hora, p, quadro }; if (pulo < 0 || pulo > 1000) seguidas = 0; return; }
    const d = hora - r0.hora; if (d < JANELA) return;
    const ritmo = Math.max(p - r0.p, quadro - r0.quadro) / d; r0 = { hora, p, quadro }; M.ritmo = Math.max(M.ritmo ?? 0, ritmo);
    seguidas = ritmo > RITMO ? seguidas + 1 : 0; if (seguidas >= SEGUIDAS) { seguidas = 0; pegar('relogio', ritmo); }
  };
  return V;
}
