// Os números da física do sapo, num lugar só e selados: ninguém troca em tempo de jogo, nem pelo console. js/sapo.js anda por eles e a
// vigia de movimento (src/security/fisica.js) tira daqui os tetos do que é possível fazer sem trapaça.
export const selar = (o) => { for (const v of Object.values(o)) if (v && typeof v === 'object' && !Object.isFrozen(v)) selar(v); return Object.freeze(o); };
export const FISICA = selar({
  // Física com peso (21/12, 2ª rodada): gravidade forte e queda ainda mais rápida que a subida, pulinhos encadeados que
  // guardam o embalo (o sapo não para entre um e outro) e pulo alto/mega pulo que saem rápidos, sem flutuar.
  G: 27, G_QUEDA: 1.35,           // gravidade (m/s²) e multiplicador na descida
  PULO_ALTO: { h: 1.55, dist: 3.0 }, MEGA: { h: 3.3, dist: 5.6 }, QUIQUE: 13.5,
  PULINHO: { h0: 0.22, h1: 0.42, d0: 0.9, d1: 2.1 },   // altura e distância do pulinho pelo quanto o dedo empurra
  // andar = saltinhos de verdade (micro-pulos): as duas patas de trás juntas, com antecipação, voo balístico (mesma
  // gravidade do pulo) e pouso que segura o deslocamento. Ritmo (saltinhos/s) e altura (m) pelo quanto o dedo empurra;
  // o tempo no chão (o que sobra do ciclo depois do voo) divide entre agachar e pousar.
  SALTINHO: { hz: [3.5, 4.0], alt: [0.08, 0.12], agacha: 0.55 },
  ANDAR: 0.5, VEL_ANDAR: [0.3, 0.85],   // dedo até a metade do círculo: anda (passinhos de sapo); além disso: pulinhos
  PAREDE: { vh: 3.8, vy: 8.4 }, GUIADO: 6.5,   // pulo de parede solto e teto do voo guiado até a pedra da frente
  NADO_IMP: [1.06, 2.0], NADO_MAX: 4.2,        // impulso do chute (m/s) pelo quanto o dedo empurra; teto
  MEGA_FATOR: 1.55,                            // o mega pulo mais forte que existe: 2 melhorias (+30%) e a comida ASSADO (+25%)
  REGIA: { VEL: 5.6, IMPULSO: 9.6, RECARGA: 2.2, LIMITE: 121 },   // a folha-barco do Lago Real (js/regia.js): remando, no impulso do coaxo (m/s), segundos entre impulsos e até onde ela vai
  NUVEM: [9.5, 17.6],                          // Ninho: o que a nuvem fofa devolve, conforme a carga do pulo
});
/** tempo no ar de um pulo de altura h (sobe com G, desce com G·G_QUEDA) */
export const tempoNoAr = (h) => Math.sqrt(2 * h / FISICA.G) + Math.sqrt(2 * h / (FISICA.G * FISICA.G_QUEDA));
