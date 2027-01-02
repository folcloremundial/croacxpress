// Opções do jogo (menu de som, jogabilidade e câmera), guardadas no aparelho.
const CHAVE = 'correio-do-brejo-opcoes';
export const PADRAO = { musica: 5, efeitos: 8, vozes: 8, vibrar: true, texto: 1, mira: 1, botoes: 1, analogico: 1, travado: true, rolar: false, facil: false, bussola: true, sens: 3, inverter: false, distancia: 1, segue: true, grafico: null, graficoAuto: true, estilo: 0 };   // grafico null: ainda não escolhido (o jogo decide pelo aparelho)
export function carregarOpcoes() {
  let o = {}; try { o = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') ?? {}; } catch {}
  const r = { ...PADRAO, ...o }, vale = (v) => Number.isInteger(v) && v >= 0 && v < 4; if (!vale(r.grafico)) r.grafico = null; if (!vale(r.estilo)) r.estilo = 0; return r;
}
export function salvarOpcoes(o) { try { localStorage.setItem(CHAVE, JSON.stringify(o)); } catch {} }
import { PERFIS, ESTILOS } from './graficos.js';
const NIVEL = ['LENTA', 'NORMAL', 'RÁPIDA'], POUCA = ['POUCA', 'NORMAL', 'MUITA'], TAM = ['PEQUENOS', 'MÉDIOS', 'GRANDES'], DIST = ['PERTO', 'MÉDIA', 'LONGE'];
const SN = (v) => (v ? 'SIM' : 'NÃO');
// telas do menu: cada item tem rótulo, valor mostrado e como muda (lado -1 diminui, +1 aumenta)
export const TELAS = {
  graficos: [
    { id: 'grafico', rot: 'QUALIDADE', opcoes: PERFIS.map((p) => p.nome), qual: (o) => o.grafico ?? 1, escolhe: (o, i) => { o.grafico = i; o.graficoAuto = false; } },   // escolheu à mão: o jogo não troca mais sozinho
    { id: 'estilo', rot: 'ESTILO', opcoes: ESTILOS.map((p) => p.nome), qual: (o) => o.estilo, escolhe: (o, i) => { o.estilo = i; } },
  ],
  som: [
    { id: 'musica', rot: 'MÚSICA', val: (o) => `${o.musica}/10`, muda: (o, l) => { o.musica = Math.max(0, Math.min(10, o.musica + l)); } },
    { id: 'efeitos', rot: 'EFEITOS', val: (o) => `${o.efeitos}/10`, muda: (o, l) => { o.efeitos = Math.max(0, Math.min(10, o.efeitos + l)); } },
    { id: 'vozes', rot: 'VOZES', val: (o) => `${o.vozes}/10`, muda: (o, l) => { o.vozes = Math.max(0, Math.min(10, o.vozes + l)); } },
  ],
  jogabilidade: [
    { id: 'facil', rot: 'MODO FÁCIL (SETA)', val: (o) => SN(o.facil), muda: (o) => { o.facil = !o.facil; } },
    { id: 'bussola', rot: 'BÚSSOLA', val: (o) => SN(o.bussola), muda: (o) => { o.bussola = !o.bussola; } },
    { id: 'vibrar', rot: 'VIBRAÇÃO', val: (o) => SN(o.vibrar), muda: (o) => { o.vibrar = !o.vibrar; } },
    { id: 'texto', rot: 'TEXTO DAS FALAS', val: (o) => NIVEL[o.texto], muda: (o, l) => { o.texto = (o.texto + (l || 1) + 3) % 3; } },
    { id: 'mira', rot: 'AJUDA NA MIRA', val: (o) => POUCA[o.mira], muda: (o, l) => { o.mira = (o.mira + (l || 1) + 3) % 3; } },
    { id: 'analogico', rot: 'ANALÓGICO', val: (o) => ['PEQUENO', 'MÉDIO', 'GRANDE'][o.analogico], muda: (o, l) => { o.analogico = (o.analogico + (l || 1) + 3) % 3; } },
    { id: 'travado', rot: 'TRAVAR ANALÓGICO', val: (o) => SN(o.travado), muda: (o) => { o.travado = !o.travado; } },
    { id: 'rolar', rot: 'ROLAR SOZINHO', val: (o) => SN(o.rolar), muda: (o) => { o.rolar = !o.rolar; } },
    { id: 'botoes', rot: 'BOTÕES', val: (o) => TAM[o.botoes], muda: (o, l) => { o.botoes = (o.botoes + (l || 1) + 3) % 3; } },
  ],
  camera: [
    { id: 'sens', rot: 'SENSIBILIDADE', val: (o) => `${o.sens}/5`, muda: (o, l) => { o.sens = Math.max(1, Math.min(5, o.sens + (l || 1))); } },
    { id: 'inverter', rot: 'INVERTER VERTICAL', val: (o) => SN(o.inverter), muda: (o) => { o.inverter = !o.inverter; } },
    { id: 'segue', rot: 'SEGUIR SOZINHA', val: (o) => SN(o.segue), muda: (o) => { o.segue = !o.segue; } },
    { id: 'distancia', rot: 'DISTÂNCIA', val: (o) => DIST[o.distancia], muda: (o, l) => { o.distancia = (o.distancia + (l || 1) + 3) % 3; } },
  ],
};
