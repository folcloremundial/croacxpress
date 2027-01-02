import { criarTrilha, TEMAS } from './trilha.js';
import { coaxoDe } from './receitas.js';
import { VOZ_SKIN, fazerVoz, silabaDe, duraFala } from './vozes-skin.js';
// Som sintetizado (Web Audio, sem arquivos; só as vozes são gravações): coaxar, pulo, pouso, respingo, braçada, quique no cogumelo, gota pega,
// sininho da carta entregue, chuva (ruído filtrado que sobe e desce) e o riacho perto do sapo. Liga no primeiro toque.
// Vozes: gravações reais de bichos (CC0, ver CREDITOS.md) recortadas por tools/sapo/vozes/montar-vozes.py em assets/vozes.mp3.
// Cada morador tem os seus sons; sai um por palavra, com a melodia da frase (JEITO). O bipe de VOZES só entra se o arquivo não carregar.
// tom: velocidade média · sobe: quanto a frase desenha (cai no fim, sobe na pergunta) · solto: variação ao acaso ·
// pausa: respiro entre uma palavra e outra (s) · vol · grupo: até quantos sons seguidos antes de tomar fôlego (respiro, em s)
// No banco, '+NOME' é o som de chegada do bicho (o pio inteiro da coruja, o tatu cavando): abre a conversa, no máximo a cada 9 s.
const JEITO = {
  'CHEFE DO CORREIO': { tom: 1, sobe: 0.22, solto: 0.07, pausa: 0.08, vol: 0.4 }, 'SEU TATU': { tom: 1, sobe: 0.3, solto: 0.08, pausa: 0.04, vol: 0.62, grupo: 3, respiro: 0.26 },
  'DONA TARTARUGA': { tom: 1, sobe: 0.2, solto: 0.04, pausa: 0.2, vol: 0.66, grupo: 2, respiro: 0.4 }, 'DONA CORUJA': { tom: 1, sobe: 0.16, solto: 0.03, pausa: 0.1, vol: 0.62, grupo: 2, respiro: 0.42 },
  'OS GRILOS': { tom: 1, sobe: 0.16, solto: 0.1, pausa: 0.03, vol: 0.3, grupo: 3, respiro: 0.3 }, 'DONA LESMA': { tom: 1, sobe: 0.26, solto: 0.05, pausa: 0.12, vol: 0.62, grupo: 2, respiro: 0.34 },
  'DEUS SAPO': { tom: 0.95, sobe: 0.1, solto: 0.04, pausa: -0.25, vol: 0.95 }, 'A NUVEM VELHA': { tom: 1, sobe: 0.14, solto: 0.05, pausa: -0.2, vol: 0.9 },
  'LUMINHO': { tom: 1, sobe: 0.4, solto: 0.08, pausa: 0.03, vol: 0.46, grupo: 3, respiro: 0.24 }, 'VOVÓ MARIPOSA': { tom: 1, sobe: 0.2, solto: 0.05, pausa: 0.08, vol: 0.6, grupo: 2, respiro: 0.36 },
  'DONA ARANHA': { tom: 1, sobe: 0.14, solto: 0.16, pausa: 0.03, vol: 0.55 }, 'SEU PREGUIÇA': { tom: 0.9, sobe: 0.12, solto: 0.05, pausa: 0.5, vol: 0.85 },
  'TIO CURURU': { tom: 1, sobe: 0.2, solto: 0.1, pausa: 0.12, vol: 0.42 },   // sapo velhinho: o mesmo ribbit, mais rouco e tremido
  'LADISLAU': { tom: 1, sobe: 0.25, solto: 0.2, pausa: 0.05, vol: 0.5 }, 'OS TRIGÊMEOS': { tom: 1, sobe: 0.35, solto: 0.16, pausa: 0.03, vol: 0.4 }, 'SEU JACA': { tom: 1, sobe: 0.12, solto: 0.06, pausa: 0.2, vol: 0.5 },   // feitas aqui (PROPRIA)
  'ECO': { tom: 1, sobe: 0.2, solto: 0.05, pausa: 0.08, vol: 0.4 },   // a voz de sapo que ninguém conhecia: a mesma garganta do carteiro, mais longe
  // o coral: todos falam com pedacinhos do ribbit, cada um na sua altura e no seu tempo (falar)
  'MAESTRO BOI': { tom: 1, sobe: 0.24, solto: 0.05, pausa: 0.13, vol: 0.44 }, 'RITA RÃ': { tom: 1, sobe: 0.42, solto: 0.1, pausa: 0.07, vol: 0.38 }, 'PIM': { tom: 1, sobe: 0.3, solto: 0.08, pausa: 0.14, vol: 0.26 }, 'TODOS': { tom: 1, sobe: 0.1, solto: 0.05, pausa: 0.1, vol: 0.42 },
  'SEU PINDAÍBA': { tom: 1, sobe: 0.44, solto: 0.12, pausa: 0.09, vol: 0.38 }, 'DOUTOR BIGODE': { tom: 1, sobe: 0.12, solto: 0.12, pausa: 0.14, vol: 0.4 }, 'MESTRE COCADA': { tom: 1, sobe: 0.34, solto: 0.06, pausa: 0.05, vol: 0.4 },   // os malandros. O doutor é a mesma garganta, engrossada de propósito
  'CARTEIRO': { tom: 1, sobe: 0.3, solto: 0.08, pausa: 0.06, vol: 0.42 },   // a fala dele e a do Chefe são pedacinhos do ribbit (falar)
};
// tom fixo de cada personagem (Hz), timbre e jeito de falar
export const VOZES = {
  'CHEFE DO CORREIO': { tom: 120, onda: 'square', boca: 0.8, dur: 0.07, cai: 0.9, varia: 0.08, vol: 0.2, ritmo: 26 },
  'SEU TATU': { tom: 190, onda: 'sawtooth', boca: 0.9, dur: 0.06, cai: 0.95, varia: 0.12, vol: 0.18, ritmo: 30 },
  'DONA TARTARUGA': { tom: 150, onda: 'sawtooth', boca: 0.7, dur: 0.11, cai: 0.85, varia: 0.05, vol: 0.2, ritmo: 16 },
  'DONA CORUJA': { tom: 330, onda: 'square', boca: 1.1, dur: 0.08, cai: 0.8, varia: 0.06, vol: 0.16, ritmo: 22 },
  'OS GRILOS': { tom: 880, onda: 'square', boca: 1.4, dur: 0.035, cai: 1.05, varia: 0.2, vol: 0.06, ritmo: 40 },
  'DONA LESMA': { tom: 210, onda: 'triangle', boca: 0.8, dur: 0.12, cai: 0.9, varia: 0.05, vol: 0.2, ritmo: 12 },
  'DEUS SAPO': { tom: 80, onda: 'sawtooth', boca: 0.6, dur: 0.15, cai: 0.9, varia: 0.04, vol: 0.26, ritmo: 12, vibrato: true },
  'A NUVEM VELHA': { tom: 95, onda: 'sawtooth', boca: 0.6, dur: 0.16, cai: 0.9, varia: 0.04, vol: 0.25, ritmo: 13, vibrato: true },
  'LUMINHO': { tom: 620, onda: 'triangle', boca: 1.3, dur: 0.04, cai: 1.1, varia: 0.15, vol: 0.14, ritmo: 38 },
  'VOVÓ MARIPOSA': { tom: 280, onda: 'triangle', boca: 0.9, dur: 0.1, cai: 0.85, varia: 0.06, vol: 0.18, ritmo: 18 },
  'LUANA': { tom: 470, onda: 'triangle', boca: 1.1, dur: 0.07, cai: 1.04, varia: 0.08, vol: 0.16, ritmo: 24 },
  'MESTRE TOUPEIRA': { tom: 135, onda: 'square', boca: 0.7, dur: 0.09, cai: 0.86, varia: 0.06, vol: 0.18, ritmo: 18 },
  'SEU MARTIM': { tom: 540, onda: 'square', boca: 1.2, dur: 0.05, cai: 0.9, varia: 0.12, vol: 0.1, ritmo: 26 },
  'SEU MICO': { tom: 380, onda: 'sawtooth', boca: 1.2, dur: 0.045, cai: 1.08, varia: 0.18, vol: 0.13, ritmo: 36 },
  'DONA ARANHA': { tom: 400, onda: 'square', boca: 1.2, dur: 0.05, cai: 0.95, varia: 0.1, vol: 0.12, ritmo: 34 },
  'SEU PREGUIÇA': { tom: 110, onda: 'sawtooth', boca: 0.5, dur: 0.2, cai: 0.8, varia: 0.03, vol: 0.2, ritmo: 6 },
  'TIO CURURU': { tom: 230, onda: 'square', boca: 0.9, dur: 0.08, cai: 0.9, varia: 0.08, vol: 0.15, ritmo: 20 },
  'LADISLAU': { tom: 500, onda: 'square', boca: 1.2, dur: 0.03, cai: 0.9, varia: 0.15, vol: 0.12, ritmo: 30 },
  'OS TRIGÊMEOS': { tom: 700, onda: 'sine', boca: 1.3, dur: 0.05, cai: 1.3, varia: 0.2, vol: 0.12, ritmo: 34 },
  'SEU JACA': { tom: 130, onda: 'sawtooth', boca: 0.7, dur: 0.15, cai: 0.9, varia: 0.04, vol: 0.1, ritmo: 14 },
  'MAESTRO BOI': { tom: 170, onda: 'square', boca: 0.9, dur: 0.08, cai: 0.9, varia: 0.05, vol: 0.15, ritmo: 20 }, 'RITA RÃ': { tom: 340, onda: 'square', boca: 1.1, dur: 0.06, cai: 1.1, varia: 0.1, vol: 0.13, ritmo: 28 }, 'PIM': { tom: 520, onda: 'triangle', boca: 1.2, dur: 0.06, cai: 1.1, varia: 0.08, vol: 0.09, ritmo: 22 }, 'TODOS': { tom: 260, onda: 'square', boca: 1, dur: 0.08, cai: 0.9, varia: 0.05, vol: 0.15, ritmo: 24 },
  'SEU PINDAÍBA': { tom: 380, onda: 'square', boca: 1.1, dur: 0.06, cai: 0.8, varia: 0.14, vol: 0.12, ritmo: 26 }, 'DOUTOR BIGODE': { tom: 240, onda: 'square', boca: 0.8, dur: 0.08, cai: 0.9, varia: 0.14, vol: 0.14, ritmo: 20 }, 'MESTRE COCADA': { tom: 250, onda: 'square', boca: 1, dur: 0.06, cai: 1, varia: 0.08, vol: 0.14, ritmo: 30 },
  'DONA ALVA': { tom: 205, onda: 'triangle', boca: 0.8, dur: 0.12, cai: 0.86, varia: 0.05, vol: 0.2, ritmo: 16 }, 'LALÁ': { tom: 470, onda: 'triangle', boca: 1.25, dur: 0.045, cai: 1.12, varia: 0.16, vol: 0.17, ritmo: 40 },
  'CAPITÃO ZUM': { tom: 720, onda: 'square', boca: 1.35, dur: 0.035, cai: 1.18, varia: 0.2, vol: 0.09, ritmo: 42 }, 'NINA': { tom: 560, onda: 'sine', boca: 1.1, dur: 0.05, cai: 0.94, varia: 0.12, vol: 0.17, ritmo: 28 }, 'SEU BENTO': { tom: 310, onda: 'square', boca: 0.95, dur: 0.07, cai: 0.9, varia: 0.1, vol: 0.12, ritmo: 22 },
  'DONA CEGONHA': { tom: 290, onda: 'triangle', boca: 0.95, dur: 0.07, cai: 0.9, varia: 0.14, vol: 0.2, ritmo: 24 }, 'SEU URBANO': { tom: 165, onda: 'triangle', boca: 0.75, dur: 0.13, cai: 0.88, varia: 0.04, vol: 0.22, ritmo: 15 },
  'TECA': { tom: 820, onda: 'triangle', boca: 1.3, dur: 0.03, cai: 1.12, varia: 0.14, vol: 0.13, ritmo: 48 }, 'VENTINHO': { tom: 600, onda: 'sine', boca: 1.2, dur: 0.07, cai: 1.25, varia: 0.2, vol: 0.17, ritmo: 26 },
  'DONA NENA': { tom: 265, onda: 'triangle', boca: 0.9, dur: 0.09, cai: 0.92, varia: 0.1, vol: 0.2, ritmo: 18 }, 'SEU TONICO': { tom: 155, onda: 'square', boca: 0.75, dur: 0.08, cai: 0.84, varia: 0.06, vol: 0.14, ritmo: 17 },
  'TIA ZUZU': { tom: 430, onda: 'square', boca: 1.2, dur: 0.035, cai: 1.08, varia: 0.2, vol: 0.12, ritmo: 44 }, 'MESTRE SAPÃO': { tom: 92, onda: 'triangle', boca: 0.6, dur: 0.17, cai: 0.9, varia: 0.03, vol: 0.27, ritmo: 9, vibrato: true },
  'PIPOCA': { tom: 780, onda: 'triangle', boca: 1.3, dur: 0.035, cai: 1.2, varia: 0.22, vol: 0.13, ritmo: 42 }, 'CAPITÃ LARA': { tom: 310, onda: 'sawtooth', boca: 1.05, dur: 0.05, cai: 0.98, varia: 0.13, vol: 0.13, ritmo: 30 },
  'TIO OTTO': { tom: 140, onda: 'sine', boca: 0.75, dur: 0.14, cai: 0.9, varia: 0.05, vol: 0.27, ritmo: 11 },
  'ECO': { tom: 380, onda: 'triangle', boca: 1.1, dur: 0.07, cai: 0.95, varia: 0.08, vol: 0.16, ritmo: 26 }, 'CARTEIRO': { tom: 260, onda: 'square', boca: 1.0, dur: 0.05, cai: 1.0, varia: 0.1, vol: 0.15, ritmo: 32 },
};
export function criarSom() {
  let ctx = null, mestre = null, fx = null, vz = null, vol = { efeitos: 1, vozes: 1, musica: 1 }, chuvaG = null, garoaG = null, ventoG = null, riachoG = null, aguaG = null, marola = null, gotaT = 0, mudo = false;
  const s = {};
  function ruido(seg = 2) {
    const b = ctx.createBuffer(1, ctx.sampleRate * seg, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b;
  }
  let chuvisco = null;   // o chiado dos efeitos: sorteado uma vez só. Cada som começa num ponto diferente dele (sortear 24 mil números a cada passo do sapo engasgava o celular)
  let banco = null, indice = null, livreEm = 0, folego = 2, assinou = {}, ultimaVoz = 0, voz0 = 0, voz1 = 0; const ultimo = {};
  async function carregarVozes() {
    try {
      const [i, b] = await Promise.all([fetch('assets/vozes.json').then((r) => r.json()), fetch('assets/vozes.mp3').then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })]);
      banco = await new Promise((ok, erro) => { const q = ctx.decodeAudioData(b, ok, erro); q?.catch?.(erro); }); indice = i;
    } catch (e) { console.warn('vozes', e); }
  }
  /** toca um som do banco (sem repetir o último); devolve a duração já com a velocidade, ou 0 se o banco não chegou */
  function doBanco(quem, vel, vol, saida, atraso = 0) {
    const l = indice?.[quem]; if (!banco || !l || !ctx || mudo) return 0;
    let k = Math.floor(Math.random() * l.length); if (k === ultimo[quem]) k = (k + 1) % l.length; ultimo[quem] = k;
    const t = ctx.currentTime + atraso, src = ctx.createBufferSource(), g = ctx.createGain(), d = l[k][1] / vel; src.buffer = banco; src.playbackRate.value = vel; g.gain.value = vol;
    src.connect(g); g.connect(saida); src.start(t, l[k][0], l[k][1] + 0.06); return d;
  }
  /** uma palavra na voz de alguém. u = onde ela está na frase (0 a 1), fim = pontuação que fecha a frase, forte = palavra comprida */
  s.palavra = (quem, u, fim, forte, encadeia = false) => {
    if (!ctx || mudo) return; if (quem.startsWith('GIRINO')) quem = 'OS TRIGÊMEOS';
    if (s.traje === 'mimico' && quem === 'CARTEIRO') { if (forte) s.mimica(); return; }   // o mímico não fala: só o pano da luva
    const j = JEITO[quem], doSapo = !!BRILHO[quem], propria = PROPRIA[quem]; if (!(banco || doSapo || propria) || !j) { const v = VOZES[quem]; if (v) s.silaba(forte ? 'A' : 'E', v); return; }
    const t = ctx.currentTime; if (!encadeia && t < livreEm) return;   // ainda falando a palavra anterior: esta emenda nela
    const ate = Math.max(0, livreEm - t), melodia = fim === '?' ? (u - 0.45) * 1.6 : fim === '!' ? 0.35 - u * 0.5 : 0.4 - u;
    const vel = j.tom * (1 + j.sobe * melodia + (forte ? 0.04 : -0.03) + (Math.random() - 0.5) * j.solto), at = encadeia ? ate : 0;
    const f = j.vol * (doSapo ? 1 - 0.35 * Math.min(1, u * 1.5) : 1) * (forte ? 1 : 0.8) * (0.9 + Math.random() * 0.2), chega = u === 0 && indice?.['+' + quem] && t - (assinou[quem] ?? -99) > 9, d = chega ? doBanco('+' + quem, 1, j.vol, vz, at) : propria ? propria(vel, f, at, forte) : doSapo ? falar(quem, vel, f, at, forte) : doBanco(quem, vel, f, vz, at); voz0 = t + at; voz1 = voz0 + d; livreEm = voz1 + Math.max(j.pausa, -d * 0.5) * (0.7 + Math.random() * 0.6);
    if (chega) { assinou[quem] = t; folego = 2; livreEm += 0.12; return; } if (j.grupo && t - ultimaVoz > 1.5) folego = j.grupo; ultimaVoz = t;
    if (j.grupo && !encadeia && --folego <= 0) { folego = Math.random() < 0.5 ? j.grupo : Math.max(1, j.grupo - 1); livreEm += j.respiro * (0.8 + Math.random() * 0.4); }
    // os sapos falam em grupinhos de 2 ou 3 sons e respiram: um som por palavra, sem parar, enjoava. Fala comprida vai baixando
    if (doSapo && --folego <= 0) { folego = Math.random() < 0.6 ? 2 : 3; if (!encadeia) livreEm += 0.33 + Math.random() * 0.21; }
  };
  /** um balãozinho: três ou quatro palavras seguidas, já com a melodia */
  s.resmungo = (quem, texto) => { const n = Math.min(4, texto.trim().split(/\s+/).length), fim = texto.trim().slice(-1); if ((banco || PROPRIA[quem] || BRILHO[quem]) && JEITO[quem]) livreEm = Math.min(livreEm, ctx?.currentTime ?? 0); for (let i = 0; i < n; i++) s.palavra(quem, n > 1 ? i / (n - 1) : 1, fim, i === 0 || i === n - 1, true); };
  /** quanto a boca de quem fala está aberta agora (0 a 1); null sem som: a boca se vira sozinha */
  s.nivelVoz = () => { if (!ctx || mudo || !(banco || voz1)) return null; const t = ctx.currentTime; if (t < voz0 || t > voz1) return 0; const u = (t - voz0) / (voz1 - voz0); return Math.min(1, u * 7) * Math.min(1, (1 - u) * 3.5); };
  // o celular pode recusar o áudio na hora (ligação, outro app tocando, fone trocado, aparelho sem saída livre). Isso não é erro do jogo:
  // fica mudo por enquanto e o próximo toque tenta de novo. Sem tratar a recusa, ela subia até a faixa de "Erro:" por cima da tela
  let parado = false;
  const quieto = (f) => { try { f()?.catch?.((e) => console.warn('som', e?.message ?? e)); } catch (e) { console.warn('som', e?.message ?? e); } };
  const acordar = () => { if (ctx.state !== 'running' && ctx.state !== 'closed') quieto(() => ctx.resume()); };   // 'interrupted' é o nome que o iPhone dá
  s.ligar = () => {
    if (ctx) { acordar(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); prepararCoaxos(); mestre = ctx.createGain(); mestre.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.01; comp.release.value = 0.25;
    const doce = ctx.createBiquadFilter(); doce.type = 'lowpass'; doce.frequency.value = 7500;   // tira o chiado agudo das ondas quadradas
    mestre.connect(doce); doce.connect(comp); comp.connect(ctx.destination);
    fx = ctx.createGain(); fx.gain.value = vol.efeitos; fx.connect(mestre); vz = ctx.createGain(); vz.gain.value = vol.vozes; vz.connect(mestre);
    const laco = (freq, q) => {
      const src = ctx.createBufferSource(); src.buffer = ruido(3); src.loop = true;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      const g = ctx.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(fx); src.start(); return g;
    };
    chuvaG = laco(2600, 0.6); riachoG = laco(900, 1.2); garoaG = laco(5200, 0.9); ventoG = laco(420, 0.9);
    // o vento respira: o filtro vai e volta devagar
    const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 0.09; lg.gain.value = 0.35; l.connect(lg); const am = ctx.createGain(); am.gain.value = 0.65; lg.connect(am.gain); ventoG.disconnect(); ventoG.connect(am); am.connect(fx); l.start();
    // água na margem (Lago Real): duas marolas de ritmos diferentes, que nunca se repetem juntas; os respingos miúdos saem em s.ambiente
    aguaG = laco(560, 0.7); aguaG.disconnect(); marola = ctx.createGain(); marola.gain.value = 0.5; aguaG.connect(marola); marola.connect(fx);
    for (const [hz, k] of [[0.19, 0.27], [0.31, 0.17]]) { const o = ctx.createOscillator(), x = ctx.createGain(); o.frequency.value = hz; x.gain.value = k; o.connect(x); x.connect(marola.gain); o.start(); }
    carregarVozes();
  };
  const tom = (tipo, f0, f1, dur, vol = 0.2, atraso = 0) => {
    if (!ctx || mudo) return;
    const t = ctx.currentTime + atraso, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(fx); o.start(t); o.stop(t + dur + 0.02);
  };
  const chiado = (freq, dur, vol = 0.2, q = 1, atraso = 0) => {
    if (!ctx || mudo) return;
    const t = ctx.currentTime + atraso, src = ctx.createBufferSource(); src.buffer = chuvisco ??= ruido(3); src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(fx); src.start(t, Math.random() * 2); src.stop(t + dur);
  };
  // coaxo de sapo de verdade ("crô-ác"), em som pixelado: gerado aqui num buffer de 8 kHz com 4 bits (o "pixel" do
  // som), com o trinado rápido do papo (pulsos de ~40 Hz) e o formante nasal; cada coaxo muda um pouco o tom.
  const bufCoaxo = [];
  // "ri-bbit": dois toques curtos e anasalados, na faixa que o alto-falante do celular toca bem (400 Hz a 2 kHz),
  // com o pulsar do papo (~55 Hz) por cima. Gerado a 22 050 Hz (o Safari do iPhone não aceita taxa menor).
  // quatro jeitos do mesmo sapo: o de sempre, o curtinho, o de três toques e o comprido que sobe no fim
  const COAXOS = [[[0, 0.12, 330, 420, 1], [0.17, 0.36, 400, 300, 1.1]], [[0, 0.09, 350, 430, 1], [0.12, 0.27, 420, 330, 1.1]],
    [[0, 0.09, 330, 400, 0.9], [0.12, 0.21, 360, 430, 1], [0.25, 0.43, 410, 300, 1.1]], [[0, 0.13, 320, 400, 1], [0.17, 0.42, 340, 440, 1.05]]];
  /** a garganta do sapo: notas [início, fim, tom de partida, tom de chegada, força, formantes]. pulsar = o papo batendo (Hz e fundo) */
  function garganta(notas, { bate = 55, fundo = 0.65, degraus = 15 } = {}) {
    const SR = 22050, dur = notas[notas.length - 1][1] + 0.06, n = Math.floor(SR * dur), d = new Float32Array(n);
    const nota = (t0, t1, f0, f1, a = 1, [F1, F2, g2] = [900, 1800, 0.6]) => {
      for (let i = Math.floor(t0 * SR); i < Math.min(n, Math.floor(t1 * SR)); i++) {
        const t = i / SR - t0, L = t1 - t0, u = t / L, f = f0 + (f1 - f0) * Math.sin(u * Math.PI * 0.5);
        const ph = 2 * Math.PI * f * t, pulso = 0.5 + 0.5 * Math.sign(Math.sin(2 * Math.PI * bate * t));
        const env = Math.min(1, t / 0.008) * Math.min(1, (L - t) / 0.035);
        // harmônicos com dois formantes (no coaxo, perto de 900 Hz e 1,8 kHz): som de garganta, não de apito
        let x = 0; for (let h = 1; h <= 8; h++) { const fh = f * h; const w = (Math.exp(-((fh - F1) ** 2) / (2 * 260 ** 2)) + g2 * Math.exp(-((fh - F2) ** 2) / (2 * 350 ** 2))) * 1.4 + 0.12 / h; x += w * Math.sin(ph * h); }
        d[i] += x * (1 - fundo + fundo * pulso) * env * 0.28 * a;
      }
    };
    for (const q of notas) nota(...q);
    for (let i = 0; i < n; i++) d[i] = Math.round(Math.max(-1, Math.min(1, d[i])) * degraus) / degraus;   // levemente "pixelado"
    const b = ctx.createBuffer(1, n, SR); b.copyToChannel(d, 0); return b;
  }
  const gerarCoaxo = (notas) => garganta(notas);   // "ri" e "bbit"
  /** os quatro coaxos prontos logo depois do primeiro toque, um de cada vez: gerar na hora travava o quadro do primeiro coaxo */
  const prepararCoaxos = (k = 0) => { if (k < COAXOS.length) setTimeout(() => { bufCoaxo[k] ??= gerarCoaxo(COAXOS[k]); prepararCoaxos(k + 1); }, 120); };
  // fala do carteiro e a do Chefe: o próprio ribbit em pedacinhos. Mesma garganta, mesmo trinado do papo e o mesmo brilho de
  // 900 e 1800 Hz (um pouco mais em cima), em sílabas de um décimo de segundo que saltam: "ri", "bit", "ri-bi", "bi-ri-bit".
  // A melodia da frase vem de s.palavra
  const CURTAS = [[[0, 0.08, 400, 540, 1]], [[0, 0.07, 520, 430, 1]], [[0, 0.085, 430, 500, 1]], [[0, 0.065, 480, 590, 0.95]]];
  const LONGAS = [[[0, 0.06, 410, 520, 0.9], [0.085, 0.18, 520, 410, 1]], [[0, 0.055, 480, 430, 0.9], [0.075, 0.165, 440, 580, 1]], [[0, 0.05, 400, 480, 0.85], [0.07, 0.12, 460, 540, 0.95], [0.145, 0.23, 540, 420, 1]], [[0, 0.07, 540, 450, 0.95], [0.095, 0.18, 420, 500, 1]]];
  const BRILHO = { 'SEU PINDAÍBA': { f: [1040, 2320, 0.85], bate: 76, tom: 1.08 }, 'DOUTOR BIGODE': { f: [900, 2050, 0.85], bate: 60, tom: 0.84 }, 'MESTRE COCADA': { f: [820, 1980, 0.8], bate: 50, tom: 0.95 }, CARTEIRO: { f: [1080, 2150, 0.9], bate: 62, tom: 1 }, 'CHEFE DO CORREIO': { f: [860, 1750, 0.75], bate: 44, tom: 0.78 }, 'TIO CURURU': { f: [960, 1900, 0.8], bate: 31, tom: 0.9 }, 'MAESTRO BOI': { f: [820, 1700, 0.8], bate: 40, tom: 0.76 }, 'RITA RÃ': { f: [1200, 2350, 0.95], bate: 74, tom: 1.22 }, 'PIM': { f: [1500, 2700, 0.7], bate: 90, tom: 1.55 }, 'TODOS': { f: [1000, 2000, 0.9], bate: 52, tom: 1 }, 'ECO': { f: [1250, 2500, 0.7], bate: 40, tom: 1.12 } }, falas = {}; let ultimaFala = '';
  // skins completas e míticas: voz própria, no coaxo e na fala (vozes-skin.js)
  const amostras = {}; let ultimoCoaxo = 0;
  const amostra = (chave, fazer) => (amostras[chave] ??= (() => { const d = fazer(), b = ctx.createBuffer(1, d.length, 22050); b.copyToChannel(d, 0); return b; })());
  const daFala = (id, longa, k) => { const V = VOZ_SKIN[id], r = silabaDe(V, longa, k); return { b: amostra(`${id}${longa ? 'L' : 'C'}${k}`, () => fazerVoz(V, r, 0.5)), dur: duraFala(V, r) }; };
  const doCoaxo = (id, k) => amostra(`${id}K${k}`, () => fazerVoz(VOZ_SKIN[id], VOZ_SKIN[id].coaxos[k]));
  const tocar = (b, vel, forca, saida, em = 0) => { const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; src.playbackRate.value = vel; g.gain.value = forca; src.connect(g); g.connect(saida); src.start(ctx.currentTime + em); };
  let fila = [];
  /** deixa as amostras da voz prontas, uma de cada vez, para nada travar na hora de falar */
  s.prepararVoz = (id) => { if (!ctx || !VOZ_SKIN[id] || amostras[id + 'L3']) return; const vazia = !fila.length; fila = [() => doCoaxo(id, 0), () => doCoaxo(id, 1), ...[0, 1, 2, 3].flatMap((k) => [() => daFala(id, false, k), () => daFala(id, true, k)])]; if (vazia) { const anda = () => { fila.shift()?.(); if (fila.length) setTimeout(anda, 45); }; setTimeout(anda, 45); } };
  /** amostra da loja: o coaxo e, em seguida, quatro sílabas de conversa. Devolve quando a conversa começa (s) */
  s.amostraDe = (id) => { s.coaxar(id); const V = VOZ_SKIN[id]; if (!V || !ctx || mudo) return 0; const ini = Math.max(...V.coaxos[ultimoCoaxo].s.map((q) => q[1]), ...V.coaxos[ultimoCoaxo].mais.map((q) => Math.min(q[2], 1.1))) + 0.25; let em = ini; [[1, 0], [0, 3], [1, 2], [0, 1]].forEach(([l, k], i) => { const { b, dur } = daFala(id, l, k); tocar(b, 1.05 - i * 0.04, 0.6, vz, em); em += dur + 0.07; }); return ini; };
  function falar(quem, vel, forca, atraso, longa) {
    if (quem === 'CARTEIRO' && VOZ_SKIN[s.traje]) { s.prepararVoz(s.traje); let k = Math.floor(Math.random() * 4); if ((longa ? 'L' : 'C') + k === ultimaFala) k = (k + 1) % 4; ultimaFala = (longa ? 'L' : 'C') + k; const { b, dur } = daFala(s.traje, longa, k); tocar(b, vel, forca * 1.45, vz, atraso); return dur / vel; }
    const l = longa ? LONGAS : CURTAS, B = BRILHO[quem]; let k = Math.floor(Math.random() * l.length); if ((longa ? 'L' : 'C') + k === ultimaFala) k = (k + 1) % l.length; ultimaFala = (longa ? 'L' : 'C') + k;
    const b = falas[quem + ultimaFala] ??= garganta(l[k].map(([a, z, f0, f1, v]) => [a * 1.13, z * 1.13, f0 * B.tom, f1 * B.tom, v, B.f]), { bate: B.bate, fundo: 0.5, degraus: 18 }), src = ctx.createBufferSource(), g = ctx.createGain(), fino = ctx.createBiquadFilter();
    src.buffer = b; src.playbackRate.value = vel; g.gain.value = forca; fino.type = 'highpass'; fino.frequency.value = 380;   // sem corpo grave: só o brilho
    src.connect(fino); fino.connect(g); g.connect(vz); src.start(ctx.currentTime + atraso); return (b.duration - 0.06) / vel;
  }
  // ── vozes do Pântano, uma por bicho: a pinça do caranguejo que castanhola, a bolha dos girinos e o sussurro rouco do jacaré ──
  const paraVoz = (tipo, f0, f1, dur, vol, em) => { const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + em; o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.008, dur * 0.2)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(vz); o.start(t); o.stop(t + dur + 0.02); };
  let gemeo = 0;
  const PROPRIA = {
    'LADISLAU': (vel, f, em, longa) => { const T = longa ? [0, 0.055, 0.13] : [0, 0.06]; T.forEach((a, i) => { const b = (i % 2 ? 1500 : 1120) * vel; paraVoz('triangle', b * 1.25, b, 0.035, f * 0.62, em + a); paraVoz('square', b * 2.1, b * 1.9, 0.012, f * 0.16, em + a); }); return T[T.length - 1] + 0.045; },
    'OS TRIGÊMEOS': (vel, f, em, longa) => { gemeo = 1 - gemeo; const b = (gemeo ? 760 : 560) * vel, n = longa ? 3 : 2; for (let i = 0; i < n; i++) paraVoz('sine', b * (1 + i * 0.12), b * (2 + i * 0.2), 0.06, f * 0.6, em + i * 0.065); return n * 0.065; },
    'SEU JACA': (vel, f, em, longa) => {   // sopro com duas ressonâncias e um ronronado de 22 Hz por baixo
      const dur = longa ? 0.3 : 0.19, t = ctx.currentTime + em, src = ctx.createBufferSource(), g = ctx.createGain(), r = ctx.createOscillator(), rg = ctx.createGain(); src.buffer = ruidoVoz ??= ruido(1);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(f * 0.5, t + 0.05); g.gain.linearRampToValueAtTime(f * 0.4, t + dur * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + dur); r.type = 'square'; r.frequency.value = 22; rg.gain.value = f * 0.12; r.connect(rg); rg.connect(g.gain);
      for (const [fr, q, v] of [[640 * vel, 5, 1], [1450 * vel, 6, 0.55]]) { const b = ctx.createBiquadFilter(), k = ctx.createGain(); b.type = 'bandpass'; b.frequency.setValueAtTime(fr, t); b.frequency.linearRampToValueAtTime(fr * 0.82, t + dur); b.Q.value = q; k.gain.value = v * 1.6; src.connect(b); b.connect(k); k.connect(g); }
      g.connect(vz); src.start(t, Math.random() * 0.6, dur + 0.02); r.start(t); r.stop(t + dur); return dur;
    },
  }; let ruidoVoz = null;
  /** quem está mudo: a tábua sobe (toc) e o giz risca */
  s.placa = () => { if (!ctx || mudo) return; tom('triangle', 620, 430, 0.06, 0.09); chiado(900, 0.05, 0.08, 1.2); for (let k = 0; k < 4; k++) chiado(3000 + Math.random() * 900, 0.045, 0.025, 2.5, 0.12 + k * 0.075); };
  s.espirro = (d = 3) => { if (!ctx || mudo) return; chiado(2300, 0.16, 0.16 * Math.max(0.15, 1 - d / 9), 0.8); };
  /** a voz que dorme na bolha: cantarola uma notinha por anel, mais alto quanto mais perto */
  const CANTAROLA = [392, 392, 494, 440, 392, 330, 349, 392]; let nCanta = 0;
  s.cantarola = (forca = 1) => { if (!ctx || mudo) return; const f = CANTAROLA[nCanta++ % CANTAROLA.length] * 1.5; tom('triangle', f * 0.97, f, 0.3, 0.075 * forca); tom('sine', f * 2, f * 2.02, 0.2, 0.02 * forca, 0.03); };
  // ── a cantiga do coral: composta para o jogo, no tom da trilha do Pântano. Uma frase por cantor, cantada com a garganta de cada um ──
  const RAIZ = 138.59, FRASE = { 'TIO CURURU': [[7, 0.3], [7, 0.3], [10, 0.45], [7, 0.3], [3, 0.6]], 'RITA RÃ': [[12, 0.3], [15, 0.3], [12, 0.45], [10, 0.3], [7, 0.75]], 'MAESTRO BOI': [[5, 0.3], [5, 0.3], [7, 0.45], [3, 0.3], [0, 0.8]], 'PIM': [[12, 0.32], [10, 0.32], [7, 0.45], [12, 0.95]] }, OITAVA = { 'MAESTRO BOI': 2, PIM: 4 }, cantos = {};
  const cantar = (quem, st, dur, forca, em, torto = 0) => {
    if (!ctx || mudo) return; const B = BRILHO[quem], f = RAIZ * (OITAVA[quem] ?? 2) * 2 ** (st / 12), k = [quem, st, dur, torto].join();
    const b = cantos[k] ??= garganta(torto ? [[0, dur * 0.5, f, f * 1.25, 1, B.f], [dur * 0.5, dur, f * 1.4, f * 0.62, 1, B.f]] : [[0, dur, f * 0.95, f, 1, B.f]], { bate: B.bate * 0.55, fundo: torto ? 0.7 : 0.38, degraus: 18 }), src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = b; g.gain.value = forca; src.connect(g); g.connect(vz); src.start(ctx.currentTime + em);
  };
  /** um cantor canta a sua frase. Devolve quanto dura (s) */
  s.frase = (quem, forca = 0.5) => { let em = 0; for (const [st, d] of FRASE[quem]) { cantar(quem, st, d * 0.92, forca, em); tom('triangle', RAIZ * 4 * 2 ** (st / 12), RAIZ * 4 * 2 ** (st / 12), d, 0.03 * forca, em); em += d; } return em; };
  s.duraFrase = (quem) => FRASE[quem].reduce((a, n) => a + n[1], 0);
  /** o coral inteiro num acorde só */
  s.coro = (dur = 0.9, forca = 0.3, em = 0) => { [['MAESTRO BOI', 0], ['TIO CURURU', 7], ['RITA RÃ', 15], ['PIM', 12]].forEach(([q, st], i) => cantar(q, st, dur, forca, em + i * 0.03)); };
  s.desafina = (quem) => cantar(quem, FRASE[quem][0][0], 0.7, 0.5, 0, 1);
  /** a voz funda do Maestro presa na lama: bate no peito, com um tanto de médio para o celular tocar */
  s.bum = (k = 1) => { tom('triangle', 330, 165, 0.42, 0.2 * k); tom('sine', 120, 74, 0.5, 0.26 * k); chiado(420, 0.2, 0.09 * k, 0.8); };
  /** a Pim sozinha: uma notinha de cada vez */
  let nPim = 0; s.pim = (k = 1, i = null) => { const [st] = FRASE.PIM[(i ?? nPim++) % 4]; cantar('PIM', st, 0.3, 0.32 * k, 0); };
  s.galho = () => { tom('square', 900, 520, 0.05, 0.08); tom('triangle', 1500, 700, 0.07, 0.07, 0.03); chiado(3600, 0.16, 0.06, 1, 0.05); };
  /** o eco da cachoeira: quatro notas com voz de sapo que ninguém conhece, longe, com três repetições */
  s.ecoLonge = () => { for (let r = 0; r < 3; r++) [12, 10, 7, 3].forEach((st, i) => cantar('TODOS', st, 0.34, 0.26 * 0.42 ** r, i * 0.36 + r * 0.31)); chiado(1500, 2.6, 0.03, 0.5); };
  s.escapa = () => { for (let k = 0; k < 3; k++) tom('sine', 640 + k * 190, 1000 + k * 260, 0.07, 0.09, k * 0.07); tom('triangle', 900, 1700, 0.18, 0.05, 0.2); };
  s.estoura = () => { tom('sine', 500, 1700, 0.07, 0.14); chiado(2600, 0.1, 0.12, 0.9); };
  s.apito = () => { if (!ctx || mudo) return; for (const [a, d] of [[0, 0.14], [0.2, 0.42]]) for (let k = 0; k < d / 0.035; k++) tom('triangle', k % 2 ? 2350 : 2120, k % 2 ? 2120 : 2350, 0.045, 0.06, a + k * 0.035); };
  s.bocejo = () => { if (!ctx || mudo) return; tom('triangle', 420, 640, 0.5, 0.05); tom('triangle', 640, 330, 0.9, 0.05, 0.5); chiado(700, 1.4, 0.12, 0.7, 0.4); };
  // skins: o mesmo "ri-bbit" do sapo com um tempero (nada de voz grossa nem nota comprida). Notas da garganta, pulsar e enfeite
  const COAXO_SKIN = {
    galinha: { notas: [[0, 0.055, 520, 450, 0.8], [0.085, 0.14, 540, 460, 0.8], [0.18, 0.28, 400, 520, 1], [0.31, 0.46, 520, 360, 1.1]], bate: 48, mais: () => { tom('triangle', 1250, 900, 0.05, 0.035); tom('triangle', 1300, 920, 0.05, 0.035, 0.085); } },
    fantasma: { notas: [[0, 0.11, 340, 430, 0.95], [0.15, 0.3, 430, 520, 1], [0.3, 0.52, 520, 400, 0.8]], bate: 34, mais: () => { for (let k = 0; k < 4; k++) tom('sine', k % 2 ? 860 : 760, k % 2 ? 760 : 860, 0.1, 0.045 - k * 0.008, 0.2 + k * 0.085); } },
  }, bufSkin = {};
  s.radio = () => { chiado(2600, 0.12, 0.05, 1.2); tom('square', 1320, 1320, 0.05, 0.018, 0.13); };
  s.bolha = () => { tom('sine', 480, 1050, 0.07, 0.05); tom('sine', 620, 1300, 0.06, 0.035, 0.09); };
  /** as do catálogo: notas e temperos da receita */
  const coaxoSkin = (id) => { if (COAXO_SKIN[id]) return COAXO_SKIN[id]; const r = coaxoDe(id); return r && (COAXO_SKIN[id] = { ...r, mais: () => { for (const [tp, f0, f1, dur, vol, em = 0] of r.temperos) tom(tp, f0, f1, dur, vol, em); } }); };
  s.temCoaxo = (id) => !!VOZ_SKIN[id] || !!coaxoSkin(id);
  /** o coaxo de uma skin (também a amostra da loja). false: ela usa o de sempre */
  s.coaxarDe = (id) => {
    if (VOZ_SKIN[id]) { if (ctx && !mudo) { ultimoCoaxo = 1 - ultimoCoaxo; tocar(doCoaxo(id, ultimoCoaxo), (0.97 + Math.random() * 0.06) * (s.fino ?? 1), 0.72, fx); } return true; }
    const Q = coaxoSkin(id); if (!Q) return false; if (!ctx || mudo) return true;
    const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = bufSkin[id] ??= garganta(Q.notas, { bate: Q.bate }); src.playbackRate.value = (0.96 + Math.random() * 0.1) * (s.fino ?? 1); g.gain.value = 0.5; src.connect(g); g.connect(fx); src.start(ctx.currentTime + (Q.antes ?? 0)); Q.mais(); return true;
  };
  s.coaxar = (como = s.traje) => {
    if (!ctx || mudo) return;
    if (s.coaxarDe(como)) return;
    if (como === 'mimico') { chiado(1500, 0.16, 0.05, 0.7); chiado(2100, 0.2, 0.045, 0.7, 0.2); tom('triangle', 2100, 2300, 0.05, 0.03, 0.52); return; }   // abre a boca e só sai ar… e um "plim"
    const qual = Math.random() < 0.45 ? 0 : 1 + Math.floor(Math.random() * 3); bufCoaxo[qual] ??= gerarCoaxo(COAXOS[qual]);
    const src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = bufCoaxo[qual]; src.playbackRate.value = (0.94 + Math.random() * 0.14) * (s.fino ?? 1); g.gain.value = 0.5;
    src.connect(g); g.connect(fx); src.start();
  };
  // Efeitos com o corpo do som entre 500 Hz e 3 kHz: é a faixa que o alto-falante do celular toca de verdade
  // (seno grave abaixo de ~400 Hz some no celular). Cada pulinho varia um pouco o tom para não cansar.
  const varia = () => 0.9 + Math.random() * 0.2;
  // pesca, rede e mímico
  s.lancar = () => { chiado(1800, 0.22, 0.09, 0.7); tom('triangle', 700, 1500, 0.2, 0.04); };
  s.belisca = () => tom('triangle', 900, 1250, 0.05, 0.07);
  s.fisgou = () => { chiado(1300, 0.2, 0.18, 0.8); tom('square', 1047, 1047, 0.08, 0.06); tom('square', 1568, 1568, 0.14, 0.06, 0.09); };
  s.fisgar = () => { tom('triangle', 500, 1300, 0.12, 0.12); chiado(2400, 0.08, 0.08, 1); };
  s.carretel = (k) => { tom('square', 700 + 900 * k, 640 + 900 * k, 0.025, 0.03 + 0.03 * k); chiado(3200, 0.02, 0.03, 2); };
  s.estala = () => { chiado(3400, 0.06, 0.2, 1.2); tom('triangle', 1800, 300, 0.22, 0.12); };
  s.ronco = () => { for (let k = 0; k < 7; k++) tom('triangle', 330 + k * 16, 300 + k * 16, 0.05, 0.022, k * 0.075); tom('sine', 900, 1500, 0.5, 0.02, 0.75); };
  s.rangido = () => { tom('triangle', 520, 640, 0.14, 0.03); tom('triangle', 640, 500, 0.16, 0.025, 0.18); };
  s.mimica = () => { const v = varia(); chiado(1700 * v, 0.07, 0.035, 0.9); };
  s.passo = (poca) => {
    const v = varia();
    if (poca) { chiado(2600 * v, 0.08, 0.07, 1.2); tom('triangle', 1100 * v, 700 * v, 0.05, 0.03); return; }
    tom('triangle', 950 * v, 620 * v, 0.04, 0.045); chiado(1900 * v, 0.03, 0.03, 1.5);
  };
  s.pulo = () => { const v = varia(); tom('triangle', 480 * v, 1150 * v, 0.17, 0.08); chiado(2400, 0.08, 0.03, 0.8); };
  s.gruda = () => { if (!doBanco('_gruda', 0.95 + Math.random() * 0.2, 0.5, fx)) s.toque(); };
  s.descola = () => { doBanco('_solta', 0.9 + Math.random() * 0.25, 0.45, fx); s.pulo(); };
  s.cambalhota = () => { chiado(900, 0.32, 0.09, 0.9); tom('triangle', 420, 1200, 0.16, 0.06); tom('triangle', 700, 1500, 0.14, 0.05, 0.15); };
  s.pouso = (f) => { tom('triangle', 760, 380, 0.08, 0.045 + f * 0.03); chiado(1500, 0.06 + f * 0.06, 0.03 + f * 0.04, 1.2); };
  s.agua = (f) => { chiado(1300, 0.25 + f * 0.25, 0.14 + f * 0.16, 0.8); tom('triangle', 900, 420, 0.15, 0.06); };
  s.bracada = () => chiado(1600, 0.12, 0.06, 1);
  s.quique = () => { tom('triangle', 420, 1400, 0.26, 0.1); tom('sine', 840, 2800, 0.2, 0.03); };
  s.toque = () => tom('triangle', 1200, 800, 0.05, 0.05);
  s.gota = () => { tom('square', 880, 880, 0.08, 0.06); tom('square', 1320, 1320, 0.12, 0.06, 0.08); };
  s.carta = () => [523, 659, 784, 1047].forEach((f, i) => tom('triangle', f, f, 0.22, 0.12, i * 0.11));
  /** troféu: três notas subindo e o acorde; quanto mais alto o nível, mais comprida a subida */
  s.trofeu = (nivel = 0) => { const L = [392, 523, 659, 784, 1047, 1319].slice(0, 3 + nivel), t = L.length * 0.08; L.forEach((f, i) => tom('square', f, f, 0.1, 0.06, i * 0.08)); for (const f of [523, 659, 784, 1047]) tom('triangle', f, f, 0.7, 0.07, t); tom('sine', 131, 98, 0.35, 0.12, t); };
  s.presente = () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tom('square', f, f, 0.18, 0.07, i * 0.09));
  s.lingua = () => { tom('square', 1800, 600, 0.06, 0.04); chiado(3000, 0.05, 0.03, 2); };
  s.comer = () => { tom('triangle', 500, 900, 0.06, 0.08); tom('square', 1200, 1200, 0.05, 0.03, 0.07); };
  // depois de comer com uma mítica: brasa que estala, sininho do espaço, sopro de flor
  s.arrotinho = (q) => { if (q === 'brasa') { chiado(1500, 0.3, 0.12, 0.7, 0.12); for (let k = 0; k < 4; k++) chiado(3600 + k * 300, 0.03, 0.08, 2, 0.16 + k * 0.07); } else if (q === 'espaco') [1047, 1568, 2093, 1319].forEach((f, i) => tom('sine', f, f * 1.02, 0.28, 0.05, 0.12 + i * 0.09)); else { [784, 988, 1175].forEach((f, i) => tom('triangle', f, f, 0.2, 0.045, 0.12 + i * 0.08)); chiado(2600, 0.3, 0.03, 0.8, 0.15); } };
  s.violino = (f) => { tom('sawtooth', f, f * 1.01, 0.32, 0.022); tom('triangle', f * 2, f * 2, 0.2, 0.012, 0.03); };
  s.notaPedra = (f) => { tom('triangle', f, f, 0.5, 0.1); tom('square', f * 2, f * 2, 0.25, 0.025, 0.02); };
  // Coaxo de Sopro: o ar sai do papo (vento que desce e se espalha) por cima de um coaxo comprido; ploft: bolha de lama
  s.encher = () => { tom('triangle', 300, 900, 0.5, 0.04); };
  s.sopro = (k = 1) => {
    chiado(900, 0.7 * k + 0.2, 0.3, 0.6); chiado(2200, 0.45, 0.12, 0.8); tom('triangle', 620, 210, 0.45, 0.1); tom('square', 310, 150, 0.35, 0.03);
  };
  s.lama = (k = 1) => { const v = varia(); tom('triangle', 520 * v, 190 * v, 0.12, 0.08 * k); chiado(700 * v, 0.09, 0.08 * k, 1.4); };
  s.espuma = () => { for (let k = 0; k < 5; k++) tom('triangle', 700 + Math.random() * 700, 1500 + Math.random() * 900, 0.06, 0.05, k * 0.045); chiado(3800, 0.28, 0.05, 0.9); };
  s.sacode = () => { for (let k = 0; k < 6; k++) chiado(2200 + (k % 2) * 900, 0.06, 0.09 * (1 - k / 7), 1.1, k * 0.085); };
  s.ploft = () => { tom('triangle', 260, 900, 0.16, 0.16); tom('sine', 180, 620, 0.14, 0.2); chiado(800, 0.3, 0.25, 0.7); tom('triangle', 1100, 500, 0.08, 0.06, 0.14); };
  s.farfalhar = () => { chiado(4200, 0.14, 0.035, 0.8); chiado(2600, 0.1, 0.025, 1.2); };
  s.quebra = () => { chiado(3200, 0.18, 0.12, 1.5); tom('square', 1400, 500, 0.12, 0.05); tom('square', 2100, 900, 0.08, 0.04, 0.05); };
  s.patinho = () => { tom('square', 1300, 1700, 0.07, 0.07); tom('square', 1700, 1100, 0.12, 0.06, 0.07); };
  // ── direção por pistas: a voz de cada morador (mais alta quanto mais perto) e os barulhos dos mistérios. Nada de susto: tudo baixo e redondo ──
  const CHAMADO = {
    lesma: (v) => [0, 2, 4, 2, 7].forEach((n, i) => tom('sine', 392 * 2 ** (n / 12) * 0.97, 392 * 2 ** (n / 12), 0.3, 0.055 * v, i * 0.24)), tatu: (v) => [0, 0.16, 0.5, 0.62].forEach((a, i) => chiado(1500 + i * 130, 0.09, 0.075 * v, 2.2, a)),
    tartaruga: (v) => [[196, 185, 0], [220, 196, 0.55], [165, 156, 1.1]].forEach(([a, b, t]) => tom('triangle', a * 1.5, b * 1.5, 0.45, 0.06 * v, t)), grilos: (v) => { for (let k = 0; k < 9; k++) tom('square', 3900 + (k % 3) * 120, 4100, 0.035, 0.016 * v, k * 0.06 + (k > 4 ? 0.22 : 0)); },
    coruja: (v) => { tom('sine', 470, 440, 0.2, 0.09 * v); tom('sine', 480, 330, 0.55, 0.1 * v, 0.3); }, mariposa: (v) => { for (let k = 0; k < 7; k++) chiado(900 + k * 60, 0.05, 0.05 * v, 1.5, k * 0.07); tom('sine', 620, 560, 0.3, 0.035 * v, 0.55); }, aranha: (v) => [0, 0.14, 0.28, 0.5, 0.64, 0.78].forEach((a, i) => tom('triangle', i % 2 ? 1900 : 2300, 1700, 0.03, 0.05 * v, a)),
    preguica: (v) => { chiado(260, 0.8, 0.12 * v, 1.2); tom('triangle', 120, 170, 0.7, 0.05 * v); chiado(700, 0.7, 0.04 * v, 1.5, 0.95); },
  };
  s.chamado = (id, v = 1) => CHAMADO[id]?.(v);
  const BARULHO = {
    toc: (v) => [0, 0.2, 0.4].forEach((a) => { tom('triangle', 520, 260, 0.06, 0.13 * v, a); chiado(900, 0.03, 0.06 * v, 2, a); }), glub: (v) => [0, 0.22, 0.38].forEach((a, i) => tom('sine', 230 + i * 50, 480 + i * 70, 0.11, 0.1 * v, a)), eco: (v) => [0, 0.5, 0.95].forEach((a, i) => { tom('triangle', 300, 220, 0.2, 0.09 * v / (i + 1), a); tom('triangle', 360, 250, 0.16, 0.07 * v / (i + 1), a + 0.17); }),
    range: (v) => { tom('sawtooth', 190, 320, 0.5, 0.022 * v); tom('sawtooth', 330, 210, 0.6, 0.02 * v, 0.6); tom('triangle', 880, 870, 0.3, 0.03 * v, 1.2); }, atchim: () => {},
  };
  s.misterio = (id, v = 1) => BARULHO[id]?.(v); s.atchim = (v = 1) => { tom('triangle', 420, 760, 0.28, 0.07 * v); chiado(2600, 0.22, 0.11 * v, 0.7, 0.32); tom('triangle', 700, 360, 0.16, 0.06 * v, 0.32); };
  s.pista = () => [659, 831, 988].forEach((f, i) => tom('triangle', f, f, 0.16, 0.08, i * 0.09)); s.guia = () => [1047, 1319, 1175, 1568].forEach((f, i) => tom('sine', f, f * 1.01, 0.14, 0.05, i * 0.08));
  s.eco = () => { s.coaxar(); setTimeout(() => s.coaxar(), 420); setTimeout(() => s.coaxar(), 840); };
  /** trovão ao longe, para a tela do Croac: cresce devagar em um segundo e fica baixo. Nunca é susto */
  s.trovaoLonge = () => {
    if (!ctx || mudo) return; const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = chuvisco ??= ruido(3); src.loop = true; f.type = 'lowpass'; f.frequency.value = 150;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16, t + 1); g.gain.linearRampToValueAtTime(0.09, t + 1.5); g.gain.linearRampToValueAtTime(0.13, t + 2); g.gain.linearRampToValueAtTime(0.0001, t + 3.6); src.connect(f); f.connect(g); g.connect(fx); src.start(t); src.stop(t + 3.7);
  };
  s.trovao = () => { chiado(120, 1.6, 0.4, 0.5); tom('sine', 70, 40, 1.4, 0.25); };
  /** som do lugar: chuva cheia, garoa, vento (0 a 1), o riacho por perto e a água batendo na margem. abafado: dentro de casa a chuva bate no telhado */
  s.ambiente = (chuva, riacho, garoa = 0, vento = 0, margem = 0) => {
    if (!ctx) return; const t = ctx.currentTime, v = [chuva * 0.032, Math.round(riacho * 20) / 20 * 0.06, garoa * 0.016, vento * 0.05, margem * 0.14];
    // só remarca quando o alvo muda de verdade (marcar todo quadro acumula eventos no áudio)
    [chuvaG, riachoG, garoaG, ventoG, aguaG].forEach((g, i) => { const a = mudo ? 0 : Math.round(v[i] * 1000) / 1000; if (a !== (s._amb ??= [])[i]) { g.gain.setTargetAtTime(a, t, i === 1 ? 0.3 : 0.9); s._amb[i] = a; } });
    if (margem > 0.15 && !mudo && t > gotaT) { if (gotaT) { const f = 380 + Math.random() * 260; tom('sine', f, f * 1.7, 0.09, 0.022 * margem); if (Math.random() < 0.4) tom('sine', f * 1.25, f * 2, 0.07, 0.014 * margem, 0.13); } gotaT = t + 1.6 + Math.random() * 4; }   // um glup de vez em quando
    // gotas soltas pingando das folhas (garoa e depois da chuva)
    if (garoa > 0.05 && t > (s._pinga ?? 0)) { if (s._pinga) { const f = 1500 + Math.sin(t * 91.7) * 550; tom('sine', f, f * 1.25, 0.05, 0.012 * garoa); } s._pinga = t + 0.25 + 0.9 * Math.abs(Math.sin(t * 37.3)) / garoa; }
  };
  // vozes estilo "bichês": cada sílaba é um bipe curto com a vogal como formante; cada bicho tem tom e timbre fixos
  const VOGAL = { A: [1.0, 900], E: [1.12, 1500], I: [1.25, 2200], O: [0.9, 650], U: [0.8, 450] };
  s.silaba = (ch, voz) => {
    if (!ctx || mudo || !voz) return;
    const base = ch.normalize('NFD')[0]; const v = VOGAL[base]; if (!v) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    const fr = voz.tom * v[0] * (1 + (Math.random() - 0.5) * voz.varia);
    o.type = voz.onda; o.frequency.setValueAtTime(fr, t); o.frequency.linearRampToValueAtTime(fr * voz.cai, t + voz.dur);
    f.type = 'bandpass'; f.frequency.value = Math.max(700, v[1] * voz.boca); f.Q.value = 1.6;   // formante na faixa que o celular toca
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(voz.vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + voz.dur);
    if (voz.vibrato) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 7; lg.gain.value = fr * 0.06; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + voz.dur); }
    o.connect(f); f.connect(g); g.connect(vz); o.start(t); o.stop(t + voz.dur + 0.02);
  };
  // ── música (composta para o jogo): cada lugar do mapa tem a sua canção com melodia, acordes e baixo, e a troca
  // entre elas é um fade cruzado de ~3 s. O volume da música é pensado para o celular na metade: fica abaixo das
  // vozes e dos efeitos, mas sempre dá pra ouvir (antes estava 30× baixo demais e sumia).
  const ganhoMusica = () => (mudo ? 0 : 1.0 * Math.pow(vol.musica, 1.5));
  let mus = null;
  function montarMusica() {
    const bus = ctx.createGain(); bus.gain.value = ganhoMusica();
    const filtro = ctx.createBiquadFilter(); filtro.type = 'lowpass'; filtro.frequency.value = 4200;
    // eco suave (atraso com retorno) para envolver
    const eco = ctx.createDelay(1.5); eco.delayTime.value = 0.36; const ret = ctx.createGain(); ret.gain.value = 0.28;
    const ecoF = ctx.createBiquadFilter(); ecoF.type = 'lowpass'; ecoF.frequency.value = 1600;
    bus.connect(filtro); filtro.connect(mestre); filtro.connect(eco); eco.connect(ecoF); ecoF.connect(ret); ret.connect(eco); ecoF.connect(mestre);
    return { bus, filtro, atual: null, tocadores: [], trilha: criarTrilha(ctx, bus) };
  }
  // canções do mundo: [semitom, tempos] na melodia; acordes: [baixo, [notas]] por compasso
  const MUNDO_MUS = [
    { nome: 'PASSEIO NO BREJO', raiz: 174.61, bpm: 96, comp: 4, mel: 'marimba', acomp: 'arpejo', tim: 'caixinha',
      acordes: [[0, [4, 7, 12]], [-3, [4, 9, 12]], [5, [5, 9, 12]], [7, [7, 11, 14]], [0, [4, 7, 12]], [-3, [4, 9, 12]], [2, [5, 9, 14]], [7, [7, 11, 14]],
        [5, [5, 9, 12]], [7, [7, 11, 14]], [4, [4, 7, 11]], [-3, [4, 9, 12]], [2, [5, 9, 14]], [7, [7, 11, 14]], [0, [4, 7, 12]], [0, [4, 7, 12]]],
      notas: [[7, 1], [9, 1], [12, 2], [9, 1], [7, 1], [4, 2], [5, 1], [9, 1], [12, 1], [9, 1], [7, 3], [null, 1], [7, 1], [9, 1], [12, 1], [14, 1], [16, 2], [12, 2], [14, 1], [12, 1], [9, 1], [5, 1], [7, 4],
        [12, 1], [9, 1], [5, 2], [7, 1], [11, 1], [14, 2], [11, 1], [7, 1], [4, 2], [9, 2], [12, 2], [14, 1], [12, 1], [9, 1], [5, 1], [7, 2], [11, 1], [14, 1], [12, 3], [7, 1], [12, 2], [null, 2]] },
    { nome: 'CAMPO DE MARGARIDAS', raiz: 196.0, bpm: 108, comp: 3, mel: 'caixinha', acomp: 'valsa', tim: 'marimba',
      acordes: [[0, [4, 7, 12]], [4, [4, 7, 11]], [5, [5, 9, 12]], [0, [4, 7, 12]], [2, [5, 9, 14]], [7, [7, 11, 14]], [0, [4, 7, 12]], [0, [4, 7, 12]],
        [5, [5, 9, 12]], [5, [5, 9, 12]], [0, [4, 7, 12]], [-3, [4, 9, 12]], [2, [5, 9, 14]], [7, [7, 11, 14]], [0, [4, 7, 12]], [0, [4, 7, 12]]],
      notas: [[4, 1], [7, 1], [12, 1], [11, 2], [7, 1], [9, 1], [12, 1], [9, 1], [7, 3], [5, 1], [9, 1], [14, 1], [14, 2], [11, 1], [12, 2], [7, 1], [4, 3],
        [5, 1], [9, 1], [12, 1], [17, 2], [16, 1], [16, 1], [12, 1], [7, 1], [9, 3], [14, 1], [12, 1], [9, 1], [11, 2], [7, 1], [12, 3], [null, 3]] },
    { nome: 'SOMBRA DO BOSQUE', raiz: 146.83, bpm: 78, comp: 4, mel: 'flauta', acomp: 'brilho', tim: 'caixinha',
      acordes: [[0, [3, 7, 12]], [-2, [2, 5, 10]], [-4, [3, 8, 12]], [-2, [2, 5, 10]], [0, [3, 7, 12]], [-2, [2, 5, 10]], [5, [5, 8, 12]], [0, [3, 7, 12]]],
      notas: [[7, 2], [10, 1], [12, 1], [10, 3], [5, 1], [8, 2], [7, 1], [3, 1], [5, 3], [null, 1], [12, 1], [15, 1], [14, 1], [12, 1], [10, 2], [14, 2], [12, 1], [8, 1], [5, 2], [7, 2], [12, 2]] },
    { nome: 'VENTO NO MORRO', raiz: 130.81, bpm: 70, comp: 4, mel: 'sino', acomp: 'arpejo', tim: 'marimba',
      acordes: [[0, [0, 4, 7]], [5, [0, 5, 9]], [-3, [0, 4, 9]], [7, [2, 7, 11]], [0, [0, 4, 7]], [5, [0, 5, 9]], [2, [2, 5, 9]], [7, [2, 7, 11]]],
      notas: [[12, 2], [16, 2], [17, 2], [12, 2], [16, 1], [12, 1], [9, 2], [11, 3], [null, 1], [7, 1], [12, 1], [14, 1], [16, 1], [17, 3], [16, 1], [14, 2], [9, 1], [12, 1], [11, 2], [14, 2]] },
    { nome: 'BOIANDO', raiz: 155.56, bpm: 64, comp: 4, mel: 'sino', acomp: 'arpejo', tim: 'marimba',
      acordes: [[0, [0, 4, 7]], [4, [4, 7, 11]], [5, [0, 5, 9]], [0, [0, 4, 7]], [5, [0, 5, 9]], [2, [2, 5, 9]], [7, [2, 7, 11]], [0, [0, 4, 7]]],
      notas: [[16, 3], [14, 1], [11, 2], [7, 2], [9, 2], [12, 1], [14, 1], [12, 4], [17, 1], [16, 1], [12, 2], [14, 2], [9, 2], [11, 1], [14, 1], [19, 2], [16, 2], [null, 2]] },
  ];
  // tocador de uma canção: agenda melodia e acompanhamento um pouco à frente do relógio do áudio
  function tocador(m, ganho) {
    const g = ctx.createGain(); g.gain.value = 0; g.connect(mus.bus);
    const voz = (v) => { const x = ctx.createGain(); x.gain.value = v; x.connect(g); return x; };
    const t = ctx.currentTime + 0.1;
    g.gain.setTargetAtTime(ganho, ctx.currentTime, 0.8);
    return { m, g, mel: voz(0.9), aco: voz(0.38), bai: voz(0.55), i: 0, compasso: 0, tMel: t, tComp: t };
  }
  function agendar(tc) {
    const t = ctx.currentTime, m = tc.m, b = 60 / m.bpm, f = (st, oit = 2) => m.raiz * oit * 2 ** (st / 12);
    if (tc.tMel < t) { tc.tMel = t + 0.05; } if (tc.tComp < t) tc.tComp = t + 0.05;
    while (tc.tMel < t + 0.4) {
      const [st, d] = m.notas[tc.i % m.notas.length]; tc.i++;
      if (st !== null) nota(f(st, 2), tc.tMel + (Math.random() - 0.5) * 0.008, m.mel, tc.mel);
      tc.tMel += d * b;
    }
    while (tc.tComp < t + 0.4) {
      const [raizC, ac] = m.acordes[tc.compasso % m.acordes.length], t0 = tc.tComp; tc.compasso++;
      nota(f(raizC, 1), t0, 'marimba', tc.bai);
      if (m.acomp === 'valsa') { for (const k of [1, 2]) for (const st of ac.slice(1)) nota(f(st, 1), t0 + k * b, m.tim, tc.aco); }
      else if (m.acomp === 'arpejo') { const seq = [ac[0], ac[1], ac[2], ac[1] + 12, ac[2], ac[1], ac[0] + 12, ac[1]]; seq.slice(0, m.comp * 2).forEach((st, k) => nota(f(st, 1), t0 + k * b / 2, m.tim, tc.aco)); }
      else if (m.acomp === 'brilho') { const seq = [ac[0], ac[1], ac[2], ac[0] + 12, ac[2] + 12, ac[0] + 12, ac[2], ac[1]]; seq.slice(0, m.comp * 2).forEach((st, k) => nota(f(st, 2), t0 + k * b / 2, m.tim, tc.aco)); }
      else { nota(f(raizC + 7, 1), t0 + 1.5 * b, 'marimba', tc.bai); nota(f(raizC, 1), t0 + 2 * b, 'marimba', tc.bai); nota(f(raizC + 7, 1), t0 + 3.5 * b, 'marimba', tc.bai);
        for (const k of [1, 2.5]) for (const st of ac) nota(f(st, 1), t0 + k * b, m.tim, tc.aco); }
      tc.tComp += m.comp * b;
    }
  }
  /** troca a canção (chave única por canção); a anterior some em ~3 s terminando a frase */
  function trocar(chave, m, ganho = 1) {
    mus ??= montarMusica();
    if (mus.atual === chave) return;
    mus.atual = chave;
    const t = ctx.currentTime;
    for (const tc of mus.tocadores) { tc.saindo = true; tc.g.gain.setTargetAtTime(0, t, 0.9); }
    if (m) mus.tocadores.push(tocador(m, ganho));
  }
  function tocarTudo() {
    const t = ctx.currentTime;
    mus.tocadores = mus.tocadores.filter((tc) => { if (tc.saindo && tc.g.gain.value < 0.003) { tc.g.disconnect(); return false; } return true; });
    for (const tc of mus.tocadores) agendar(tc);
    const alvo = ganhoMusica(); if (Math.abs((mus.alvo ?? -1) - alvo) > 1e-4) { mus.bus.gain.setTargetAtTime(alvo, t, 0.3); mus.alvo = alvo; }
  }
  const MENU_MUS = [
    { nome: 'VALSA DA CARTA', raiz: 174.61, bpm: 100, comp: 3, mel: 'caixinha', acomp: 'valsa', tim: 'marimba',
      acordes: [[0, [4, 7, 12]], [0, [4, 7, 12]], [5, [5, 9, 12]], [0, [4, 7, 12]], [7, [7, 11, 14]], [7, [7, 11, 14]], [0, [4, 7, 12]], [0, [4, 7, 12]],
        [-3, [9, 12, 16]], [-3, [9, 12, 16]], [5, [5, 9, 12]], [5, [5, 9, 12]], [2, [5, 9, 14]], [7, [7, 11, 14]], [0, [4, 7, 12]], [0, [4, 7, 12]]],
      notas: [[4, 2], [7, 1], [12, 2], [11, 1], [9, 2], [12, 1], [7, 3], [11, 2], [14, 1], [12, 1], [11, 1], [9, 1], [9, 2], [4, 1], [7, 3],
        [16, 2], [14, 1], [12, 2], [9, 1], [14, 2], [12, 1], [9, 3], [14, 1], [12, 1], [14, 1], [16, 2], [11, 1], [12, 3], [null, 3]] },
    { nome: 'ENTARDECER NO BREJO', raiz: 130.81, bpm: 72, comp: 4, mel: 'flauta', acomp: 'arpejo', tim: 'marimba',
      acordes: [[0, [0, 4, 7]], [-3, [0, 4, 9]], [5, [0, 5, 9]], [7, [2, 7, 11]], [0, [0, 4, 7]], [-3, [0, 4, 9]], [2, [2, 5, 9]], [7, [2, 7, 11]],
        [4, [4, 7, 11]], [-3, [0, 4, 9]], [5, [0, 5, 9]], [0, [0, 4, 7]], [5, [0, 5, 9]], [7, [2, 7, 11]], [0, [0, 4, 7]], [0, [0, 4, 7]]],
      notas: [[7, 2], [4, 1], [2, 1], [0, 3], [4, 1], [5, 2], [9, 2], [7, 4], [7, 2], [12, 1], [11, 1], [9, 2], [7, 2], [5, 2], [4, 1], [2, 1], [2, 4],
        [4, 2], [7, 1], [11, 1], [12, 3], [9, 1], [9, 2], [7, 1], [5, 1], [4, 4], [5, 1], [4, 1], [5, 1], [9, 1], [7, 2], [11, 2], [12, 4], [null, 4]] },
    { nome: 'DANÇA DOS VAGA-LUMES', raiz: 146.83, bpm: 84, comp: 4, mel: 'sino', acomp: 'brilho', tim: 'caixinha',
      acordes: [[0, [0, 4, 7]], [-3, [-1, 2, 6]], [-7, [-1, 2, 7]], [-5, [1, 4, 9]], [0, [0, 4, 7]], [-3, [-1, 2, 6]], [-10, [-1, 2, 7]], [-5, [1, 4, 9]],
        [-7, [-1, 2, 7]], [-5, [1, 4, 9]], [4, [1, 4, 9]], [-3, [-1, 2, 6]], [-7, [-1, 2, 7]], [-5, [1, 4, 9]], [0, [0, 4, 7]], [0, [0, 4, 7]]],
      notas: [[9, 3], [7, 1], [4, 2], [2, 2], [7, 3], [11, 1], [9, 4], [12, 2], [11, 1], [9, 1], [7, 2], [4, 2], [7, 1], [5, 1], [4, 1], [2, 1], [4, 4],
        [11, 2], [12, 2], [14, 3], [12, 1], [9, 2], [11, 1], [9, 1], [7, 4], [5, 2], [7, 1], [9, 1], [11, 2], [9, 1], [7, 1], [12, 4], [null, 4]] },
    { nome: 'CHUVA MANSA', raiz: 196.0, bpm: 88, comp: 4, mel: 'marimba', acomp: 'bossa', tim: 'caixinha',
      acordes: [[0, [4, 7, 11]], [-3, [4, 7, 11]], [2, [5, 9, 12]], [7, [6, 9, 12]], [0, [4, 7, 11]], [-3, [4, 7, 11]], [5, [4, 7, 11]], [7, [6, 9, 14]],
        [-1, [2, 6, 9]], [-3, [2, 7, 11]], [2, [5, 9, 12]], [7, [6, 9, 12]], [5, [4, 7, 11]], [7, [6, 9, 12]], [0, [4, 7, 11]], [0, [4, 7, 11]]],
      notas: [[11, 1.5], [7, 1.5], [4, 1], [7, 1.5], [4, 1.5], [2, 1], [0, 1], [2, 1], [4, 1], [7, 1], [9, 2], [null, 1], [5, 1],
        [11, 1.5], [12, 1.5], [11, 1], [9, 1.5], [7, 1.5], [4, 1], [4, 1], [7, 1], [11, 1], [12, 1], [14, 3], [null, 1],
        [14, 1.5], [11, 1.5], [7, 1], [9, 1.5], [7, 1.5], [4, 1], [5, 1], [4, 1], [2, 1], [0, 1], [2, 2], [-1, 2],
        [4, 1.5], [7, 1.5], [9, 1], [12, 1.5], [11, 1.5], [9, 1], [7, 4], [null, 4]] },
  ];
  /** começa a música n da tela inicial (null → some) */
  s.musicaMenu = (n) => { if (!ctx) return; if (n === null) { if (String(mus?.atual).startsWith('menu')) trocar('nada', null); return; } trocar('menu' + (n % MENU_MUS.length), MENU_MUS[n % MENU_MUS.length], 1.1); };
  s.nomeMusicaMenu = (n) => MENU_MUS[n % MENU_MUS.length].nome;
  let menuN = 0; s.faixaMenu = (n) => { menuN = n; };
  // timbres com harmônicos (soam no alto-falante do celular): marimba, caixinha de música, flauta e sino
  function nota(f, t, tipo, g) {
    t = Math.max(ctx.currentTime + 0.01, t);   // nunca agenda no passado (o áudio recusa tempo negativo)
    const parcial = (mult, tipoO, pico, dur, at = 0.006) => {
      const o = ctx.createOscillator(), e = ctx.createGain(); o.type = tipoO; o.frequency.value = f * mult;
      e.gain.setValueAtTime(0.0001, t); e.gain.exponentialRampToValueAtTime(pico, t + at); e.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(e); e.connect(g); o.start(t); o.stop(t + dur + 0.05); return o;
    };
    if (tipo === 'marimba') { parcial(1, 'sine', 0.2, 0.7); parcial(4, 'sine', 0.06, 0.12); parcial(2, 'triangle', 0.05, 0.3); }
    else if (tipo === 'caixinha') { parcial(1, 'triangle', 0.16, 1.0); parcial(3, 'sine', 0.05, 0.5); parcial(5.4, 'sine', 0.02, 0.25); }
    else if (tipo === 'sino') { parcial(1, 'sine', 0.14, 2.2); parcial(2.76, 'sine', 0.06, 1.2); parcial(5.4, 'sine', 0.025, 0.6); }
    else {
      const o = parcial(1, 'triangle', 0.13, 1.5, 0.2); parcial(2, 'sine', 0.03, 1.2, 0.25);
      const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = 5; vg.gain.value = f * 0.006; v.connect(vg); vg.connect(o.frequency); v.start(t); v.stop(t + 1.6);
    }
  }
  /** chame a cada quadro com o lugar (0 brejo, 1 campo, 2 bosque, 3 morro, 4 água, 'menu', uma canção {m} da vitrola ou {trilha, noite, vozes}) */
  s.musica = (lugar) => { try { musica(lugar); } catch (e) { console.warn('música', e); } };
  function musica(lugar) {
    if (!ctx) return;
    mus ??= montarMusica();
    const T = mus.trilha; if (lugar?.trilha) { trocar('trilha', null); T.tocar(lugar.trilha, lugar); } else T.tocar(null);
    T.passo();
    if (lugar?.trilha) { /* a trilha do clima cuida de tudo */ }
    else if (lugar === 'menu') { if (!String(mus.atual).startsWith('menu')) trocar('menu' + menuN, MENU_MUS[menuN % MENU_MUS.length], 1.1); }
    else if (typeof lugar === 'number') trocar('mundo' + lugar, MUNDO_MUS[lugar]);
    else if (lugar && lugar.m) trocar(lugar.chave, lugar.m, lugar.ganho ?? 1);
    tocarTudo();
  }
  s.trilha = () => ({ ...(mus?.trilha.estado() ?? {}), nome: TEMAS[mus?.trilha.estado().atual]?.nome });
  s.canções = () => [...MENU_MUS, ...MUNDO_MUS].map((m) => m.nome);
  s.cancao = (i) => { const l = [...MENU_MUS, ...MUNDO_MUS], m = l[((i % l.length) + l.length) % l.length]; return { chave: 'vitrola' + m.nome, m, nome: m.nome }; };
  /** volumes de 0 a 1 por grupo (menu de som); a música se ajusta na próxima nota */
  s.volumes = (v) => {
    Object.assign(vol, v);
    if (!ctx) return; const t = ctx.currentTime;
    fx.gain.setTargetAtTime(vol.efeitos, t, 0.05); vz.gain.setTargetAtTime(vol.vozes, t, 0.05);
  };
  s.alternar = () => { mudo = !mudo; return mudo; };
  // app em segundo plano: o som para; ao voltar, continua
  s.pausar = (sim) => { parado = sim; if (!ctx) return; if (sim) quieto(() => ctx.suspend()); else acordar(); };
  /** o som está parado e deveria tocar? tenta de novo (chamado a cada toque: é quando o celular deixa) */
  s.acordar = () => { if (ctx && !parado) acordar(); };
  s.mudo = () => mudo;
  // som nunca derruba o jogo: qualquer erro de áudio vira só um aviso no console
  for (const [k, fn] of Object.entries(s)) if (typeof fn === 'function') s[k] = (...a) => { try { return fn(...a); } catch (e) { console.warn('som', k, e); } };
  return s;
}
