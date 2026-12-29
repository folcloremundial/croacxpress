// Trilha contemplativa: um tema por clima do Vale e um por mapa, mais o da Coroação, composta para o jogo. Em vez de uma canção em laço, cada tema
// tem algumas frases curtas; o tocador sorteia uma, toca com pequenas variações (nota que falta, oitava, tempo humano)
// e fica em silêncio, só com o som do lugar, antes da próxima. Na troca de clima, um tema some enquanto o outro entra.
import { rng } from './geo.js';

const _ = null;
// frase: acordes [[semitons], tempos] para o colchão e melodia [semitom, tempos]; semitons a partir da raiz do tema. Cada parte soma os mesmos tempos.
// Os temas dos mapas têm ainda: dedo (o dedilhado por baixo: timbre, passo em tempos, ordem das notas do acorde, 10 a mais = uma oitava acima),
// con (a segunda voz da frase, no timbre contra), eco (a melodia responde de longe: [tempos depois, força]), bate (tambor: [tempo do compasso, força]),
// ordem (as frases em sequência, sem sorteio), abre (até que agudo passa), vol, falta (chance de uma nota ficar de fora) e entra (segundos até começar).
export const TEMAS = {
  // céu limpo: piano de feltro em fá maior, aberto, com um sininho longe
  limpo: { nome: 'MANHÃ ABERTA', raiz: 174.61, bpm: 62, mel: 'piano', brilho: 'sino', pad: 0.5, pausa: [9, 20], frases: [
    { ac: [[[0, 7, 11, 16], 4], [[-3, 4, 7, 12], 4], [[5, 9, 12, 16], 4], [[0, 7, 14, 16], 5]], mel: [[7, 1], [11, 1], [16, 2], [14, 1], [12, 1], [7, 2], [9, 1], [12, 1], [16, 1.5], [14, .5], [12, 4]] },
    { ac: [[[5, 9, 12, 16], 4], [[4, 7, 11, 14], 4], [[2, 5, 9, 12], 4], [[0, 7, 11, 14], 5]], mel: [[_, 1], [16, 1], [12, 1], [9, 1], [14, 2], [11, 2], [_, 1], [12, 1], [9, 1], [5, 1], [7, 5]] },
    { ac: [[[-3, 4, 7, 11], 4], [[5, 9, 12, 16], 4], [[0, 7, 11, 16], 6]], mel: [[4, .5], [7, .5], [11, 3], [9, .5], [12, .5], [16, 3], [19, 2], [16, 4]] },
    { ac: [[[0, 7, 11, 16], 6], [[5, 9, 12, 19], 6]], mel: [[16, 3], [11, 3], [12, 2], [9, 4]] }] },
  // nublado: colchão quente e marimba macia em ré menor com sexta, sem pressa
  nublado: { nome: 'NUVENS PASSANDO', raiz: 146.83, bpm: 56, mel: 'marimba', brilho: 'piano', pad: 0.85, pausa: [8, 18], frases: [
    { ac: [[[0, 7, 10, 15], 5], [[8, 12, 15, 19], 5], [[3, 10, 14, 19], 5]], mel: [[15, 1], [14, 1], [10, 3], [12, 1], [15, 1], [8, 3], [10, 1], [14, 1], [15, 3]] },
    { ac: [[[5, 8, 12, 15], 5], [[3, 7, 10, 14], 5], [[0, 7, 10, 14], 5]], mel: [[12, 1.5], [15, 1.5], [17, 2], [14, 1.5], [10, 3.5], [7, 1], [10, 1], [14, 3]] },
    { ac: [[[8, 12, 15, 19], 6], [[10, 14, 17, 22], 6]], mel: [[19, 2], [15, 1], [12, 3], [17, 2], [14, 4]] }] },
  // garoa: notas soltas de piano agudo, como gota caindo da folha (lá menor sem sensível)
  garoa: { nome: 'GOTA NA FOLHA', raiz: 220, bpm: 72, mel: 'piano', brilho: 'marimba', pad: 0.45, pausa: [6, 15], frases: [
    { ac: [[[0, 3, 7, 10], 6], [[-4, 3, 7, 12], 6]], mel: [[15, .5], [_, 1], [12, .5], [_, 1], [10, 1], [7, 2], [15, .5], [_, .5], [17, .5], [_, 1.5], [12, 3]] },
    { ac: [[[-7, 5, 8, 12], 6], [[-2, 5, 10, 14], 6]], mel: [[12, .5], [_, .5], [12, .5], [_, 1.5], [17, 1], [15, 2], [14, .5], [_, 1], [10, .5], [_, 1], [5, 3]] },
    { ac: [[[-4, 3, 7, 12], 5], [[0, 3, 7, 14], 6]], mel: [[19, .5], [_, 1.5], [15, .5], [_, .5], [14, 2], [12, .5], [_, 1], [7, 4.5]] }] },
  // chuva: piano baixinho e colchão fundo em mi bemol maior com sétima; a música de ficar embaixo do telhado
  chuva: { nome: 'EMBAIXO DO TELHADO', raiz: 155.56, bpm: 54, mel: 'piano', brilho: 'piano', pad: 1, pausa: [7, 16], frases: [
    { ac: [[[0, 7, 11, 16], 5], [[5, 9, 12, 16], 5], [[-3, 4, 7, 11], 6]], mel: [[7, 1], [4, 1], [11, 3], [9, 1], [7, 1], [4, 3], [4, 1], [2, 1], [7, 4]] },
    { ac: [[[2, 5, 9, 12], 5], [[7, 11, 14, 17], 5], [[0, 7, 11, 14], 6]], mel: [[5, 1], [9, 1], [12, 3], [11, 2], [7, 3], [9, 1], [7, 1], [4, 4]] },
    { ac: [[[-3, 4, 7, 12], 6], [[5, 9, 12, 16], 6]], mel: [[12, 2], [11, 1], [7, 3], [9, 2], [4, 4]] }] },
  // neblina: acordes suspensos e sinos muito espaçados; quase só ar
  neblina: { nome: 'DENTRO DA NUVEM', raiz: 130.81, bpm: 46, mel: 'sino', brilho: 'sino', pad: 1.05, pausa: [8, 19], frases: [
    { ac: [[[0, 7, 14, 17], 7], [[-2, 5, 12, 17], 7]], mel: [[19, 3], [14, 4], [17, 2], [12, 5]] },
    { ac: [[[5, 12, 14, 19], 7], [[3, 10, 14, 17], 7]], mel: [[_, 2], [21, 2], [19, 3], [_, 1], [14, 6]] },
    { ac: [[[0, 7, 10, 14], 8]], mel: [[_, 1], [14, 3], [22, 4]] }] },
  // depois da chuva: arpejos que sobem em sol maior, com sininhos; é curto e alegre
  pos: { nome: 'BRILHO MOLHADO', raiz: 196, bpm: 70, mel: 'piano', brilho: 'sino', pad: 0.6, pausa: [4, 9], frases: [
    { ac: [[[0, 7, 11, 14], 4], [[5, 9, 12, 19], 4], [[7, 11, 14, 19], 4], [[0, 7, 11, 16], 5]], mel: [[4, .5], [7, .5], [11, .5], [14, 2.5], [5, .5], [9, .5], [12, .5], [16, 2.5], [7, .5], [11, .5], [14, .5], [19, 2.5], [16, 5]] },
    { ac: [[[-3, 4, 7, 12], 4], [[5, 9, 12, 16], 4], [[0, 7, 11, 14], 5]], mel: [[12, 1], [16, 1], [19, 2], [21, 1], [19, 1], [16, 2], [14, 1], [11, 4]] }] },
  // Pântano: começa só com um colchão grave; cada voz que volta ao coral abre mais uma camada (ver camadas)
  pantano: { nome: 'O CORAL AFUNDADO', raiz: 138.59, bpm: 58, mel: 'marimba', brilho: 'piano', pad: 1, pausa: [4, 10], camadas: true, frases: [
    { ac: [[[0, 7, 10, 15], 6], [[-4, 3, 8, 15], 6], [[-2, 5, 10, 14], 6]], mel: [[15, 1], [_, 1], [12, 1], [10, 3], [8, 1], [_, 1], [12, 1], [15, 3], [14, 2], [10, 4]] },
    { ac: [[[5, 8, 12, 17], 6], [[3, 10, 15, 19], 6], [[0, 7, 10, 15], 6]], mel: [[17, 2], [15, 1], [12, 3], [10, 1], [12, 1], [15, 4], [7, 2], [10, 4]] },
    { ac: [[[-4, 3, 8, 12], 6], [[-2, 5, 10, 17], 6]], mel: [[_, 1], [8, 1], [12, 4], [17, 1], [14, 1], [10, 4]] }] },
  // Bosque dos Vaga-lumes: celesta que pisca no escuro, harpa baixinha e uma flauta que responde; ré dórico, de noite
  bosque: { nome: 'LUZES NO ESCURO', raiz: 146.83, bpm: 66, mel: 'celesta', brilho: 'celesta', contra: 'flauta', pad: 0.7, pausa: [3, 8], comp: 4, dedo: { tim: 'harpa', passo: 1, notas: [0, 2, 1, 3], v: 0.5 }, abre: 3200, vol: 1.05, falta: 0.05, frases: [
    { ac: [[[0, 7, 10, 15], 4], [[-2, 5, 9, 14], 4], [[5, 9, 12, 14], 4], [[0, 7, 10, 14], 4]], mel: [[7, 1], [10, 1], [14, 2], [12, 1.5], [9, .5], [5, 2], [9, 1], [12, 1], [14, 2], [10, 4]], con: [[_, 8], [5, 2], [2, 2], [3, 1], [2, 1], [-5, 2]] },
    { ac: [[[3, 7, 10, 14], 4], [[5, 9, 12, 17], 4], [[-2, 5, 9, 14], 4], [[0, 7, 10, 15], 4]], mel: [[10, 1], [14, 1], [17, 2], [17, .5], [14, .5], [12, 1], [9, 2], [14, 1], [12, 1], [9, 2], [7, 1], [10, 1], [7, 2]], con: [[_, 4], [5, 3], [_, 5], [3, 1], [2, 1], [0, 2]] },
    { ac: [[[-4, 3, 7, 12], 4], [[-2, 5, 9, 14], 4], [[0, 7, 10, 15], 4]], mel: [[15, 1], [14, 1], [12, 2], [14, 1], [12, 1], [9, 2], [7, 4]], con: [[_, 9], [2, 1], [3, 2]] },
    { ac: [[[0, 7, 10, 14], 4], [[5, 9, 12, 14], 4]], mel: [[_, 1], [19, .5], [14, .5], [10, 2], [_, 1], [17, .5], [14, .5], [9, 2]], con: [[7, 3], [5, 1], [2, 4]] }] },
  // Serra do Eco: viola dedilhada e uma flauta de bambu; cada nota volta duas vezes, mais longe, como nos paredões. Mi mixolídio
  serra: { nome: 'RESPOSTA DA PEDRA', raiz: 164.81, bpm: 80, mel: 'quena', brilho: 'celesta', pad: 0.4, pausa: [3, 7], comp: 4, dedo: { tim: 'viola', passo: 0.5, notas: [0, 2, 1, 3, 2, 1, 3, 2], v: 0.42 }, eco: [[1.5, 0.34], [3, 0.15]], abre: 3600, vol: 1.1, falta: 0.03, frases: [
    { ac: [[[0, 7, 12, 16], 4], [[-2, 5, 10, 14], 4], [[5, 9, 12, 17], 4], [[0, 7, 12, 16], 4]], mel: [[7, .5], [9, .5], [12, 3], [10, .5], [9, .5], [5, 3], [9, .5], [12, .5], [14, 1], [12, 2], [7, 4]] },
    { ac: [[[-3, 4, 9, 12], 4], [[5, 9, 12, 17], 4], [[-2, 5, 10, 14], 4], [[0, 7, 12, 16], 4]], mel: [[16, 1.5], [14, .5], [12, 2], [14, 1], [12, 1], [9, 2], [10, 1], [12, 1], [14, 2], [12, 4]] },
    { ac: [[[0, 7, 12, 16], 4], [[5, 9, 12, 17], 4], [[0, 7, 12, 16], 4]], mel: [[12, .5], [16, .5], [19, 3], [_, 1], [17, 1], [12, 2], [16, 4]] }] },
  // Ninho das Nuvens: assobio alto por cima da harpa que sobe; sol lídio, em três, sem peso nenhum
  ninho: { nome: 'LEVE COMO NUVEM', raiz: 196, bpm: 92, mel: 'assobio', brilho: 'sino', pad: 0.75, pausa: [2, 6], comp: 3, dedo: { tim: 'harpa', passo: 0.5, notas: [0, 1, 2, 3, 11, 12], v: 0.4 }, abre: 4200, vol: 0.85, falta: 0.03, frases: [
    { ac: [[[0, 7, 11, 16], 3], [[2, 6, 9, 14], 3], [[0, 7, 11, 16], 3], [[-3, 4, 7, 11], 3], [[2, 6, 9, 14], 3], [[0, 7, 14, 16], 6]], mel: [[11, 2], [14, 1], [18, 3], [16, 2], [14, 1], [11, 3], [9, 1], [14, 1], [18, 1], [16, 6]] },
    { ac: [[[4, 7, 11, 14], 3], [[2, 6, 9, 14], 3], [[-3, 4, 7, 12], 3], [[0, 7, 11, 14], 3], [[2, 6, 9, 18], 3], [[0, 7, 11, 16], 6]], mel: [[19, 2], [18, 1], [14, 3], [12, 1], [14, 1], [16, 1], [11, 3], [18, 1], [16, 1], [14, 1], [14, 6]] },
    { ac: [[[0, 7, 11, 18], 6], [[2, 9, 14, 18], 6]], mel: [[16, 3], [18, 3], [21, 2], [18, 1], [14, 3]] }] },
  // Lago Real: valsa lenta de cordas sobre a água da harpa, com a celesta respondendo como reflexo. O começo lembra a canção do Vale
  lago: { nome: 'ESPELHO DO REINO', raiz: 138.59, bpm: 72, mel: 'corda', brilho: 'celesta', contra: 'celesta', pad: 0.55, pausa: [3, 7], comp: 3, dedo: { tim: 'harpa', passo: 0.5, notas: [0, 1, 2, 3, 2, 1], v: 0.42 }, abre: 3200, vol: 1, falta: 0.02, frases: [
    { ac: [[[0, 7, 12, 16], 3], [[-3, 4, 9, 12], 3], [[5, 9, 12, 16], 3], [[-5, 2, 7, 11], 3], [[0, 7, 12, 16], 3], [[2, 5, 9, 12], 3], [[-5, 5, 7, 11], 3], [[0, 7, 12, 16], 3]], mel: [[7, 2], [9, 1], [12, 3], [9, 1], [12, 1], [16, 1], [14, 3], [12, 2], [7, 1], [9, 2], [5, 1], [7, 1], [11, 1], [14, 1], [12, 3]], con: [[_, 4], [24, 1], [21, 1], [_, 4], [23, 1], [19, 1], [_, 10], [24, 1], [28, 1]] },
    { ac: [[[5, 9, 12, 16], 3], [[4, 7, 11, 14], 3], [[2, 5, 9, 12], 3], [[0, 7, 12, 16], 3], [[-3, 4, 9, 12], 3], [[2, 5, 9, 14], 3], [[-5, 5, 7, 11], 3], [[0, 7, 12, 16], 3]], mel: [[16, 2], [17, 1], [19, 3], [17, 1], [16, 1], [14, 1], [16, 3], [12, 2], [16, 1], [14, 2], [9, 1], [11, 1], [9, 1], [7, 1], [7, 3]], con: [[_, 4], [23, 1], [26, 1], [_, 4], [24, 1], [19, 1], [_, 10], [19, 1], [24, 1]] },
    { ac: [[[5, 9, 12, 19], 3], [[5, 8, 12, 17], 3], [[0, 7, 12, 16], 6]], mel: [[16, 3], [17, 1], [14, 1], [12, 1], [7, 6]], con: [[_, 7], [24, 1], [28, 1], [31, 1], [28, 2]] }] },
  // Coroação, primeira parte (o Guardião fala, o selo e a carta aparecem): trompa mansa e harpa, com a melodia do Vale ainda pela metade
  revelacao: { nome: 'A CARTA AO REI', raiz: 146.83, bpm: 72, mel: 'trompa', brilho: 'celesta', pad: 0.8, pausa: [0, 0], comp: 4, ordem: true, entra: 0.9, dedo: { tim: 'harpa', passo: 0.5, notas: [0, 1, 2, 3, 11, 3, 2, 1], v: 0.42 }, abre: 3000, vol: 0.8, falta: 0, frases: [
    { ac: [[[0, 7, 12, 16], 4], [[5, 9, 12, 17], 4], [[0, 7, 12, 16], 4], [[-5, 2, 7, 11], 4]], mel: [[7, 1], [9, 1], [12, 2], [9, 2], [5, 2], [7, 1], [4, 1], [0, 2], [2, 2], [7, 2]] },
    { ac: [[[-3, 4, 9, 12], 4], [[5, 9, 12, 16], 4], [[2, 5, 9, 12], 4], [[-5, 5, 7, 11], 4]], mel: [[12, 2], [9, 2], [9, 1], [12, 1], [16, 2], [14, 2], [9, 2], [11, 4]] }] },
  // Coroação, a festa: a canção do Vale ("Passeio no Brejo") vira marcha de rei, com trompas, coral, celesta e tambor
  coroacao: { nome: 'MARCHA DO REI CARTEIRO', raiz: 146.83, bpm: 92, mel: 'trompa', brilho: 'celesta', contra: 'corda', pad: 0.8, pausa: [0, 0], comp: 4, ordem: true, entra: 1.1, coro: true, dedo: { tim: 'harpa', passo: 0.5, notas: [0, 1, 2, 3, 11, 3, 2, 1], v: 0.45 }, bate: [[0, 1], [2, .55], [3, .4], [3.5, .5]], abre: 4200, vol: 0.8, falta: 0, frases: [
    { ac: [[[0, 7, 12, 16], 4], [[-3, 4, 9, 12], 4], [[5, 9, 12, 17], 4], [[-5, 2, 7, 14], 4], [[0, 7, 12, 16], 4], [[-3, 4, 9, 12], 4], [[2, 5, 9, 14], 2], [[-5, 2, 7, 11], 2], [[0, 7, 12, 16], 4]],
      mel: [[7, 1], [9, 1], [12, 2], [9, 1], [7, 1], [4, 2], [5, 1], [9, 1], [12, 1], [9, 1], [7, 2], [11, 1], [14, 1], [12, 1.5], [14, .5], [16, 2], [16, 1], [14, 1], [12, 2], [14, 1], [12, 1], [11, 1], [14, 1], [12, 4]],
      con: [[4, 4], [0, 4], [5, 2], [0, 2], [2, 4], [7, 4], [4, 4], [5, 2], [2, 2], [4, 4]] },
    { ac: [[[5, 9, 12, 17], 4], [[0, 4, 7, 16], 4], [[2, 5, 9, 14], 4], [[-3, 4, 9, 12], 4], [[5, 9, 12, 17], 4], [[-2, 5, 10, 14], 4], [[-5, 2, 7, 11], 4], [[-5, 5, 7, 11], 4]],
      mel: [[17, 2], [16, 1], [14, 1], [16, 2], [12, 2], [14, 1.5], [12, .5], [9, 2], [12, 4], [12, 1], [14, 1], [16, 1], [17, 1], [17, 2], [14, 2], [14, 1], [16, 1], [17, 1], [14, 1], [19, 4]],
      con: [[9, 4], [7, 4], [5, 4], [4, 4], [9, 4], [10, 4], [11, 4], [11, 2], [14, 2]] }] },
};

export function criarTrilha(ctx, saida) {
  const r = rng((Date.now() % 100000) + 7), abafar = (hz) => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = hz; f.connect(saida); return f; }, abafo = abafar(2300);
  let tocando = [], atual = null, tempo = { noite: false, vozes: 0 };
  const env = (g, t, pico, ataque, dur) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(pico, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); };
  const osc = (tipo, f, t, dur, destino, det = 0) => { const o = ctx.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = det; o.connect(destino); o.start(t); o.stop(t + dur + 0.05); return o; };
  const parcial = (tipo, f, t, pico, ataque, dur, destino) => { const g = ctx.createGain(); env(g, t, pico, ataque, dur); g.connect(destino); osc(tipo, f, t, dur, g); };
  const TIMBRE = {
    // piano de feltro: ataque macio, corpo escuro, um pouco do segundo harmônico e o "toc" do martelo
    piano(f, t, v, g) { const d = Math.min(4.2, 900 / f + 1.6); parcial('triangle', f, t, 0.17 * v, 0.018, d, g); parcial('sine', f * 2.003, t, 0.05 * v, 0.012, d * 0.5, g); parcial('sine', f * 3.01, t, 0.014 * v, 0.008, d * 0.22, g); parcial('sine', 190, t, 0.03 * v, 0.004, 0.07, g); },
    marimba(f, t, v, g) { parcial('sine', f, t, 0.2 * v, 0.008, 1.0, g); parcial('sine', f * 4, t, 0.035 * v, 0.004, 0.13, g); },
    sino(f, t, v, g) { parcial('sine', f, t, 0.1 * v, 0.012, 3.6, g); parcial('sine', f * 2.76, t, 0.022 * v, 0.008, 1.6, g); },
    // voz do coral: um "u" de sapo cantor, com vibrato leve
    voz(f, t, v, g, dur) { const e = ctx.createGain(), b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = 620; b.Q.value = 1.1; b.connect(e); e.connect(g);
      e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(0.13 * v, t + dur * 0.3); e.gain.setValueAtTime(0.13 * v, t + dur * 0.65); e.gain.linearRampToValueAtTime(0.0001, t + dur);
      const o = osc('sawtooth', f, t, dur, b), l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 4.6; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur); },
    celesta(f, t, v, g) { parcial('sine', f, t, 0.18 * v, 0.006, 1.9, g); parcial('sine', f * 2, t, 0.03 * v, 0.005, 0.9, g); parcial('sine', f * 4, t, 0.024 * v, 0.004, 0.32, g); },
    harpa(f, t, v, g) { parcial('triangle', f, t, 0.13 * v, 0.007, 1.7, g); parcial('sine', f * 2, t, 0.03 * v, 0.005, 0.6, g); },
    // viola: cordas em par (a segunda uma oitava acima, um fio desafinada), com o estalo da unha
    viola(f, t, v, g) { parcial('triangle', f, t, 0.13 * v, 0.004, 1.3, g); parcial('triangle', f * 2.004, t, 0.055 * v, 0.004, 0.8, g); parcial('sine', f * 5, t, 0.022 * v, 0.003, 0.09, g); },
    // sopros e cordas seguram a nota pelo tempo dela: [ondas, ataque, força, tremor em Hz, quanto treme, até que agudo passa (vezes a nota)]
    flauta(f, t, v, g, dur) { sustenta(f, t, v, g, dur, [['triangle', 1, 1], ['sine', 2, 0.18]], 0.14, 0.085, 4.8, 0.005, 6); },
    quena(f, t, v, g, dur) { sustenta(f, t, v, g, dur, [['triangle', 1, 1], ['sine', 2, 0.3], ['sine', 3, 0.1]], 0.07, 0.1, 5.4, 0.008, 6); },
    assobio(f, t, v, g, dur) { sustenta(f, t, v, g, dur, [['sine', 1, 1], ['sine', 2, 0.07]], 0.1, 0.1, 5, 0.006, 8); },
    corda(f, t, v, g, dur) { sustenta(f, t, v, g, dur * 1.08, [['sawtooth', 0.9985, 0.5], ['sawtooth', 1.0015, 0.5]], 0.22, 0.085, 5.1, 0.005, 3.4); },
    trompa(f, t, v, g, dur) { sustenta(f, t, v, g, dur, [['sawtooth', 1, 0.6], ['triangle', 1, 0.7]], 0.07, 0.11, 4.6, 0.003, 3); },
    tambor(f, t, v, g) { for (const [q, p, d] of [[1, 0.3, 0.55], [1.5, 0.09, 0.3]]) { const e = ctx.createGain(); env(e, t, p * v, 0.005, d); e.connect(g); osc('triangle', 82 * q, t, d, e).frequency.setValueAtTime(150 * q, t); } },
  };
  function sustenta(f, t, v, g, dur, ondas, ataque, forca, hz, treme, passa) {
    const d = Math.max(0.3, dur), solta = Math.min(0.45, 0.12 + d * 0.15), fim = d + solta, b = ctx.createBiquadFilter(), e = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), at = Math.min(ataque, d * 0.4), pico = forca * v;
    b.type = 'lowpass'; b.Q.value = 0.4; b.frequency.setValueAtTime(f * passa * 0.6, t); b.frequency.linearRampToValueAtTime(f * passa, t + at + 0.08); b.connect(e); e.connect(g);
    e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(pico, t + at); e.gain.linearRampToValueAtTime(pico * 0.72, t + d); e.gain.linearRampToValueAtTime(0.0001, t + fim);
    l.frequency.value = hz; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * treme, t + Math.min(0.7, d * 0.7)); l.connect(lg); l.start(t); l.stop(t + fim + 0.05);   // o vibrato só chega depois que a nota assenta
    for (const [tipo, m, q] of ondas) { const x = ctx.createGain(); x.gain.value = q; x.connect(b); lg.connect(osc(tipo, f * m, t, fim, x).frequency); }
  }
  function colchao(notas, t, dur, v, g, abre) {
    const f = ctx.createBiquadFilter(), e = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = abre; f.connect(e); e.connect(g);
    const a = Math.min(2.4, dur * 0.4), fim = dur + 2.2; e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(0.05 * v, t + a); e.gain.setValueAtTime(0.05 * v, t + dur * 0.8); e.gain.linearRampToValueAtTime(0.0001, t + fim);
    for (const n of notas) osc('triangle', n, t, fim, f, (r() - 0.5) * 14);
  }
  /** monta uma frase como lista de {t, toca} em segundos a partir de t0 e devolve quando a próxima começa */
  function compor(tk, t0) {
    const T = tk.tema, b = 60 / (T.bpm * (tempo.noite ? 0.88 : 1)), F = (st, oit) => T.raiz * oit * 2 ** (st / 12);
    let i; if (T.ordem) i = (tk.ultima + 1) % T.frases.length; else do i = Math.floor(r() * T.frases.length); while (T.frases.length > 1 && i === tk.ultima); tk.ultima = i;
    const fr = T.frases[i], alta = !T.dedo && !tempo.noite && r() < 0.2 ? 2 : 1, vz = T.camadas ? tempo.vozes : 9;   // sem camadas: tudo toca
    let t = t0, total = 0;
    fr.ac.forEach(([ac, d], k) => {
      const dur = d * b, q = t; total += dur;
      tk.fila.push({ t: q, f: () => colchao(ac.map((st) => F(st, 1)), q, dur, T.pad, tk.g, tempo.noite && !T.dedo ? 700 : T.camadas ? 600 + 160 * vz : 1000) });
      if (vz >= 1 && T.mel !== 'sino' && !T.dedo) tk.fila.push({ t: q, f: () => TIMBRE.piano(F(ac[0], 1), q, 0.55, tk.g) });
      if (T.camadas && vz >= 2) tk.fila.push({ t: q, f: () => { for (let n = 0; n < Math.min(4, vz - 1); n++) TIMBRE.voz(F(ac[n % 4], n === 3 ? 4 : 2), q + n * 0.12, 0.75, tk.g, dur * 0.95); } });
      if (T.dedo) { const D = T.dedo; for (let n = 0; n * D.passo < d - 1e-6; n++) { const j = D.notas[n % D.notas.length], f = F(ac[j % 10], j > 9 ? 2 : 1), q2 = q + n * D.passo * b + (r() - 0.3) * 0.018, v = D.v * (n % (T.comp / D.passo) ? 0.72 + r() * 0.2 : 1.1); tk.fila.push({ t: Math.max(t0, q2), f: () => TIMBRE[D.tim](f, Math.max(t0, q2), v, tk.g) }); } }
      if (T.coro) tk.fila.push({ t: q, f: () => { for (const n of [1, 2, 3]) TIMBRE.voz(F(ac[n], 2), q + n * 0.03, 0.42, tk.g, dur * 1.02); } });
      if (vz >= 3 && k > 0 && r() < 0.45) { const s = F(ac[1 + Math.floor(r() * 3)], 4), q2 = q + dur * (0.4 + r() * 0.3); tk.fila.push({ t: q2, f: () => TIMBRE[T.brilho](s, q2, 0.5, tk.g) }); }
      t += dur;
    });
    t = t0;
    for (const [st, d] of fr.mel) {
      const q = t + (r() - 0.3) * 0.035, v = 0.75 + r() * 0.3, falta = r() < (vz === 0 ? 0.55 : T.falta ?? 0.09);
      if (st !== null && !falta) tk.fila.push({ t: Math.max(t0, q), f: () => TIMBRE[T.mel](F(st, 2 * alta), Math.max(t0, q), v * (alta > 1 ? 0.6 : 1), tk.g, d * b * 0.96) });
      if (st !== null && !falta) for (const [dep, k] of T.eco ?? []) tk.fila.push({ t: q + dep * b, f: () => TIMBRE[T.mel](F(st, 2), q + dep * b, v * k, tk.g, d * b * 0.8) });
      t += d * b;
    }
    t = t0; for (const [st, d] of fr.con ?? []) { const q = t; if (st !== null) tk.fila.push({ t: q, f: () => TIMBRE[T.contra](F(st, 2), q, 0.55, tk.g, d * b * 0.96) }); t += d * b; }
    if (T.bate) for (let c = 0; c * T.comp * b < total - 0.01; c++) for (const [q, v] of T.bate) { const t2 = t0 + (c * T.comp + q) * b; tk.fila.push({ t: t2, f: () => TIMBRE.tambor(0, t2, v, tk.g) }); }
    tk.fila.sort((x, y) => x.t - y.t); tk.n++;
    const [p0, p1] = T.pausa; return t0 + total + (tk.n % 4 === 0 ? 1.9 : 1) * (p0 + r() * (p1 - p0)) * (tempo.noite ? 1.25 : 1);
  }
  return {
    /** tema do momento (null: silêncio); noite toca mais devagar; vozes = quantas vozes do coral já voltaram (só o Pântano usa) */
    tocar(nome, ops = {}) {
      Object.assign(tempo, ops); if (nome === atual) return; atual = nome; const t = ctx.currentTime;
      for (const tk of tocando) { tk.saindo = t; tk.fila.length = 0; tk.g.gain.cancelScheduledValues(t); tk.g.gain.setTargetAtTime(0, t, 1.9); }
      if (!nome) return;
      const T = TEMAS[nome], g = ctx.createGain(), rapido = T.entra !== undefined; g.gain.value = 0; g.gain.setTargetAtTime(0.68 * (T.vol ?? 1), t + (rapido ? 0.3 : 0.8), rapido ? 0.4 : 1.6); g.connect(T.abre ? abafar(T.abre) : abafo);
      tocando.push({ nome, tema: T, g, fila: [], prox: t + (T.entra ?? 2.2), n: 0, ultima: -1 });
    },
    passo() {
      const t = ctx.currentTime; if (!tocando.length) return;
      tocando = tocando.filter((tk) => { if (tk.saindo && t - tk.saindo > 11) { tk.g.disconnect(); return false; } return true; });
      for (const tk of tocando) {
        if (tk.saindo) continue;
        if (t > tk.prox - 0.6) { tk.prox = Math.max(tk.prox, t + 0.1); tk.prox = compor(tk, tk.prox); }
        while (tk.fila.length && tk.fila[0].t < t + 0.45) { const ev = tk.fila.shift(); if (ev.t > t - 0.05) ev.f(); }
      }
    },
    estado: () => ({ atual, tocando: tocando.map((k) => [k.nome, k.n, k.fila.length, !!k.saindo]) }),
  };
}
