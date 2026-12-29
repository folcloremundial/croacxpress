// A voz de cada skin completa e mítica: UMA garganta só, a do sapo (a de som.js, que o Caio aprovou). O bicho da skin aparece no JEITO
// dessa voz: a curva do tom, a velocidade do trinado, o brilho, o ar no fim. Nunca numa segunda voz por cima.
// Já deu errado: vogal cantada com coro e eco (parecia fantasma); ronco somado ao ribbit e tom mais grave (parecia gente forçando a voz).
// Coaxo curto, no máximo um enfeite de tema. Tudo é conta: cada som vira uma amostra curta, feita uma vez e guardada.
//  nota com 7 números: o último é a altura final (sobe até o meio e desce, sem emenda) · redondo: trinado macio (0 = seco, 1 = liso) · ar: a voz termina em sopro
//  f: brilho da garganta [Hz, Hz, força do segundo] · tom: altura (1 = o sapo) · bate/fundo: trinado do papo · degraus: "pixels" do som
//  coaxos: s = notas [início, fim, Hz de partida, Hz de chegada, força] (o tom já entra na conta) · mais = enfeites [qual, início, fim, Hz, Hz, volume]
//  brinde: enfeite que aparece só em duas das quatro falas longas, para não enjoar
const SR = 22050, ENFEITE = 1.55, VOLUME = 0.89;   // quanto o tema aparece sobre o ribbit, e o volume de todas (pedido do Caio: mais efeito, som um tiquinho mais baixo)
export const VOZ_SKIN = {
  // Astronauta: o ri-bbit de dentro do aquário, pelo radinho. A própria voz borbulha
  astronauta: { f: [1150, 2000, 0.8], tom: 1.14, bate: 56, fundo: 0.4, degraus: 30, redondo: 0.7, radio: 1, borbulha: 0.22,
    coaxos: [{ s: [[0, 0.1, 340, 420, 0.95], [0.14, 0.34, 430, 330, 1]], mais: [['b', 0.37, 0.44, 620, 1300, 0.11]] }, { s: [[0, 0.08, 350, 400, 0.9], [0.11, 0.18, 380, 430, 0.95], [0.21, 0.38, 430, 340, 1]], mais: [['b', 0.41, 0.48, 700, 1450, 0.1]] }],
    brinde: ['b', 0.2, 0.26, 700, 1400, 0.08] },
  // Pavão: ri-bbit de nariz empinado, com a curva do "mi-áu" do pavão: sobe metido e escorrega
  pavao: { f: [1250, 2400, 0.8], tom: 1.3, bate: 72, fundo: 0.3, degraus: 36, redondo: 0.8,
    coaxos: [{ s: [[0, 0.09, 350, 400, 0.85], [0.12, 0.38, 410, 540, 1, 0, 390]], mais: [] }, { s: [[0, 0.07, 360, 390, 0.8], [0.09, 0.16, 400, 430, 0.85], [0.19, 0.43, 440, 550, 1, 0, 400]], mais: [] }],
    brinde: null },
  // Dinossauro: o ri-bbit de um filhote que acha que ruge: uma curva só, "rru-aur", com trinado lento e macio. E a pelúcia apita
  dinossauro: { f: [950, 1800, 0.55], tom: 1.02, bate: 36, fundo: 0.5, degraus: 30, redondo: 0.75,
    coaxos: [{ s: [[0, 0.09, 350, 400, 0.85], [0.12, 0.4, 390, 490, 1, 0, 340]], mais: [['q', 0.43, 0.5, 1250, 1650, 0.09]] }, { s: [[0, 0.26, 360, 480, 1, 0, 400], [0.29, 0.42, 420, 340, 0.9]], mais: [['q', 0.45, 0.52, 1250, 1700, 0.09]] }],
    brinde: ['q', 0.2, 0.26, 1300, 1650, 0.06] },
  // Vampiro: ri-bbit de fininho. O trinado é ligeiro como o de um morcego e o tom faz a volta de quem espia atrás da capa
  vampiro: { f: [1100, 2300, 0.8], tom: 1.12, bate: 88, fundo: 0.42, degraus: 30, redondo: 0.7, eco: [0.1, 0.14, 1],
    coaxos: [{ s: [[0, 0.08, 370, 350, 0.85], [0.13, 0.36, 370, 460, 1, 0, 350]], mais: [] }, { s: [[0, 0.17, 440, 370, 0.95, 0, 400], [0.21, 0.35, 390, 470, 1]], mais: [] }],
    brinde: null },
  // Cerejeira: ri-bbit pequenininho e macio, e três notas de caixinha de música caindo como pétalas, bem baixinhas (o agudo já aparece sozinho)
  cerejeira: { f: [1350, 2600, 0.45], tom: 1.42, bate: 66, fundo: 0.26, degraus: 48, macio: 0.02, vol: 0.8,
    coaxos: [{ s: [[0, 0.09, 350, 410, 0.55], [0.13, 0.27, 410, 370, 0.6]], mais: [['c', 0.27, 0.8, 1568, 0, 0.077], ['c', 0.38, 0.9, 1319, 0, 0.072], ['c', 0.49, 1.1, 1175, 0, 0.072]] },
      { s: [[0, 0.08, 370, 390, 0.5], [0.11, 0.19, 390, 430, 0.55], [0.23, 0.36, 430, 390, 0.6]], mais: [['c', 0.34, 0.85, 1175, 0, 0.072], ['c', 0.44, 0.95, 1568, 0, 0.072], ['c', 0.54, 1.15, 1760, 0, 0.059]] }],
    brinde: ['c', 0.18, 0.5, 1568, 0, 0.041] },
  // Dragão: filhote de réptil. O "bbit" é o chamado do filhote de jacaré (o tom salta e escorrega para baixo), na garganta do sapo, e acaba
  // em sopro quente. Tamanho vem do trinado lento e da curva larga, não de voz grossa
  dragao: { f: [920, 1850, 0.6], tom: 1.04, bate: 32, fundo: 0.5, degraus: 30, redondo: 0.7, ar: 0.5,
    coaxos: [{ s: [[0, 0.1, 340, 410, 0.9], [0.13, 0.42, 560, 330, 1]], mais: [] }, { s: [[0, 0.08, 350, 390, 0.85], [0.1, 0.18, 390, 440, 0.9], [0.21, 0.48, 580, 340, 1]], mais: [] }],
    brinde: null },
  // Luar: ri-bbit de ninar, redondinho, e duas estrelas que piscam depois dele
  luar: { f: [1000, 2100, 0.35], tom: 1.2, bate: 30, fundo: 0.24, degraus: 48, macio: 0.025,
    coaxos: [{ s: [[0, 0.12, 370, 400, 0.6], [0.17, 0.36, 400, 340, 0.65]], mais: [['s', 0.36, 1, 1319, 0, 0.15], ['s', 0.52, 1.2, 1976, 0, 0.12]] }, { s: [[0, 0.17, 340, 390, 0.6], [0.22, 0.36, 390, 400, 0.65]], mais: [['s', 0.36, 1, 1760, 0, 0.13], ['s', 0.52, 1.2, 1319, 0, 0.14]] }],
    brinde: ['s', 0.18, 0.55, 1976, 0, 0.07] },
};

/** faz a amostra: { s, mais } na garganta V → Float32Array a 22 050 Hz, já no volume certo */
export function fazerVoz(V, { s, mais }, comEco = 1) {
  let sem = 7919; const acaso = () => { sem = (sem * 16807) % 2147483647; return sem / 1073741824 - 1; };
  const cauda = V.eco && comEco ? V.eco[0] * V.eco[2] : 0, n = Math.ceil((Math.max(...s.map((q) => q[1]), ...mais.map((q) => q[2])) + 0.03 + cauda) * SR), d = new Float32Array(n), [F1, F2, g2] = V.f, ataque = V.macio ?? 0.008;
  for (const [t0, t1, a0, a1, forca, treme = 0, a2 = 0] of s) {   // a garganta do sapo: 8 harmônicos com dois brilhos, e o papo batendo
    const L = t1 - t0, f0 = a0 * V.tom, f1 = a1 * V.tom; const ultima = t1 === s[s.length - 1][1]; let fase = 0, chi = 0;
    for (let i = Math.floor(t0 * SR), fim = Math.min(n, Math.floor(t1 * SR)); i < fim; i++) {
      const t = Math.max(0, i / SR - t0), u = t / L, f = (a2 ? (u < 0.4 ? f0 + (f1 - f0) * (0.5 - 0.5 * Math.cos(Math.PI * u / 0.4)) : f1 + (a2 * V.tom - f1) * (0.5 - 0.5 * Math.cos(Math.PI * (u - 0.4) / 0.6))) : f0 + (f1 - f0) * Math.sin(u * Math.PI / 2)) * (treme ? 1 + 0.035 * Math.min(1, t / 0.08) * Math.sin(6.2832 * treme * t) : 1); fase = (fase + f / SR) % 1; let x = 0;
      for (let h = 1; h <= 8; h++) { const fh = f * h; x += ((Math.exp(-((fh - F1) ** 2) / 135200) + g2 * Math.exp(-((fh - F2) ** 2) / 245000)) * 1.4 + 0.12 / h) * Math.sin(6.2832 * fase * h); }
      const o = Math.sin(6.2832 * V.bate * t), red = V.redondo ?? 0, pulso = (o > 0 ? 1 : 0) * (1 - red) + (0.5 + 0.5 * o) * red;
      if (V.borbulha) x *= 1 - V.borbulha + V.borbulha * Math.sin(6.2832 * 15 * t);
      if (V.ar && ultima) { const k = V.ar * Math.max(0, (u - 0.55) / 0.45); chi += 0.4 * (acaso() - chi); x = x * (1 - k) + chi * k * 2.2; }   // a mesma voz perde o tom e vira sopro
      d[i] += x * (1 - V.fundo + V.fundo * pulso) * Math.min(1, t / ataque) * Math.min(1, (L - t) / 0.035) * 0.28 * forca;
    }
  }
  for (let i = 0; i < n; i++) d[i] = Math.round(Math.max(-1, Math.min(1, d[i])) * V.degraus) / V.degraus;   // levemente "pixelado"
  if (V.radio) { let lp = 0, hp = 0; for (let i = 0; i < n; i++) { lp += 0.6 * (d[i] - lp); hp += 0.14 * (lp - hp); d[i] = Math.tanh((lp - hp) * 1.8) * 0.7; } }
  // enfeites: t bipe · b bolha · q apito de brinquedo · f fumacinha · e faísca · c caixinha de música · s estrela (mais macia)
  for (const [q, a, a1, f0, f1, v] of mais) {
    const L = a1 - a; let fa = 0, b1 = 0, b2 = 0, est = 0;
    for (let i = Math.floor(a * SR), fim = Math.min(n, Math.floor(a1 * SR)); i < fim; i++) {
      const t = Math.max(0, i / SR - a), u = t / L, f = f1 ? f0 * (f1 / f0) ** u : f0, beira = Math.min(1, t / 0.004) * Math.min(1, (L - t) / 0.02); fa += f / SR; const w0 = 6.2832 * fa; let x;
      if (q === 't') x = Math.sign(Math.sin(w0)) * 0.6; else if (q === 'b') x = Math.sin(w0) * (1 - u); else if (q === 'q') x = (Math.sin(w0) + 0.3 * Math.sin(2 * w0)) * Math.sin(Math.PI * u);
      else if (q === 'c') x = Math.sin(w0) * Math.exp(-t * 9) + 0.22 * Math.sin(w0 * 4) * Math.exp(-t * 32);
      else if (q === 's') x = Math.sin(w0) * Math.min(1, t / 0.02) * Math.exp(-t * 6) * (1 + 0.18 * Math.sin(38 * t));
      else if (q === 'e') { if (acaso() > 0.9986) est = 0.6 + 0.4 * Math.abs(acaso()); est *= 0.93; x = est * acaso() * 2; }
      else { const w = 2 * Math.sin(Math.PI * f / SR), hp = acaso() - b1 - 0.9 * b2; b2 += w * hp; b1 += w * b2; x = b2 * Math.sin(Math.PI * u ** 0.5) * 1.2; }
      d[i] += x * v * ENFEITE * beira;
    }
  }
  if (cauda) { const at = Math.floor(V.eco[0] * SR), g = V.eco[1] * comEco; for (let i = n - 1; i >= at; i--) d[i] += d[i - at] * g; }
  // mesmo volume para todas: a força média da parte que soa, sem estourar
  let soma = 0, qt = 0, pico = 0; for (const x of d) { const y = Math.abs(x); if (y > pico) pico = y; if (y > 0.02) { soma += x * x; qt++; } }
  const g = VOLUME * (V.vol ?? 1) * Math.min((V.macio ? 0.19 : 0.24) / Math.sqrt(soma / Math.max(1, qt)), 0.95 / Math.max(0.001, pico)); for (let i = 0; i < n; i++) d[i] *= g; return d;
}
// as mesmas sílabas da fala do carteiro ("ri", "bit", "ri-bi", "bi-ri-bit"), no tom de cada uma
const CURTAS = [[[0, 0.09, 400, 540, 1]], [[0, 0.08, 520, 430, 1]], [[0, 0.096, 430, 500, 1]], [[0, 0.074, 480, 590, 0.95]]];
const LONGAS = [[[0, 0.068, 410, 520, 0.9], [0.096, 0.2, 520, 410, 1]], [[0, 0.062, 480, 430, 0.9], [0.085, 0.186, 440, 580, 1]], [[0, 0.056, 400, 480, 0.85], [0.079, 0.136, 460, 540, 0.95], [0.164, 0.26, 540, 420, 1]], [[0, 0.079, 540, 450, 0.95], [0.107, 0.2, 420, 500, 1]]];
/** a sílaba da fala: curta ou longa, k escolhe qual das quatro */
export const silabaDe = (V, longa, k) => ({ s: (longa ? LONGAS : CURTAS)[k].map(([a, b, f0, f1, v]) => [a, b, f0 * 0.92, f1 * 0.92, V.macio ? v * 0.6 : v]), mais: V.brinde && longa && k % 2 === 0 ? [k ? V.brinde.map((x, i) => (i === 1 || i === 2 ? x + 0.06 : x)) : V.brinde] : [] });
/** quantos segundos a fala ocupa (o enfeite pode ficar por cima da próxima) */
export const duraFala = (V, r) => Math.max(...r.s.map((q) => q[1]));
